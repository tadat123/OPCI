export type FlashcardCategory = 'Core Vocab' | 'Collocation' | 'Phrasal Verb' | 'Idiom';

export interface Flashcard {
  id: string;
  term: string;
  type: FlashcardCategory;
  ipa: string;
  meaning_vi: string;
  example: string;
  extraExamples?: string[];
}

export type QuestionCategory =
  | 'Self Intro'
  | 'Description'
  | 'Past vs Present'
  | 'Childhood / First Time'
  | 'Memorable / Problem'
  | 'Role Play Q11'
  | 'Role Play Q12'
  | 'Role Play Q13'
  | 'Discussion Q14'
  | 'Discussion Q15';

export interface PracticeQuestion {
  id: string;
  category: QuestionCategory;
  topic: string;
  prompt: string;
}

export interface DailyLesson {
  day: number;
  generatedAt: string;
  flashcards: Flashcard[];
  questions: PracticeQuestion[];
}

export type EstimatedLevel = 'IM1' | 'IM2' | 'IM3' | 'IH' | 'AL';

export interface ExaminerFeedback {
  estimated_level: EstimatedLevel;
  transcript: string;
  task_fulfillment_vi: {
    passed: boolean;
    critique_vi: string;
  };
  past_tense_errors: Array<{
    wrong: string;
    correction: string;
    explanation_vi: string;
  }>;
  pronunciation_issues: Array<{
    word: string;
    issue_vi: string;
  }>;
  connectors_used: string[];
  al_upgrades: Array<{
    original: string;
    upgraded: string;
    reason_vi: string;
  }>;
  overall_feedback_vi: string;
}

export interface SpeechSnapshot {
  heardTranscript: string;
  avgPitchHz: number | null;
  pitchRangeSemitones: number;
  estimatedWpm: number;
  intonationLabel: string;
  pitchCurve: Array<number | null>;
  energyCurve: number[];
}

export interface AttemptRecord {
  audioKey: string;
  durationSec: number;
  mimeType: string;
  recordedAt: string;
  speechSnapshot?: SpeechSnapshot;
  feedback?: ExaminerFeedback;
}

export interface QuestionWork {
  outline: string;
  pinnedConnectors: string[];
  attempt1?: AttemptRecord;
  attempt2?: AttemptRecord;
}

export interface UniversalStory {
  id: string;
  title: string;
  icon: string;
  bestForTopics: string[];
  keyPhrases: string[];
  outlineNotes: string;
}

export interface UserPersona {
  occupation: string;
  livingSituation: string;
  hobbies: string;
  extraNotes: string;
}

export type ThemeMode = 'system' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemeMode;
  modelName: string;
  ttsRate: number;
  ttsVoiceURI: string;
  persona: UserPersona;
}

export type DayMode =
  | 'standard'
  | 'phase_review'
  | 'mini_mock'
  | 'full_mock'
  | 'weakness_fix'
  | 'final_review';

export interface DayScheduleItem {
  day: number;
  dateDisplay: string;
  isoDate: string;
  phase: 1 | 2 | 3 | 4;
  phaseName: string;
  title: string;
  subtitle: string;
  mode: DayMode;
  promptRequirement: string;
  hasEmergencyFillers?: boolean;
}

export interface MockTestAnswer {
  audioKey: string;
  durationSec: number;
  mimeType: string;
  recordedAt: string;
  playCount: number;
  feedback?: ExaminerFeedback;
}

export interface MockTestSession {
  id: string;
  type: 'mini' | 'full' | 'al_drill';
  linkedDay?: number;
  createdAt: string;
  completedAt?: string;
  durationLimitSec: number;
  elapsedSec: number;
  questions: PracticeQuestion[];
  answers: Record<string, MockTestAnswer>;
}

export type OpicWorkStatus = 'none' | 'business' | 'freelance' | 'educator';
export type OpicStudentStatus = 'no_over5y' | 'no_recent' | 'yes';
export type OpicLivingStatus = 'alone_house_apt' | 'family_house_apt' | 'roommates';

export interface OpicSurveyConfig {
  workStatus: OpicWorkStatus;
  studentStatus: OpicStudentStatus;
  livingStatus: OpicLivingStatus;
  selectedTopics: string[];
  selfAssessmentLevel: 3 | 4 | 5 | 6;
  examDateIso: string;
}

export type MainTab = 'roadmap' | 'flashcards' | 'practice' | 'samples' | 'mock';

export interface SampleScriptSection {
  stepLabel: string;
  en: string;
  vi: string;
}

export interface SampleAnswerItem {
  id: string;
  questionNumber?: number;
  topicId: string;
  topicTitle: string;
  category: QuestionCategory;
  prompt: string;
  sections: SampleScriptSection[];
  highlights: string[];
  keywordOutline: string[];
  createdAt?: string;
  isCustom?: boolean;
}

export interface PrebuiltSampleExam {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  topicsSummary: string[];
  items: SampleAnswerItem[];
}

export interface StudyReminderSlot {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

export interface StudyTrackerSettings {
  targetMinutes: number;
  hourlyReminderEnabled: boolean;
  hourlyStartHour: number;
  hourlyEndHour: number;
  soundAlertEnabled: boolean;
  fixedSlots: StudyReminderSlot[];
}

export interface StudyToast {
  id: string;
  title: string;
  body: string;
  kind: 'hourly' | 'slot' | 'milestone' | 'test';
}
