import React, { useState } from 'react';
import { BookMarked, RotateCcw, X } from 'lucide-react';
import { UniversalStory } from '../types';
import { DEFAULT_UNIVERSAL_STORIES } from '../data/connectors';

interface UniversalStoriesDrawerProps {
  stories: UniversalStory[];
  onUpdateStories: (stories: UniversalStory[]) => void;
  isOpen: boolean;
  onSetOpen: (open: boolean) => void;
}

export const UniversalStoriesDrawer: React.FC<UniversalStoriesDrawerProps> = ({
  stories,
  onUpdateStories,
  isOpen,
  onSetOpen,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    stories[0]?.id || DEFAULT_UNIVERSAL_STORIES[0].id
  );

  const activeStory = stories.find((s) => s.id === selectedId) || stories[0];

  const handleNotesChange = (notes: string) => {
    onUpdateStories(
      stories.map((s) => (s.id === activeStory.id ? { ...s, outlineNotes: notes } : s))
    );
  };

  const handleResetOne = () => {
    const def = DEFAULT_UNIVERSAL_STORIES.find((d) => d.id === activeStory.id);
    if (!def) return;
    onUpdateStories(stories.map((s) => (s.id === activeStory.id ? { ...def } : s)));
  };

  return (
    <>
      {/* Floating Quick-Access Button (Mobile only; Tablet & Desktop use TopBar/Sidebar) */}
      {!isOpen && (
        <div className="md:hidden fixed bottom-[76px] right-4 z-20">
          <button
            type="button"
            onClick={() => onSetOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] text-xs font-semibold border border-black/10 dark:border-white/10 shadow-md hover:opacity-90 active:scale-95 transition-all"
            title="Mở 5 Câu chuyện Vạn năng"
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>5 Stories</span>
          </button>
        </div>
      )}

      {/* Responsive Drawer: Bottom Sheet on Mobile, Right Side-Sheet on Tablet/Desktop */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center md:items-stretch md:justify-end bg-black/55 backdrop-blur-xs">
          <div className="w-full max-h-[88dvh] md:w-full md:max-w-lg md:h-dvh md:max-h-dvh flex flex-col bg-white dark:bg-[#171715] rounded-t-2xl md:rounded-none md:rounded-l-2xl border-t md:border-t-0 md:border-l border-[#E6E3DB] dark:border-[#2A2A27] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E3DB] dark:border-[#2A2A27] shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <BookMarked className="w-4.5 h-4.5 text-[#D94826] dark:text-[#EF5B3A] shrink-0" />
                <h3 className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC] truncate">
                  5 Câu Chuyện Vạn Năng (Universal Stories)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSetOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B6963] hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal / Wrapped Story Tabs */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar md:flex-wrap px-4 py-2.5 border-b border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2]/60 dark:bg-[#0E0E0D]/40 shrink-0">
              {stories.map((story) => {
                const active = story.id === activeStory?.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setSelectedId(story.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                      active
                        ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] border-[#141413] dark:border-[#F3F2EC]'
                        : 'bg-white dark:bg-[#232320] text-[#6B6963] dark:text-[#9B9991] border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#141413]/40'
                    }`}
                  >
                    <span>{story.icon}</span>
                    <span>{story.title.split('(')[0].trim()}</span>
                  </button>
                );
              })}
            </div>

            {activeStory && (
              <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4 pb-safe">
                <div>
                  <h4 className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
                    {activeStory.icon} {activeStory.title}
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeStory.bestForTopics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#141413] dark:text-[#E5E3DB]"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                    Cụm từ ăn điểm AL nên gài vào:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeStory.keyPhrases.map((phrase) => (
                      <span
                        key={phrase}
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#171715] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] border border-[#E6E3DB] dark:border-[#2A2A27]"
                      >
                        {phrase}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#141413] dark:text-[#F3F2EC]">
                      Ghi chú cốt truyện cá nhân (tự động lưu):
                    </label>
                    <button
                      type="button"
                      onClick={handleResetOne}
                      className="text-[11px] font-semibold text-[#6B6963] hover:text-[#D94826] dark:hover:text-[#EF5B3A] inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Mặc định
                    </button>
                  </div>
                  <textarea
                    rows={8}
                    value={activeStory.outlineNotes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#0E0E0D] text-xs leading-relaxed text-[#141413] dark:text-[#F3F2EC] focus:outline-none focus:ring-2 focus:ring-[#D94826]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
