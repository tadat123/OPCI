import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Pause,
  PenTool,
  Play,
  Repeat,
  Repeat1,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  OpicSurveyConfig,
  QuestionCategory,
  SampleAnswerItem,
  UserPersona,
} from '../types';
import {
  ALL_OPIC_SAMPLE_TOPICS,
  OPIC_FORM_BLUEPRINTS,
  OPIC_FORM_ORDER,
  SampleTopicGroup,
} from '../data/opicForms';
import { PREBUILT_SAMPLE_EXAMS } from '../data/prebuiltSampleExams';
import { generateFormSampleAnswer } from '../services/gemini';
import { speakText } from '../services/tts';
import { formatTimeMMSS } from '../utils/format';
import { PlaylistLoopMode, PlaylistPhase } from '../hooks/useSamplePlaylistPlayer';

export interface SamplePlayerController {
  playlist: SampleAnswerItem[];
  playlistTitle: string;
  currentIndex: number;
  currentItem: SampleAnswerItem | null;
  isPlaying: boolean;
  isLoadingTrack: boolean;
  phase: PlaylistPhase;
  loopMode: PlaylistLoopMode;
  includePrompt: boolean;
  skipQ1: boolean;
  playbackRate: number;
  currentTimeSec: number;
  durationSec: number;
  cachedIds: Set<string>;
  isPrefetching: boolean;
  audioError: string | null;
  playListFrom: (items: SampleAnswerItem[], startIndex: number, title: string) => void;
  selectTrack: (items: SampleAnswerItem[], index: number, title: string) => void;
  togglePlayPause: () => void;
  stop: () => void;
  next: () => void;
  prev: () => void;
  seekTo: (seconds: number) => void;
  prefetchDeck: (items: SampleAnswerItem[], startAfterIndex?: number) => Promise<void>;
  hydrateDeckCacheStatus: (items: SampleAnswerItem[], withPrompt: boolean) => Promise<void>;
  setLoopMode: (mode: PlaylistLoopMode) => void;
  setIncludePrompt: (val: boolean) => void;
  setSkipQ1: (val: boolean) => void;
  setPlaybackRate: (rate: number) => void;
}

interface SampleAnswersTabProps {
  apiKey: string;
  persona: UserPersona;
  survey: OpicSurveyConfig;
  ttsVoiceURI: string;
  customSamples: SampleAnswerItem[];
  onAddCustomSample: (item: SampleAnswerItem) => void;
  onDeleteCustomSample: (id: string) => void;
  player: SamplePlayerController;
}

type SubMode = 'exams' | 'builder';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedEnglish(text: string, highlights: string[]): React.ReactNode {
  const clean = highlights
    .map((h) => h.trim())
    .filter((h) => h.length >= 3);
  if (clean.length === 0) return text;

  const sorted = [...new Set(clean)].sort((a, b) => b.length - a.length);
  const regex = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  const lowerSet = new Set(sorted.map((s) => s.toLowerCase()));
  return parts.map((part, idx) =>
    lowerSet.has(part.toLowerCase()) ? (
      <mark
        key={idx}
        className="px-1 py-0.2 rounded bg-[#D94826]/12 dark:bg-[#EF5B3A]/20 text-[#B8391B] dark:text-[#FF8A6B] font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function countEnglishWords(item: SampleAnswerItem): number {
  const combined = item.sections.map((s) => s.en).join(' ').trim();
  if (!combined) return 0;
  return combined.split(/\s+/).length;
}

const TOPIC_GROUPS: Array<'ALL' | SampleTopicGroup> = [
  'ALL',
  'Đời sống & Giải trí',
  'Thiên nhiên, Thể thao & Ẩm thực',
  'Du lịch & Role Play',
  'Tiện ích & Thảo luận Vĩ mô',
];

const SPEED_OPTIONS = [0.85, 0.95, 1.0, 1.1];

export const SampleAnswersTab: React.FC<SampleAnswersTabProps> = ({
  apiKey,
  persona,
  survey,
  ttsVoiceURI,
  customSamples,
  onAddCustomSample,
  onDeleteCustomSample,
  player,
}) => {
  const [subMode, setSubMode] = useState<SubMode>('exams');
  const [selectedDeckId, setSelectedDeckId] = useState<string>(() => {
    const curId = player.currentItem?.id;
    if (curId) {
      const foundExam = PREBUILT_SAMPLE_EXAMS.find((ex) => ex.items.some((i) => i.id === curId));
      if (foundExam) return foundExam.id;
      if (customSamples.some((i) => i.id === curId)) return 'custom';
    }
    return PREBUILT_SAMPLE_EXAMS[0].id;
  });
  const [selectedItemId, setSelectedItemId] = useState<string>(() => {
    if (player.currentItem?.id) return player.currentItem.id;
    const firstNonQ1 = PREBUILT_SAMPLE_EXAMS[0].items.find((i) => i.questionNumber !== 1);
    return firstNonQ1?.id || PREBUILT_SAMPLE_EXAMS[0].items[0].id;
  });
  const [showVi, setShowVi] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Builder state
  const [groupFilter, setGroupFilter] = useState<'ALL' | SampleTopicGroup>('ALL');
  const [topicSearch, setTopicSearch] = useState<string>('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(ALL_OPIC_SAMPLE_TOPICS[0].id);
  const [selectedForm, setSelectedForm] = useState<QuestionCategory>(
    ALL_OPIC_SAMPLE_TOPICS[0].defaultForms[0]
  );
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [userIdea, setUserIdea] = useState<string>('');
  const [generating, setGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  const selectedDeck = useMemo(() => {
    if (selectedDeckId === 'custom') {
      return {
        id: 'custom',
        shortLabel: `Bài tự tạo (${customSamples.length})`,
        title: `Kho Bài Mẫu Tự Tạo Theo Form (${customSamples.length} bài)`,
        subtitle: 'Các bài mẫu bạn đã tạo bằng AI cho từng chủ đề & form đề riêng',
        topicsSummary: [],
        items: customSamples,
      };
    }
    return PREBUILT_SAMPLE_EXAMS.find((e) => e.id === selectedDeckId) || PREBUILT_SAMPLE_EXAMS[0];
  }, [selectedDeckId, customSamples]);

  useEffect(() => {
    void player.hydrateDeckCacheStatus(selectedDeck.items, player.includePrompt);
  }, [selectedDeck.items, player.includePrompt, player.hydrateDeckCacheStatus]);

  const eligibleDeckItems = useMemo(() => {
    if (!player.skipQ1 || selectedDeck.items.length <= 1) return selectedDeck.items;
    return selectedDeck.items.filter((i) => i.questionNumber !== 1);
  }, [selectedDeck.items, player.skipQ1]);

  const cachedInDeckCount = useMemo(
    () => eligibleDeckItems.filter((i) => player.cachedIds.has(i.id)).length,
    [eligibleDeckItems, player.cachedIds]
  );

  // Keep reader synchronized whenever playlist player advances or navigates (Next/Prev/Auto-next)
  useEffect(() => {
    const curId = player.currentItem?.id;
    if (curId && selectedDeck.items.some((i) => i.id === curId)) {
      setSelectedItemId(curId);
    }
  }, [player.currentItem?.id, selectedDeck.items]);

  // Display item: follow playing item if playing from the active deck, else selectedItemId
  const activeItem = useMemo(() => {
    if (
      player.isPlaying &&
      player.currentItem &&
      selectedDeck.items.some((i) => i.id === player.currentItem?.id)
    ) {
      return player.currentItem;
    }
    return (
      selectedDeck.items.find((i) => i.id === selectedItemId) ||
      (player.skipQ1
        ? selectedDeck.items.find((i) => i.questionNumber !== 1)
        : selectedDeck.items[0]) ||
      selectedDeck.items[0] ||
      null
    );
  }, [selectedDeck.items, selectedItemId, player.isPlaying, player.currentItem, player.skipQ1]);

  const handleSelectDeck = (deckId: string) => {
    setSelectedDeckId(deckId);
    const deckObj =
      deckId === 'custom'
        ? { items: customSamples, shortLabel: `Bài tự tạo (${customSamples.length})` }
        : PREBUILT_SAMPLE_EXAMS.find((e) => e.id === deckId) || { items: [], shortLabel: '' };
    const items = deckObj.items;
    const targetIdx =
      player.skipQ1 && items.length > 1
        ? items.findIndex((i) => i.questionNumber !== 1)
        : 0;
    const safeIdx = targetIdx >= 0 ? targetIdx : 0;
    const target = items[safeIdx];
    if (target) {
      setSelectedItemId(target.id);
      if (!player.isPlaying) {
        player.selectTrack(items, safeIdx, deckObj.shortLabel);
      }
    }
  };

  const handlePlayItemInDeck = (items: SampleAnswerItem[], index: number, title: string) => {
    const target = items[index];
    if (target) setSelectedItemId(target.id);
    player.playListFrom(items, index, title);
  };

  const handleSpeakSingle = (text: string) => {
    if (player.isPlaying) {
      player.stop();
    }
    speakText(text, { rate: player.playbackRate, voiceURI: ttsVoiceURI });
  };

  const handleCopyOutline = async (item: SampleAnswerItem) => {
    const text = [
      `${item.topicTitle} (${item.category})`,
      ...item.keywordOutline.map((b) => `• ${b}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  // Builder helpers
  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    return ALL_OPIC_SAMPLE_TOPICS.filter((t) => {
      if (groupFilter !== 'ALL' && t.group !== groupFilter) return false;
      if (!q) return true;
      return (
        t.title_vi.toLowerCase().includes(q) ||
        t.title_en.toLowerCase().includes(q) ||
        t.suggestedVocab.some((v) => v.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, topicSearch]);

  const activeTopic = useMemo(
    () => ALL_OPIC_SAMPLE_TOPICS.find((t) => t.id === selectedTopicId) || ALL_OPIC_SAMPLE_TOPICS[0],
    [selectedTopicId]
  );

  const activeBlueprint = OPIC_FORM_BLUEPRINTS[selectedForm];

  const matchingTopicSamples = useMemo(() => {
    const allPrebuilt = PREBUILT_SAMPLE_EXAMS.flatMap((ex) =>
      ex.items
        .filter((i) => i.questionNumber !== 1)
        .map((i) => ({ ...i, examTag: ex.shortLabel }))
    );
    const customTagged = customSamples.map((i) => ({ ...i, examTag: 'Tự tạo (AI)' }));
    const combined = [...customTagged, ...allPrebuilt];

    return combined.filter((item) => {
      const topicMatch = item.topicId === activeTopic.id;
      return topicMatch;
    });
  }, [activeTopic.id, customSamples]);

  const handleGenerateFormSample = async () => {
    if (generating) return;
    setGenerating(true);
    setGenError(null);
    try {
      const created = await generateFormSampleAnswer(apiKey, {
        topic: activeTopic,
        category: selectedForm,
        blueprint: activeBlueprint,
        customPrompt,
        userIdea,
        persona,
        survey,
      });
      onAddCustomSample(created);
      setCustomPrompt('');
      setUserIdea('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Không thể tạo bài mẫu lúc này.');
    } finally {
      setGenerating(false);
    }
  };

  const renderSampleReaderCard = (
    item: SampleAnswerItem,
    deckItems: SampleAnswerItem[],
    deckTitle: string,
    extraBadge?: string
  ) => {
    const idxInDeck = deckItems.findIndex((i) => i.id === item.id);
    const isThisPlaying = player.isPlaying && player.currentItem?.id === item.id;
    const wordCount = countEnglishWords(item);

    return (
      <article
        key={item.id}
        className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] overflow-hidden"
      >
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E6E3DB] dark:border-[#2A2A27] flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {item.questionNumber !== undefined && (
                <span className="px-2 py-0.5 rounded-md bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] font-mono text-[11px] font-bold">
                  Q{item.questionNumber}
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] text-[#D94826] dark:text-[#EF5B3A] text-[11px] font-bold">
                {item.category}
              </span>
              {extraBadge && (
                <span className="px-2 py-0.5 rounded-md bg-[#15803D]/10 text-[#15803D] dark:text-emerald-400 text-[10px] font-bold">
                  {extraBadge}
                </span>
              )}
              <span className="text-[11px] font-mono text-[#6B6963] dark:text-[#9B9991]">
                ~{wordCount} từ
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[#141413] dark:text-[#F3F2EC] mt-1.5">
              {item.topicTitle}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowVi((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] text-[11px] font-semibold text-[#6B6963] dark:text-[#9B9991] hover:border-[#141413] inline-flex items-center gap-1"
            >
              {showVi ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showVi ? 'Ẩn dịch VI' : 'Hiện dịch VI'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isThisPlaying) {
                  player.togglePlayPause();
                } else if (player.currentItem?.id === item.id && player.currentTimeSec > 0) {
                  player.togglePlayPause();
                } else {
                  handlePlayItemInDeck(
                    deckItems,
                    idxInDeck >= 0 ? idxInDeck : 0,
                    deckTitle
                  );
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                isThisPlaying
                  ? 'bg-[#D94826] text-white'
                  : 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
              }`}
            >
              {isThisPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>
                {isThisPlaying
                  ? 'Tạm dừng'
                  : player.currentItem?.id === item.id && player.currentTimeSec > 0
                  ? 'Tiếp tục'
                  : 'Phát từ đây'}
              </span>
            </button>

            {item.isCustom && (
              <button
                type="button"
                onClick={() => onDeleteCustomSample(item.id)}
                className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963] hover:text-[#D94826] hover:border-[#D94826] flex items-center justify-center"
                title="Xóa bài tự tạo này"
                aria-label="Xóa bài mẫu"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Question Prompt */}
        <div className="px-4 sm:px-5 py-3 bg-[#F7F6F2]/80 dark:bg-[#232320]/60 border-b border-[#E6E3DB] dark:border-[#2A2A27] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
              Câu hỏi Examiner Eva
            </p>
            <p className="text-xs sm:text-sm text-[#141413] dark:text-[#F3F2EC] leading-relaxed mt-0.5 italic">
              "{item.prompt}"
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSpeakSingle(item.prompt)}
            className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] flex items-center justify-center shrink-0 hover:border-[#141413]"
            title="Nghe Eva đọc câu hỏi"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Form Sections */}
        <div className="p-4 sm:p-5 space-y-3">
          {item.sections.map((sec, sIdx) => (
            <div
              key={sIdx}
              className="rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2]/50 dark:bg-[#0E0E0D]/40 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                  {sec.stepLabel}
                </span>
                <button
                  type="button"
                  onClick={() => handleSpeakSingle(sec.en)}
                  className="px-2 py-1 rounded-md border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-[10px] font-semibold text-[#6B6963] hover:text-[#141413] dark:hover:text-[#F3F2EC] inline-flex items-center gap-1 shrink-0"
                  title="Nghe riêng đoạn này"
                >
                  <Volume2 className="w-3 h-3" />
                  Nghe đoạn
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#141413] dark:text-[#F3F2EC]">
                {renderHighlightedEnglish(sec.en, item.highlights)}
              </p>
              {showVi && (
                <p className="text-xs leading-relaxed text-[#6B6963] dark:text-[#9B9991] pt-1.5 border-t border-[#E6E3DB]/70 dark:border-[#2A2A27]/70">
                  {sec.vi}
                </p>
              )}
            </div>
          ))}

          {/* Clickable AL Highlights Strip */}
          {item.highlights.length > 0 && (
            <div className="pt-1 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991]">
                Cụm AL & Connectors ăn điểm (chạm để nghe phát âm):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {item.highlights.map((phrase, idx) => (
                  <button
                    key={`${phrase}-${idx}`}
                    type="button"
                    onClick={() => handleSpeakSingle(phrase)}
                    className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] hover:border-[#D94826] text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] inline-flex items-center gap-1 transition-colors"
                  >
                    <Volume2 className="w-3 h-3 text-[#D94826] dark:text-[#EF5B3A]" />
                    <span>{phrase}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 30-Word Keyword Outline */}
          {item.keywordOutline.length > 0 && (
            <div className="rounded-xl border border-[#15803D]/25 bg-[#15803D]/8 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D] dark:text-emerald-400">
                  Dàn ý nhớ nhanh (~30 từ Keyword Outline)
                </p>
                <button
                  type="button"
                  onClick={() => void handleCopyOutline(item)}
                  className="px-2 py-1 rounded-md bg-white dark:bg-[#171715] border border-[#E6E3DB] dark:border-[#2A2A27] text-[10px] font-bold text-[#141413] dark:text-[#F3F2EC] inline-flex items-center gap-1"
                >
                  {copiedId === item.id ? (
                    <Check className="w-3 h-3 text-[#15803D]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  {copiedId === item.id ? 'Đã copy!' : 'Copy dàn ý'}
                </button>
              </div>
              <ul className="space-y-1 text-xs font-mono text-[#141413] dark:text-[#E5E3DB]">
                {item.keywordOutline.map((bullet, bIdx) => (
                  <li key={bIdx} className="leading-snug">
                    • {bullet}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Sub-mode Switcher + Header */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ECEAE2] dark:bg-[#1C1C1A] border border-[#E6E3DB] dark:border-[#2A2A27] max-w-xl">
        <button
          type="button"
          onClick={() => setSubMode('exams')}
          className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            subMode === 'exams'
              ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
              : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
          }`}
        >
          <Headphones className="w-3.5 h-3.5" />
          <span>3 Đề Mẫu Full · Nghe nền</span>
        </button>

        <button
          type="button"
          onClick={() => setSubMode('builder')}
          className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            subMode === 'builder'
              ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
              : 'text-[#6B6963] dark:text-[#9B9991] hover:text-[#141413] dark:hover:text-[#F3F2EC]'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" />
          <span>Viết mẫu theo Form (26 CĐ)</span>
        </button>
      </div>

      {/* PODCAST / BACKGROUND LISTENING CONSOLE */}
      <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (player.isPlaying || (activeItem && player.currentItem?.id === activeItem.id)) {
                  player.togglePlayPause();
                } else if (selectedDeck.items.length > 0) {
                  const idx = selectedDeck.items.findIndex((i) => i.id === activeItem?.id);
                  player.playListFrom(
                    selectedDeck.items,
                    idx >= 0 ? idx : 0,
                    selectedDeck.shortLabel
                  );
                }
              }}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                player.isPlaying
                  ? 'bg-[#D94826] text-white'
                  : 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
              }`}
              aria-label={player.isPlaying ? 'Tạm dừng phát nền' : 'Phát Podcast liên tục'}
            >
              {player.isLoadingTrack ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : player.isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                  {player.isLoadingTrack
                    ? 'Đang nạp audio MP3 nền...'
                    : player.isPlaying
                    ? 'Đang phát nền (MP3 Streaming)'
                    : 'Podcast Nghe Ngấm Nền'}
                </span>
                {player.isPlaying && !player.isLoadingTrack && (
                  <div className="h-3 flex items-center gap-0.5">
                    {[0.1, 0.28, 0.18, 0.35].map((delay, i) => (
                      <span
                        key={i}
                        className="w-0.5 h-3 rounded-full bg-[#D94826] eva-bar"
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#141413] dark:text-[#F3F2EC] truncate mt-0.5">
                {player.currentItem
                  ? `${
                      player.currentItem.questionNumber
                        ? `Q${player.currentItem.questionNumber}`
                        : 'Mẫu'
                    } · ${player.currentItem.topicTitle}`
                  : 'Chọn đề để phát liên tục'}
              </p>
            </div>
          </div>

          {/* Transport + Speed */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={player.prev}
              className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] flex items-center justify-center text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]"
              aria-label="Bài trước"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={player.next}
              className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] flex items-center justify-center text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]"
              aria-label="Bài tiếp theo"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="flex items-center rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] p-0.5 ml-1">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => player.setPlaybackRate(spd)}
                  className={`px-1.5 py-1 rounded-md text-[10px] font-mono font-bold transition-colors ${
                    Math.abs(player.playbackRate - spd) < 0.01
                      ? 'bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] shadow-2xs'
                      : 'text-[#6B6963] dark:text-[#9B9991]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Audio Seek Bar */}
        {player.durationSec > 0 && (
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-mono text-[#6B6963] dark:text-[#9B9991] w-9 shrink-0">
              {formatTimeMMSS(Math.floor(player.currentTimeSec))}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(player.durationSec))}
              value={Math.min(Math.floor(player.durationSec), Math.floor(player.currentTimeSec))}
              onChange={(e) => player.seekTo(Number(e.target.value))}
              className="flex-1 h-1.5 accent-[#D94826] cursor-pointer"
              aria-label="Tua đoạn audio"
            />
            <span className="text-[10px] font-mono text-[#6B6963] dark:text-[#9B9991] w-9 text-right shrink-0">
              {formatTimeMMSS(Math.floor(player.durationSec))}
            </span>
          </div>
        )}

        {player.audioError && (
          <p className="text-[11px] text-[#D94826] bg-[#D94826]/10 px-2.5 py-1.5 rounded-lg">
            {player.audioError}
          </p>
        )}

        {/* Loop / Skip Q1 / Prompt / Pre-download Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E6E3DB] dark:border-[#2A2A27]">
          <button
            type="button"
            onClick={() =>
              player.setLoopMode(
                player.loopMode === 'all' ? 'one' : player.loopMode === 'one' ? 'off' : 'all'
              )
            }
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
              player.loopMode !== 'off'
                ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]'
            }`}
          >
            {player.loopMode === 'one' ? (
              <Repeat1 className="w-3.5 h-3.5" />
            ) : (
              <Repeat className="w-3.5 h-3.5" />
            )}
            <span>
              {player.loopMode === 'all'
                ? 'Lặp cả đề'
                : player.loopMode === 'one'
                ? 'Lặp 1 câu'
                : 'Chạy 1 lượt'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => player.setSkipQ1(!player.skipQ1)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
              player.skipQ1
                ? 'border-[#D94826]/40 bg-[#D94826]/10 text-[#D94826] dark:text-[#EF5B3A]'
                : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]'
            }`}
          >
            {player.skipQ1 ? 'Bỏ qua Q1: Bật (Q2→Q15)' : 'Phát cả Q1 (Q1→Q15)'}
          </button>

          <button
            type="button"
            onClick={() => player.setIncludePrompt(!player.includePrompt)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
              player.includePrompt
                ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-emerald-400'
                : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]'
            }`}
          >
            {player.includePrompt ? 'Đọc câu hỏi Eva: Bật' : 'Chỉ phát bài trả lời'}
          </button>

          {eligibleDeckItems.length > 0 && (
            <button
              type="button"
              disabled={player.isPrefetching}
              onClick={() => void player.prefetchDeck(selectedDeck.items, -1)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ml-auto ${
                cachedInDeckCount >= eligibleDeckItems.length
                  ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-emerald-400'
                  : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]'
              }`}
              title="Tải sẵn MP3 của cả đề vào máy để khóa màn hình vẫn phát liền mạch"
            >
              {player.isPrefetching ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : cachedInDeckCount >= eligibleDeckItems.length ? (
                <Check className="w-3 h-3" />
              ) : (
                <Download className="w-3 h-3" />
              )}
              <span>
                {cachedInDeckCount >= eligibleDeckItems.length
                  ? `Đã sẵn sàng khóa máy (${cachedInDeckCount}/${eligibleDeckItems.length})`
                  : `Tải sẵn nghe nền (${cachedInDeckCount}/${eligibleDeckItems.length})`}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* VIEW A: 3 PREBUILT EXAMS */}
      {subMode === 'exams' && (
        <div className="space-y-4">
          {/* Exam Switcher */}
          <div className="flex flex-wrap gap-2">
            {PREBUILT_SAMPLE_EXAMS.map((exam) => {
              const active = selectedDeckId === exam.id;
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => handleSelectDeck(exam.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-colors ${
                    active
                      ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                      : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]/40'
                  }`}
                >
                  <p className="text-xs font-bold">{exam.shortLabel} · 15 câu</p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      active ? 'opacity-80' : 'text-[#6B6963] dark:text-[#9B9991]'
                    }`}
                  >
                    {exam.topicsSummary.slice(0, 3).join(' · ')}
                  </p>
                </button>
              );
            })}

            {customSamples.length > 0 && (
              <button
                type="button"
                onClick={() => handleSelectDeck('custom')}
                className={`px-3 py-2 rounded-xl border text-left transition-colors ${
                  selectedDeckId === 'custom'
                    ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                    : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]/40'
                }`}
              >
                <p className="text-xs font-bold">Bài tự tạo · {customSamples.length}</p>
                <p
                  className={`text-[10px] mt-0.5 ${
                    selectedDeckId === 'custom' ? 'opacity-80' : 'text-[#6B6963] dark:text-[#9B9991]'
                  }`}
                >
                  Viết theo Form đề
                </p>
              </button>
            )}
          </div>

          {/* 2-Column Exam Reader */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Playlist Queue (Left 5 cols on Desktop; Horizontal Pills on Mobile) */}
            <div className="lg:col-span-5 space-y-3 min-w-0">
              <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xs sm:text-sm font-bold text-[#141413] dark:text-[#F3F2EC]">
                      {selectedDeck.title}
                    </h2>
                    <p className="text-[11px] text-[#6B6963] dark:text-[#9B9991] mt-0.5">
                      {selectedDeck.subtitle}
                    </p>
                  </div>
                </div>

                {selectedDeck.topicsSummary.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {selectedDeck.topicsSummary.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[#F7F6F2] dark:bg-[#232320] text-[10px] font-medium text-[#6B6963] dark:text-[#9B9991]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* Mobile/Tablet compact Q pills */}
                <div className="flex lg:hidden gap-1.5 overflow-x-auto no-scrollbar pt-1">
                  {selectedDeck.items.map((item, idx) => {
                    const active = activeItem?.id === item.id;
                    const playingNow = player.isPlaying && player.currentItem?.id === item.id;
                    const isSkippedQ1 = player.skipQ1 && item.questionNumber === 1;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedItemId(item.id);
                          if (player.isPlaying) {
                            handlePlayItemInDeck(
                              selectedDeck.items,
                              idx,
                              selectedDeck.shortLabel
                            );
                          } else {
                            player.selectTrack(selectedDeck.items, idx, selectedDeck.shortLabel);
                          }
                        }}
                        className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-[11px] font-mono font-bold transition-colors ${
                          active
                            ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                            : isSkippedQ1
                            ? 'border-dashed border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]/50'
                            : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#232320] text-[#141413] dark:text-[#F3F2EC]'
                        }`}
                      >
                        {playingNow ? '▶ ' : ''}
                        {item.questionNumber ? `Q${item.questionNumber}` : `#${idx + 1}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Desktop Sticky Playlist Queue */}
              <div className="hidden lg:block rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] divide-y divide-[#E6E3DB] dark:divide-[#2A2A27] max-h-[calc(100dvh-14rem)] overflow-y-auto">
                {selectedDeck.items.map((item, idx) => {
                  const active = activeItem?.id === item.id;
                  const playingNow = player.isPlaying && player.currentItem?.id === item.id;
                  const isSkippedQ1 = player.skipQ1 && item.questionNumber === 1;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedItemId(item.id);
                        if (player.isPlaying) {
                          handlePlayItemInDeck(
                            selectedDeck.items,
                            idx,
                            selectedDeck.shortLabel
                          );
                        } else {
                          player.selectTrack(selectedDeck.items, idx, selectedDeck.shortLabel);
                        }
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-[#F7F6F2] dark:bg-[#232320]'
                          : 'hover:bg-[#F7F6F2]/60 dark:hover:bg-white/[0.02]'
                      } ${isSkippedQ1 && !active ? 'opacity-55' : ''}`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              active ? 'text-[#D94826] dark:text-[#EF5B3A]' : 'text-[#141413] dark:text-[#F3F2EC]'
                            }`}
                          >
                            {item.questionNumber ? `Q${item.questionNumber}` : `#${idx + 1}`}
                          </span>
                          <span className="text-[10px] text-[#6B6963] dark:text-[#9B9991]">
                            {item.category}
                          </span>
                          {isSkippedQ1 && (
                            <span className="text-[9px] px-1 rounded bg-[#E6E3DB] dark:bg-[#2A2A27] text-[#6B6963]">
                              Bỏ qua khi nghe
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#141413] dark:text-[#F3F2EC] truncate mt-0.5">
                          {item.topicTitle}
                        </p>
                      </div>

                      {playingNow ? (
                        <span className="text-[10px] font-mono font-bold text-[#D94826] shrink-0">
                          LIVE
                        </span>
                      ) : (
                        <Play className="w-3.5 h-3.5 text-[#6B6963] shrink-0 opacity-60" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Script Reader (Right 7 cols) */}
            <div className="lg:col-span-7 min-w-0">
              {activeItem ? (
                renderSampleReaderCard(activeItem, selectedDeck.items, selectedDeck.shortLabel)
              ) : (
                <div className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-6 text-center text-xs text-[#6B6963]">
                  Chưa có bài mẫu trong bộ này.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW B: FORM-BASED BUILDER FOR ALL 26 TOPICS */}
      {subMode === 'builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Controls: Topic Catalog + Form Picker + Generator */}
          <div className="lg:col-span-5 space-y-4 min-w-0">
            <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 space-y-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                  Bước 1 · Chọn Chủ đề (26 chủ đề OPIc)
                </p>
                <div className="relative mt-2">
                  <Search className="w-3.5 h-3.5 text-[#6B6963] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    placeholder="Tìm chủ đề: nhà ở, rap, bóng chuyền, ngân hàng..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#0E0E0D] text-xs focus:outline-none focus:ring-2 focus:ring-[#D94826]"
                  />
                </div>
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {TOPIC_GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGroupFilter(g)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors ${
                      groupFilter === g
                        ? 'bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413] border-[#141413]'
                        : 'bg-[#F7F6F2] dark:bg-[#232320] text-[#6B6963] border-[#E6E3DB] dark:border-[#2A2A27]'
                    }`}
                  >
                    {g === 'ALL' ? 'Tất cả' : g}
                  </button>
                ))}
              </div>

              <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                {filteredTopics.map((topic) => {
                  const active = topic.id === activeTopic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => {
                        setSelectedTopicId(topic.id);
                        if (!topic.defaultForms.includes(selectedForm)) {
                          setSelectedForm(topic.defaultForms[0]);
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl border transition-colors ${
                        active
                          ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                          : 'border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2]/60 dark:bg-[#232320]/60 text-[#141413] dark:text-[#F3F2EC] hover:border-[#141413]/40'
                      }`}
                    >
                      <p className="text-xs font-bold">{topic.title_vi}</p>
                      <p
                        className={`text-[10px] mt-0.5 truncate ${
                          active ? 'opacity-75' : 'text-[#6B6963] dark:text-[#9B9991]'
                        }`}
                      >
                        {topic.title_en} · {topic.suggestedVocab.slice(0, 2).join(', ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] p-4 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                Bước 2 · Chọn Form đề & Tạo bài mẫu AI
              </p>

              <div className="flex flex-wrap gap-1.5">
                {OPIC_FORM_ORDER.map((form) => {
                  const active = selectedForm === form;
                  const recommended = activeTopic.defaultForms.includes(form);
                  return (
                    <button
                      key={form}
                      type="button"
                      onClick={() => setSelectedForm(form)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors ${
                        active
                          ? 'border-[#141413] dark:border-[#F3F2EC] bg-[#141413] dark:bg-[#F3F2EC] text-[#F7F6F2] dark:text-[#141413]'
                          : recommended
                          ? 'border-[#D94826]/40 bg-[#D94826]/8 text-[#141413] dark:text-[#F3F2EC]'
                          : 'border-[#E6E3DB] dark:border-[#2A2A27] text-[#6B6963]'
                      }`}
                    >
                      {form}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="(Tuỳ chọn) Dán nguyên văn câu hỏi đề thi nếu có..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#0E0E0D] text-xs focus:outline-none focus:ring-2 focus:ring-[#D94826]"
                />
                <textarea
                  rows={2}
                  value={userIdea}
                  onChange={(e) => setUserIdea(e.target.value)}
                  placeholder="(Tuỳ chọn) Ý chính / câu chuyện thật bạn muốn gài vào bài..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-[#F7F6F2] dark:bg-[#0E0E0D] text-xs focus:outline-none focus:ring-2 focus:ring-[#D94826]"
                />
              </div>

              {genError && (
                <p className="text-xs text-[#D94826] bg-[#D94826]/10 p-2.5 rounded-xl">
                  {genError}
                </p>
              )}

              <button
                type="button"
                disabled={generating}
                onClick={() => void handleGenerateFormSample()}
                className="w-full py-3 rounded-xl bg-[#141413] hover:bg-[#272724] dark:bg-[#F3F2EC] dark:hover:bg-[#E2E0D8] disabled:opacity-60 text-[#F7F6F2] dark:text-[#141413] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    AI đang viết bài mẫu chuẩn Form {selectedForm}...
                  </>
                ) : (
                  <>
                    <PenTool className="w-4 h-4" />
                    Viết bài mẫu chuẩn Form ({selectedForm})
                  </>
                )}
              </button>
            </section>
          </div>

          {/* Right Panel: Form Blueprint + Existing & Generated Sample Scripts */}
          <div className="lg:col-span-7 space-y-4 min-w-0">
            {/* Blueprint Formula Card */}
            <section className="rounded-2xl border border-[#141413]/20 dark:border-[#F3F2EC]/20 bg-white dark:bg-[#171715] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                    Công thức Form Đề · {activeTopic.title_vi}
                  </span>
                  <h2 className="text-base font-bold text-[#141413] dark:text-[#F3F2EC] mt-0.5">
                    {activeBlueprint.title_vi}
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] dark:bg-[#232320] border border-[#E6E3DB] dark:border-[#2A2A27] font-mono text-[11px] font-bold text-[#141413] dark:text-[#F3F2EC]">
                  {activeBlueprint.targetDuration}
                </span>
              </div>

              <div className="space-y-1.5">
                {activeBlueprint.steps.map((step, i) => (
                  <p
                    key={i}
                    className="text-xs leading-relaxed text-[#141413] dark:text-[#E5E3DB] bg-[#F7F6F2] dark:bg-[#232320] px-3 py-2 rounded-xl"
                  >
                    {step}
                  </p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-bold text-[#6B6963]">Connectors nên dùng:</span>
                {activeBlueprint.recommendedConnectors.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded-md bg-[#D94826]/10 text-[#D94826] dark:text-[#EF5B3A] font-semibold"
                  >
                    {c}
                  </span>
                ))}
              </div>

              <p className="text-[11px] text-[#15803D] dark:text-emerald-400 font-medium">
                Mẹo Giám khảo AL: {activeBlueprint.examinerTip_vi}
              </p>
            </section>

            {/* Matching Scripts Header */}
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6963] dark:text-[#9B9991] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Bài mẫu cho "{activeTopic.title_vi}" ({matchingTopicSamples.length})
              </h3>
              {matchingTopicSamples.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    player.playListFrom(
                      matchingTopicSamples,
                      0,
                      activeTopic.title_vi
                    )
                  }
                  className="text-xs font-bold text-[#D94826] dark:text-[#EF5B3A] inline-flex items-center gap-1 hover:underline"
                >
                  <Play className="w-3.5 h-3.5" />
                  Nghe nền tất cả ({matchingTopicSamples.length})
                </button>
              )}
            </div>

            {matchingTopicSamples.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D6D3C9] dark:border-[#2A2A27] p-6 text-center space-y-2">
                <p className="text-xs text-[#6B6963] dark:text-[#9B9991]">
                  Chủ đề <b>{activeTopic.title_vi}</b> chưa có bài mẫu sẵn trong 3 đề thi thử. Hãy bấm nút <b>Viết bài mẫu chuẩn Form ({selectedForm})</b> ở cột bên để AI tạo ngay và lưu vào kho nghe nền!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {matchingTopicSamples.map((item) =>
                  renderSampleReaderCard(
                    item,
                    matchingTopicSamples,
                    activeTopic.title_vi,
                    item.examTag
                  )
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
