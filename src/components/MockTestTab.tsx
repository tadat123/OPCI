import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  Mic,
  Play,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  DayScheduleItem,
  MockTestAnswer,
  MockTestSession,
  UserPersona,
} from '../types';
import { getAudioBlob, saveAudioBlob } from '../services/audioDb';
import { evaluateSpeakingAudio, generateMockTestQuestions } from '../services/gemini';
import { speakText, stopSpeaking } from '../services/tts';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useWakeLock } from '../hooks/useWakeLock';
import {
  formatTimeMMSS,
  getLevelBadgeClasses,
  getSmartTimerStatus,
} from '../utils/format';
import { AudioPlayerBar } from './AudioPlayerBar';
import { FeedbackCard } from './FeedbackCard';
import { VoiceCoachMonitor } from './VoiceCoachMonitor';

interface MockTestTabProps {
  sessions: MockTestSession[];
  activeMockSessionId: string | null;
  pendingStartDayItem: DayScheduleItem | null;
  apiKey: string;
  persona: UserPersona;
  ttsRate: number;
  ttsVoiceURI: string;
  onSaveSession: (session: MockTestSession) => void;
  onSelectSessionId: (id: string | null) => void;
  onClearPendingDay: () => void;
  onCompleteDay: (day: number) => void;
}

export const MockTestTab: React.FC<MockTestTabProps> = ({
  sessions,
  activeMockSessionId,
  pendingStartDayItem,
  apiKey,
  persona,
  ttsRate,
  ttsVoiceURI,
  onSaveSession,
  onSelectSessionId,
  onClearPendingDay,
  onCompleteDay,
}) => {
  const [startingType, setStartingType] = useState<'mini' | 'full' | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(40 * 60);
  const [examError, setExamError] = useState<string | null>(null);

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

  // Initialize remaining countdown when entering an active exam
  useEffect(() => {
    if (activeSession && !activeSession.completedAt) {
      setRemainingSec(Math.max(0, activeSession.durationLimitSec - activeSession.elapsedSec));
      const firstUnanswered = activeSession.questions.findIndex((q) => !activeSession.answers[q.id]);
      setCurrentQIdx(firstUnanswered >= 0 ? firstUnanswered : 0);
    }
  }, [activeSession?.id]);

  // Countdown tick during exam
  useEffect(() => {
    if (!activeSession || activeSession.completedAt) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSession?.id, activeSession?.completedAt]);

  const handleStartTest = async (type: 'mini' | 'full', linkedDayItem?: DayScheduleItem) => {
    setStartingType(type);
    setStartError(null);
    stopSpeaking();

    try {
      const questions = await generateMockTestQuestions(
        apiKey,
        type,
        persona,
        linkedDayItem?.promptRequirement
      );
      const newSession: MockTestSession = {
        id: `mock-${Date.now()}`,
        type,
        linkedDay: linkedDayItem?.day,
        createdAt: new Date().toISOString(),
        durationLimitSec: type === 'mini' ? 20 * 60 : 40 * 60,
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

    speakText(currentQuestion.prompt, { rate: ttsRate, voiceURI: ttsVoiceURI });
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
      await startRecording();
    }
  };

  const handleFinishExam = async () => {
    if (!activeSession) return;
    if (isRecording) {
      await handleToggleRecordExam();
    }
    stopSpeaking();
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

  // LOBBY VIEW
  if (!activeSession) {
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

        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 space-y-4 shadow-md">
          <div className="flex items-center gap-2">
            <Award className="w-6 h-6 text-amber-400" />
            <h2 className="text-lg font-extrabold">Phòng Thi Thử OPIc (Mock Test)</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Mô phỏng áp lực thi thật: ẩn văn bản câu hỏi, chỉ được bấm nghe Eva đọc tối đa{' '}
            <b>2 lần/câu</b>, tự động lưu toàn bộ audio vào IndexedDB trước khi chấm để an toàn khi mạng yếu.
          </p>

          {startError && (
            <p className="text-xs bg-rose-500/20 border border-rose-500/40 text-rose-200 p-2.5 rounded-xl">
              {startError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              disabled={startingType !== null}
              onClick={() => void handleStartTest('full')}
              className="w-full py-3.5 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 font-bold text-sm flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                {startingType === 'full' ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                ) : (
                  <Sparkles className="w-4.5 h-4.5 text-amber-300" />
                )}
                Full Mock Test (15 Câu • 40 phút)
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={startingType !== null}
              onClick={() => void handleStartTest('mini')}
              className="w-full py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/15 disabled:opacity-60 font-bold text-xs flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                {startingType === 'mini' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Clock className="w-4 h-4 text-emerald-300" />
                )}
                Phase 2 Mini Mock (8 Câu • 20 phút)
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Past Mock Sessions */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            Lịch sử bài thi thử ({sessions.length})
          </h3>
          {sessions.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center text-xs text-slate-500">
              Chưa có bài thi thử nào. Hãy bắt đầu bài thi đầu tiên!
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map((s) => {
                const answeredCount = s.questions.filter((q) => Boolean(s.answers[q.id]?.audioKey)).length;
                const gradedCount = s.questions.filter((q) => Boolean(s.answers[q.id]?.feedback)).length;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSessionId(s.id)}
                    className="w-full text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 hover:border-indigo-500 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                          {s.type === 'full' ? 'Full Mock (15 Qs)' : 'Mini Mock (8 Qs)'}
                        </span>
                        {s.linkedDay && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">
                            Day {s.linkedDay}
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
                        {s.questions.length} • Đã chấm {gradedCount}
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
    const speakTimer = getSmartTimerStatus(
      isRecording ? elapsedSec : currentAnswer?.durationSec || 0
    );
    const hasRecordedCurrent = Boolean(currentAnswer?.audioKey);

    return (
      <div className="space-y-4 pb-8">
        {/* Exam Top Status */}
        <div className="rounded-2xl bg-slate-900 text-white p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] text-slate-400 font-semibold">
              {activeSession.type === 'full' ? 'FULL MOCK TEST' : 'MINI MOCK TEST'}
            </p>
            <p className="text-sm font-extrabold">
              Câu {currentQIdx + 1} / {activeSession.questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1.5 rounded-xl font-mono font-bold text-sm flex items-center gap-1.5 ${
                remainingSec < 300 ? 'bg-rose-600 animate-pulse' : 'bg-white/10'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimeMMSS(remainingSec)}
            </span>
            <button
              type="button"
              onClick={() => void handleFinishExam()}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold"
            >
              Nộp bài
            </button>
          </div>
        </div>

        {/* Examiner Eva Audio-Only Box */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-lg flex items-center justify-center mx-auto shadow-md">
            Eva
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {currentQuestion.category}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Văn bản câu hỏi được ẩn để mô phỏng thi thật. Bạn có tối đa 2 lượt nghe.
            </p>
          </div>

          <button
            type="button"
            disabled={playsRemaining <= 0 || isRecording}
            onClick={handlePlayQuestionAudio}
            className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <Volume2 className="w-5 h-5" />
            {playsRemaining > 0
              ? `Nghe câu hỏi (Còn ${playsRemaining}/2 lượt)`
              : 'Đã hết 2 lượt nghe câu hỏi này'}
          </button>
        </div>

        {/* Speaking Recorder */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm text-center">
          <div className="space-y-1">
            <p className={`text-4xl font-mono font-black ${speakTimer.ringClass}`}>
              {formatTimeMMSS(isRecording ? elapsedSec : currentAnswer?.durationSec || 0)}
            </p>
            <span
              className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${speakTimer.badgeClass}`}
            >
              {isRecording || hasRecordedCurrent ? speakTimer.label : 'Chuẩn AL: 1:15 – 1:45'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleToggleRecordExam()}
            className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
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
              setCurrentQIdx((i) => Math.max(0, i - 1));
            }}
            className="py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-40"
          >
            Câu trước
          </button>

          {currentQIdx < activeSession.questions.length - 1 ? (
            <button
              type="button"
              disabled={isRecording}
              onClick={() => {
                stopSpeaking();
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

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onSelectSessionId(null)}
          className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          ← Quay lại danh sách Mock Test
        </button>
        <span className="text-[11px] text-slate-400">
          {new Date(activeSession.createdAt).toLocaleDateString('vi-VN')}
        </span>
      </div>

      {/* Summary & Batch Grading Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold">
              Kết quả {activeSession.type === 'full' ? 'Full Mock (15 Qs)' : 'Mini Mock (8 Qs)'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Đã trả lời: <b>{answeredCount}/{activeSession.questions.length}</b> câu • Thời gian làm bài:{' '}
              <b>{formatTimeMMSS(activeSession.elapsedSec)}</b>
            </p>
          </div>
        </div>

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
                  <Sparkles className="w-4 h-4" />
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
