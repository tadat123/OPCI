import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flame,
  Loader2,
  Mic,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Target,
  Volume2,
  XCircle,
  Zap,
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
    return `AL Discussion Q${index + 1}`;
  }
  if (index <= 3) return 'Survey Combo';
  if (index <= 6) return 'Role Play Q11–13';
  return 'AL Discussion Q15';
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

  // Post-test review states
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

  // Refresh countdown every minute in lobby
  const [countdown, setCountdown] = useState(() => computeCountdownParts(survey.examDateIso));
  useEffect(() => {
    setCountdown(computeCountdownParts(survey.examDateIso));
    const t = window.setInterval(() => {
      setCountdown(computeCountdownParts(survey.examDateIso));
    }, 60_000);
    return () => window.clearInterval(t);
  }, [survey.examDateIso]);

  // Initialize remaining countdown when entering an active exam
  useEffect(() => {
    if (activeSession && !activeSession.completedAt) {
      setRemainingSec(Math.max(0, activeSession.durationLimitSec - activeSession.elapsedSec));
      const firstUnanswered = activeSession.questions.findIndex((q) => !activeSession.answers[q.id]);
      setCurrentQIdx(firstUnanswered >= 0 ? firstUnanswered : 0);
      setIsEvaSpeaking(false);
    }
  }, [activeSession?.id]);

  // Countdown tick during exam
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

  // LOBBY VIEW — 2-DAY SPRINT COMMAND CENTER
  if (!activeSession) {
    const examDateObj = new Date(survey.examDateIso);
    const examDateDisplay = Number.isNaN(examDateObj.getTime())
      ? '18/12/2026'
      : examDateObj.toLocaleDateString('vi-VN');
    const isSafeStrategy = survey.workStatus === 'none' && survey.studentStatus !== 'yes';

    return (
      <div className="space-y-4 pb-8">
        {pendingStartDayItem && (
          <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 space-y-2">
            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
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
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              {startingType ? (
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
              ) : (
                <Play className="w-4.5 h-4.5" />
              )}
              Bắt đầu ngay
            </button>
          </div>
        )}

        {/* Vibrant 2-Day Countdown Hero Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-5 shadow-xl shadow-indigo-600/25 space-y-4">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute -left-8 -bottom-8 w-28 h-28 rounded-full bg-fuchsia-300/20 blur-2xl pointer-events-none" />

          <div className="relative flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[11px] font-extrabold tracking-wide">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                NƯỚC RÚT FINAL SPRINT • AL
              </span>
              <h1 className="text-xl font-black tracking-tight leading-snug">
                Đấu Trường Thi Thử OPIc
              </h1>
              <p className="text-xs text-indigo-100 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Ngày thi: <b>{examDateDisplay}</b> • Đã thi <b>{completedMockCount}</b> đề
              </p>
            </div>

            <div className="shrink-0 rounded-2xl bg-slate-950/30 backdrop-blur-md px-3.5 py-2.5 text-center border border-white/15">
              {countdown.passed ? (
                <p className="text-sm font-black text-emerald-300">Ngày thi!</p>
              ) : (
                <>
                  <p className="text-2xl font-black leading-none">
                    {countdown.days}d {countdown.hours}h
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-100 mt-1">
                    còn lại
                  </p>
                </>
              )}
            </div>
          </div>

          {startError && (
            <p className="relative text-xs bg-rose-950/60 border border-rose-300/40 text-rose-100 p-2.5 rounded-xl">
              {startError}
            </p>
          )}

          {/* Launch Buttons */}
          <div className="relative space-y-2.5 pt-1">
            <button
              type="button"
              disabled={startingType !== null}
              onClick={() => void handleStartTest('full')}
              className="w-full py-3.5 px-4 rounded-2xl bg-white text-indigo-700 hover:bg-indigo-50 disabled:opacity-60 font-extrabold text-sm flex items-center justify-between shadow-lg shadow-slate-950/20 active:scale-[0.99] transition-all"
            >
              <span className="flex items-center gap-2.5 text-left">
                {startingType === 'full' ? (
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600 shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4.5 h-4.5" />
                  </div>
                )}
                <span>
                  <span className="block leading-tight">Full Mock Test Chuẩn Thi Thật</span>
                  <span className="block text-[11px] font-semibold text-indigo-500 mt-0.5">
                    15 Câu (Intro + 2 Survey + 1 Bất ngờ + RP + Q14–15) • 40p
                  </span>
                </span>
              </span>
              <ChevronRight className="w-4.5 h-4.5 shrink-0" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={startingType !== null}
                onClick={() => void handleStartTest('al_drill')}
                className="py-3 px-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 disabled:opacity-60 font-extrabold text-xs flex items-center justify-between gap-1.5 shadow-md active:scale-[0.99] transition-all"
              >
                <span className="text-left">
                  <span className="flex items-center gap-1">
                    {startingType === 'al_drill' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Zap className="w-3.5 h-3.5" />
                    )}
                    Drill Chốt AL
                  </span>
                  <span className="block text-[10px] font-bold opacity-80 mt-0.5">
                    5 Câu Q11–15 • 15p
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                disabled={startingType !== null}
                onClick={() => void handleStartTest('mini')}
                className="py-3 px-3 rounded-2xl bg-white/15 hover:bg-white/20 backdrop-blur-xs text-white disabled:opacity-60 font-bold text-xs flex items-center justify-between gap-1.5 border border-white/20 active:scale-[0.99] transition-all"
              >
                <span className="text-left">
                  <span className="flex items-center gap-1">
                    {startingType === 'mini' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    Mini Mock
                  </span>
                  <span className="block text-[10px] text-indigo-100 mt-0.5">
                    8 Câu • 20 phút
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Active ACTFL OPIc Background Survey Card */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 text-[10px] font-extrabold uppercase tracking-wider">
                  <ClipboardCheck className="w-3 h-3" />
                  Background Survey thật
                </span>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-extrabold">
                  Level {survey.selfAssessmentLevel}
                </span>
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                {isSafeStrategy ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    Chiến thuật An toàn (Né Công việc & Học tập)
                  </>
                ) : (
                  'Hồ sơ Survey Tùy chỉnh (Có Công việc/Học tập)'
                )}
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenSurvey}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-xs font-bold inline-flex items-center gap-1"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Chỉnh Survey
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {survey.selectedTopics.slice(0, 8).map((id) => {
              const item = ALL_SURVEY_TOPICS_MAP[id];
              if (!item) return null;
              return (
                <span
                  key={id}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                >
                  {item.icon} {item.label_vi}
                </span>
              );
            })}
            {survey.selectedTopics.length > 8 && (
              <button
                type="button"
                onClick={onOpenSurvey}
                className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold"
              >
                +{survey.selectedTopics.length - 8} mục nữa
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Đề 15 câu mô phỏng thuật toán OPIc: <b>Q2–Q7</b> hỏi theo các mục bạn tích, <b>Q8–Q10</b> tung 1 cụm bất ngờ ngoài Survey, <b>Q11–13</b> Role Play, <b>Q14–15</b> chốt band AL.
          </p>
        </div>

        {/* Past Mock Sessions */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 px-1">
            Lịch sử bài thi thử ({sessions.length})
          </h3>
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 p-5 text-center space-y-1">
              <Award className="w-8 h-8 text-indigo-400 mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Chưa có bài thi thử nào
              </p>
              <p className="text-[11px] text-slate-500">
                Hãy bấm <b>Full Mock Test</b> hoặc <b>Drill Chốt AL</b> phía trên để làm quen áp lực phòng thi ngay!
              </p>
            </div>
          ) : (
            <div className="space-y-2">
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
                    className="w-full text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 hover:border-indigo-500 transition-all shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                          {s.type === 'full'
                            ? 'Full Mock (15 Qs)'
                            : s.type === 'al_drill'
                            ? 'Drill Chốt AL (5 Qs)'
                            : 'Mini Mock (8 Qs)'}
                        </span>
                        {avgBand && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-md font-extrabold ${getLevelBadgeClasses(
                              avgBand
                            )}`}
                          >
                            TB: {avgBand}
                          </span>
                        )}
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                            s.completedAt
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {s.completedAt ? 'Đã nộp' : 'Đang dở'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {new Date(s.createdAt).toLocaleString('vi-VN')} • Đã thu {answeredCount}/
                        {s.questions.length} • Đã chấm {gradedList.length}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // ACTIVE EXAM VIEW
  if (!activeSession.completedAt && currentQuestion) {
    const speakSec = isRecording ? elapsedSec : currentAnswer?.durationSec || 0;
    const speakTimer = getSmartTimerStatus(speakSec);
    const hasRecordedCurrent = Boolean(currentAnswer?.audioKey);
    const sweetProgressPct = Math.min(100, Math.round((speakSec / 120) * 100));
    const phaseLabel = getMockPhaseLabel(currentQIdx, activeSession.type);

    return (
      <div className="space-y-3.5 pb-8">
        {/* Exam Top Dark Stage Header */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 shadow-lg flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              {activeSession.type === 'full'
                ? 'FULL MOCK • LEVEL ' + survey.selfAssessmentLevel
                : activeSession.type === 'al_drill'
                ? 'AL DECIDER DRILL'
                : 'MINI MOCK'}
            </span>
            <p className="text-sm font-extrabold mt-0.5">
              Câu {currentQIdx + 1}/{activeSession.questions.length}{' '}
              <span className="text-xs font-semibold text-indigo-200">• {phaseLabel}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-3 py-1.5 rounded-xl font-mono font-bold text-sm flex items-center gap-1.5 ${
                remainingSec < 300 ? 'bg-rose-600 animate-pulse' : 'bg-white/12'
              }`}
            >
              <Clock className="w-4 h-4 text-amber-300" />
              {formatTimeMMSS(remainingSec)}
            </span>
            <button
              type="button"
              onClick={() => void handleFinishExam()}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold"
            >
              Nộp bài
            </button>
          </div>
        </div>

        {/* Interactive Question Strip */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5">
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
                className={`shrink-0 w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center border transition-all ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 ring-2 ring-indigo-400/50 scale-105'
                    : done
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Examiner Eva Live Equalizer Stage */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center space-y-4 shadow-sm">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            {isEvaSpeaking && (
              <div className="absolute inset-0 rounded-full bg-indigo-500/25 animate-ping" />
            )}
            <div
              className={`relative w-18 h-18 rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white font-black text-xl flex items-center justify-center shadow-lg transition-transform ${
                isEvaSpeaking ? 'scale-105' : ''
              }`}
            >
              Eva
            </div>
          </div>

          {/* Animated Audio Equalizer Bars */}
          <div className="h-7 flex items-center justify-center gap-1.5">
            {[0.1, 0.25, 0.4, 0.15, 0.35, 0.2, 0.45].map((delay, idx) => (
              <span
                key={idx}
                className={`w-1.5 rounded-full transition-all ${
                  isEvaSpeaking
                    ? 'h-6 bg-indigo-500 eva-bar'
                    : 'h-2 bg-slate-200 dark:bg-slate-800'
                }`}
                style={isEvaSpeaking ? { animationDelay: `${delay}s` } : undefined}
              />
            ))}
          </div>

          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-extrabold uppercase tracking-wider">
              {currentQuestion.category}
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEvaSpeaking
                ? 'Eva đang đọc câu hỏi — Hãy tập trung nghe ý chính!'
                : 'Đề bài được ẩn như phòng thi thật. Bạn có tối đa 2 lượt nghe.'}
            </p>
          </div>

          <button
            type="button"
            disabled={playsRemaining <= 0 || isRecording}
            onClick={handlePlayQuestionAudio}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-800 dark:disabled:to-slate-800 disabled:text-slate-500 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Volume2 className="w-5 h-5" />
            {playsRemaining > 0
              ? `Nghe Eva đọc câu hỏi (Còn ${playsRemaining}/2 lượt)`
              : 'Đã hết 2 lượt nghe câu hỏi này'}
          </button>
        </div>

        {/* Speaking Recorder with Sweet-Spot Meter */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm text-center">
          <div className="space-y-2">
            <p className={`text-4xl font-mono font-black ${speakTimer.ringClass}`}>
              {formatTimeMMSS(speakSec)}
            </p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${speakTimer.badgeClass}`}
            >
              {isRecording || hasRecordedCurrent ? speakTimer.label : 'Mục tiêu AL: 1:15 – 1:45'}
            </span>

            {/* Visual 1:15 - 1:45 Sweet Spot Bar */}
            <div className="pt-1 space-y-1">
              <div className="relative h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 bg-emerald-500/20"
                  style={{ left: '62.5%', width: '25%' }}
                />
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    speakTimer.zone === 'long'
                      ? 'bg-rose-500'
                      : speakTimer.zone === 'sweet' || speakTimer.zone === 'wrap'
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${sweetProgressPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0:00</span>
                <span>1:15 (AL)</span>
                <span>1:45</span>
                <span>2:00</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleToggleRecordExam()}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all active:scale-98 ${
              isRecording
                ? 'bg-gradient-to-r from-rose-600 to-pink-600 text-white animate-pulse shadow-rose-500/25'
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-indigo-500/25'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-4.5 h-4.5 fill-current" />
                Dừng & Lưu câu trả lời
              </>
            ) : (
              <>
                <Mic className="w-4.5 h-4.5" />
                {hasRecordedCurrent ? 'Ghi âm lại câu này' : 'Bắt đầu trả lời'}
              </>
            )}
          </button>

          {recError && <p className="text-xs text-rose-500">{recError}</p>}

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
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Đã lưu audio câu {currentQIdx + 1} ({formatTimeMMSS(currentAnswer?.durationSec || 0)})
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={currentQIdx === 0 || isRecording}
            onClick={() => {
              stopSpeaking();
              setIsEvaSpeaking(false);
              setCurrentQIdx((i) => Math.max(0, i - 1));
            }}
            className="py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40"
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
              className="py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold disabled:opacity-40"
            >
              Câu tiếp theo →
            </button>
          ) : (
            <button
              type="button"
              disabled={isRecording}
              onClick={() => void handleFinishExam()}
              className="py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold"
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
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectSessionId(null)}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          ← Quay lại Đấu trường Thi thử
        </button>
        <span className="text-[11px] text-slate-400">
          {new Date(activeSession.createdAt).toLocaleDateString('vi-VN')}
        </span>
      </div>

      {/* Summary & Overall Band Scorecard */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold">
              Kết quả{' '}
              {activeSession.type === 'full'
                ? 'Full Mock (15 Qs)'
                : activeSession.type === 'al_drill'
                ? 'Drill Chốt AL (5 Qs)'
                : 'Mini Mock (8 Qs)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Đã trả lời: <b>{answeredCount}/{activeSession.questions.length}</b> câu • Thời gian:{' '}
              <b>{formatTimeMMSS(activeSession.elapsedSec)}</b>
            </p>
          </div>
          {overallBand && (
            <div className="text-right shrink-0">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Band ước tính</span>
              <span
                className={`inline-block mt-0.5 px-3 py-1 rounded-xl text-sm font-black ${getLevelBadgeClasses(
                  overallBand
                )}`}
              >
                {overallBand}
              </span>
            </div>
          )}
        </div>

        {gradedFeedbacks.length > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="rounded-xl bg-emerald-500/10 p-2">
              <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">{alCount}</p>
              <p className="text-[10px] text-slate-500">Câu đạt AL</p>
            </div>
            <div className="rounded-xl bg-indigo-500/10 p-2">
              <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">{ihCount}</p>
              <p className="text-[10px] text-slate-500">Câu mức IH</p>
            </div>
            <div className="rounded-xl bg-amber-500/10 p-2">
              <p className="text-sm font-black text-amber-600 dark:text-amber-400">
                {gradedFeedbacks.length - alCount - ihCount}
              </p>
              <p className="text-[10px] text-slate-500">Câu dưới IH</p>
            </div>
          </div>
        )}

        {ungradedAnsweredCount > 0 && (
          <div className="flex gap-2">
            <button
              type="button"
              disabled={batchGrading || gradingQId !== null}
              onClick={() => void handleBatchGradeAll()}
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              {batchGrading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang chấm {batchProgress?.current}/{batchProgress?.total}...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" />
                  Chấm toàn bộ {ungradedAnsweredCount} câu đã thu
                </>
              )}
            </button>
            {batchGrading && (
              <button
                type="button"
                onClick={() => {
                  batchCancelRef.current = true;
                }}
                className="px-3 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Dừng
              </button>
            )}
          </div>
        )}

        {examError && (
          <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 p-2.5 rounded-xl">
            {examError}
          </p>
        )}
      </div>

      {/* Per-Question Review List */}
      <div className="space-y-2.5">
        {activeSession.questions.map((q, idx) => {
          const ans = activeSession.answers[q.id];
          const isExpanded = expandedQId === q.id;
          const isThisGrading = gradingQId === q.id;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedQId(isExpanded ? null : q.id)}
                className="w-full p-3.5 text-left flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      Q{idx + 1}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">{q.category}</span>
                    {ans?.feedback ? (
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold ${getLevelBadgeClasses(
                          ans.feedback.estimated_level
                        )}`}
                      >
                        {ans.feedback.estimated_level}
                      </span>
                    ) : ans?.audioKey ? (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        {formatTimeMMSS(ans.durationSec)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-rose-500 inline-flex items-center gap-0.5">
                        <XCircle className="w-3 h-3" /> Bỏ trống
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 truncate mt-1">
                    {q.prompt}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {isExpanded && (
                <div className="px-3.5 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs leading-relaxed text-slate-800 dark:text-slate-200 flex items-start justify-between gap-2">
                    <span>{q.prompt}</span>
                    <button
                      type="button"
                      onClick={() => speakText(q.prompt, { rate: ttsRate, voiceURI: ttsVoiceURI })}
                      className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0"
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
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          {isThisGrading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Đang chấm câu {idx + 1}...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              Chấm câu này (Gemini)
                            </>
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
                    <p className="text-xs text-slate-400">Không có bản thu cho câu hỏi này.</p>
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
