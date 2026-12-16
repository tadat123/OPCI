import React from 'react';
import { CheckCircle2, Clock, Moon, Pause, Settings, Sun, WifiOff } from 'lucide-react';
import { DayScheduleItem, MainTab, ThemeMode } from '../types';

interface TopBarProps {
  activeDayItem: DayScheduleItem;
  activeTab: MainTab;
  hasApiKey: boolean;
  isOnline: boolean;
  resolvedTheme: 'light' | 'dark';
  themeMode: ThemeMode;
  todayMinutes: number;
  targetMinutes: number;
  isInLesson: boolean;
  isTimerPaused: boolean;
  isIdlePaused: boolean;
  onOpenStudyTimer: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onGoToRoadmap: () => void;
}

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
  onOpenStudyTimer,
  onToggleTheme,
  onOpenSettings,
  onGoToRoadmap,
}) => {
  const goalReached = todayMinutes >= targetMinutes;
  const paused = isTimerPaused || isIdlePaused;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md pt-safe">
      <div className="flex items-center justify-between px-3.5 h-14 gap-2">
        <button
          type="button"
          onClick={onGoToRoadmap}
          className="flex items-center gap-2 text-left min-w-0 group"
          title="Xem lộ trình 24 ngày"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white font-extrabold text-xs flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
            AL
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {activeTab === 'mock' ? 'Nước rút AL' : `Ngày ${activeDayItem.day}/24`}
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                • {activeTab === 'mock' ? 'Thi 18/12' : activeDayItem.dateDisplay}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate max-w-[140px] group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {activeTab === 'mock' ? 'Mock Test & Survey' : activeDayItem.title}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {/* 90-Min Study Counter Pill */}
          <button
            type="button"
            onClick={onOpenStudyTimer}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 border transition-colors ${
              goalReached
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : !isInLesson
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                : paused
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
                : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-700 dark:text-indigo-300'
            }`}
            title={
              isInLesson
                ? 'Đang tính giờ học (Bộ đếm 90 phút/ngày)'
                : 'Chưa vào bài học — chỉ tính giờ khi vào Flashcards / Luyện nói / Thi thử'
            }
          >
            {goalReached ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : !isInLesson ? (
              <Clock className="w-3.5 h-3.5" />
            ) : paused ? (
              <Pause className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5 animate-pulse" />
            )}
            <span className="font-mono">
              {todayMinutes}/{targetMinutes}p
            </span>
          </button>

          {!isOnline && (
            <span
              className="inline-flex items-center gap-1 px-1.5 py-1 rounded-full text-[11px] font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400"
              title="Đang ngoại tuyến"
            >
              <WifiOff className="w-3.5 h-3.5" />
            </span>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Đổi giao diện Sáng/Tối"
          >
            {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Cài đặt & Gemini API Key"
          >
            <Settings className="w-4.5 h-4.5" />
            <span
              className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                hasApiKey ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'
              }`}
            />
          </button>
        </div>
      </div>
    </header>
  );
};
