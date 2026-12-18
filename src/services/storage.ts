import {
  AppSettings,
  DailyLesson,
  Flashcard,
  MockTestSession,
  OpicSurveyConfig,
  QuestionWork,
  SampleAnswerItem,
  StudyTrackerSettings,
  UniversalStory,
} from '../types';
import { DEFAULT_UNIVERSAL_STORIES } from '../data/connectors';
import { DEFAULT_SAFE_SURVEY_CONFIG } from '../data/opicSurvey';

const KEYS = {
  API_KEY: 'opic_al_v1_api_key',
  SETTINGS: 'opic_al_v1_settings',
  LESSONS: 'opic_al_v1_lessons',
  COMPLETED_DAYS: 'opic_al_v1_completed_days',
  MASTERED_CARDS: 'opic_al_v1_mastered_cards',
  STARRED_CARDS: 'opic_al_v1_starred_cards',
  QUESTION_WORK: 'opic_al_v1_question_work',
  STORIES: 'opic_al_v1_universal_stories',
  MOCK_SESSIONS: 'opic_al_v1_mock_sessions',
  ACTIVE_DAY: 'opic_al_v1_active_day',
  STUDY_SECONDS: 'opic_al_v1_study_seconds',
  STUDY_TRACKER_SETTINGS: 'opic_al_v1_study_tracker_settings',
  FIRED_REMINDERS: 'opic_al_v1_fired_reminders',
  ONBOARDED: 'opic_al_v1_onboarded',
  CUSTOM_FLASHCARDS: 'opic_al_v1_custom_flashcards',
  DEFAULT_CARD_EXAMPLES: 'opic_al_v1_default_card_examples',
  OPIC_SURVEY: 'opic_al_v1_survey_config',
  CUSTOM_SAMPLES: 'opic_al_v1_custom_samples',
} as const;

export const DEFAULT_STUDY_TRACKER_SETTINGS: StudyTrackerSettings = {
  targetMinutes: 90,
  hourlyReminderEnabled: true,
  hourlyStartHour: 8,
  hourlyEndHour: 22,
  soundAlertEnabled: true,
  fixedSlots: [
    { id: 'slot-morning', time: '08:00', label: 'Flashcards (20 phút sáng)', enabled: true },
    { id: 'slot-noon', time: '12:30', label: 'Ôn cụm AL (15 phút trưa)', enabled: true },
    { id: 'slot-evening', time: '20:00', label: 'Luyện nói AL (55 phút tối)', enabled: true },
  ],
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  modelName: 'gemini-flash-latest',
  ttsRate: 0.95,
  ttsVoiceURI: '',
  persona: {
    occupation: 'Nhân viên văn phòng / Kỹ sư (Office worker / Engineer tại Việt Nam)',
    livingSituation: 'Sống tại căn hộ / nhà riêng ở thành phố lớn',
    hobbies: 'Xem phim, nghe nhạc, đi dạo công viên, cà phê/ăn uống cùng bạn bè, du lịch',
    extraNotes: 'Thường xuyên đi làm giờ hành chính, hay gặp tình huống kẹt xe, đặt đồ online, sử dụng mobile banking.',
  },
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed saving ${key} to localStorage`, err);
  }
}

export function loadApiKey(): string {
  try {
    const stored = (localStorage.getItem(KEYS.API_KEY) || '').trim();
    if (stored) return stored;
  } catch {
    // ignore storage errors
  }
  return (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
}

export function saveApiKey(key: string): void {
  try {
    localStorage.setItem(KEYS.API_KEY, key.trim());
  } catch (err) {
    console.error('Failed saving API key', err);
  }
}

export function loadSettings(): AppSettings {
  const stored = readJson<Partial<AppSettings>>(KEYS.SETTINGS, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    modelName: stored.modelName?.trim() || DEFAULT_SETTINGS.modelName,
    persona: {
      ...DEFAULT_SETTINGS.persona,
      ...(stored.persona || {}),
    },
  };
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.SETTINGS, settings);
}

export function loadLessons(): Record<number, DailyLesson> {
  return readJson<Record<number, DailyLesson>>(KEYS.LESSONS, {});
}

export function saveLessons(lessons: Record<number, DailyLesson>): void {
  writeJson(KEYS.LESSONS, lessons);
}

export function loadCompletedDays(): number[] {
  return readJson<number[]>(KEYS.COMPLETED_DAYS, []);
}

export function saveCompletedDays(days: number[]): void {
  writeJson(KEYS.COMPLETED_DAYS, days);
}

export function loadMasteredCardIds(): string[] {
  return readJson<string[]>(KEYS.MASTERED_CARDS, []);
}

export function saveMasteredCardIds(ids: string[]): void {
  writeJson(KEYS.MASTERED_CARDS, ids);
}

export function loadStarredCardIds(): string[] {
  return readJson<string[]>(KEYS.STARRED_CARDS, []);
}

export function saveStarredCardIds(ids: string[]): void {
  writeJson(KEYS.STARRED_CARDS, ids);
}

export function loadQuestionWork(): Record<string, QuestionWork> {
  return readJson<Record<string, QuestionWork>>(KEYS.QUESTION_WORK, {});
}

export function saveQuestionWork(work: Record<string, QuestionWork>): void {
  writeJson(KEYS.QUESTION_WORK, work);
}

export function loadUniversalStories(): UniversalStory[] {
  const saved = readJson<UniversalStory[] | null>(KEYS.STORIES, null);
  return saved && saved.length > 0 ? saved : DEFAULT_UNIVERSAL_STORIES;
}

export function saveUniversalStories(stories: UniversalStory[]): void {
  writeJson(KEYS.STORIES, stories);
}

export function loadMockSessions(): MockTestSession[] {
  return readJson<MockTestSession[]>(KEYS.MOCK_SESSIONS, []);
}

export function saveMockSessions(sessions: MockTestSession[]): void {
  writeJson(KEYS.MOCK_SESSIONS, sessions);
}

export function loadActiveDay(defaultDay: number): number {
  const raw = readJson<number | null>(KEYS.ACTIVE_DAY, null);
  if (raw && raw >= 1 && raw <= 24) return raw;
  return defaultDay;
}

export function saveActiveDay(day: number): void {
  writeJson(KEYS.ACTIVE_DAY, day);
}

export function loadDailyStudySeconds(): Record<string, number> {
  return readJson<Record<string, number>>(KEYS.STUDY_SECONDS, {});
}

export function saveDailyStudySeconds(map: Record<string, number>): void {
  writeJson(KEYS.STUDY_SECONDS, map);
}

export function loadStudyTrackerSettings(): StudyTrackerSettings {
  const stored = readJson<Partial<StudyTrackerSettings>>(KEYS.STUDY_TRACKER_SETTINGS, {});
  return {
    ...DEFAULT_STUDY_TRACKER_SETTINGS,
    ...stored,
    fixedSlots: Array.isArray(stored.fixedSlots)
      ? stored.fixedSlots
      : DEFAULT_STUDY_TRACKER_SETTINGS.fixedSlots,
  };
}

export function saveStudyTrackerSettings(settings: StudyTrackerSettings): void {
  writeJson(KEYS.STUDY_TRACKER_SETTINGS, settings);
}

export function loadFiredReminders(): string[] {
  return readJson<string[]>(KEYS.FIRED_REMINDERS, []);
}

export function saveFiredReminders(keys: string[]): void {
  writeJson(KEYS.FIRED_REMINDERS, keys.slice(-200));
}

export function loadHasOnboarded(): boolean {
  try {
    return localStorage.getItem(KEYS.ONBOARDED) === 'true';
  } catch {
    return false;
  }
}

export function saveHasOnboarded(done: boolean): void {
  try {
    localStorage.setItem(KEYS.ONBOARDED, done ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadCustomFlashcards(): Flashcard[] {
  return readJson<Flashcard[]>(KEYS.CUSTOM_FLASHCARDS, []);
}

export function saveCustomFlashcards(cards: Flashcard[]): void {
  writeJson(KEYS.CUSTOM_FLASHCARDS, cards);
}

export function loadDefaultCardExtraExamples(): Record<string, string[]> {
  return readJson<Record<string, string[]>>(KEYS.DEFAULT_CARD_EXAMPLES, {});
}

export function saveDefaultCardExtraExamples(map: Record<string, string[]>): void {
  writeJson(KEYS.DEFAULT_CARD_EXAMPLES, map);
}

export function loadOpicSurvey(): OpicSurveyConfig {
  const stored = readJson<Partial<OpicSurveyConfig>>(KEYS.OPIC_SURVEY, {});
  return {
    ...DEFAULT_SAFE_SURVEY_CONFIG,
    ...stored,
    selectedTopics:
      Array.isArray(stored.selectedTopics) && stored.selectedTopics.length > 0
        ? stored.selectedTopics
        : DEFAULT_SAFE_SURVEY_CONFIG.selectedTopics,
  };
}

export function saveOpicSurvey(survey: OpicSurveyConfig): void {
  writeJson(KEYS.OPIC_SURVEY, survey);
}

export function loadCustomSampleAnswers(): SampleAnswerItem[] {
  return readJson<SampleAnswerItem[]>(KEYS.CUSTOM_SAMPLES, []);
}

export function saveCustomSampleAnswers(items: SampleAnswerItem[]): void {
  writeJson(KEYS.CUSTOM_SAMPLES, items);
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  lessons: Record<number, DailyLesson>;
  completedDays: number[];
  masteredCardIds: string[];
  starredCardIds: string[];
  questionWork: Record<string, QuestionWork>;
  universalStories: UniversalStory[];
  mockSessions: MockTestSession[];
  dailyStudySeconds?: Record<string, number>;
  studyTrackerSettings?: StudyTrackerSettings;
  customFlashcards?: Flashcard[];
  defaultCardExtraExamples?: Record<string, string[]>;
  opicSurvey?: OpicSurveyConfig;
  customSampleAnswers?: SampleAnswerItem[];
}

export function exportBackupJson(): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: loadSettings(),
    lessons: loadLessons(),
    completedDays: loadCompletedDays(),
    masteredCardIds: loadMasteredCardIds(),
    starredCardIds: loadStarredCardIds(),
    questionWork: loadQuestionWork(),
    universalStories: loadUniversalStories(),
    mockSessions: loadMockSessions(),
    dailyStudySeconds: loadDailyStudySeconds(),
    studyTrackerSettings: loadStudyTrackerSettings(),
    customFlashcards: loadCustomFlashcards(),
    defaultCardExtraExamples: loadDefaultCardExtraExamples(),
    opicSurvey: loadOpicSurvey(),
    customSampleAnswers: loadCustomSampleAnswers(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importBackupJson(raw: string): BackupPayload {
  const parsed = JSON.parse(raw) as Partial<BackupPayload>;
  if (!parsed || parsed.version !== 1) {
    throw new Error('File backup không đúng định dạng OPIc AL Sprint (version 1).');
  }
  if (parsed.settings) saveSettings({ ...DEFAULT_SETTINGS, ...parsed.settings });
  if (parsed.lessons) saveLessons(parsed.lessons);
  if (Array.isArray(parsed.completedDays)) saveCompletedDays(parsed.completedDays);
  if (Array.isArray(parsed.masteredCardIds)) saveMasteredCardIds(parsed.masteredCardIds);
  if (Array.isArray(parsed.starredCardIds)) saveStarredCardIds(parsed.starredCardIds);
  if (parsed.questionWork) saveQuestionWork(parsed.questionWork);
  if (Array.isArray(parsed.universalStories)) saveUniversalStories(parsed.universalStories);
  if (Array.isArray(parsed.mockSessions)) saveMockSessions(parsed.mockSessions);
  if (parsed.dailyStudySeconds) saveDailyStudySeconds(parsed.dailyStudySeconds);
  if (parsed.studyTrackerSettings) {
    saveStudyTrackerSettings({ ...DEFAULT_STUDY_TRACKER_SETTINGS, ...parsed.studyTrackerSettings });
  }
  if (Array.isArray(parsed.customFlashcards)) saveCustomFlashcards(parsed.customFlashcards);
  if (parsed.defaultCardExtraExamples) saveDefaultCardExtraExamples(parsed.defaultCardExtraExamples);
  if (parsed.opicSurvey) saveOpicSurvey({ ...DEFAULT_SAFE_SURVEY_CONFIG, ...parsed.opicSurvey });
  if (Array.isArray(parsed.customSampleAnswers)) saveCustomSampleAnswers(parsed.customSampleAnswers);

  return {
    version: 1,
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    settings: loadSettings(),
    lessons: loadLessons(),
    completedDays: loadCompletedDays(),
    masteredCardIds: loadMasteredCardIds(),
    starredCardIds: loadStarredCardIds(),
    questionWork: loadQuestionWork(),
    universalStories: loadUniversalStories(),
    mockSessions: loadMockSessions(),
    dailyStudySeconds: loadDailyStudySeconds(),
    studyTrackerSettings: loadStudyTrackerSettings(),
    customFlashcards: loadCustomFlashcards(),
    defaultCardExtraExamples: loadDefaultCardExtraExamples(),
    opicSurvey: loadOpicSurvey(),
    customSampleAnswers: loadCustomSampleAnswers(),
  };
}
