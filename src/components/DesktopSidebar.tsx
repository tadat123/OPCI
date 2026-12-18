import React from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Layers,
  Mic,
  Moon,
  Pause,
  Settings,
  Sun,
  WifiOff,
} from 'lucide-react';
import { DayScheduleItem, MainTab } from '../types';

interface DesktopSidebarProps {
  activeDayItem: DayScheduleItem;
  activeTab: MainTab;
  hasApiKey: boolean;
  isOnline: boolean;
  resolvedTheme: 'light' | 'dark';
  todayMinutes: number;
  targetMinutes: number;
  isInLesson: boolean;
  isTimerPaused: boolean;
  isIdlePaused: boolean;
  onSelectTab: (tab: MainTab) => void;
  onOpenStudyTimer: () => void;
  onOpenStories: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{
  id: MainTab;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'mock', label: 'Thi thử', desc: 'Mock Test & Survey', icon: Award },
  { id: 'samples', label: 'Bài mẫu', desc: '3 Đề Full & Form AL', icon: BookOpen },
  { id: 'flashcards', label: 'Từ vựng', desc: 'Smart Flashcards', icon: Layers },
  { id: 'practice', label: 'Luyện lẻ', desc: 'Outline & Speaking', icon: Mic },
  { id: 'roadmap', label: 'Tổng ôn', desc: 'Lộ trình 24 ngày', icon: Calendar },
];

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeDayItem,
  activeTab,
  hasApiKey,
  isOnline,
  resolvedTheme,
  todayMinutes,
  targetMinutes,
  isInLesson,
  isTimerPaused,
  isIdlePaused,
  onSelectTab,
  onOpenStudyTimer,
  onOpenStories,
  onToggleTheme,
  onOpenSettings,
}) => {
  const goalReached = todayMinutes >= targetMinutes;
  const paused = isTimerPaused || isIdlePaused;
  const kpiPct = Math.min(100, Math.round((todayMinutes / targetMinutes) * 100));

  return (
    <aside className="hidden lg:flex lg:w-64 xl:w-72 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-dvh border-r border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715]">
      {/* Brand header */}
      <div className="px-5 py-5 border-b border-[#E6E3DB] dark:border-[#2A2A27] flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] font-mono font-bold text-xs flex items-center justify-center shrink-0 tracking-tight">
          AL
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC] truncate leading-tight">
            OPIc AL Studio
          </p>
          <p className="text-[11px] font-mono text-[#6B6963] dark:text-[#9B9991] truncate mt-0.5">
            Thi 18/12 · Ngày {activeDayItem.day}/24
          </p>
        </div>
      </div>

      {/* Primary vertical navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Điều hướng chính">
        {NAV_ITEMS.map(({ id, label, desc, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                active
                  ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                  : 'text-[#6B6963] dark:text-[#9B9991] hover:bg-[#F7F6F2] dark:hover:bg-[#232320] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold leading-tight truncate">{label}</p>
                <p
                  className={`text-[10px] truncate mt-0.5 ${
                    active
                      ? 'text-[#F7F6F2]/75 dark:text-[#141413]/70'
                      : 'text-[#6B6963]/80 dark:text-[#9B9991]/80'
                  }`}
                >
                  {desc}
                </p>
              </div>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF5B3A] shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Study tools block */}
      <div className="px-3 pb-3 space-y-2">
        <button
          type="button"
          onClick={onOpenStudyTimer}
          className="w-full text-left rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] p-3 hover:border-[#141413]/30 dark:hover:border-[#F3F2EC]/30 transition-colors space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#141413] dark:text-[#F3F2EC]">
              {goalReached ? (
                <Check className="w-3.5 h-3.5 text-[#15803D]" />
              ) : isInLesson && paused ? (
                <Pause className="w-3.5 h-3.5 text-amber-600" />
              ) : (
                <Clock
                  className={`w-3.5 h-3.5 ${
                    isInLesson ? 'text-[#D94826] dark:text-[#EF5B3A]' : 'text-[#6B6963]'
                  }`}
                />
              )}
              KPI hôm nay
            </span>
            <span className="font-mono text-xs font-bold text-[#141413] dark:text-[#F3F2EC]">
              {todayMinutes}/{targetMinutes}p
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-[#E6E3DB] dark:bg-[#2A2A27] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                goalReached ? 'bg-[#15803D]' : 'bg-[#D94826] dark:bg-[#EF5B3A]'
              }`}
              style={{ width: `${kpiPct}%` }}
            />
          </div>

          <p className="text-[10px] font-medium text-[#6B6963] dark:text-[#9B9991]">
            {goalReached
              ? 'Đã hoàn thành mục tiêu ngày'
              : !isInLesson
              ? 'Chờ vào bài học'
              : paused
              ? 'Đang tạm dừng'
              : 'Đang tính giờ học'}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenStories}
          className="w-full py-2.5 px-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] hover:border-[#141413] dark:hover:border-[#F3F2EC] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] flex items-center gap-2 transition-colors"
        >
          <BookMarked className="w-4 h-4 text-[#D94826] dark:text-[#EF5B3A] shrink-0" />
          <span className="truncate">5 Câu chuyện vạn năng</span>
        </button>
      </div>

      {/* Footer bar */}
      <div className="px-3 py-3 border-t border-[#E6E3DB] dark:border-[#2A2A27] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="flex-1 py-2 px-2.5 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] hover:bg-[#F7F6F2] dark:hover:bg-[#232320] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] inline-flex items-center justify-center gap-1.5 transition-colors"
          aria-label="Đổi giao diện Sáng/Tối"
        >
          {resolvedTheme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5" />
              <span>Sáng</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" />
              <span>Tối</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="relative flex-1 py-2 px-2.5 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] hover:bg-[#F7F6F2] dark:hover:bg-[#232320] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] inline-flex items-center justify-center gap-1.5 transition-colors"
          aria-label="Cài đặt & Gemini API Key"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Cài đặt</span>
          {!hasApiKey && (
            <span className="w-2 h-2 rounded-full bg-[#D94826] shrink-0" />
          )}
        </button>

        {!isOnline && (
          <span
            className="w-8 h-8 rounded-lg border border-[#D94826]/30 bg-[#D94826]/10 flex items-center justify-center text-[#D94826] shrink-0"
            title="Đang ngoại tuyến"
          >
            <WifiOff className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
    </aside>
  );
};
