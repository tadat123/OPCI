import React from 'react';
import { Award, BookOpen, Calendar, Layers, Mic } from 'lucide-react';
import { MainTab } from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{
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

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2]/95 dark:bg-[#0E0E0D]/95 backdrop-blur-md pb-safe"
      aria-label="Điều hướng di động"
    >
      <div className="w-full grid grid-cols-5 h-15">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition-colors px-0.5 ${
                active
                  ? 'text-[#141413] dark:text-[#F3F2EC]'
                  : 'text-[#6B6963] dark:text-[#8E8B82] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className={`text-[10px] sm:text-[11px] leading-none truncate max-w-full ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
              {active && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#D94826] dark:bg-[#EF5B3A]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
