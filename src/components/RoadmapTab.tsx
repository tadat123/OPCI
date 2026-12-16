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
    <div className="space-y-5 pb-6">
      {/* Top 2-Column Grid on Tablet/Desktop: Countdown Banner + Active Day Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5 items-start">
        {/* Exam Countdown Banner */}
        <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#D94826] dark:text-[#EF5B3A]">
                <Target className="w-3.5 h-3.5" />
                Mục tiêu: OPIc Advanced Low (AL)
              </span>
              <h1 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC] mt-1 leading-snug">
                Lộ trình tổng ôn 24 ngày · Thi 18/12
              </h1>
            </div>
            <div className="text-right shrink-0 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] px-3 py-2">
              <p className="text-xl font-mono font-bold leading-none text-[#141413] dark:text-[#F3F2EC]">
                {daysLeft}
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B6963] mt-0.5">
                ngày
              </p>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B6963] dark:text-[#9B9991]">
              <span>Tiến độ: {completedDays.length}/24 ngày</span>
              <span className="font-mono">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#E6E3DB] dark:bg-[#2A2A27] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#15803D] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Today's 90-Minute KPI Strip */}
          <button
            type="button"
            onClick={onOpenStudyTimer}
            className="w-full text-left rounded-xl bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] p-3 transition-colors space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D94826]" />
                KPI hôm nay: <span className="font-mono">{todayMinutes}/{targetMinutes}p</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-[#171715] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]">
                <BellRing className="w-3 h-3" />
                {hourlyReminderEnabled ? 'Nhắc từng giờ: Bật' : 'Nhắc từng giờ: Tắt'}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E6E3DB] dark:bg-[#2A2A27] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D94826] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((todayMinutes / targetMinutes) * 100))}%` }}
              />
            </div>
          </button>

          {/* Mini Metrics */}
          <div className="grid grid-cols-3 gap-2 pt-1 font-mono">
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] px-2.5 py-2 text-center">
              <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
                {Object.keys(lessons).length}/21
              </p>
              <p className="text-[10px] font-sans text-[#6B6963]">Bài AI tạo</p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] px-2.5 py-2 text-center">
              <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
                {masteredCardIds.length}
              </p>
              <p className="text-[10px] font-sans text-[#6B6963]">Từ đã thuộc</p>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] dark:bg-[#232320] px-2.5 py-2 text-center">
              <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
                {totalGradedCount}
              </p>
              <p className="text-[10px] font-sans text-[#6B6963]">Bài đã chấm</p>
            </div>
          </div>
        </div>

        {/* Active Day Workspace Card */}
        <div className="rounded-2xl border border-[#141413]/20 dark:border-[#F3F2EC]/20 bg-white dark:bg-[#171715] p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#D94826] dark:text-[#EF5B3A] font-mono text-[11px] font-bold">
                  Ngày {activeItem.day} · {activeItem.dateDisplay}
                </span>
                {activeItem.day === todayDayNum && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                    <Flame className="w-3 h-3" />
                    Hôm nay
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC] mt-2">
                {activeItem.title}
              </h2>
              <p className="text-xs text-[#6B6963] dark:text-[#9B9991] mt-0.5">
                {activeItem.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleCompleteDay(activeItem.day)}
              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-colors ${
                isActiveCompleted
                  ? 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D] dark:text-emerald-300'
                  : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963] hover:border-[#141413]'
              }`}
            >
              {isActiveCompleted ? (
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              ) : (
                <Circle className="w-4 h-4" />
              )}
              <span>{isActiveCompleted ? 'Xong' : 'Hoàn thành'}</span>
            </button>
          </div>

          {generationError && (
            <div className="p-2.5 rounded-xl bg-[#D94826]/10 border border-[#D94826]/20 text-xs text-[#D94826]">
              {generationError}
            </div>
          )}

          {/* Mode-specific actions */}
          {(activeItem.mode === 'mini_mock' || activeItem.mode === 'full_mock') && (
            <button
              type="button"
              onClick={() => onStartMockForDay(activeItem)}
              className="w-full py-3 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] text-[#F7F6F2] dark:text-[#141413] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Award className="w-4.5 h-4.5" />
              Vào phòng thi {activeItem.mode === 'mini_mock' ? 'Mini Mock (20 phút)' : 'Full Mock (40 phút)'}
            </button>
          )}

          {activeItem.mode === 'final_review' && (
            <div className="space-y-3 pt-1">
              <div className="p-3 rounded-xl bg-[#15803D]/10 border border-[#15803D]/20 text-xs text-[#141413] dark:text-[#F3F2EC]">
                Ngày cuối trước khi thi: giữ giọng nói thoải mái, KHÔNG học từ mới phức tạp. Hãy lướt lại Từ nối AL, Fillers câu giờ và 5 Câu chuyện vạn năng.
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onOpenStoriesDrawer}
                  className="py-2.5 px-3 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4" />
                  Mở 5 Stories
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('flashcards')}
                  className="py-2.5 px-3 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#141413] dark:text-[#F3F2EC] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Layers className="w-4 h-4" />
                  Ôn từ chưa thuộc
                </button>
              </div>
              <div className="p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6963]">
                  Bảng Từ nối AL Cốt lõi
                </p>
                {AL_CONNECTORS_LIBRARY.map((g) => (
                  <div key={g.category} className="text-xs">
                    <span className="font-bold text-[#D94826] dark:text-[#EF5B3A]">{g.category}: </span>
                    <span className="text-[#141413] dark:text-[#E5E3DB]">
                      {g.items.map((i) => i.phrase).join(' · ')}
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
                <div className="space-y-2.5 p-3 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] animate-pulse">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#141413] dark:text-[#F3F2EC]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#D94826]" />
                    Gemini AI đang soạn 20 Flashcards (Từ cơ bản + Cụm AL) & Bộ câu hỏi...
                  </div>
                  <div className="h-3 bg-[#E6E3DB] dark:bg-[#2A2A27] rounded w-3/4" />
                  <div className="h-3 bg-[#E6E3DB] dark:bg-[#2A2A27] rounded w-1/2" />
                </div>
              ) : !activeLesson ? (
                <button
                  type="button"
                  onClick={() => void onGenerateDay(activeItem)}
                  className="w-full py-3 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] text-[#F7F6F2] dark:text-[#141413] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  Tạo bài học ngày {activeItem.day} (Gemini AI)
                </button>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#6B6963] dark:text-[#9B9991]">
                    <span>
                      Đã tạo: <b className="font-mono text-[#141413] dark:text-[#F3F2EC]">{activeLesson.flashcards.length}</b> flashcards ·{' '}
                      <b className="font-mono text-[#141413] dark:text-[#F3F2EC]">{activeLesson.questions.length}</b> câu hỏi
                    </span>

                    {confirmRegenDay === activeItem.day ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmRegenDay(null);
                            void onGenerateDay(activeItem, true);
                          }}
                          className="px-2 py-1 rounded-lg bg-[#D94826] text-white font-semibold text-[11px]"
                        >
                          Xác nhận tạo mới
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRegenDay(null)}
                          className="px-2 py-1 rounded-lg bg-[#E6E3DB] dark:bg-[#2A2A27] text-[11px]"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRegenDay(activeItem.day)}
                        className="inline-flex items-center gap-1 text-[#6B6963] hover:text-[#D94826] font-medium"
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
                      className="py-2.5 px-3 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Layers className="w-4 h-4" />
                      1. Flashcards
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('practice')}
                      className="py-2.5 px-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold flex items-center justify-center gap-1.5"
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
                    <p key={ef.situation} className="text-[11px] text-[#6B6963] dark:text-[#9B9991]">
                      • <b className="text-[#141413] dark:text-[#F3F2EC]">{ef.situation}:</b> "{ef.phrases[0]}"
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* PWA Install & Device Permissions Banner (when running in browser tab) */}
      {!isStandalone && (
        <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-3.5 sm:p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] flex items-center justify-center shrink-0">
              <Smartphone className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
                Cài App (PWA) & Cấp quyền Micro / Thông báo
              </p>
              <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991]">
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
            className="shrink-0 w-full sm:w-auto px-3.5 py-2 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-bold"
          >
            {canPromptInstall ? 'Cài App' : 'Hướng dẫn'}
          </button>
        </div>
      )}

      {/* 4 Phases Responsive Grid */}
      <div className="space-y-6">
        {groupedPhases.map(({ phase, info, days }) => (
          <section key={phase} className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                {info.title}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${info.colorClass}`}>
                {info.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5 lg:gap-3">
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
                        ? 'border-[#141413] dark:border-[#F3F2EC] bg-white dark:bg-[#171715] ring-1 ring-[#141413] dark:ring-[#F3F2EC]'
                        : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] hover:border-[#141413]/40 dark:hover:border-[#F3F2EC]/40'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompleteDay(item.day);
                      }}
                      className="shrink-0 text-[#6B6963] hover:text-[#15803D] transition-colors"
                      aria-label={`Đánh dấu hoàn thành ngày ${item.day}`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5.5 h-5.5 text-[#15803D]" />
                      ) : (
                        <Circle className="w-5.5 h-5.5" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-mono font-bold text-[#D94826] dark:text-[#EF5B3A]">
                          Day {item.day}
                        </span>
                        <span className="text-[11px] font-mono text-[#6B6963]">({item.dateDisplay})</span>
                        {isToday && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                            Hôm nay
                          </span>
                        )}
                        {hasLesson && (
                          <span className="px-1.5 py-0.2 rounded bg-[#15803D]/15 text-[#15803D] dark:text-emerald-400 text-[10px] font-bold">
                            AI Ready
                          </span>
                        )}
                        {(item.mode === 'mini_mock' || item.mode === 'full_mock') && (
                          <span className="px-1.5 py-0.2 rounded bg-[#D94826]/15 text-[#D94826] dark:text-[#EF5B3A] text-[10px] font-bold">
                            Mock Test
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm font-bold mt-0.5 truncate ${
                          isDone
                            ? 'text-[#6B6963] line-through'
                            : 'text-[#141413] dark:text-[#F3F2EC]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] truncate">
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
