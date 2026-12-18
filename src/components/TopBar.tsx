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

interface TopBarProps {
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
  onOpenStories: () => void;
  onOpenStudyTimer: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onGoToRoadmap: () => void;
}

const TABLET_NAV_ITEMS: Array<{
  id: MainTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'mock', label: 'Thi thử', icon: Award },
  { id: 'samples', label: 'Bài mẫu', icon: BookOpen },
  { id: 'flashcards', label: 'Từ vựng', icon: Layers },
  { id: 'practice', label: 'Luyện lẻ', icon: Mic },
  { id: 'roadmap', label: 'Tổng ôn', icon: Calendar },
];

export const TopBar: React.FC<TopBarProps> = ({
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
  onOpenStories,
  onOpenStudyTimer,
  onToggleTheme,
  onOpenSettings,
  onGoToRoadmap,
}) => {
  const goalReached = todayMinutes >= targetMinutes;
  const paused = isTimerPaused || isIdlePaused;

  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2]/92 dark:bg-[#0E0E0D]/92 backdrop-blur-md pt-safe">
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between px-3.5 sm:px-6 h-14 gap-2">
        <button
          type="button"
          onClick={onGoToRoadmap}
          className="flex items-center gap-2 text-left min-w-0 flex-1 md:flex-initial group"
          title="Xem tổng ôn lộ trình"
        >
          <div className="w-7 h-7 rounded-lg bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 tracking-tight">
            AL
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#6B6963] dark:text-[#9B9991] leading-none truncate">
              {activeTab === 'mock'
                ? 'OPIc Studio · Thi 18/12'
                : activeTab === 'samples'
                ? 'Kho Bài Mẫu · Nghe nền'
                : `Ngày ${activeDayItem.day}/24 · ${activeDayItem.dateDisplay}`}
            </p>
            <p className="text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] truncate mt-0.5 group-hover:text-[#D94826] dark:group-hover:text-[#EF5B3A] transition-colors">
              {activeTab === 'mock'
                ? 'Mock Test & Survey'
                : activeTab === 'samples'
                ? '3 Đề Full & Form AL'
                : activeDayItem.title}
            </p>
          </div>
        </button>

        {/* Tablet inline navigation (768px - 1023px) */}
        <nav
          className="hidden md:flex items-center gap-0.5 bg-[#ECEAE2]/70 dark:bg-[#171715] p-1 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] shrink-0"
          aria-label="Điều hướng máy tính bảng"
        >
          {TABLET_NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                  active
                    ? 'bg-white dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
                    : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    active ? 'text-[#D94826] dark:text-[#EF5B3A]' : ''
                  }`}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenStories}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] hover:border-[#141413] dark:hover:border-[#F3F2EC] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] transition-colors"
            title="Mở 5 Câu chuyện Vạn năng"
          >
            <BookMarked className="w-3.5 h-3.5 text-[#D94826] dark:text-[#EF5B3A]" />
            <span>5 Stories</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudyTimer}
            className={`px-2 sm:px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold flex items-center gap-1.5 border transition-colors ${
              goalReached
                ? 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D] dark:text-emerald-400'
                : !isInLesson
                ? 'bg-white dark:bg-[#171715] border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963] dark:text-[#9B9991]'
                : paused
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                : 'bg-[#D94826]/10 border-[#D94826]/30 text-[#D94826] dark:text-[#EF5B3A]'
            }`}
            title={
              isInLesson
                ? 'Đang tính giờ học (Bộ đếm 90 phút/ngày)'
                : 'Chưa vào bài học — chỉ tính giờ khi vào từ vựng / luyện nói / thi thử'
            }
          >
            {goalReached ? (
              <Check className="w-3 h-3" />
            ) : isInLesson && paused ? (
              <Pause className="w-3 h-3" />
            ) : (
              <Clock className="w-3 h-3" />
            )}
            <span>
              {todayMinutes}/{targetMinutes}p
            </span>
          </button>

          {!isOnline && (
            <span
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#D94826]"
              title="Đang ngoại tuyến"
            >
              <WifiOff className="w-3.5 h-3.5" />
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6963] dark:text-[#9B9991] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            aria-label="Đổi giao diện Sáng/Tối"
          >
            {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6963] dark:text-[#9B9991] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            aria-label="Cài đặt & Gemini API Key"
          >
            <Settings className="w-4 h-4" />
            {!hasApiKey && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D94826]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
