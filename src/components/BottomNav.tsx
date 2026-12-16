import React from 'react';
import { Award, Calendar, Layers, Mic } from 'lucide-react';
import { MainTab } from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
}

const NAV_ITEMS: Array<{ id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'mock', label: 'Thi thử AL', icon: Award },
  { id: 'flashcards', label: '89+ Từ vựng', icon: Layers },
  { id: 'practice', label: 'Luyện lẻ', icon: Mic },
  { id: 'roadmap', label: 'Tổng ôn', icon: Calendar },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_-8px_30px_rgba(15,23,42,0.08)] pb-safe">
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex flex-col items-center justify-center gap-1 transition-all ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400 scale-[1.03]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div
                  className={`px-3.5 py-1 rounded-full transition-all ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/30'
                      : ''
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <span className={`text-[11px] leading-none ${active ? 'font-extrabold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
