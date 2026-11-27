import React, { useState } from 'react';
import { BookMarked, RotateCcw, Sparkles, X } from 'lucide-react';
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
  const [selectedId, setSelectedId] = useState<string>(stories[0]?.id || DEFAULT_UNIVERSAL_STORIES[0].id);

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
      {/* Floating Quick-Access Button */}
      {!isOpen && (
        <div className="fixed bottom-20 left-0 right-0 z-20 pointer-events-none">
          <div className="max-w-md mx-auto px-4 flex justify-end">
            <button
              type="button"
              onClick={() => onSetOpen(true)}
              className="pointer-events-auto flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold shadow-lg shadow-slate-900/25 dark:shadow-indigo-600/30 hover:scale-[1.02] active:scale-95 transition-transform"
              title="Mở 5 Câu chuyện Vạn năng"
            >
              <BookMarked className="w-4 h-4 text-amber-300" />
              <span>5 Stories</span>
            </button>
          </div>
        </div>
      )}

      {/* Slide-up Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md max-h-[85dvh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <BookMarked className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  5 Câu Chuyện Vạn Năng (Universal Stories)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSetOpen(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal Story Tabs */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              {stories.map((story) => {
                const active = story.id === activeStory?.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setSelectedId(story.id)}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent'
                    }`}
                  >
                    <span>{story.icon}</span>
                    <span>{story.title.split('(')[0].trim()}</span>
                  </button>
                );
              })}
            </div>

            {activeStory && (
              <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-safe">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {activeStory.icon} {activeStory.title}
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {activeStory.bestForTopics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Cụm từ ăn điểm AL nên gài vào:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeStory.keyPhrases.map((phrase) => (
                      <span
                        key={phrase}
                        className="px-2 py-1 rounded-lg bg-white/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-amber-500/20"
                      >
                        {phrase}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Ghi chú cốt truyện cá nhân của bạn (tự động lưu):
                    </label>
                    <button
                      type="button"
                      onClick={handleResetOne}
                      className="text-[11px] text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Mặc định
                    </button>
                  </div>
                  <textarea
                    rows={7}
                    value={activeStory.outlineNotes}
                    onChange={(e) => handleNotesChange(e.target.value)}
                    className="w-full p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
