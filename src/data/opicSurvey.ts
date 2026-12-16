import {
  OpicLivingStatus,
  OpicStudentStatus,
  OpicSurveyConfig,
  OpicWorkStatus,
} from '../types';

export const WORK_OPTIONS: Array<{ id: OpicWorkStatus; label_vi: string; label_en: string }> = [
  {
    id: 'none',
    label_vi: 'Không có kinh nghiệm làm việc (Né chủ đề Công việc)',
    label_en: 'No work experience',
  },
  {
    id: 'business',
    label_vi: 'Đi làm công ty / Kỹ sư / Nhân viên văn phòng',
    label_en: 'Business / Corporate / IT Engineer',
  },
  {
    id: 'freelance',
    label_vi: 'Làm tự do / Kinh doanh riêng',
    label_en: 'Self-employed / Freelancer',
  },
  {
    id: 'educator',
    label_vi: 'Giáo viên / Giảng viên',
    label_en: 'Teacher / Educator',
  },
];

export const STUDENT_OPTIONS: Array<{ id: OpicStudentStatus; label_vi: string; label_en: string }> = [
  {
    id: 'no_over5y',
    label_vi: 'Không đi học (Đã tốt nghiệp trên 5 năm — Né trường lớp)',
    label_en: 'No, last attended school more than 5 years ago',
  },
  {
    id: 'no_recent',
    label_vi: 'Không đi học (Mới tốt nghiệp dưới 5 năm)',
    label_en: 'No, graduated within the last 5 years',
  },
  {
    id: 'yes',
    label_vi: 'Đang là sinh viên / học viên',
    label_en: 'Yes, currently taking classes',
  },
];

export const LIVING_OPTIONS: Array<{ id: OpicLivingStatus; label_vi: string; label_en: string }> = [
  {
    id: 'alone_house_apt',
    label_vi: 'Sống một mình ở nhà riêng / căn hộ',
    label_en: 'Personally live alone in a house or apartment',
  },
  {
    id: 'family_house_apt',
    label_vi: 'Sống cùng gia đình ở nhà riêng / căn hộ',
    label_en: 'Live with family in a house or apartment',
  },
  {
    id: 'roommates',
    label_vi: 'Ở ghép cùng bạn bè / đồng nghiệp',
    label_en: 'Live with friends or roommates',
  },
];

export interface SurveyTopicOption {
  id: string;
  label_vi: string;
  label_en: string;
  icon: string;
}

export interface SurveyTopicGroup {
  partTitle: string;
  items: SurveyTopicOption[];
}

export const SURVEY_TOPIC_GROUPS: SurveyTopicGroup[] = [
  {
    partTitle: 'Phần 4: Hoạt động giải trí (Leisure)',
    items: [
      { id: 'movies', label_vi: 'Xem phim / Rạp phim', label_en: 'Going to the movies', icon: '🎬' },
      { id: 'concerts', label_vi: 'Xem ca nhạc / Concert', label_en: 'Going to concerts', icon: '🎤' },
      { id: 'parks', label_vi: 'Đi công viên', label_en: 'Going to parks', icon: '🌳' },
      { id: 'beach', label_vi: 'Đi biển', label_en: 'Going to the beach', icon: '🏖️' },
      { id: 'cafe', label_vi: 'Đi quán cà phê / Nhà hàng', label_en: 'Going to cafes / restaurants', icon: '☕' },
      { id: 'shopping', label_vi: 'Mua sắm', label_en: 'Shopping', icon: '🛍️' },
      { id: 'museums', label_vi: 'Bảo tàng / Triển lãm', label_en: 'Going to museums', icon: '🏛️' },
    ],
  },
  {
    partTitle: 'Phần 5: Sở thích (Hobbies & Interests)',
    items: [
      { id: 'tv_reality', label_vi: 'Xem TV / Series trực tuyến', label_en: 'Watching TV / streaming series', icon: '📺' },
      { id: 'music', label_vi: 'Nghe nhạc', label_en: 'Listening to music', icon: '🎧' },
      { id: 'cooking', label_vi: 'Nấu ăn', label_en: 'Cooking', icon: '🍳' },
      { id: 'reading', label_vi: 'Đọc sách', label_en: 'Reading', icon: '📖' },
      { id: 'gaming', label_vi: 'Chơi game', label_en: 'Playing video games', icon: '🎮' },
      { id: 'photography', label_vi: 'Chụp ảnh', label_en: 'Photography', icon: '📷' },
    ],
  },
  {
    partTitle: 'Phần 6: Thể thao & Vận động (Sports)',
    items: [
      { id: 'walking', label_vi: 'Đi bộ / Tản bộ', label_en: 'Walking', icon: '🚶' },
      { id: 'jogging', label_vi: 'Chạy bộ', label_en: 'Jogging / Running', icon: '🏃' },
      { id: 'fitness', label_vi: 'Tập gym / Thể hình', label_en: 'Working out / Fitness', icon: '💪' },
      { id: 'volleyball', label_vi: 'Bóng chuyền / Thể thao nhóm', label_en: 'Volleyball / casual team sports', icon: '🏐' },
      { id: 'swimming', label_vi: 'Bơi lội', label_en: 'Swimming', icon: '🏊' },
      { id: 'cycling', label_vi: 'Đạp xe', label_en: 'Bicycling', icon: '🚴' },
    ],
  },
  {
    partTitle: 'Phần 7: Du lịch & Nghỉ dưỡng (Vacation & Travel)',
    items: [
      { id: 'staycation', label_vi: 'Nghỉ tại nhà (Staycation)', label_en: 'Staying at home during vacation (Staycation)', icon: '🛋️' },
      { id: 'domestic_trips', label_vi: 'Du lịch trong nước', label_en: 'Domestic travel', icon: '🚗' },
      { id: 'overseas_trips', label_vi: 'Du lịch nước ngoài', label_en: 'Overseas travel', icon: '✈️' },
    ],
  },
];

export const ALL_SURVEY_TOPICS_MAP: Record<string, SurveyTopicOption> = Object.fromEntries(
  SURVEY_TOPIC_GROUPS.flatMap((g) => g.items.map((item) => [item.id, item]))
);

export const DEFAULT_SAFE_SURVEY_CONFIG: OpicSurveyConfig = {
  workStatus: 'none',
  studentStatus: 'no_over5y',
  livingStatus: 'alone_house_apt',
  selectedTopics: [
    'movies',
    'concerts',
    'parks',
    'beach',
    'cafe',
    'shopping',
    'tv_reality',
    'music',
    'cooking',
    'walking',
    'jogging',
    'fitness',
    'staycation',
    'domestic_trips',
  ],
  selfAssessmentLevel: 5,
  examDateIso: '2026-12-18T08:00:00+07:00',
};

export const ENGINEER_SURVEY_PRESET: OpicSurveyConfig = {
  workStatus: 'business',
  studentStatus: 'no_over5y',
  livingStatus: 'alone_house_apt',
  selectedTopics: [
    'movies',
    'concerts',
    'parks',
    'beach',
    'cafe',
    'shopping',
    'tv_reality',
    'music',
    'cooking',
    'walking',
    'fitness',
    'volleyball',
    'staycation',
    'domestic_trips',
  ],
  selfAssessmentLevel: 5,
  examDateIso: '2026-12-18T08:00:00+07:00',
};

export function formatSurveyForGeminiPrompt(survey: OpicSurveyConfig): string {
  const workLabel = WORK_OPTIONS.find((w) => w.id === survey.workStatus)?.label_en || 'No work experience';
  const studentLabel =
    STUDENT_OPTIONS.find((s) => s.id === survey.studentStatus)?.label_en ||
    'No, last attended school more than 5 years ago';
  const livingLabel =
    LIVING_OPTIONS.find((l) => l.id === survey.livingStatus)?.label_en ||
    'Personally live alone in a house or apartment';

  const topicLabels = survey.selectedTopics
    .map((id) => ALL_SURVEY_TOPICS_MAP[id]?.label_en)
    .filter(Boolean);

  const avoidRules: string[] = [];
  if (survey.workStatus === 'none') {
    avoidRules.push(
      'CRITICAL: The candidate selected "No work experience". NEVER ask workplace/office/boss/colleague/job-project questions or office Role Plays.'
    );
  }
  if (survey.studentStatus !== 'yes') {
    avoidRules.push(
      'CRITICAL: The candidate is NOT a student. NEVER ask current school/university/professor/exam-class questions.'
    );
  }

  return [
    `Official ACTFL OPIc Background Survey Selections:`,
    `- Part 1 (Work): ${workLabel}`,
    `- Part 2 (Education): ${studentLabel}`,
    `- Part 3 (Housing): ${livingLabel}`,
    `- Parts 4–7 Selected Topics (${topicLabels.length} items): ${topicLabels.join(', ')}`,
    `- Self-Assessment Level Selected: Level ${survey.selfAssessmentLevel} (Target ceiling: Advanced Low — includes multi-tense narratives, Role Play Q11–13, and abstract societal Discussion Q14–15)`,
    ...avoidRules,
  ].join('\n');
}
