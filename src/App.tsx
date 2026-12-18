import { useEffect, useMemo, useState } from 'react';
import { BellRing, Pause, SkipForward, X } from 'lucide-react';
import {
  AppSettings,
  DailyLesson,
  DayScheduleItem,
  Flashcard,
  MainTab,
  MockTestSession,
  OpicSurveyConfig,
  QuestionWork,
  SampleAnswerItem,
  UniversalStory,
} from './types';
import { SCHEDULE_24_DAYS } from './data/schedule';
import { PREBUILT_SAMPLE_EXAMS } from './data/prebuiltSampleExams';
import {
  loadActiveDay,
  loadApiKey,
  loadCompletedDays,
  loadCustomFlashcards,
  loadCustomSampleAnswers,
  loadDefaultCardExtraExamples,
  loadHasOnboarded,
  loadLessons,
  loadMasteredCardIds,
  loadMockSessions,
  loadOpicSurvey,
  loadQuestionWork,
  loadSettings,
  loadStarredCardIds,
  loadUniversalStories,
  saveActiveDay,
  saveApiKey,
  saveCompletedDays,
  saveCustomFlashcards,
  saveCustomSampleAnswers,
  saveDefaultCardExtraExamples,
  saveHasOnboarded,
  saveLessons,
  saveMasteredCardIds,
  saveMockSessions,
  saveOpicSurvey,
  saveQuestionWork,
  saveSettings,
  saveStarredCardIds,
  saveUniversalStories,
} from './services/storage';
import { generateDailyLesson } from './services/gemini';
import { getTodayDayNumber } from './utils/format';
import { useStudyTimer } from './hooks/useStudyTimer';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useSamplePlaylistPlayer } from './hooks/useSamplePlaylistPlayer';
import { TopBar } from './components/TopBar';
import { DesktopSidebar } from './components/DesktopSidebar';
import { BottomNav } from './components/BottomNav';
import { SettingsModal } from './components/SettingsModal';
import { StudyTimerModal } from './components/StudyTimerModal';
import { OnboardingPwaModal } from './components/OnboardingPwaModal';
import { OpicSurveyModal } from './components/OpicSurveyModal';
import { UniversalStoriesDrawer } from './components/UniversalStoriesDrawer';
import { RoadmapTab } from './components/RoadmapTab';
import { FlashcardsTab } from './components/FlashcardsTab';
import { PracticeStudioTab } from './components/PracticeStudioTab';
import { SampleAnswersTab } from './components/SampleAnswersTab';
import { MockTestTab } from './components/MockTestTab';

export function App() {
  const defaultToday = useMemo(() => getTodayDayNumber(SCHEDULE_24_DAYS), []);

  const [activeTab, setActiveTab] = useState<MainTab>('mock');
  const [activeDay, setActiveDay] = useState<number>(() => loadActiveDay(defaultToday));
  const [apiKey, setApiKey] = useState<string>(() => loadApiKey());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [lessons, setLessons] = useState<Record<number, DailyLesson>>(() => loadLessons());
  const [completedDays, setCompletedDays] = useState<number[]>(() => loadCompletedDays());
  const [masteredCardIds, setMasteredCardIds] = useState<string[]>(() => loadMasteredCardIds());
  const [starredCardIds, setStarredCardIds] = useState<string[]>(() => loadStarredCardIds());
  const [customFlashcards, setCustomFlashcards] = useState<Flashcard[]>(() =>
    loadCustomFlashcards()
  );
  const [defaultExtraExamples, setDefaultExtraExamples] = useState<Record<string, string[]>>(() =>
    loadDefaultCardExtraExamples()
  );
  const [questionWork, setQuestionWork] = useState<Record<string, QuestionWork>>(() =>
    loadQuestionWork()
  );
  const [universalStories, setUniversalStories] = useState<UniversalStory[]>(() =>
    loadUniversalStories()
  );
  const [mockSessions, setMockSessions] = useState<MockTestSession[]>(() => loadMockSessions());
  const [opicSurvey, setOpicSurvey] = useState<OpicSurveyConfig>(() => loadOpicSurvey());
  const [customSamples, setCustomSamples] = useState<SampleAnswerItem[]>(() =>
    loadCustomSampleAnswers()
  );

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studyModalOpen, setStudyModalOpen] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !loadHasOnboarded());
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [isGeneratingDay, setIsGeneratingDay] = useState<number | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const [activeMockSessionId, setActiveMockSessionId] = useState<string | null>(null);
  const [pendingMockDayItem, setPendingMockDayItem] = useState<DayScheduleItem | null>(null);

  const activeDayItem = useMemo(
    () => SCHEDULE_24_DAYS.find((d) => d.day === activeDay) || SCHEDULE_24_DAYS[0],
    [activeDay]
  );

  const samplePlayer = useSamplePlaylistPlayer(
    PREBUILT_SAMPLE_EXAMS[0].items,
    PREBUILT_SAMPLE_EXAMS[0].shortLabel,
    settings.ttsRate,
    settings.ttsVoiceURI,
    apiKey
  );

  // Auto-stop background podcast if entering an active Mock Test exam room
  useEffect(() => {
    if (activeMockSessionId !== null && samplePlayer.isPlaying) {
      samplePlayer.stop();
    }
  }, [activeMockSessionId, samplePlayer.isPlaying, samplePlayer.stop]);

  // Only count study time when user is actually inside an active lesson/study surface
  const isInStudyView = useMemo(() => {
    if (storiesOpen || samplePlayer.isPlaying) return true;
    if (activeTab === 'flashcards' || activeTab === 'samples') {
      return true;
    }
    if (activeTab === 'practice') {
      const hasTodayQuestions = Boolean(lessons[activeDay]?.questions.length);
      const hasWeaknessItems =
        activeDayItem.mode === 'weakness_fix' &&
        (Object.values(questionWork).some((w) => w.attempt1?.feedback || w.attempt2?.feedback) ||
          mockSessions.some((s) => Object.values(s.answers).some((a) => a.feedback)));
      return hasTodayQuestions || hasWeaknessItems;
    }
    if (activeTab === 'mock') {
      return activeMockSessionId !== null;
    }
    return false;
  }, [
    storiesOpen,
    samplePlayer.isPlaying,
    activeTab,
    lessons,
    activeDay,
    masteredCardIds,
    activeDayItem.mode,
    questionWork,
    mockSessions,
    activeMockSessionId,
  ]);

  const hasBlockingModal = settingsOpen || onboardingOpen || studyModalOpen || surveyOpen;
  const isInLesson = !hasBlockingModal && isInStudyView;

  const studyTimer = useStudyTimer({
    isInLesson,
    forceActive: isGeneratingDay !== null,
  });
  const pwaInstall = usePwaInstall();

  // Online/Offline listener
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Theme resolution & <html> class sync
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? (systemDark ? 'dark' : 'light') : settings.theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  const handleSelectDay = (day: number) => {
    setActiveDay(day);
    saveActiveDay(day);
    setGenerationError(null);
  };

  const handleToggleCompleteDay = (day: number) => {
    setCompletedDays((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
      saveCompletedDays(next);
      return next;
    });
  };

  const handleCompleteDay = (day: number) => {
    setCompletedDays((prev) => {
      if (prev.includes(day)) return prev;
      const next = [...prev, day];
      saveCompletedDays(next);
      return next;
    });
  };

  const handleGenerateDay = async (dayItem: DayScheduleItem) => {
    setIsGeneratingDay(dayItem.day);
    setGenerationError(null);
    try {
      const generated = await generateDailyLesson(apiKey, dayItem, settings.persona);
      setLessons((prev) => {
        const next = { ...prev, [dayItem.day]: generated };
        saveLessons(next);
        return next;
      });
    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'Tạo bài học thất bại.');
    } finally {
      setIsGeneratingDay(null);
    }
  };

  const handleMarkMastered = (cardId: string, mastered: boolean) => {
    setMasteredCardIds((prev) => {
      const next = mastered
        ? prev.includes(cardId)
          ? prev
          : [...prev, cardId]
        : prev.filter((id) => id !== cardId);
      saveMasteredCardIds(next);
      return next;
    });
  };

  const handleToggleStar = (cardId: string) => {
    setStarredCardIds((prev) => {
      const next = prev.includes(cardId)
        ? prev.filter((id) => id !== cardId)
        : [...prev, cardId];
      saveStarredCardIds(next);
      return next;
    });
  };

  const handleAddExtraExample = (day: number, cardId: string, example: string) => {
    if (day === 0) {
      const isCustom = customFlashcards.some((c) => c.id === cardId);
      if (isCustom) {
        setCustomFlashcards((prev) => {
          const next = prev.map((fc) =>
            fc.id === cardId
              ? { ...fc, extraExamples: [...(fc.extraExamples || []), example] }
              : fc
          );
          saveCustomFlashcards(next);
          return next;
        });
      } else {
        setDefaultExtraExamples((prev) => {
          const next = {
            ...prev,
            [cardId]: [...(prev[cardId] || []), example],
          };
          saveDefaultCardExtraExamples(next);
          return next;
        });
      }
      return;
    }

    setLessons((prev) => {
      const lesson = prev[day];
      if (!lesson) return prev;
      const updatedLesson: DailyLesson = {
        ...lesson,
        flashcards: lesson.flashcards.map((fc) =>
          fc.id === cardId
            ? { ...fc, extraExamples: [...(fc.extraExamples || []), example] }
            : fc
        ),
      };
      const next = { ...prev, [day]: updatedLesson };
      saveLessons(next);
      return next;
    });
  };

  const handleAddCustomFlashcards = (cards: Flashcard[]) => {
    setCustomFlashcards((prev) => {
      const existingLower = new Set(prev.map((c) => c.term.toLowerCase()));
      const uniqueNew = cards.filter((c) => !existingLower.has(c.term.toLowerCase()));
      const next = [...uniqueNew, ...prev];
      saveCustomFlashcards(next);
      return next;
    });
  };

  const handleUpdateQuestionWork = (
    questionId: string,
    updater: (prev: QuestionWork) => QuestionWork
  ) => {
    setQuestionWork((prev) => {
      const current = prev[questionId] || { outline: '', pinnedConnectors: [] };
      const next = { ...prev, [questionId]: updater(current) };
      saveQuestionWork(next);
      return next;
    });
  };

  const handleSaveMockSession = (session: MockTestSession) => {
    setMockSessions((prev) => {
      const exists = prev.some((s) => s.id === session.id);
      const next = exists
        ? prev.map((s) => (s.id === session.id ? session : s))
        : [session, ...prev];
      saveMockSessions(next);
      return next;
    });
  };

  const handleReloadFromBackup = () => {
    setSettings(loadSettings());
    setLessons(loadLessons());
    setCompletedDays(loadCompletedDays());
    setMasteredCardIds(loadMasteredCardIds());
    setStarredCardIds(loadStarredCardIds());
    setCustomFlashcards(loadCustomFlashcards());
    setDefaultExtraExamples(loadDefaultCardExtraExamples());
    setQuestionWork(loadQuestionWork());
    setUniversalStories(loadUniversalStories());
    setMockSessions(loadMockSessions());
    setOpicSurvey(loadOpicSurvey());
    setCustomSamples(loadCustomSampleAnswers());
    studyTimer.reloadStudyFromStorage();
  };

  const handleAddCustomSample = (item: SampleAnswerItem) => {
    setCustomSamples((prev) => {
      const next = [item, ...prev];
      saveCustomSampleAnswers(next);
      return next;
    });
  };

  const handleDeleteCustomSample = (id: string) => {
    setCustomSamples((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveCustomSampleAnswers(next);
      return next;
    });
  };

  const handleStartMockForDay = (dayItem: DayScheduleItem) => {
    setPendingMockDayItem(dayItem);
    setActiveMockSessionId(null);
    setActiveTab('mock');
  };

  return (
    <div className="min-h-dvh w-full bg-[#F7F6F2] dark:bg-[#0E0E0D] text-[#141413] dark:text-[#F3F2EC] flex flex-col lg:flex-row">
      <DesktopSidebar
        activeDayItem={activeDayItem}
        activeTab={activeTab}
        hasApiKey={Boolean(apiKey)}
        isOnline={isOnline}
        resolvedTheme={resolvedTheme}
        todayMinutes={studyTimer.todayMinutes}
        targetMinutes={studyTimer.targetMinutes}
        isInLesson={isInLesson}
        isTimerPaused={studyTimer.isPaused}
        isIdlePaused={studyTimer.isIdlePaused}
        onSelectTab={setActiveTab}
        onOpenStudyTimer={() => setStudyModalOpen(true)}
        onOpenStories={() => setStoriesOpen(true)}
        onToggleTheme={() => {
          const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
          const updated = { ...settings, theme: nextTheme } as AppSettings;
          setSettings(updated);
          saveSettings(updated);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-dvh">
        <TopBar
          activeDayItem={activeDayItem}
          activeTab={activeTab}
          hasApiKey={Boolean(apiKey)}
          isOnline={isOnline}
          resolvedTheme={resolvedTheme}
          todayMinutes={studyTimer.todayMinutes}
          targetMinutes={studyTimer.targetMinutes}
          isInLesson={isInLesson}
          isTimerPaused={studyTimer.isPaused}
          isIdlePaused={studyTimer.isIdlePaused}
          onSelectTab={setActiveTab}
          onOpenStories={() => setStoriesOpen(true)}
          onOpenStudyTimer={() => setStudyModalOpen(true)}
          onToggleTheme={() => {
            const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
            const updated = { ...settings, theme: nextTheme } as AppSettings;
            setSettings(updated);
            saveSettings(updated);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          onGoToRoadmap={() => setActiveTab('roadmap')}
        />

        {studyTimer.activeToast && (
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-3">
            <div className="rounded-xl border border-[#2A2A27] bg-[#141413] text-[#F3F2EC] p-3.5 shadow-lg flex items-start gap-2.5">
              <BellRing className="w-4.5 h-4.5 text-[#EF5B3A] shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold">{studyTimer.activeToast.title}</p>
                <p className="text-[11px] text-[#B8B6AE] mt-0.5 leading-relaxed">
                  {studyTimer.activeToast.body}
                </p>
              </div>
              <button
                type="button"
                onClick={studyTimer.dismissToast}
                className="p-1 rounded-lg hover:bg-white/15 shrink-0"
                aria-label="Đóng thông báo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {samplePlayer.isPlaying && activeTab !== 'samples' && samplePlayer.currentItem && (
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 lg:px-8 mt-3">
            <div className="rounded-xl border border-[#E6E3DB] dark:border-[#2A2A27] bg-white dark:bg-[#171715] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveTab('samples')}
                className="flex items-center gap-2.5 min-w-0 text-left flex-1"
              >
                <div className="h-4 flex items-center gap-0.5 shrink-0">
                  {[0.1, 0.28, 0.18].map((delay, i) => (
                    <span
                      key={i}
                      className="w-0.5 h-3.5 rounded-full bg-[#D94826] eva-bar"
                      style={{ animationDelay: `${delay}s` }}
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#D94826] dark:text-[#EF5B3A]">
                    Nghe nền · {samplePlayer.playlistTitle}
                  </p>
                  <p className="text-xs font-bold text-[#141413] dark:text-[#F3F2EC] truncate">
                    {samplePlayer.currentItem.questionNumber
                      ? `Q${samplePlayer.currentItem.questionNumber}`
                      : 'Mẫu'}{' '}
                    · {samplePlayer.currentItem.topicTitle}
                  </p>
                </div>
              </button>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={samplePlayer.next}
                  className="w-8 h-8 rounded-lg border border-[#E6E3DB] dark:border-[#2A2A27] flex items-center justify-center text-[#141413] dark:text-[#F3F2EC]"
                  aria-label="Bài mẫu tiếp theo"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={samplePlayer.stop}
                  className="w-8 h-8 rounded-lg bg-[#D94826] text-white flex items-center justify-center"
                  aria-label="Dừng nghe nền"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-4 md:pt-6 lg:pt-8 pb-24 md:pb-10">
          {activeTab === 'roadmap' && (
            <RoadmapTab
              activeDay={activeDay}
              completedDays={completedDays}
              lessons={lessons}
              masteredCardIds={masteredCardIds}
              questionWork={questionWork}
              isGeneratingDay={isGeneratingDay}
              generationError={generationError}
              todayMinutes={studyTimer.todayMinutes}
              targetMinutes={studyTimer.targetMinutes}
              hourlyReminderEnabled={studyTimer.trackerSettings.hourlyReminderEnabled}
              isStandalone={pwaInstall.isStandalone}
              canPromptInstall={pwaInstall.canPromptInstall}
              onOpenStudyTimer={() => setStudyModalOpen(true)}
              onOpenPwaSetup={() => setOnboardingOpen(true)}
              onPromptInstall={pwaInstall.promptInstall}
              onSelectDay={handleSelectDay}
              onToggleCompleteDay={handleToggleCompleteDay}
              onGenerateDay={handleGenerateDay}
              onNavigateTab={setActiveTab}
              onStartMockForDay={handleStartMockForDay}
              onOpenStoriesDrawer={() => setStoriesOpen(true)}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardsTab
              activeDayItem={activeDayItem}
              lessons={lessons}
              customFlashcards={customFlashcards}
              defaultExtraExamples={defaultExtraExamples}
              masteredCardIds={masteredCardIds}
              starredCardIds={starredCardIds}
              apiKey={apiKey}
              persona={settings.persona}
              ttsRate={settings.ttsRate}
              ttsVoiceURI={settings.ttsVoiceURI}
              isGeneratingDay={isGeneratingDay}
              generationError={generationError}
              onGenerateDay={handleGenerateDay}
              onMarkMastered={handleMarkMastered}
              onToggleStar={handleToggleStar}
              onAddExtraExample={handleAddExtraExample}
              onAddCustomFlashcards={handleAddCustomFlashcards}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'practice' && (
            <PracticeStudioTab
              activeDayItem={activeDayItem}
              lessons={lessons}
              questionWork={questionWork}
              mockSessions={mockSessions}
              apiKey={apiKey}
              persona={settings.persona}
              ttsRate={settings.ttsRate}
              ttsVoiceURI={settings.ttsVoiceURI}
              isGeneratingDay={isGeneratingDay}
              generationError={generationError}
              onGenerateDay={handleGenerateDay}
              onUpdateQuestionWork={handleUpdateQuestionWork}
            />
          )}

          {activeTab === 'samples' && (
            <SampleAnswersTab
              apiKey={apiKey}
              persona={settings.persona}
              survey={opicSurvey}
              ttsVoiceURI={settings.ttsVoiceURI}
              customSamples={customSamples}
              onAddCustomSample={handleAddCustomSample}
              onDeleteCustomSample={handleDeleteCustomSample}
              player={samplePlayer}
            />
          )}

          {activeTab === 'mock' && (
            <MockTestTab
              sessions={mockSessions}
              activeMockSessionId={activeMockSessionId}
              pendingStartDayItem={pendingMockDayItem}
              survey={opicSurvey}
              apiKey={apiKey}
              persona={settings.persona}
              ttsRate={settings.ttsRate}
              ttsVoiceURI={settings.ttsVoiceURI}
              onSaveSession={handleSaveMockSession}
              onSelectSessionId={setActiveMockSessionId}
              onClearPendingDay={() => setPendingMockDayItem(null)}
              onCompleteDay={handleCompleteDay}
              onOpenSurvey={() => setSurveyOpen(true)}
            />
          )}
        </main>
      </div>

      <UniversalStoriesDrawer
        stories={universalStories}
        onUpdateStories={(updated) => {
          setUniversalStories(updated);
          saveUniversalStories(updated);
        }}
        isOpen={storiesOpen}
        onSetOpen={setStoriesOpen}
      />

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <SettingsModal
        isOpen={settingsOpen}
        apiKey={apiKey}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSaveApiKey={(key) => {
          setApiKey(key);
          saveApiKey(key);
        }}
        onSaveSettings={(s) => {
          setSettings(s);
          saveSettings(s);
        }}
        onBackupImported={handleReloadFromBackup}
        onOpenPwaSetup={() => setOnboardingOpen(true)}
      />

      <OnboardingPwaModal
        isOpen={onboardingOpen}
        platform={pwaInstall.platform}
        isStandalone={pwaInstall.isStandalone}
        canPromptInstall={pwaInstall.canPromptInstall}
        apiKey={apiKey}
        ttsRate={settings.ttsRate}
        ttsVoiceURI={settings.ttsVoiceURI}
        onPromptInstall={pwaInstall.promptInstall}
        onSaveApiKey={(key) => {
          setApiKey(key);
          saveApiKey(key);
        }}
        onComplete={() => {
          saveHasOnboarded(true);
          setOnboardingOpen(false);
        }}
      />

      <StudyTimerModal
        isOpen={studyModalOpen}
        todaySeconds={studyTimer.todaySeconds}
        todayMinutes={studyTimer.todayMinutes}
        targetMinutes={studyTimer.targetMinutes}
        isInLesson={isInStudyView}
        isPaused={studyTimer.isPaused}
        isIdlePaused={studyTimer.isIdlePaused}
        trackerSettings={studyTimer.trackerSettings}
        dailyHistory={studyTimer.dailyHistory}
        onClose={() => setStudyModalOpen(false)}
        onTogglePause={() => studyTimer.setManualPaused(!studyTimer.isPaused)}
        onAdjustMinutes={studyTimer.adjustMinutes}
        onResetToday={studyTimer.resetToday}
        onUpdateSettings={studyTimer.updateTrackerSettings}
        onSendTestNotification={studyTimer.sendTestReminder}
      />

      <OpicSurveyModal
        isOpen={surveyOpen}
        survey={opicSurvey}
        onClose={() => setSurveyOpen(false)}
        onSave={(next) => {
          setOpicSurvey(next);
          saveOpicSurvey(next);
        }}
      />
    </div>
  );
}

export default App;
