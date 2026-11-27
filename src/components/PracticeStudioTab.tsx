import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Mic,
  Pin,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  AttemptRecord,
  DailyLesson,
  DayScheduleItem,
  MockTestSession,
  PracticeQuestion,
  QuestionWork,
  UserPersona,
} from '../types';
import { AL_CONNECTORS_LIBRARY, EMERGENCY_FILLERS } from '../data/connectors';
import { getAudioBlob, saveAudioBlob } from '../services/audioDb';
import { evaluateSpeakingAudio } from '../services/gemini';
import { speakText, stopSpeaking } from '../services/tts';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useWakeLock } from '../hooks/useWakeLock';
import {
  countWords,
  formatTimeMMSS,
  getLevelBadgeClasses,
  getSmartTimerStatus,
  LEVEL_SCORE_ORDER,
} from '../utils/format';
import { AudioPlayerBar } from './AudioPlayerBar';
import { FeedbackCard } from './FeedbackCard';
import { VoiceCoachMonitor } from './VoiceCoachMonitor';

interface PracticeStudioTabProps {
  activeDayItem: DayScheduleItem;
  lessons: Record<number, DailyLesson>;
  questionWork: Record<string, QuestionWork>;
  mockSessions: MockTestSession[];
  apiKey: string;
  persona: UserPersona;
  ttsRate: number;
  ttsVoiceURI: string;
  isGeneratingDay: number | null;
  generationError: string | null;
  onGenerateDay: (dayItem: DayScheduleItem) => Promise<void>;
  onUpdateQuestionWork: (questionId: string, updater: (prev: QuestionWork) => QuestionWork) => void;
}

interface WeaknessEntry {
  question: PracticeQuestion;
  previousLevel: string;
}

export const PracticeStudioTab: React.FC<PracticeStudioTabProps> = ({
  activeDayItem,
  lessons,
  questionWork,
  mockSessions,
  apiKey,
  persona,
  ttsRate,
  ttsVoiceURI,
  isGeneratingDay,
  generationError,
  onGenerateDay,
  onUpdateQuestionWork,
}) => {
  const [selectedQId, setSelectedQId] = useState<string>('');
  const [hideQuestionText, setHideQuestionText] = useState(false);
  const [outlineCollapsed, setOutlineCollapsed] = useState(false);
  const [activeAttemptSlot, setActiveAttemptSlot] = useState<1 | 2>(1);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const {
    isRecording,
    elapsedSec,
    error: recError,
    liveTelemetry,
    clearError,
    startRecording,
    stopRecording,
  } = useAudioRecorder();
  useWakeLock(isRecording);

  const activeLesson = lessons[activeDayItem.day];

  // Collect worst 5 graded answers for Day 21 Weakness Fixing
  const weaknessEntries: WeaknessEntry[] = useMemo(() => {
    if (activeDayItem.mode !== 'weakness_fix') return [];

    const allQuestionsMap = new Map<string, PracticeQuestion>();
    Object.values(lessons).forEach((l) => l.questions.forEach((q) => allQuestionsMap.set(q.id, q)));
    mockSessions.forEach((s) => s.questions.forEach((q) => allQuestionsMap.set(q.id, q)));

    const candidates: Array<{ question: PracticeQuestion; score: number; level: string }> = [];

    Object.entries(questionWork).forEach(([qId, work]) => {
      const q = allQuestionsMap.get(qId);
      if (!q) return;
      const bestAttempt = work.attempt2?.feedback
        ? work.attempt2
        : work.attempt1?.feedback
        ? work.attempt1
        : undefined;
      if (bestAttempt?.feedback && bestAttempt.feedback.estimated_level !== 'AL') {
        candidates.push({
          question: q,
          score: LEVEL_SCORE_ORDER[bestAttempt.feedback.estimated_level],
          level: bestAttempt.feedback.estimated_level,
        });
      }
    });

    mockSessions.forEach((s) => {
      s.questions.forEach((q) => {
        const ans = s.answers[q.id];
        if (ans?.feedback && ans.feedback.estimated_level !== 'AL') {
          candidates.push({
            question: q,
            score: LEVEL_SCORE_ORDER[ans.feedback.estimated_level],
            level: ans.feedback.estimated_level,
          });
        }
      });
    });

    const sorted = candidates
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((c) => ({ question: c.question, previousLevel: c.level }));

    if (sorted.length > 0) return sorted;

    return (activeLesson?.questions || []).map((q) => ({
      question: q,
      previousLevel: 'Trap Drill',
    }));
  }, [activeDayItem.mode, lessons, mockSessions, questionWork, activeLesson]);

  const questions: PracticeQuestion[] = useMemo(() => {
    if (activeDayItem.mode === 'weakness_fix') {
      return weaknessEntries.map((w) => w.question);
    }
    return activeLesson?.questions || [];
  }, [activeDayItem.mode, weaknessEntries, activeLesson]);

  useEffect(() => {
    if (questions.length > 0 && !questions.some((q) => q.id === selectedQId)) {
      setSelectedQId(questions[0].id);
      setActiveAttemptSlot(1);
      setGradeError(null);
    }
  }, [questions, selectedQId]);

  const currentQuestion = questions.find((q) => q.id === selectedQId) || questions[0];

  const work: QuestionWork = useMemo(() => {
    if (!currentQuestion) return { outline: '', pinnedConnectors: [] };
    return questionWork[currentQuestion.id] || { outline: '', pinnedConnectors: [] };
  }, [currentQuestion, questionWork]);

  const currentAttempt: AttemptRecord | undefined =
    activeAttemptSlot === 1 ? work.attempt1 : work.attempt2;

  const outlineWords = countWords(work.outline);
  const timerStatus = getSmartTimerStatus(isRecording ? elapsedSec : currentAttempt?.durationSec || 0);

  const handleTogglePin = (phrase: string) => {
    if (!currentQuestion) return;
    onUpdateQuestionWork(currentQuestion.id, (prev) => {
      const exists = prev.pinnedConnectors.includes(phrase);
      if (exists) {
        return {
          ...prev,
          pinnedConnectors: prev.pinnedConnectors.filter((p) => p !== phrase),
        };
      }
      if (prev.pinnedConnectors.length >= 3) {
        return {
          ...prev,
          pinnedConnectors: [...prev.pinnedConnectors.slice(1), phrase],
        };
      }
      return {
        ...prev,
        pinnedConnectors: [...prev.pinnedConnectors, phrase],
      };
    });
  };

  const handleToggleRecord = async () => {
    if (!currentQuestion) return;
    clearError();
    setGradeError(null);

    if (isRecording) {
      const result = await stopRecording();
      if (!result) return;
      const audioKey = `practice_${currentQuestion.id}_attempt${activeAttemptSlot}`;
      await saveAudioBlob(audioKey, result.blob, result.mimeType, result.durationSec);

      const newRecord: AttemptRecord = {
        audioKey,
        durationSec: result.durationSec,
        mimeType: result.mimeType,
        recordedAt: new Date().toISOString(),
        speechSnapshot: result.speechSnapshot,
      };

      onUpdateQuestionWork(currentQuestion.id, (prev) => ({
        ...prev,
        ...(activeAttemptSlot === 1 ? { attempt1: newRecord } : { attempt2: newRecord }),
      }));
    } else {
      await startRecording();
    }
  };

  const handleGradeWithGemini = async () => {
    if (!currentQuestion || !currentAttempt || grading) return;
    setGrading(true);
    setGradeError(null);
    stopSpeaking();

    try {
      const stored = await getAudioBlob(currentAttempt.audioKey);
      if (!stored?.blob) {
        throw new Error('Không tìm thấy file ghi âm. Hãy thu âm lại câu trả lời.');
      }

      const feedback = await evaluateSpeakingAudio(apiKey, {
        audioBlob: stored.blob,
        mimeType: stored.mimeType || currentAttempt.mimeType,
        durationSec: currentAttempt.durationSec,
        question: currentQuestion,
        pinnedConnectors: work.pinnedConnectors,
        persona,
      });

      onUpdateQuestionWork(currentQuestion.id, (prev) => ({
        ...prev,
        ...(activeAttemptSlot === 1 && prev.attempt1
          ? { attempt1: { ...prev.attempt1, feedback } }
          : activeAttemptSlot === 2 && prev.attempt2
          ? { attempt2: { ...prev.attempt2, feedback } }
          : {}),
      }));
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Chấm điểm thất bại.');
    } finally {
      setGrading(false);
    }
  };

  if (questions.length === 0) {
    const isGenerating = isGeneratingDay === activeDayItem.day;
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
        {isGenerating ? (
          <div className="space-y-3 py-4 animate-pulse">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
            <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              Đang tạo bộ câu hỏi OPIc cho Ngày {activeDayItem.day}...
            </p>
          </div>
        ) : (
          <>
            <Mic className="w-10 h-10 text-indigo-500 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-bold">
                Ngày {activeDayItem.day}: {activeDayItem.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeDayItem.mode === 'mini_mock' || activeDayItem.mode === 'full_mock'
                  ? 'Ngày này là Mock Test. Hãy chuyển sang tab Thi thử bên dưới.'
                  : 'Chưa có câu hỏi luyện nói cho ngày này. Bấm tạo bài học với Gemini AI trước nhé.'}
              </p>
            </div>
            {generationError && (
              <p className="text-xs text-rose-500 bg-rose-500/10 p-2.5 rounded-xl">
                {generationError}
              </p>
            )}
            {activeDayItem.mode !== 'mini_mock' &&
              activeDayItem.mode !== 'full_mock' &&
              activeDayItem.mode !== 'final_review' && (
                <button
                  type="button"
                  onClick={() => void onGenerateDay(activeDayItem)}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate Lesson with Gemini AI
                </button>
              )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Day 21 Weakness Mode Banner */}
      {activeDayItem.mode === 'weakness_fix' && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="w-4.5 h-4.5 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <p className="font-bold">Chế độ Sửa Lỗi Yếu (Day 21 Weakness Fixing)</p>
            <p className="mt-0.5">
              Hệ thống tự lọc ra các câu dưới mức AL để bạn ghi âm Attempt 2 và nâng điểm.
            </p>
          </div>
        </div>
      )}

      {/* Day 19 Emergency Fillers Cheat Banner */}
      {activeDayItem.hasEmergencyFillers && (
        <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/8 p-3 space-y-1.5 text-xs">
          <p className="font-bold text-indigo-700 dark:text-indigo-300">
            Emergency Fillers (Dùng ngay khi bí ý):
          </p>
          {EMERGENCY_FILLERS.map((ef) => (
            <p key={ef.situation} className="text-[11px] text-slate-700 dark:text-slate-300">
              • <b>{ef.situation}:</b> "{ef.phrases[0]}"
            </p>
          ))}
        </div>
      )}

      {/* Horizontal Question Selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {questions.map((q, idx) => {
          const active = q.id === currentQuestion?.id;
          const qWork = questionWork[q.id];
          const bestBand =
            qWork?.attempt2?.feedback?.estimated_level || qWork?.attempt1?.feedback?.estimated_level;
          const weakBadge = weaknessEntries.find((w) => w.question.id === q.id)?.previousLevel;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                if (isRecording) return;
                setSelectedQId(q.id);
                setActiveAttemptSlot(1);
                setGradeError(null);
              }}
              className={`shrink-0 px-3 py-2 rounded-2xl border text-left transition-all ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold">Q{idx + 1}</span>
                {bestBand && (
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : getLevelBadgeClasses(bestBand)
                    }`}
                  >
                    {bestBand}
                  </span>
                )}
                {!bestBand && weakBadge && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-500 text-[10px] font-bold">
                    {weakBadge}
                  </span>
                )}
              </div>
              <p
                className={`text-[10px] mt-0.5 truncate max-w-[110px] ${
                  active ? 'text-indigo-100' : 'text-slate-400'
                }`}
              >
                {q.category}
              </p>
            </button>
          );
        })}
      </div>

      {currentQuestion && (
        <>
          {/* STEP 1: Question & Outline Lab */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold shrink-0">
                  {currentQuestion.category}
                </span>
                <span className="text-xs font-semibold text-slate-500 truncate">
                  {currentQuestion.topic}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOutlineCollapsed((c) => !c)}
                className="text-xs text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1 shrink-0"
              >
                <span>{outlineCollapsed ? 'Mở Outline' : 'Thu gọn'}</span>
                {outlineCollapsed ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="p-4 space-y-3">
              {/* Question Audio + Hide Text */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakText(currentQuestion.prompt, { rate: ttsRate, voiceURI: ttsVoiceURI })
                  }
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe Eva đọc câu hỏi
                </button>

                <button
                  type="button"
                  onClick={() => setHideQuestionText((h) => !h)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5"
                >
                  {hideQuestionText ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  {hideQuestionText ? 'Hiện đề' : 'Ẩn đề (Luyện nghe)'}
                </button>
              </div>

              <div
                className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-sm leading-relaxed text-slate-800 dark:text-slate-100 transition-all ${
                  hideQuestionText ? 'blur-sm select-none' : ''
                }`}
              >
                {currentQuestion.prompt}
              </div>

              {!outlineCollapsed && (
                <div className="space-y-3 pt-1">
                  {/* Keyword Outline */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Keyword Outline (Gạch đầu dòng ngắn gọn):
                      </label>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          outlineWords > 40
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {outlineWords} / 40 từ
                      </span>
                    </div>

                    <textarea
                      rows={3}
                      value={work.outline}
                      onChange={(e) =>
                        onUpdateQuestionWork(currentQuestion.id, (prev) => ({
                          ...prev,
                          outline: e.target.value,
                        }))
                      }
                      placeholder="• Main point / Setting&#10;• Climax / Detail (past tense verbs!)&#10;• Wrap-up feeling"
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    {outlineWords > 40 && (
                      <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                        <span>
                          Cảnh báo quá 40 từ! Trong OPIc, đọc văn mẫu học thuộc lòng sẽ bị đánh rớt xuống IM2/IH. Hãy rút gọn thành từ khóa.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Pin 3 AL Connectors */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                        Ghim tối đa 3 Từ nối AL ({work.pinnedConnectors.length}/3):
                      </p>
                    </div>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {AL_CONNECTORS_LIBRARY.map((group) => (
                        <div key={group.category} className="space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {group.category}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {group.items.map((item) => {
                              const pinned = work.pinnedConnectors.includes(item.phrase);
                              return (
                                <button
                                  key={item.phrase}
                                  type="button"
                                  onClick={() => handleTogglePin(item.phrase)}
                                  title={item.usage_vi}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                                    pinned
                                      ? 'bg-indigo-600 text-white border-indigo-600'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:border-indigo-400'
                                  }`}
                                >
                                  {item.phrase}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* STEP 2: Speaking Studio & Strict AI Examiner */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 shadow-xs">
            {/* Pinned Connectors Strip */}
            {work.pinnedConnectors.length > 0 && (
              <div className="p-2.5 rounded-xl bg-indigo-500/8 border border-indigo-500/20 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <Pin className="w-3 h-3" />
                  Nhắc mắt khi nói (Connectors đã ghim):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {work.pinnedConnectors.map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 shadow-2xs"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Attempt 1 vs Attempt 2 Switcher */}
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((slot) => {
                const rec = slot === 1 ? work.attempt1 : work.attempt2;
                const active = activeAttemptSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isRecording}
                    onClick={() => {
                      setActiveAttemptSlot(slot);
                      setGradeError(null);
                    }}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span>Attempt {slot}</span>
                    {rec?.feedback ? (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${getLevelBadgeClasses(
                          rec.feedback.estimated_level
                        )}`}
                      >
                        {rec.feedback.estimated_level}
                      </span>
                    ) : rec ? (
                      <span className="text-[11px] font-mono text-slate-400">
                        {formatTimeMMSS(rec.durationSec)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">Trống</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Smart Timer & Record Button */}
            <div className="flex flex-col items-center gap-3 py-2">
              <div className="text-center space-y-1.5">
                <p
                  className={`text-4xl font-mono font-black tracking-tight ${timerStatus.ringClass}`}
                >
                  {formatTimeMMSS(isRecording ? elapsedSec : currentAttempt?.durationSec || 0)}
                </p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${timerStatus.badgeClass}`}
                >
                  {isRecording || currentAttempt ? timerStatus.label : 'Mục tiêu AL: 1:15 – 1:45'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => void handleToggleRecord()}
                className={`w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4.5 h-4.5 fill-current" />
                    Dừng ghi âm (Attempt {activeAttemptSlot})
                  </>
                ) : (
                  <>
                    <Mic className="w-4.5 h-4.5" />
                    {currentAttempt
                      ? `Thu âm lại Attempt ${activeAttemptSlot}`
                      : `Bắt đầu nói (Attempt ${activeAttemptSlot})`}
                  </>
                )}
              </button>

              {recError && <p className="text-xs text-rose-500 text-center">{recError}</p>}
            </div>

            {/* Live Pitch, Rhythm & Heard Transcript Monitor */}
            {(isRecording || currentAttempt?.speechSnapshot) && (
              <VoiceCoachMonitor
                isRecording={isRecording}
                liveTelemetry={liveTelemetry}
                savedSnapshot={currentAttempt?.speechSnapshot}
              />
            )}

            {/* Playback & Grade CTA */}
            {currentAttempt && !isRecording && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <AudioPlayerBar
                  audioKey={currentAttempt.audioKey}
                  label={`Nghe lại Attempt ${activeAttemptSlot} (${formatTimeMMSS(
                    currentAttempt.durationSec
                  )})`}
                />

                <button
                  type="button"
                  onClick={() => void handleGradeWithGemini()}
                  disabled={grading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  {grading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      Giám khảo Gemini đang nghe & soi lỗi...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4.5 h-4.5" />
                      {currentAttempt.feedback
                        ? 'Chấm lại chuẩn AL (Gemini)'
                        : 'Chấm điểm chuẩn AL (Gemini)'}
                    </>
                  )}
                </button>

                {gradeError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 bg-rose-500/10 p-2.5 rounded-xl">
                    {gradeError}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Grading Skeleton */}
          {grading && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
              <div className="h-16 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          )}

          {/* Feedback Result */}
          {currentAttempt?.feedback && !grading && (
            <FeedbackCard
              feedback={currentAttempt.feedback}
              pinnedConnectors={work.pinnedConnectors}
              ttsRate={ttsRate}
              ttsVoiceURI={ttsVoiceURI}
            />
          )}
        </>
      )}
    </div>
  );
};
