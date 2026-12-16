import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  Mic,
  Play,
  SlidersHorizontal,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  DayScheduleItem,
  EstimatedLevel,
  MockTestAnswer,
  MockTestSession,
  OpicSurveyConfig,
  UserPersona,
} from '../types';
import { ALL_SURVEY_TOPICS_MAP } from '../data/opicSurvey';
import { getAudioBlob, saveAudioBlob } from '../services/audioDb';
import { evaluateSpeakingAudio, generateMockTestQuestions } from '../services/gemini';
import { speakText, stopSpeaking } from '../services/tts';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useWakeLock } from '../hooks/useWakeLock';
import {
  formatTimeMMSS,
  getLevelBadgeClasses,
  getSmartTimerStatus,
  LEVEL_SCORE_ORDER,
} from '../utils/format';
import { AudioPlayerBar } from './AudioPlayerBar';
import { FeedbackCard } from './FeedbackCard';
import { VoiceCoachMonitor } from './VoiceCoachMonitor';

interface MockTestTabProps {
  sessions: MockTestSession[];
  activeMockSessionId: string | null;
  pendingStartDayItem: DayScheduleItem | null;
  survey: OpicSurveyConfig;
  apiKey: string;
  persona: UserPersona;
  ttsRate: number;
  ttsVoiceURI: string;
  onSaveSession: (session: MockTestSession) => void;
  onSelectSessionId: (id: string | null) => void;
  onClearPendingDay: () => void;
  onCompleteDay: (day: number) => void;
  onOpenSurvey: () => void;
}

function getMockPhaseLabel(index: number, type: MockTestSession['type']): string {
  if (type === 'al_drill') {
    return index < 3 ? `Role Play Q1${index + 1}` : `Discussion Q1${index + 1}`;
  }
  if (index === 0) return 'Warm-up Intro';
  if (type === 'full') {
    if (index <= 3) return 'Survey Combo 1';
    if (index <= 6) return 'Survey Combo 2';
    if (index <= 9) return 'Bất ngờ (Non-Survey)';
    if (index <= 12) return `Role Play Q${index + 1}`;
    return `Discussion Q${index + 1}`;
  }
  if (index <= 3) return 'Survey Combo';
  if (index <= 6) return 'Role Play Q11–13';
  return 'Discussion Q15';
}

function computeCountdownParts(targetIso: string): { days: number; hours: number; passed: boolean } {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0, passed: true };
  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  return {
    days: Math.floor(totalHours / 24),
    hours: totalHours % 24,
    passed: false,
  };
}

function scoreToLevel(avg: number): EstimatedLevel {
  if (avg >= 4.6) return 'AL';
  if (avg >= 3.6) return 'IH';
  if (avg >= 2.6) return 'IM3';
  if (avg >= 1.6) return 'IM2';
  return 'IM1';
}

export const MockTestTab: React.FC<MockTestTabProps> = ({
  sessions,
  activeMockSessionId,
  pendingStartDayItem,
  survey,
  apiKey,
  persona,
  ttsRate,
  ttsVoiceURI,
  onSaveSession,
  onSelectSessionId,
  onClearPendingDay,
  onCompleteDay,
  onOpenSurvey,
}) => {
  const [startingType, setStartingType] = useState<'mini' | 'full' | 'al_drill' | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(40 * 60);
  const [examError, setExamError] = useState<string | null>(null);
  const [isEvaSpeaking, setIsEvaSpeaking] = useState(false);

  const [expandedQId, setExpandedQId] = useState<string | null>(null);
  const [gradingQId, setGradingQId] = useState<string | null>(null);
  const [batchGrading, setBatchGrading] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const batchCancelRef = useRef(false);

  const {
    isRecording,
    elapsedSec,
    error: recError,
    liveTelemetry,
    startRecording,
    stopRecording,
  } = useAudioRecorder();

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeMockSessionId) || null,
    [sessions, activeMockSessionId]
  );

  const isExamInProgress = Boolean(activeSession && !activeSession.completedAt);
  useWakeLock(isExamInProgress || isRecording);

  const [countdown, setCountdown] = useState(() => computeCountdownParts(survey.examDateIso));
  useEffect(() => {
    setCountdown(computeCountdownParts(survey.examDateIso));
    const t = window.setInterval(() => {
      setCountdown(computeCountdownParts(survey.examDateIso));
    }, 60_000);
    return () => window.clearInterval(t);
  }, [survey.examDateIso]);

  useEffect(() => {
    if (activeSession && !activeSession.completedAt) {
      setRemainingSec(Math.max(0, activeSession.durationLimitSec - activeSession.elapsedSec));
      const firstUnanswered = activeSession.questions.findIndex((q) => !activeSession.answers[q.id]);
      setCurrentQIdx(firstUnanswered >= 0 ? firstUnanswered : 0);
      setIsEvaSpeaking(false);
    }
  }, [activeSession?.id]);

  useEffect(() => {
    if (!activeSession || activeSession.completedAt) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession?.id, activeSession?.completedAt]);

  const handleStartTest = async (
    type: 'mini' | 'full' | 'al_drill',
    linkedDayItem?: DayScheduleItem
  ) => {
    setStartingType(type);
    setStartError(null);
    stopSpeaking();
    setIsEvaSpeaking(false);

    try {
      const questions = await generateMockTestQuestions(
        apiKey,
        type,
        persona,
        survey,
        linkedDayItem?.promptRequirement
      );
      const durationLimitSec =
        type === 'full' ? 40 * 60 : type === 'mini' ? 20 * 60 : 15 * 60;
      const newSession: MockTestSession = {
        id: `mock-${Date.now()}`,
        type,
        linkedDay: linkedDayItem?.day,
        createdAt: new Date().toISOString(),
        durationLimitSec,
        elapsedSec: 0,
        questions,
        answers: {},
      };
      onSaveSession(newSession);
      onSelectSessionId(newSession.id);
      onClearPendingDay();
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Không thể tạo đề Mock Test.');
    } finally {
      setStartingType(null);
    }
  };

  const currentQuestion = activeSession?.questions[currentQIdx];
  const currentAnswer: MockTestAnswer | undefined =
    activeSession && currentQuestion ? activeSession.answers[currentQuestion.id] : undefined;

  const playsUsed = currentAnswer?.playCount || 0;
  const playsRemaining = Math.max(0, 2 - playsUsed);

  const handlePlayQuestionAudio = () => {
    if (!activeSession || !currentQuestion || playsRemaining <= 0) return;
    const nextPlayCount = playsUsed + 1;
    const updatedAnswer: MockTestAnswer = currentAnswer
      ? { ...currentAnswer, playCount: nextPlayCount }
      : {
          audioKey: '',
          durationSec: 0,
          mimeType: '',
          recordedAt: '',
          playCount: nextPlayCount,
        };

    onSaveSession({
      ...activeSession,
      elapsedSec: activeSession.durationLimitSec - remainingSec,
      answers: {
        ...activeSession.answers,
        [currentQuestion.id]: updatedAnswer,
      },
    });

    speakText(currentQuestion.prompt, {
      rate: ttsRate,
      voiceURI: ttsVoiceURI,
      onStart: () => setIsEvaSpeaking(true),
      onEnd: () => setIsEvaSpeaking(false),
      onError: () => setIsEvaSpeaking(false),
    });
  };

  const handleToggleRecordExam = async () => {
    if (!activeSession || !currentQuestion) return;
    setExamError(null);

    if (isRecording) {
      const result = await stopRecording();
      if (!result) return;
      const audioKey = `mock_${activeSession.id}_${currentQuestion.id}`;
      await saveAudioBlob(audioKey, result.blob, result.mimeType, result.durationSec);

      const updatedAnswer: MockTestAnswer = {
        audioKey,
        durationSec: result.durationSec,
        mimeType: result.mimeType,
        recordedAt: new Date().toISOString(),
        playCount: playsUsed,
      };

      onSaveSession({
        ...activeSession,
        elapsedSec: activeSession.durationLimitSec - remainingSec,
        answers: {
          ...activeSession.answers,
          [currentQuestion.id]: updatedAnswer,
        },
      });
    } else {
      setIsEvaSpeaking(false);
      await startRecording();
    }
  };

  const handleFinishExam = async () => {
    if (!activeSession) return;
    if (isRecording) {
      await handleToggleRecordExam();
    }
    stopSpeaking();
    setIsEvaSpeaking(false);
    const completed: MockTestSession = {
      ...activeSession,
      elapsedSec: activeSession.durationLimitSec - remainingSec,
      completedAt: new Date().toISOString(),
    };
    onSaveSession(completed);
    if (completed.linkedDay) {
      onCompleteDay(completed.linkedDay);
    }
  };

  const gradeSingleQuestion = async (
    session: MockTestSession,
    qId: string
  ): Promise<MockTestSession> => {
    const q = session.questions.find((item) => item.id === qId);
    const ans = session.answers[qId];
    if (!q || !ans?.audioKey) {
      throw new Error('Câu này chưa có file ghi âm.');
    }
    const stored = await getAudioBlob(ans.audioKey);
    if (!stored?.blob) {
      throw new Error('Không tìm thấy dữ liệu âm thanh trong bộ nhớ.');
    }
    const feedback = await evaluateSpeakingAudio(apiKey, {
      audioBlob: stored.blob,
      mimeType: stored.mimeType || ans.mimeType,
      durationSec: ans.durationSec,
      question: q,
      pinnedConnectors: [],
      persona,
    });

    const updated: MockTestSession = {
      ...session,
      answers: {
        ...session.answers,
        [qId]: { ...ans, feedback },
      },
    };
    onSaveSession(updated);
    return updated;
  };

  const handleGradeOne = async (qId: string) => {
    if (!activeSession || gradingQId || batchGrading) return;
    setGradingQId(qId);
    setExamError(null);
    try {
      await gradeSingleQuestion(activeSession, qId);
    } catch (err) {
      setExamError(err instanceof Error ? err.message : 'Chấm câu thất bại.');
    } finally {
      setGradingQId(null);
    }
  };

  const handleBatchGradeAll = async () => {
    if (!activeSession || batchGrading) return;
    const targets = activeSession.questions.filter((q) => {
      const a = activeSession.answers[q.id];
      return Boolean(a?.audioKey) && !a?.feedback;
    });
    if (targets.length === 0) return;

    batchCancelRef.current = false;
    setBatchGrading(true);
    setExamError(null);

    let workingSession = activeSession;
    for (let i = 0; i < targets.length; i++) {
      if (batchCancelRef.current) break;
      const targetQ = targets[i];
      setBatchProgress({ current: i + 1, total: targets.length });
      setGradingQId(targetQ.id);
      try {
        workingSession = await gradeSingleQuestion(workingSession, targetQ.id);
      } catch (err) {
        setExamError(
          `Dừng ở câu ${targetQ.id}: ${err instanceof Error ? err.message : 'Lỗi Gemini AI'}`
        );
        break;
      }
    }

    setGradingQId(null);
    setBatchGrading(false);
    setBatchProgress(null);
  };

  const completedMockCount = useMemo(
    () => sessions.filter((s) => Boolean(s.completedAt)).length,
    [sessions]
  );

  // LOBBY VIEW — EDITORIAL BROADCAST STUDIO
  if (!activeSession) {
    const examDateObj = new Date(survey.examDateIso);
    const examDateDisplay = Number.isNaN(examDateObj.getTime())
      ? '18/12/2026'
      : examDateObj.toLocaleDateString('vi-VN');
    const isSafeStrategy = survey.workStatus === 'none' && survey.studentStatus !== 'yes';

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start pb-8">
        <div className="lg:col-span-7 space-y-5 min-w-0">
          {pendingStartDayItem && (
            <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 space-y-2.5">
              <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                Sẵn sàng cho Ngày {pendingStartDayItem.day}: {pendingStartDayItem.title}
              </p>
              <button
                type="button"
                disabled={startingType !== null}
                onClick={() =>
                  void handleStartTest(
                    pendingStartDayItem.mode === 'mini_mock' ? 'mini' : 'full',
                    pendingStartDayItem
                  )
                }
                className="w-full py-3 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold flex items-center justify-center gap-2"
              >
                {startingType ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                Bắt đầu ngay
              </button>
            </div>
          )}

          {/* 1. Typographic Sprint Header & Primary Launch */}
          <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-4 border-b border-[#E6E3DB] dark:border-[#2A2A27]">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D94826] dark:text-[#EF5B3A]">
                  OPIc AL · Nước rút
                </p>
                <h1 className="text-xl font-bold tracking-tight text-[#141413] dark:text-[#F3F2EC] mt-1">
                  Phòng Thi Thử Chuẩn ACTFL
                </h1>
                <p className="text-xs text-[#6B6963] dark:text-[#9B9991] mt-1">
                  Ngày thi {examDateDisplay} · Đã hoàn thành {completedMockCount} đề
                </p>
              </div>
              <div className="sm:text-right shrink-0 flex sm:block items-baseline gap-2">
                <p className="font-mono text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F3F2EC] leading-none">
                  {countdown.passed ? 'Hôm nay' : `${countdown.days}d ${countdown.hours}h`}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991] sm:mt-1">
                  còn lại
                </p>
              </div>
            </div>

            {startError && (
              <p className="text-xs bg-[#D94826]/10 border border-[#D94826]/30 text-[#D94826] dark:text-[#EF5B3A] p-3 rounded-xl">
                {startError}
              </p>
            )}

            {/* Primary CTA */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={startingType !== null}
                onClick={() => void handleStartTest('full')}
                className="w-full py-3.5 px-4 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] text-[#F7F6F2] dark:text-[#141413] disabled:opacity-50 transition-colors flex items-center justify-between gap-3"
              >
                <div className="text-left min-w-0">
                  <span className="text-sm font-bold block">
                    {startingType === 'full' ? 'Đang soạn đề 15 câu...' : 'Bắt đầu Full Mock Test (15 câu)'}
                  </span>
                  <span className="text-[11px] opacity-75 block mt-0.5 font-mono truncate">
                    40:00 · Intro + 2 Survey + 1 Bất ngờ + RP + Q14–15
                  </span>
                </div>
                {startingType === 'full' ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin shrink-0" />
                ) : (
                  <ArrowRight className="w-4.5 h-4.5 shrink-0" />
                )}
              </button>

              {/* Secondary Drills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={startingType !== null}
                  onClick={() => void handleStartTest('al_drill')}
                  className="p-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#141413] dark:hover:border-[#F3F2EC] text-left transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                      Drill Chốt AL
                    </span>
                    {startingType === 'al_drill' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  </div>
                  <p className="text-[11px] font-mono text-[#6B6963] dark:text-[#9B9991] mt-1">
                    5 câu Q11–15 · 15:00
                  </p>
                </button>

                <button
                  type="button"
                  disabled={startingType !== null}
                  onClick={() => void handleStartTest('mini')}
                  className="p-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#141413] dark:hover:border-[#F3F2EC] text-left transition-colors disabled:opacity-50"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                      Mini Mock
                    </span>
                    {startingType === 'mini' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  </div>
                  <p className="text-[11px] font-mono text-[#6B6963] dark:text-[#9B9991] mt-1">
                    8 câu tổng hợp · 20:00
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* 3. Past Mock Sessions */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                Lịch sử thi thử ({sessions.length})
              </h3>
            </div>

            {sessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D6D3C9] dark:border-[#2A2A27] p-5 text-center">
                <p className="text-xs text-[#6B6963] dark:text-[#9B9991]">
                  Chưa có bài thi thử nào. Bấm <b>Bắt đầu Full Mock Test</b> để vào phòng thi mô phỏng.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] divide-y divide-[#E6E3DB] dark:divide-[#2A2A27] overflow-hidden">
                {sessions.map((s) => {
                  const answeredCount = s.questions.filter((q) => Boolean(s.answers[q.id]?.audioKey)).length;
                  const gradedList = s.questions
                    .map((q) => s.answers[q.id]?.feedback?.estimated_level)
                    .filter((lvl): lvl is EstimatedLevel => Boolean(lvl));
                  const avgBand =
                    gradedList.length > 0
                      ? scoreToLevel(
                          gradedList.reduce((acc, l) => acc + LEVEL_SCORE_ORDER[l], 0) /
                            gradedList.length
                        )
                      : null;

                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSessionId(s.id)}
                      className="w-full text-left p-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                            {s.type === 'full'
                              ? 'Full Mock · 15 câu'
                              : s.type === 'al_drill'
                              ? 'Drill Q11–15 · 5 câu'
                              : 'Mini Mock · 8 câu'}
                          </span>
                          {avgBand && (
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${getLevelBadgeClasses(
                                avgBand
                              )}`}
                            >
                              {avgBand}
                            </span>
                          )}
                          <span className="text-[11px] text-[#6B6963] dark:text-[#9B9991]">
                            {s.completedAt ? 'Đã nộp' : 'Đang dở'}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#6B6963] dark:text-[#9B9991] mt-1">
                          {new Date(s.createdAt).toLocaleDateString('vi-VN')} · Thu {answeredCount}/
                          {s.questions.length} · Chấm {gradedList.length}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#6B6963] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* 2. Background Survey Card (Sticky Sidebar on Desktop) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-8 min-w-0">
          <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                  Background Survey · Level {survey.selfAssessmentLevel}
                </p>
                <h2 className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC] mt-0.5">
                  {isSafeStrategy
                    ? 'Chiến thuật An toàn (Né Công việc & Học tập)'
                    : 'Hồ sơ Survey tùy chỉnh'}
                </h2>
              </div>

              <button
                type="button"
                onClick={onOpenSurvey}
                className="shrink-0 px-3 py-1.5 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#141413] dark:hover:border-[#F3F2EC] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] inline-flex items-center gap-1.5 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Chỉnh sửa
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {survey.selectedTopics.slice(0, 10).map((id) => {
                const item = ALL_SURVEY_TOPICS_MAP[id];
                if (!item) return null;
                return (
                  <span
                    key={id}
                    className="px-2 py-0.5 rounded-md bg-[#F7F6F2] dark:bg-[#232320] text-[11px] font-medium text-[#141413] dark:text-[#E5E3DB]"
                  >
                    {item.label_vi}
                  </span>
                );
              })}
              {survey.selectedTopics.length > 10 && (
                <button
                  type="button"
                  onClick={onOpenSurvey}
                  className="px-2 py-0.5 rounded-md border border-[#E6E3DB] dark:border-[#2A2A27] text-[11px] font-semibold text-[#6B6963] dark:text-[#9B9991]"
                >
                  +{survey.selectedTopics.length - 10} mục khác
                </button>
              )}
            </div>

            <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] leading-relaxed">
              Q2–Q7 hỏi trong {survey.selectedTopics.length} mục đã chọn · Q8–Q10 chủ đề bất ngờ ngoài Survey · Q11–13 Role Play · Q14–15 Discussion AL.
            </p>
          </section>
        </aside>
      </div>
    );
  }

  // ACTIVE EXAM VIEW — VOICE MEMOS / REAL OPIC BOOTH
  if (!activeSession.completedAt && currentQuestion) {
    const speakSec = isRecording ? elapsedSec : currentAnswer?.durationSec || 0;
    const speakTimer = getSmartTimerStatus(speakSec);
    const hasRecordedCurrent = Boolean(currentAnswer?.audioKey);
    const sweetProgressPct = Math.min(100, Math.round((speakSec / 120) * 100));
    const phaseLabel = getMockPhaseLabel(currentQIdx, activeSession.type);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start pb-8">
        {/* Minimal Studio Header */}
        <div className="lg:col-span-12 rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                {phaseLabel}
              </p>
              <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC] font-mono">
                Câu {String(currentQIdx + 1).padStart(2, '0')} /{' '}
                {String(activeSession.questions.length).padStart(2, '0')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-lg font-mono font-bold text-xs flex items-center gap-1.5 border ${
                  remainingSec < 300
                    ? 'border-[#D94826] bg-[#D94826]/10 text-[#D94826]'
                    : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#141413] dark:text-[#F3F2EC]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatTimeMMSS(remainingSec)}
              </span>
              <button
                type="button"
                onClick={() => void handleFinishExam()}
                className="px-3 py-1.5 rounded-lg bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold"
              >
                Nộp bài
              </button>
            </div>
          </div>

          {/* Slim 15-Segment Progress Track */}
          <div className="flex gap-1">
            {activeSession.questions.map((q, idx) => {
              const done = Boolean(activeSession.answers[q.id]?.audioKey);
              const active = idx === currentQIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={isRecording}
                  onClick={() => {
                    stopSpeaking();
                    setIsEvaSpeaking(false);
                    setCurrentQIdx(idx);
                  }}
                  aria-label={`Câu ${idx + 1}`}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    active
                      ? 'bg-[#D94826] dark:bg-[#EF5B3A]'
                      : done
                      ? 'bg-[#15803D] dark:bg-emerald-500'
                      : 'bg-[#E6E3DB] dark:bg-[#2A2A27]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Examiner Eva Playback Module */}
        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold flex items-center justify-center shrink-0">
                  Eva
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC] truncate">
                    Examiner Eva · {currentQuestion.category}
                  </p>
                  <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] truncate">
                    {isEvaSpeaking ? 'Đang phát câu hỏi...' : 'Đề bài được ẩn như phòng thi thật'}
                  </p>
                </div>
              </div>

              {/* Minimal Monochrome Waveform */}
              <div className="h-6 flex items-center gap-1 shrink-0">
                {[0.1, 0.25, 0.4, 0.15, 0.35, 0.2, 0.3].map((delay, idx) => (
                  <span
                    key={idx}
                    className={`w-0.5 rounded-full transition-all ${
                      isEvaSpeaking
                        ? 'h-5 bg-[#D94826] dark:bg-[#EF5B3A] eva-bar'
                        : 'h-1.5 bg-[#D6D3C9] dark:bg-[#3A3A36]'
                    }`}
                    style={isEvaSpeaking ? { animationDelay: `${delay}s` } : undefined}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={playsRemaining <= 0 || isRecording}
              onClick={handlePlayQuestionAudio}
              className="w-full py-2.5 px-4 rounded-xl border border-[#141413] dark:border-[#F3F2EC] hover:bg-[#141413] hover:text-[#F7F6F2] dark:hover:bg-[#F3F2EC] dark:hover:text-[#141413] disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-current text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              {playsRemaining > 0
                ? `Nghe câu hỏi (Còn ${playsRemaining}/2 lượt)`
                : 'Đã hết 2 lượt nghe'}
            </button>

            <div className="hidden lg:block pt-3 border-t border-[#E6E3DB] dark:border-[#2A2A27] text-[11px] text-[#6B6963] dark:text-[#9B9991] space-y-1">
              <p className="font-semibold text-[#141413] dark:text-[#F3F2EC]">
                Quy tắc phòng thi OPIc chuẩn:
              </p>
              <p>• Tối đa 2 lượt nghe câu hỏi cho mỗi câu.</p>
              <p>• Trả lời trong vùng 01:15 – 01:45 để giữ nhịp AL.</p>
            </div>
          </div>
        </div>

        {/* Hardware Broadcast Record Console */}
        <div className="lg:col-span-7 min-w-0 rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-5 sm:p-6 space-y-5 text-center">
          <div className="space-y-1.5">
            <p className="text-4xl font-mono font-bold tracking-tight text-[#141413] dark:text-[#F3F2EC]">
              {formatTimeMMSS(speakSec)}
            </p>
            <p className="text-xs font-semibold text-[#6B6963] dark:text-[#9B9991]">
              {isRecording || hasRecordedCurrent ? speakTimer.label : 'Mục tiêu AL: 01:15 – 01:45'}
            </p>

            {/* Sweet-Spot Track */}
            <div className="pt-2 space-y-1">
              <div className="relative h-1.5 rounded-full bg-[#E6E3DB] dark:bg-[#2A2A27] overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 bg-[#15803D]/25"
                  style={{ left: '62.5%', width: '25%' }}
                />
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    speakTimer.zone === 'long'
                      ? 'bg-[#D94826]'
                      : speakTimer.zone === 'sweet' || speakTimer.zone === 'wrap'
                      ? 'bg-[#15803D]'
                      : 'bg-[#141413] dark:bg-[#F3F2EC]'
                  }`}
                  style={{ width: `${sweetProgressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#6B6963] font-mono">
                <span>0:00</span>
                <span>1:15</span>
                <span>1:45</span>
                <span>2:00</span>
              </div>
            </div>
          </div>

          {/* Iconic Circular Hardware Record / Stop Button */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => void handleToggleRecordExam()}
              aria-label={isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
              className="w-18 h-18 rounded-full border-2 border-[#141413] dark:border-[#F3F2EC] p-1.5 flex items-center justify-center transition-transform active:scale-95"
            >
              {isRecording ? (
                <span className="w-7 h-7 rounded-md bg-[#D94826] dark:bg-[#EF5B3A]" />
              ) : (
                <span className="w-full h-full rounded-full bg-[#D94826] dark:bg-[#EF5B3A] flex items-center justify-center text-white">
                  <Mic className="w-6 h-6" />
                </span>
              )}
            </button>
            <span className="text-xs font-semibold text-[#6B6963] dark:text-[#9B9991]">
              {isRecording
                ? 'Đang thu âm · Chạm để dừng & lưu'
                : hasRecordedCurrent
                ? 'Chạm để ghi âm lại câu này'
                : 'Chạm để bắt đầu trả lời'}
            </span>
          </div>

          {recError && <p className="text-xs text-[#D94826]">{recError}</p>}

          {isRecording && (
            <div className="text-left">
              <VoiceCoachMonitor
                isRecording={true}
                liveTelemetry={liveTelemetry}
                compact={true}
              />
            </div>
          )}

          {hasRecordedCurrent && !isRecording && (
            <p className="text-xs font-semibold text-[#15803D] dark:text-emerald-400">
              Đã lưu câu {currentQIdx + 1} ({formatTimeMMSS(currentAnswer?.durationSec || 0)})
            </p>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="lg:col-span-12 grid grid-cols-2 gap-2.5 lg:max-w-md lg:ml-auto lg:w-full">
          <button
            type="button"
            disabled={currentQIdx === 0 || isRecording}
            onClick={() => {
              stopSpeaking();
              setIsEvaSpeaking(false);
              setCurrentQIdx((i) => Math.max(0, i - 1));
            }}
            className="py-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-xs font-bold disabled:opacity-35"
          >
            ← Câu trước
          </button>

          {currentQIdx < activeSession.questions.length - 1 ? (
            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                stopSpeaking();
                setIsEvaSpeaking(false);
                setCurrentQIdx((i) => Math.min(activeSession.questions.length - 1, i + 1));
              }}
              className="py-3 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold disabled:opacity-35"
            >
              Câu tiếp theo →
            </button>
          ) : (
            <button
              type="button"
              disabled={isRecording}
              onClick={() => void handleFinishExam()}
              className="py-3 rounded-xl bg-[#15803D] text-white text-xs font-bold"
            >
              Hoàn tất & Nộp bài
            </button>
          )}
        </div>
      </div>
    );
  }

  // POST-TEST REVIEW VIEW
  const answeredCount = activeSession.questions.filter(
    (q) => Boolean(activeSession.answers[q.id]?.audioKey)
  ).length;
  const ungradedAnsweredCount = activeSession.questions.filter(
    (q) => Boolean(activeSession.answers[q.id]?.audioKey) && !activeSession.answers[q.id]?.feedback
  ).length;

  const gradedFeedbacks = activeSession.questions
    .map((q) => activeSession.answers[q.id]?.feedback)
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const overallBand: EstimatedLevel | null =
    gradedFeedbacks.length > 0
      ? scoreToLevel(
          gradedFeedbacks.reduce((acc, f) => acc + LEVEL_SCORE_ORDER[f.estimated_level], 0) /
            gradedFeedbacks.length
        )
      : null;

  const alCount = gradedFeedbacks.filter((f) => f.estimated_level === 'AL').length;
  const ihCount = gradedFeedbacks.filter((f) => f.estimated_level === 'IH').length;

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectSessionId(null)}
          className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC] hover:underline"
        >
          ← Quay lại phòng thi thử
        </button>
        <span className="text-[11px] font-mono text-[#6B6963]">
          {new Date(activeSession.createdAt).toLocaleDateString('vi-VN')}
        </span>
      </div>

      {/* Editorial Scorecard */}
      <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC]">
              {activeSession.type === 'full'
                ? 'Kết quả Full Mock (15 câu)'
                : activeSession.type === 'al_drill'
                ? 'Kết quả Drill Q11–15 (5 câu)'
                : 'Kết quả Mini Mock (8 câu)'}
            </h3>
            <p className="text-xs font-mono text-[#6B6963] dark:text-[#9B9991] mt-0.5">
              Đã thu {answeredCount}/{activeSession.questions.length} · Thời gian{' '}
              {formatTimeMMSS(activeSession.elapsedSec)}
            </p>
          </div>
          {overallBand && (
            <div className="text-right shrink-0">
              <span className="text-[10px] uppercase tracking-wider text-[#6B6963] block">
                Band ước tính
              </span>
              <span
                className={`inline-block mt-0.5 px-2.5 py-1 rounded-lg font-mono text-sm font-bold ${getLevelBadgeClasses(
                  overallBand
                )}`}
              >
                {overallBand}
              </span>
            </div>
          )}
        </div>

        {gradedFeedbacks.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] p-2">
              <p className="text-sm font-bold text-[#15803D] dark:text-emerald-400">{alCount}</p>
              <p className="text-[10px] font-sans text-[#6B6963]">Đạt AL</p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] p-2">
              <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">{ihCount}</p>
              <p className="text-[10px] font-sans text-[#6B6963]">Mức IH</p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] p-2">
              <p className="text-sm font-bold text-[#D94826]">
                {gradedFeedbacks.length - alCount - ihCount}
              </p>
              <p className="text-[10px] font-sans text-[#6B6963]">Dưới IH</p>
            </div>
          </div>
        )}

        {ungradedAnsweredCount > 0 && (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={batchGrading || gradingQId !== null}
              onClick={() => void handleBatchGradeAll()}
              className="flex-1 py-2.5 px-3 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {batchGrading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang chấm {batchProgress?.current}/{batchProgress?.total}...
                </>
              ) : (
                `Chấm toàn bộ ${ungradedAnsweredCount} câu đã thu`
              )}
            </button>
            {batchGrading && (
              <button
                type="button"
                onClick={() => {
                  batchCancelRef.current = true;
                }}
                className="px-3 py-2.5 rounded-xl bg-[#D94826] text-white text-xs font-bold"
              >
                Dừng
              </button>
            )}
          </div>
        )}

        {examError && (
          <p className="text-xs text-[#D94826] bg-[#D94826]/10 p-2.5 rounded-xl">{examError}</p>
        )}
      </div>

      {/* Per-Question Review List */}
      <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] divide-y divide-[#E6E3DB] dark:divide-[#2A2A27] overflow-hidden">
        {activeSession.questions.map((q, idx) => {
          const ans = activeSession.answers[q.id];
          const isExpanded = expandedQId === q.id;
          const isThisGrading = gradingQId === q.id;

          return (
            <div key={q.id}>
              <button
                type="button"
                onClick={() => setExpandedQId(isExpanded ? null : q.id)}
                className="w-full p-3.5 text-left flex items-center justify-between gap-2 hover:bg-[#F7F6F2]/60 dark:hover:bg-white/[0.02]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#141413] dark:text-[#F3F2EC]">
                      Q{idx + 1}
                    </span>
                    <span className="text-[11px] text-[#6B6963]">{q.category}</span>
                    {ans?.feedback ? (
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${getLevelBadgeClasses(
                          ans.feedback.estimated_level
                        )}`}
                      >
                        {ans.feedback.estimated_level}
                      </span>
                    ) : ans?.audioKey ? (
                      <span className="text-[10px] font-mono text-[#6B6963]">
                        {formatTimeMMSS(ans.durationSec)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#D94826] inline-flex items-center gap-0.5">
                        <XCircle className="w-3 h-3" /> Bỏ trống
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#6B6963] dark:text-[#9B9991] truncate mt-1">
                    {q.prompt}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-[#6B6963] shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#6B6963] shrink-0" />
                )}
              </button>

              {isExpanded && (
                <div className="px-3.5 pb-4 pt-2 border-t border-[#E6E3DB] dark:border-[#2A2A27] space-y-3 bg-[#F7F6F2]/50 dark:bg-black/20">
                  <div className="p-3 rounded-xl bg-white dark:bg-[#171715] border border-[#E6E3DB] dark:border-[#2A2A27] text-xs leading-relaxed text-[#141413] dark:text-[#F3F2EC] flex items-start justify-between gap-2">
                    <span>{q.prompt}</span>
                    <button
                      type="button"
                      onClick={() => speakText(q.prompt, { rate: ttsRate, voiceURI: ttsVoiceURI })}
                      className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] flex items-center justify-center shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {ans?.audioKey ? (
                    <>
                      <AudioPlayerBar
                        audioKey={ans.audioKey}
                        label={`Bản thu câu ${idx + 1} (${formatTimeMMSS(ans.durationSec)})`}
                      />
                      {!ans.feedback && (
                        <button
                          type="button"
                          disabled={isThisGrading || batchGrading}
                          onClick={() => void handleGradeOne(q.id)}
                          className="w-full py-2.5 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] disabled:opacity-50 text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          {isThisGrading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Đang chấm câu {idx + 1}...
                            </>
                          ) : (
                            `Chấm điểm câu ${idx + 1} (Gemini)`
                          )}
                        </button>
                      )}
                      {ans.feedback && (
                        <FeedbackCard
                          feedback={ans.feedback}
                          ttsRate={ttsRate}
                          ttsVoiceURI={ttsVoiceURI}
                        />
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#6B6963]">Không có bản thu cho câu hỏi này.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
