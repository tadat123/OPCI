import React, { useMemo, useState } from 'react';
import {
  Award,
  BellRing,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Layers,
  Loader2,
  Mic,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  DailyLesson,
  DayScheduleItem,
  MainTab,
  QuestionWork,
} from '../types';
import { EXAM_DATE_ISO, PHASE_INFO, SCHEDULE_24_DAYS } from '../data/schedule';
import { AL_CONNECTORS_LIBRARY, EMERGENCY_FILLERS } from '../data/connectors';
import { getDaysUntilExam, getTodayDayNumber } from '../utils/format';

interface RoadmapTabProps {
  activeDay: number;
  completedDays: number[];
  lessons: Record<number, DailyLesson>;
  masteredCardIds: string[];
  questionWork: Record<string, QuestionWork>;
  isGeneratingDay: number | null;
  generationError: string | null;
  todayMinutes: number;
  targetMinutes: number;
  hourlyReminderEnabled: boolean;
  isStandalone: boolean;
  canPromptInstall: boolean;
  onOpenStudyTimer: () => void;
  onOpenPwaSetup: () => void;
  onPromptInstall: () => Promise<boolean>;
  onSelectDay: (day: number) => void;
  onToggleCompleteDay: (day: number) => void;
  onGenerateDay: (dayItem: DayScheduleItem, forceRegenerate?: boolean) => Promise<void>;
  onNavigateTab: (tab: MainTab) => void;
  onStartMockForDay: (dayItem: DayScheduleItem) => void;
  onOpenStoriesDrawer: () => void;
}

export const RoadmapTab: React.FC<RoadmapTabProps> = ({
  activeDay,
  completedDays,
  lessons,
  masteredCardIds,
  questionWork,
  isGeneratingDay,
  generationError,
  todayMinutes,
  targetMinutes,
  hourlyReminderEnabled,
  isStandalone,
  canPromptInstall,
  onOpenStudyTimer,
  onOpenPwaSetup,
  onPromptInstall,
  onSelectDay,
  onToggleCompleteDay,
  onGenerateDay,
  onNavigateTab,
  onStartMockForDay,
  onOpenStoriesDrawer,
}) => {
  const [confirmRegenDay, setConfirmRegenDay] = useState<number | null>(null);

  const daysLeft = useMemo(() => getDaysUntilExam(EXAM_DATE_ISO), []);
  const todayDayNum = useMemo(() => getTodayDayNumber(SCHEDULE_24_DAYS), []);

  const progressPct = Math.round((completedDays.length / 24) * 100);

  const totalGradedCount = useMemo(() => {
    let count = 0;
    Object.values(questionWork).forEach((w) => {
      if (w.attempt1?.feedback) count += 1;
      if (w.attempt2?.feedback) count += 1;
    });
    return count;
  }, [questionWork]);

  const activeItem = SCHEDULE_24_DAYS.find((d) => d.day === activeDay) || SCHEDULE_24_DAYS[0];
  const activeLesson = lessons[activeItem.day];
  const isActiveCompleted = completedDays.includes(activeItem.day);
  const isGeneratingActive = isGeneratingDay === activeItem.day;

  const groupedPhases = useMemo(() => {
    return ([1, 2, 3, 4] as const).map((phase) => ({
      phase,
      info: PHASE_INFO[phase],
      days: SCHEDULE_24_DAYS.filter((d) => d.phase === phase),
    }));
  }, []);

  return (
    <div className="space-y-4 pb-6">
      {/* Exam Countdown Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 text-white p-4 shadow-lg shadow-indigo-600/20 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold tracking-wide">
              <Target className="w-3.5 h-3.5 text-emerald-300" />
              MỤC TIÊU: OPIc ADVANCED LOW (AL)
            </span>
            <h1 className="text-lg font-extrabold mt-1.5 leading-snug">
              24-Day Sprint • Thi ngày 21/12/2026
            </h1>
          </div>
          <div className="text-right shrink-0 bg-white/15 rounded-2xl px-3 py-2 backdrop-blur-xs">
            <p className="text-2xl font-black leading-none">{daysLeft}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-100 mt-0.5">
              ngày còn lại
            </p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-100">
            <span>Tiến độ lộ trình: {completedDays.length}/24 ngày</span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Today's 90-Minute KPI Strip */}
        <button
          type="button"
          onClick={onOpenStudyTimer}
          className="w-full text-left rounded-2xl bg-white/12 hover:bg-white/18 p-3 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              KPI hôm nay: {todayMinutes}/{targetMinutes} phút
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-white/15">
              <BellRing className="w-3 h-3" />
              {hourlyReminderEnabled ? 'Nhắc từng giờ: Bật' : 'Nhắc từng giờ: Tắt'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((todayMinutes / targetMinutes) * 100))}%` }}
            />
          </div>
        </button>

        {/* Mini Metrics */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
            <p className="text-sm font-extrabold">{Object.keys(lessons).length}/21</p>
            <p className="text-[10px] text-indigo-100">Bài AI đã tạo</p>
          </div>
          <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
            <p className="text-sm font-extrabold">{masteredCardIds.length}</p>
            <p className="text-[10px] text-indigo-100">Từ đã thuộc</p>
          </div>
          <div className="rounded-xl bg-white/10 px-2.5 py-2 text-center">
            <p className="text-sm font-extrabold">{totalGradedCount}</p>
            <p className="text-[10px] text-indigo-100">Bài nói đã chấm</p>
          </div>
        </div>
      </div>

      {/* PWA Install & Device Permissions Banner (when running in browser tab) */}
      {!isStandalone && (
        <div className="rounded-2xl border border-indigo-500/25 bg-indigo-500/8 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                Cài App (PWA) & Cấp quyền Micro / Thông báo
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Mở toàn màn hình trên điện thoại & nhận nhắc học
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (canPromptInstall) {
                void onPromptInstall().then((ok) => {
                  if (!ok) onOpenPwaSetup();
                });
              } else {
                onOpenPwaSetup();
              }
            }}
            className="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
          >
            {canPromptInstall ? 'Cài App' : 'Hướng dẫn'}
          </button>
        </div>
      )}

      {/* Active Day Workspace Card */}
      <div className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold">
                Ngày {activeItem.day} • {activeItem.dateDisplay}
              </span>
              {activeItem.day === todayDayNum && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[11px] font-bold">
                  <Flame className="w-3 h-3" />
                  Hôm nay
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
              {activeItem.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeItem.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleCompleteDay(activeItem.day)}
            className={`shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-colors ${
              isActiveCompleted
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {isActiveCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            ) : (
              <Circle className="w-4 h-4" />
            )}
            <span>{isActiveCompleted ? 'Xong' : 'Hoàn thành'}</span>
          </button>
        </div>

        {generationError && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
            {generationError}
          </div>
        )}

        {/* Mode-specific actions */}
        {(activeItem.mode === 'mini_mock' || activeItem.mode === 'full_mock') && (
          <button
            type="button"
            onClick={() => onStartMockForDay(activeItem)}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
          >
            <Award className="w-4.5 h-4.5" />
            Vào phòng thi {activeItem.mode === 'mini_mock' ? 'Mini Mock (20 phút)' : 'Full Mock (40 phút)'}
          </button>
        )}

        {activeItem.mode === 'final_review' && (
          <div className="space-y-3 pt-1">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-200">
              Ngày cuối trước khi thi: giữ giọng nói thoải mái, KHÔNG học từ mới phức tạp. Hãy lướt lại Từ nối AL, Fillers câu giờ và 5 Câu chuyện vạn năng.
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenStoriesDrawer}
                className="py-2.5 px-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" />
                Mở 5 Stories
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('flashcards')}
                className="py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Layers className="w-4 h-4" />
                Ôn từ chưa thuộc
              </button>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Bảng Từ nối AL Cốt lõi
              </p>
              {AL_CONNECTORS_LIBRARY.map((g) => (
                <div key={g.category} className="text-xs">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{g.category}: </span>
                  <span className="text-slate-700 dark:text-slate-300">
                    {g.items.map((i) => i.phrase).join(' • ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeItem.mode === 'standard' ||
          activeItem.mode === 'phase_review' ||
          activeItem.mode === 'weakness_fix') && (
          <>
            {isGeneratingActive ? (
              <div className="space-y-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 animate-pulse">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gemini AI đang soạn 20 Flashcards (Từ cơ bản + Cụm AL) & Bộ câu hỏi...
                </div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
              </div>
            ) : !activeLesson ? (
              <button
                type="button"
                onClick={() => void onGenerateDay(activeItem)}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <Sparkles className="w-4.5 h-4.5" />
                Generate Lesson with Gemini AI
              </button>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Đã tạo: <b>{activeLesson.flashcards.length}</b> flashcards •{' '}
                    <b>{activeLesson.questions.length}</b> câu hỏi
                  </span>

                  {confirmRegenDay === activeItem.day ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmRegenDay(null);
                          void onGenerateDay(activeItem, true);
                        }}
                        className="px-2 py-1 rounded-lg bg-rose-600 text-white font-semibold text-[11px]"
                      >
                        Xác nhận tạo mới
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRegenDay(null)}
                        className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px]"
                      >
                        Hủy
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRegenDay(activeItem.day)}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
                      title="Tạo lại bộ từ vựng và câu hỏi mới"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Tạo lại
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('flashcards')}
                    className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Layers className="w-4 h-4" />
                    1. Flashcards
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('practice')}
                    className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Mic className="w-4 h-4" />
                    2. Luyện nói
                  </button>
                </div>
              </div>
            )}

            {activeItem.mode === 'weakness_fix' && (
              <button
                type="button"
                onClick={() => onNavigateTab('practice')}
                className="w-full py-2.5 px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <ShieldAlert className="w-4 h-4" />
                Mở danh sách 5 câu điểm thấp nhất để sửa lỗi ngay
              </button>
            )}

            {activeItem.hasEmergencyFillers && (
              <div className="p-3 rounded-xl bg-amber-500/8 border border-amber-500/20 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Emergency Fillers (Câu giờ khi bí ý)
                </p>
                {EMERGENCY_FILLERS.map((ef) => (
                  <p key={ef.situation} className="text-[11px] text-slate-700 dark:text-slate-300">
                    • <b>{ef.situation}:</b> "{ef.phrases[0]}"
                  </p>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* 4 Phases Vertical List */}
      <div className="space-y-5">
        {groupedPhases.map(({ phase, info, days }) => (
          <section key={phase} className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {info.title}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${info.colorClass}`}>
                {info.badge}
              </span>
            </div>

            <div className="space-y-2">
              {days.map((item) => {
                const isSelected = item.day === activeDay;
                const isDone = completedDays.includes(item.day);
                const hasLesson = Boolean(lessons[item.day]);
                const isToday = item.day === todayDayNum;

                return (
                  <div
                    key={item.day}
                    onClick={() => onSelectDay(item.day)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onSelectDay(item.day);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompleteDay(item.day);
                      }}
                      className="shrink-0 text-slate-400 hover:text-emerald-500 transition-colors"
                      aria-label={`Đánh dấu hoàn thành ngày ${item.day}`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5.5 h-5.5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5.5 h-5.5" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          Day {item.day}
                        </span>
                        <span className="text-[11px] text-slate-400">({item.dateDisplay})</span>
                        {isToday && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                            Hôm nay
                          </span>
                        )}
                        {hasLesson && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                            AI Ready
                          </span>
                        )}
                        {(item.mode === 'mini_mock' || item.mode === 'full_mock') && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-bold">
                            Mock Test
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm font-bold mt-0.5 truncate ${
                          isDone
                            ? 'text-slate-500 dark:text-slate-400 line-through'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
