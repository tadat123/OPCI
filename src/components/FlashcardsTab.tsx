import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Loader2,
  Mic,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import {
  DailyLesson,
  DayScheduleItem,
  Flashcard,
  FlashcardCategory,
  MainTab,
  UserPersona,
} from '../types';
import { generateExtraExample } from '../services/gemini';
import { speakText } from '../services/tts';

interface FlashcardsTabProps {
  activeDayItem: DayScheduleItem;
  lessons: Record<number, DailyLesson>;
  masteredCardIds: string[];
  starredCardIds: string[];
  apiKey: string;
  persona: UserPersona;
  ttsRate: number;
  ttsVoiceURI: string;
  isGeneratingDay: number | null;
  generationError: string | null;
  onGenerateDay: (dayItem: DayScheduleItem) => Promise<void>;
  onMarkMastered: (cardId: string, mastered: boolean) => void;
  onToggleStar: (cardId: string) => void;
  onAddExtraExample: (day: number, cardId: string, example: string) => void;
  onNavigateTab: (tab: MainTab) => void;
}

type DeckMode = 'today' | 'unmastered';
type CategoryFilter = 'ALL' | FlashcardCategory;

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({
  activeDayItem,
  lessons,
  masteredCardIds,
  starredCardIds,
  apiKey,
  persona,
  ttsRate,
  ttsVoiceURI,
  isGeneratingDay,
  generationError,
  onGenerateDay,
  onMarkMastered,
  onToggleStar,
  onAddExtraExample,
  onNavigateTab,
}) => {
  const [deckMode, setDeckMode] = useState<DeckMode>('today');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [loadingExample, setLoadingExample] = useState(false);
  const [exampleError, setExampleError] = useState<string | null>(null);

  const todayLesson = lessons[activeDayItem.day];

  // Collect cards depending on deckMode and phase review days (Day 6 & Day 19)
  const rawDeckCards: Array<Flashcard & { sourceDay: number }> = useMemo(() => {
    if (deckMode === 'unmastered') {
      const all: Array<Flashcard & { sourceDay: number }> = [];
      Object.values(lessons)
        .sort((a, b) => a.day - b.day)
        .forEach((lesson) => {
          lesson.flashcards.forEach((fc) => {
            if (!masteredCardIds.includes(fc.id)) {
              all.push({ ...fc, sourceDay: lesson.day });
            }
          });
        });
      return all;
    }

    const base: Array<Flashcard & { sourceDay: number }> = (todayLesson?.flashcards || []).map(
      (fc) => ({ ...fc, sourceDay: activeDayItem.day })
    );

    // On Phase Review days (6 & 19), include unmastered cards from that Phase
    if (activeDayItem.mode === 'phase_review') {
      const minDay = activeDayItem.day === 6 ? 1 : 14;
      const maxDay = activeDayItem.day - 1;
      for (let d = minDay; d <= maxDay; d++) {
        const prev = lessons[d];
        if (!prev) continue;
        prev.flashcards.forEach((fc) => {
          if (!masteredCardIds.includes(fc.id) && !base.some((b) => b.id === fc.id)) {
            base.push({ ...fc, sourceDay: d });
          }
        });
      }
    }

    return base;
  }, [deckMode, lessons, masteredCardIds, todayLesson, activeDayItem]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      ALL: rawDeckCards.length,
      'Core Vocab': 0,
      Collocation: 0,
      'Phrasal Verb': 0,
      Idiom: 0,
    };
    rawDeckCards.forEach((c) => {
      counts[c.type] = (counts[c.type] || 0) + 1;
    });
    return counts;
  }, [rawDeckCards]);

  const deckCards = useMemo(() => {
    if (categoryFilter === 'ALL') return rawDeckCards;
    return rawDeckCards.filter((c) => c.type === categoryFilter);
  }, [rawDeckCards, categoryFilter]);

  // Reset active queue when day, mode, or filter changes
  useEffect(() => {
    const initialIds = deckCards
      .filter((c) => deckMode === 'unmastered' || !masteredCardIds.includes(c.id))
      .map((c) => c.id);
    setQueueIds(initialIds.length > 0 ? initialIds : deckCards.map((c) => c.id));
    setFlipped(false);
    setExampleError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDayItem.day, deckMode, categoryFilter, todayLesson?.generatedAt]);

  const currentCard = useMemo(() => {
    if (queueIds.length === 0) return null;
    return deckCards.find((c) => c.id === queueIds[0]) || null;
  }, [queueIds, deckCards]);

  const masteredInDeckCount = useMemo(
    () => deckCards.filter((c) => masteredCardIds.includes(c.id)).length,
    [deckCards, masteredCardIds]
  );

  const handleNotYet = () => {
    if (!currentCard) return;
    setFlipped(false);
    setExampleError(null);
    onMarkMastered(currentCard.id, false);
    setQueueIds((prev) => {
      if (prev.length <= 1) return prev;
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  };

  const handleMastered = () => {
    if (!currentCard) return;
    setFlipped(false);
    setExampleError(null);
    onMarkMastered(currentCard.id, true);
    setQueueIds((prev) => prev.slice(1));
  };

  const handleReviewAllAgain = () => {
    setQueueIds(deckCards.map((c) => c.id));
    setFlipped(false);
  };

  const handleExtraExample = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard || loadingExample) return;
    setLoadingExample(true);
    setExampleError(null);
    try {
      const sentence = await generateExtraExample(apiKey, currentCard, persona);
      onAddExtraExample(currentCard.sourceDay, currentCard.id, sentence);
    } catch (err) {
      setExampleError(err instanceof Error ? err.message : 'Không thể tạo ví dụ mới.');
    } finally {
      setLoadingExample(false);
    }
  };

  const isGenerating = isGeneratingDay === activeDayItem.day;

  return (
    <div className="space-y-4 pb-6">
      {/* Deck Mode Switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setDeckMode('today')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            deckMode === 'today'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Bài Ngày {activeDayItem.day}
        </button>
        <button
          type="button"
          onClick={() => setDeckMode('unmastered')}
          className={`py-2 rounded-xl text-xs font-bold transition-all ${
            deckMode === 'unmastered'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Chưa thuộc (Tất cả)
        </button>
      </div>

      {/* Empty / Ungenerated State */}
      {deckMode === 'today' && !todayLesson && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-4">
          {isGenerating ? (
            <div className="space-y-3 py-4 animate-pulse">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                Gemini AI đang tạo bộ 20 Flashcards (Từ cơ bản + Cụm AL)...
              </p>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-2/3 mx-auto" />
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold">Ngày {activeDayItem.day}: {activeDayItem.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeDayItem.mode === 'mini_mock' || activeDayItem.mode === 'full_mock'
                    ? 'Đây là ngày Thi thử (Mock Test). Bạn có thể chuyển sang tab Thi thử hoặc Ôn từ chưa thuộc.'
                    : activeDayItem.mode === 'final_review'
                    ? 'Ngày ôn tập cuối không tạo từ mới. Hãy chuyển sang tab "Chưa thuộc (Tất cả)" để ôn lại.'
                    : 'Chưa có dữ liệu từ vựng cho ngày này. Bấm nút bên dưới để AI tạo bài học.'}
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
      )}

      {/* Upgrade banner if cached day has < 20 cards */}
      {deckMode === 'today' &&
        todayLesson &&
        todayLesson.flashcards.length < 20 &&
        !isGenerating &&
        activeDayItem.mode !== 'final_review' && (
          <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 p-3 flex items-center justify-between gap-3">
            <div className="text-xs text-teal-800 dark:text-teal-200">
              <p className="font-bold">
                Bài này mới có {todayLesson.flashcards.length} từ cũ
              </p>
              <p className="text-[11px] opacity-90">
                Bấm tạo lại để nâng cấp đủ 20 từ (9 Từ cơ bản + 11 Cụm AL).
              </p>
            </div>
            <button
              type="button"
              onClick={() => void onGenerateDay(activeDayItem)}
              className="shrink-0 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Đủ 20 từ
            </button>
          </div>
        )}

      {/* Category Filter Strip */}
      {rawDeckCards.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(
            [
              { id: 'ALL', label: 'Tất cả' },
              { id: 'Core Vocab', label: 'Từ cơ bản' },
              { id: 'Collocation', label: 'Collocation' },
              { id: 'Phrasal Verb', label: 'Phrasal Verb' },
              { id: 'Idiom', label: 'Idiom' },
            ] as Array<{ id: CategoryFilter; label: string }>
          ).map((tab) => {
            const count = categoryCounts[tab.id];
            if (tab.id !== 'ALL' && count === 0) return null;
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Deck Active */}
      {deckCards.length > 0 && (
        <>
          {/* Progress header */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>
                Đã thuộc: {masteredInDeckCount} / {deckCards.length} thẻ
              </span>
              <span>Còn lại trong phiên: {queueIds.length}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${Math.round((masteredInDeckCount / deckCards.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {currentCard ? (
            <>
              {/* 3D Flip Card */}
              <div
                className="perspective-1000 w-full h-[350px] cursor-pointer select-none"
                onClick={() => setFlipped((f) => !f)}
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT FACE */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-md flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          currentCard.type === 'Core Vocab'
                            ? 'bg-teal-500/15 text-teal-700 dark:text-teal-300'
                            : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                        }`}
                      >
                        {currentCard.type === 'Core Vocab'
                          ? 'Core Vocab • Từ cơ bản'
                          : currentCard.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleStar(currentCard.id);
                          }}
                          className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                          aria-label="Đánh dấu sao"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              starredCardIds.includes(currentCard.id)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-400'
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(currentCard.term, { rate: ttsRate, voiceURI: ttsVoiceURI });
                          }}
                          className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm hover:bg-indigo-700"
                          aria-label="Nghe phát âm"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-center space-y-2 px-2">
                      <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-tight">
                        {currentCard.term}
                      </p>
                      <p className="text-xs text-slate-400">Day {currentCard.sourceDay}</p>
                    </div>

                    <p className="text-center text-xs font-medium text-slate-400">
                      Chạm vào thẻ để xem IPA, nghĩa tiếng Việt & ví dụ AL
                    </p>
                  </div>

                  {/* BACK FACE */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-indigo-500/30 bg-white dark:bg-slate-900 p-5 shadow-md flex flex-col justify-between overflow-y-auto">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                            {currentCard.term}
                          </p>
                          <p className="text-sm font-mono text-slate-500 dark:text-slate-400">
                            {currentCard.ipa}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(currentCard.example, { rate: ttsRate, voiceURI: ttsVoiceURI });
                          }}
                          className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0"
                          title="Nghe câu ví dụ"
                        >
                          <Volume2 className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                        <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                          {currentCard.meaning_vi}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Ví dụ chuẩn OPIc AL:
                        </p>
                        <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/70 p-2.5 rounded-xl">
                          "{currentCard.example}"
                        </p>

                        {currentCard.extraExamples?.map((ex, i) => (
                          <div
                            key={i}
                            className="flex items-start justify-between gap-2 text-xs leading-relaxed text-indigo-800 dark:text-indigo-200 bg-indigo-500/8 p-2.5 rounded-xl"
                          >
                            <span>"{ex}"</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakText(ex, { rate: ttsRate, voiceURI: ttsVoiceURI });
                              }}
                              className="shrink-0 text-indigo-600 dark:text-indigo-400"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {exampleError && (
                        <p className="text-[11px] text-rose-500">{exampleError}</p>
                      )}
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleExtraExample}
                        disabled={loadingExample}
                        className="px-3 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-indigo-500/20 disabled:opacity-60"
                      >
                        {loadingExample ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        Ví dụ khác
                      </button>
                      <span className="text-[11px] text-slate-400">Chạm để lật lại</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleNotYet}
                  className="py-3.5 rounded-2xl border-2 border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-sm flex items-center justify-center gap-2 active:scale-98 transition-transform"
                >
                  <X className="w-5 h-5" />
                  Chưa nhớ
                </button>
                <button
                  type="button"
                  onClick={handleMastered}
                  className="py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-transform"
                >
                  <Check className="w-5 h-5" />
                  Đã thuộc
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto">
                <Check className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-emerald-800 dark:text-emerald-200">
                  Tuyệt vời! Bạn đã xong phiên Flashcards này
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Hãy chuyển ngay sang Phòng Luyện Nói để áp dụng các cụm từ vừa học vào câu trả lời!
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleReviewAllAgain}
                  className="py-2.5 px-3 rounded-xl border border-emerald-600/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Ôn lại cả bộ
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('practice')}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Mic className="w-4 h-4" />
                  Sang Luyện nói
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {deckMode === 'unmastered' && deckCards.length === 0 && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Không còn từ vựng nào chưa thuộc!
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hoặc bạn chưa tạo bài học nào. Hãy tạo bài học ở Lộ trình hoặc bấm "Chưa nhớ" trên các thẻ cần ôn thêm.
          </p>
        </div>
      )}
    </div>
  );
};
