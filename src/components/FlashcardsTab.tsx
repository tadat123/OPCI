import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Mic,
  PenTool,
  Plus,
  RefreshCw,
  RotateCcw,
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
import {
  buildSimilarVocabMasterPrompt,
  DEFAULT_FLASHCARDS,
  getDefaultFlashcardsForDay,
} from '../data/defaultFlashcards';
import { generateExtraExample, generateSimilarWritingVocab } from '../services/gemini';
import { speakText } from '../services/tts';

interface FlashcardsTabProps {
  activeDayItem: DayScheduleItem;
  lessons: Record<number, DailyLesson>;
  customFlashcards: Flashcard[];
  defaultExtraExamples: Record<string, string[]>;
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
  onAddCustomFlashcards: (cards: Flashcard[]) => void;
  onNavigateTab: (tab: MainTab) => void;
}

type DeckMode = 'default' | 'today' | 'unmastered';
type CategoryFilter = 'ALL' | FlashcardCategory;

export const FlashcardsTab: React.FC<FlashcardsTabProps> = ({
  activeDayItem,
  lessons,
  customFlashcards,
  defaultExtraExamples,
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
  onAddCustomFlashcards,
  onNavigateTab,
}) => {
  const [deckMode, setDeckMode] = useState<DeckMode>('default');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [loadingExample, setLoadingExample] = useState(false);
  const [exampleError, setExampleError] = useState<string | null>(null);

  // Similar-Vocab Prompt & AI Writing Assistant state
  const [writerOpen, setWriterOpen] = useState(false);
  const [topicIdea, setTopicIdea] = useState('');
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [similarError, setSimilarError] = useState<string | null>(null);
  const [similarResults, setSimilarResults] = useState<Flashcard[]>([]);
  const [copiedResults, setCopiedResults] = useState(false);
  const [savedSimilarToDeck, setSavedSimilarToDeck] = useState(false);

  const todayLesson = lessons[activeDayItem.day];

  const allBuiltInAndCustom: Array<Flashcard & { sourceDay: number }> = useMemo(() => {
    const customMapped = customFlashcards.map((fc) => ({ ...fc, sourceDay: 0 }));
    const defaultMapped = DEFAULT_FLASHCARDS.map(({ days: _days, ...fc }) => ({
      ...fc,
      extraExamples: [...(fc.extraExamples || []), ...(defaultExtraExamples[fc.id] || [])],
      sourceDay: 0,
    }));
    return [...customMapped, ...defaultMapped];
  }, [customFlashcards, defaultExtraExamples]);

  // Collect cards depending on deckMode and phase review days (Day 6 & Day 19)
  const rawDeckCards: Array<Flashcard & { sourceDay: number }> = useMemo(() => {
    if (deckMode === 'default') {
      return allBuiltInAndCustom;
    }

    if (deckMode === 'unmastered') {
      const all: Array<Flashcard & { sourceDay: number }> = [];
      allBuiltInAndCustom.forEach((fc) => {
        if (!masteredCardIds.includes(fc.id)) {
          all.push(fc);
        }
      });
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

    // 'today' mode: AI-generated daily cards + matching built-in default cards for that day
    const base: Array<Flashcard & { sourceDay: number }> = (todayLesson?.flashcards || []).map(
      (fc) => ({ ...fc, sourceDay: activeDayItem.day })
    );

    const dayDefaults = getDefaultFlashcardsForDay(activeDayItem.day);
    dayDefaults.forEach((dfc) => {
      if (!base.some((b) => b.term.toLowerCase() === dfc.term.toLowerCase())) {
        base.push({
          ...dfc,
          extraExamples: [...(dfc.extraExamples || []), ...(defaultExtraExamples[dfc.id] || [])],
          sourceDay: 0,
        });
      }
    });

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
  }, [
    deckMode,
    allBuiltInAndCustom,
    lessons,
    masteredCardIds,
    todayLesson,
    activeDayItem,
    defaultExtraExamples,
  ]);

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
  }, [activeDayItem.day, deckMode, categoryFilter, todayLesson?.generatedAt, customFlashcards.length]);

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

  const handleCopyPrompt = async () => {
    const text = buildSimilarVocabMasterPrompt(topicIdea);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setShowPromptPreview(true);
    }
  };

  const handleGenerateSimilarVocab = async () => {
    if (!topicIdea.trim() || loadingSimilar) return;
    setLoadingSimilar(true);
    setSimilarError(null);
    setSavedSimilarToDeck(false);
    try {
      const avoid = allBuiltInAndCustom.map((c) => c.term);
      const cards = await generateSimilarWritingVocab(apiKey, topicIdea, persona, avoid);
      setSimilarResults(cards);
    } catch (err) {
      setSimilarError(err instanceof Error ? err.message : 'Không thể tạo danh sách từ tương tự.');
    } finally {
      setLoadingSimilar(false);
    }
  };

  const handleCopySimilarResults = async () => {
    if (similarResults.length === 0) return;
    const text = similarResults.map((c) => `${c.term} ${c.ipa} | ${c.meaning_vi}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedResults(true);
      window.setTimeout(() => setCopiedResults(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveSimilarToDeck = () => {
    if (similarResults.length === 0) return;
    onAddCustomFlashcards(similarResults);
    setSavedSimilarToDeck(true);
    setDeckMode('default');
  };

  const isGenerating = isGeneratingDay === activeDayItem.day;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start pb-6">
      {/* LEFT / MAIN FLASHCARD STAGE */}
      <div className="lg:col-span-7 space-y-4 min-w-0">
        {/* Deck Mode Switcher (3 modes) */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ECEAE2] dark:bg-[#1C1C1A] border border-[#E6E3DB] dark:border-[#2A2A27]">
          <button
            type="button"
            onClick={() => setDeckMode('default')}
            className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors truncate ${
              deckMode === 'default'
                ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
                : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
            }`}
          >
            <span className="sm:hidden">Mặc định</span>
            <span className="hidden sm:inline">Kho mặc định</span> ({allBuiltInAndCustom.length})
          </button>
          <button
            type="button"
            onClick={() => setDeckMode('today')}
            className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors truncate ${
              deckMode === 'today'
                ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
                : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
            }`}
          >
            Bài Ngày {activeDayItem.day}
          </button>
          <button
            type="button"
            onClick={() => setDeckMode('unmastered')}
            className={`py-2 px-1.5 rounded-lg text-[11px] font-bold transition-colors truncate ${
              deckMode === 'unmastered'
                ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
                : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
            }`}
          >
            Chưa thuộc
          </button>
        </div>

        {/* Empty / Ungenerated State */}
        {deckMode === 'today' && !todayLesson && (
          <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-6 text-center space-y-4">
            {isGenerating ? (
              <div className="space-y-3 py-4 animate-pulse">
                <Loader2 className="w-8 h-8 text-[#D94826] animate-spin mx-auto" />
                <p className="text-sm font-semibold text-[#141413] dark:text-[#F3F2EC]">
                  Gemini AI đang tạo bộ 20 Flashcards (Từ cơ bản + Cụm AL)...
                </p>
                <div className="h-3 bg-[#E6E3DB] dark:bg-[#2A2A27] rounded w-2/3 mx-auto" />
              </div>
            ) : (
              <>
                <div className="w-11 h-11 rounded-xl bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#D94826] dark:text-[#EF5B3A] flex items-center justify-center mx-auto font-mono font-bold text-sm">
                  20
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC]">
                    Ngày {activeDayItem.day}: {activeDayItem.title}
                  </h3>
                  <p className="text-xs text-[#6B6963] dark:text-[#9B9991]">
                    {activeDayItem.mode === 'mini_mock' || activeDayItem.mode === 'full_mock'
                      ? 'Đây là ngày Thi thử (Mock Test). Bạn có thể chuyển sang tab Thi thử hoặc Ôn từ chưa thuộc.'
                      : activeDayItem.mode === 'final_review'
                      ? 'Ngày ôn tập cuối không tạo từ mới. Hãy chuyển sang tab "Chưa thuộc" để ôn lại.'
                      : 'Chưa có dữ liệu từ vựng cho ngày này. Bấm nút bên dưới để AI tạo bài học.'}
                  </p>
                </div>
                {generationError && (
                  <p className="text-xs text-[#D94826] bg-[#D94826]/10 p-2.5 rounded-xl">
                    {generationError}
                  </p>
                )}
                {activeDayItem.mode !== 'mini_mock' &&
                  activeDayItem.mode !== 'full_mock' &&
                  activeDayItem.mode !== 'final_review' && (
                    <button
                      type="button"
                      onClick={() => void onGenerateDay(activeDayItem)}
                      className="w-full py-3 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] text-[#F7F6F2] dark:text-[#141413] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      Tạo bài học 20 từ với Gemini AI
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
            <div className="rounded-2xl border border-[#15803D]/30 bg-[#15803D]/8 p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-[#141413] dark:text-[#F3F2EC]">
                <p className="font-bold">
                  Bài này mới có {todayLesson.flashcards.length} từ cũ
                </p>
                <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991]">
                  Bấm tạo lại để nâng cấp đủ 20 từ (9 Từ cơ bản + 11 Cụm AL).
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onGenerateDay(activeDayItem)}
                className="shrink-0 px-3 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Đủ 20 từ
              </button>
            </div>
          )}

        {/* Category Filter Strip */}
        {rawDeckCards.length > 0 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar md:flex-wrap md:overflow-visible pb-0.5">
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
                  className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                    active
                      ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] border-[#141413] dark:border-[#F3F2EC]'
                      : 'bg-white dark:bg-[#171715] text-[#6B6963] dark:text-[#9B9991] border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#141413]/40'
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
              <div className="flex items-center justify-between text-xs font-semibold text-[#6B6963] dark:text-[#9B9991]">
                <span>
                  Đã thuộc: <b className="font-mono text-[#141413] dark:text-[#F3F2EC]">{masteredInDeckCount} / {deckCards.length}</b> thẻ
                </span>
                <span className="font-mono">Còn lại: {queueIds.length}</span>
              </div>
              <div className="h-2 rounded-full bg-[#E6E3DB] dark:bg-[#2A2A27] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#15803D] transition-all duration-300"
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
                  className="perspective-1000 w-full h-[340px] sm:h-[380px] lg:h-[400px] cursor-pointer select-none"
                  onClick={() => setFlipped((f) => !f)}
                >
                  <div
                    className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* FRONT FACE */}
                    <div className="absolute inset-0 backface-hidden rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                            currentCard.type === 'Core Vocab'
                              ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#15803D] dark:text-emerald-400'
                              : 'bg-[#F7F6F2] dark:bg-[#232320] border-[#E6E3DB] dark:border-[#2A2A27] text-[#141413] dark:text-[#F3F2EC]'
                          }`}
                        >
                          {currentCard.type === 'Core Vocab'
                            ? 'Core Vocab · Từ cơ bản'
                            : currentCard.type}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleStar(currentCard.id);
                            }}
                            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5"
                            aria-label="Đánh dấu sao"
                          >
                            <Star
                              className={`w-5 h-5 ${
                                starredCardIds.includes(currentCard.id)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-[#6B6963]'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(currentCard.term, { rate: ttsRate, voiceURI: ttsVoiceURI });
                            }}
                            className="w-10 h-10 rounded-xl bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] flex items-center justify-center hover:opacity-90 transition-opacity"
                            aria-label="Nghe phát âm"
                          >
                            <Volume2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-center space-y-2 px-2">
                        <p className="text-2xl sm:text-3xl font-extrabold text-[#141413] dark:text-[#F3F2EC] leading-tight">
                          {currentCard.term}
                        </p>
                        <p className="text-xs font-mono text-[#6B6963] dark:text-[#9B9991]">
                          {currentCard.sourceDay === 0
                            ? 'Kho từ mặc định OPIc AL'
                            : `Day ${currentCard.sourceDay}`}
                        </p>
                      </div>

                      <p className="text-center text-xs font-medium text-[#6B6963] dark:text-[#9B9991]">
                        Chạm vào thẻ để xem IPA, nghĩa tiếng Việt & ví dụ AL
                      </p>
                    </div>

                    {/* BACK FACE */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-[#141413]/30 dark:border-[#F3F2EC]/30 bg-white dark:bg-[#171715] p-5 sm:p-6 shadow-sm flex flex-col justify-between overflow-y-auto">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-lg sm:text-xl font-extrabold text-[#D94826] dark:text-[#EF5B3A]">
                              {currentCard.term}
                            </p>
                            <p className="text-sm font-mono text-[#6B6963] dark:text-[#9B9991]">
                              {currentCard.ipa}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(currentCard.example, { rate: ttsRate, voiceURI: ttsVoiceURI });
                            }}
                            className="w-9 h-9 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC] flex items-center justify-center shrink-0"
                            title="Nghe câu ví dụ"
                          >
                            <Volume2 className="w-4.5 h-4.5" />
                          </button>
                        </div>

                        <div className="p-3 rounded-xl bg-[#15803D]/10 border border-[#15803D]/25">
                          <p className="text-sm font-bold text-[#15803D] dark:text-emerald-300">
                            {currentCard.meaning_vi}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                            Ví dụ chuẩn OPIc AL:
                          </p>
                          <p className="text-xs sm:text-sm leading-relaxed text-[#141413] dark:text-[#F3F2EC] bg-[#F7F6F2] dark:bg-[#232320] p-3 rounded-xl">
                            "{currentCard.example}"
                          </p>

                          {currentCard.extraExamples?.map((ex, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between gap-2 text-xs leading-relaxed text-[#141413] dark:text-[#F3F2EC] bg-[#D94826]/8 border border-[#D94826]/20 p-2.5 rounded-xl"
                            >
                              <span>"{ex}"</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakText(ex, { rate: ttsRate, voiceURI: ttsVoiceURI });
                                }}
                                className="shrink-0 text-[#D94826] dark:text-[#EF5B3A]"
                              >
                                <Volume2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {exampleError && (
                          <p className="text-[11px] text-[#D94826]">{exampleError}</p>
                        )}
                      </div>

                      <div className="pt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={handleExtraExample}
                          disabled={loadingExample}
                          className="px-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC] text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#141413] disabled:opacity-60"
                        >
                          {loadingExample ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                          Ví dụ khác (AI)
                        </button>
                        <span className="text-[11px] text-[#6B6963]">Chạm để lật lại</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleNotYet}
                    className="py-3.5 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] hover:border-[#D94826] text-[#141413] dark:text-[#F3F2EC] font-bold text-sm flex items-center justify-center gap-2 active:scale-98 transition-all"
                  >
                    <X className="w-4.5 h-4.5 text-[#D94826]" />
                    Chưa nhớ
                  </button>
                  <button
                    type="button"
                    onClick={handleMastered}
                    className="py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-sm flex items-center justify-center gap-2 active:scale-98 transition-all"
                  >
                    <Check className="w-4.5 h-4.5" />
                    Đã thuộc
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-[#15803D]/30 bg-[#15803D]/8 p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#15803D] text-white flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC]">
                    Tuyệt vời! Bạn đã xong phiên Flashcards này
                  </h3>
                  <p className="text-xs text-[#6B6963] dark:text-[#9B9991]">
                    Hãy chuyển ngay sang Phòng Luyện Nói để áp dụng các cụm từ vừa học vào câu trả lời!
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleReviewAllAgain}
                    className="py-2.5 px-3 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Ôn lại cả bộ
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('practice')}
                    className="py-2.5 px-3 rounded-xl bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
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
          <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-6 text-center space-y-2">
            <p className="text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
              Không còn từ vựng nào chưa thuộc!
            </p>
            <p className="text-xs text-[#6B6963] dark:text-[#9B9991]">
              Hoặc bạn chưa tạo bài học nào. Hãy tạo bài học ở Lộ trình hoặc bấm "Chưa nhớ" trên các thẻ cần ôn thêm.
            </p>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Similar Vocab & Writing Prompt Assistant (Open by default on Desktop) */}
      <aside className="lg:col-span-5 lg:sticky lg:top-8 min-w-0">
        <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] overflow-hidden">
          <button
            type="button"
            onClick={() => setWriterOpen((o) => !o)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#F7F6F2] dark:hover:bg-white/[0.03] lg:hover:bg-transparent lg:cursor-default transition-colors"
          >
            <span className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC] flex items-center gap-2">
              <PenTool className="w-3.5 h-3.5 text-[#D94826] dark:text-[#EF5B3A]" />
              Tạo từ vựng tương tự & Prompt viết bài AL
            </span>
            <span className="lg:hidden text-[#6B6963]">
              {writerOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          <div
            className={`${
              writerOpen ? 'block' : 'hidden lg:block'
            } px-4 pb-4 pt-2 border-t border-[#E6E3DB] dark:border-[#2A2A27] space-y-3`}
          >
            <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] leading-relaxed">
              Nhập chủ đề hoặc ý tưởng bài nói, rồi bấm <b>Copy Prompt mẫu</b> (dán sang ChatGPT/Gemini) hoặc gọi AI tạo trực tiếp 15 cụm cùng phong cách bộ từ mặc định.
            </p>

            <input
              type="text"
              value={topicIdea}
              onChange={(e) => setTopicIdea(e.target.value)}
              placeholder="VD: Kể về dự án IT gặp bug gấp, hoặc đi dạo công viên cuối tuần..."
              className="w-full px-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#0E0E0D] text-xs text-[#141413] dark:text-[#F3F2EC] focus:outline-none focus:ring-2 focus:ring-[#D94826]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleCopyPrompt()}
                className="py-2 px-2.5 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-[#141413]"
              >
                {copiedPrompt ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPrompt ? 'Đã copy Prompt!' : 'Copy Prompt mẫu'}
              </button>

              <button
                type="button"
                disabled={!topicIdea.trim() || loadingSimilar}
                onClick={() => void handleGenerateSimilarVocab()}
                className="py-2 px-2.5 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] disabled:opacity-50 text-[#F7F6F2] dark:text-[#141413] text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                {loadingSimilar ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                Gợi ý 15 từ (AI)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowPromptPreview((p) => !p)}
              className="text-[11px] font-semibold text-[#6B6963] hover:text-[#D94826] dark:hover:text-[#EF5B3A]"
            >
              {showPromptPreview ? 'Ẩn nội dung Prompt mẫu' : 'Xem trước nội dung Prompt mẫu'}
            </button>

            {showPromptPreview && (
              <pre className="p-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0E0E0D] border border-[#E6E3DB] dark:border-[#2A2A27] text-[10px] leading-relaxed whitespace-pre-wrap text-[#141413] dark:text-[#E5E3DB] max-h-48 overflow-y-auto">
                {buildSimilarVocabMasterPrompt(topicIdea)}
              </pre>
            )}

            {similarError && (
              <p className="text-[11px] text-[#D94826] bg-[#D94826]/10 p-2 rounded-xl">
                {similarError}
              </p>
            )}

            {similarResults.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="max-h-56 overflow-y-auto space-y-1.5 p-2.5 rounded-xl bg-[#F7F6F2] dark:bg-[#0E0E0D] border border-[#E6E3DB] dark:border-[#2A2A27] text-[11px]">
                  {similarResults.map((c) => (
                    <div key={c.id} className="leading-snug">
                      <span className="font-bold text-[#141413] dark:text-[#F3F2EC]">{c.term}</span>{' '}
                      <span className="font-mono text-[#D94826] dark:text-[#EF5B3A]">{c.ipa}</span>{' '}
                      <span className="text-[#6B6963]">| {c.meaning_vi}</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopySimilarResults()}
                    className="py-2 px-2.5 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    {copiedResults ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedResults ? 'Đã copy list!' : 'Copy danh sách'}
                  </button>
                  <button
                    type="button"
                    disabled={savedSimilarToDeck}
                    onClick={handleSaveSimilarToDeck}
                    className="py-2 px-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                  >
                    {savedSimilarToDeck ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    {savedSimilarToDeck ? 'Đã lưu vào Kho' : 'Lưu vào Kho'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
