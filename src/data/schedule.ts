import { DayScheduleItem } from '../types';

export const EXAM_DATE_ISO = '2026-12-21T08:00:00+07:00';

export const PHASE_INFO: Record<1 | 2 | 3 | 4, { title: string; badge: string; colorClass: string }> = {
  1: {
    title: 'Phase 1: Living & Entertainment',
    badge: 'Ngày 1 – 6',
    colorClass: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
  },
  2: {
    title: 'Phase 2: Travel, Nature & Lifestyle',
    badge: 'Ngày 7 – 13',
    colorClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  },
  3: {
    title: 'Phase 3: Utilities & Discussion Q14–15',
    badge: 'Ngày 14 – 19',
    colorClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  },
  4: {
    title: 'Phase 4: Final Sprint',
    badge: 'Ngày 20 – 24',
    colorClass: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  },
};

export const SCHEDULE_24_DAYS: DayScheduleItem[] = [
  // Phase 1
  {
    day: 1,
    dateDisplay: '27/11',
    isoDate: '2026-11-27',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Housing (3 Qs)',
    subtitle: 'Description + Past vs Present + Memorable/Problem',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 3 questions on Housing: (1) Description of current home/neighborhood, (2) Past vs Present changes in housing or neighborhood, (3) Memorable / Problem experience at home (e.g., repair/maintenance issue or moving).',
  },
  {
    day: 2,
    dateDisplay: '28/11',
    isoDate: '2026-11-28',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Furniture (3 Qs) + Role Play: Furniture (Q11–13)',
    subtitle: '3 Combo Qs + 3 Role Play Qs (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 standard Furniture questions (Description of favorite piece, Past vs Present / First Time buying furniture, Memorable/Problem with furniture) PLUS 3 Role Play questions (Role Play Q11: call a furniture store & ask 3-4 questions about an item; Role Play Q12: furniture arrived damaged/delayed - apologize & propose 2-3 solutions; Role Play Q13: past real experience dealing with a defective product or delivery problem).',
  },
  {
    day: 3,
    dateDisplay: '29/11',
    isoDate: '2026-11-29',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Movies (3 Qs) + Role Play: Movie (Q11–13)',
    subtitle: '3 Combo Qs + 3 Role Play Qs (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 standard Movies questions (Description of favorite genre/theater, Childhood / First Time watching a movie or Past vs Present viewing habits, Memorable movie experience) PLUS 3 Role Play questions (Role Play Q11: call friend or cinema to ask 3-4 questions about a movie/showtime; Role Play Q12: unexpected schedule/ticket mix-up - offer 2-3 alternatives; Role Play Q13: past experience when movie plans went wrong).',
  },
  {
    day: 4,
    dateDisplay: '30/11',
    isoDate: '2026-11-30',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Music (3 Qs) + Role Play: Performance (Q11–13)',
    subtitle: '3 Combo Qs + 3 Role Play Qs (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 standard Music questions (Description of favorite music/artists, Childhood / First Time or Past vs Present listening habits, Memorable live music/song experience) PLUS 3 Role Play questions (Role Play Q11: call box office/friend to ask 3-4 questions about a concert/performance; Role Play Q12: sold-out seats or friend fell sick before concert - propose 2-3 solutions; Role Play Q13: past time an event/concert plan changed unexpectedly).',
  },
  {
    day: 5,
    dateDisplay: '01/12',
    isoDate: '2026-12-01',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Free Time (3 Qs) + Family & Friends (3 Qs)',
    subtitle: '2 Combos: Free Time & Social Life (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Free Time questions (Description of typical weekend/free time, Past vs Present free time routine, Memorable/Unexpected free time experience) PLUS 3 Family & Friends questions (Description of close friend/family member, Childhood / First Time hanging out or family tradition, Memorable gathering/problem solved together).',
  },
  {
    day: 6,
    dateDisplay: '02/12',
    isoDate: '2026-12-02',
    phase: 1,
    phaseName: 'Living & Entertainment',
    title: 'Phase 1 Review (Random Combo + RP)',
    subtitle: 'Ôn lại từ chưa thuộc Phase 1 + 1 Combo ngẫu nhiên + 1 Role Play',
    mode: 'phase_review',
    promptRequirement:
      'Phase 1 Review (Housing, Furniture, Movies, Music, Free Time, Family & Friends). Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) synthesizing Phase 1, and exactly 6 questions: 1 unexpected 3-question combo mixing two Phase 1 topics (e.g., Description + Past vs Present + Memorable/Problem) PLUS 1 full Role Play triad (Q11, Q12, Q13) from Phase 1 topics.',
  },

  // Phase 2
  {
    day: 7,
    dateDisplay: '03/12',
    isoDate: '2026-12-03',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Park (3 Qs) + Weather (3 Qs)',
    subtitle: '2 Combos: Nature & Climate (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Park questions (Description of favorite local park, Childhood / First Time or Past vs Present park visits, Memorable experience at a park) PLUS 3 Weather questions (Description of local seasons/favorite weather, Past vs Present weather changes, Memorable experience caused by sudden bad weather/rainstorm).',
  },
  {
    day: 8,
    dateDisplay: '04/12',
    isoDate: '2026-12-04',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Domestic Trips (3 Qs) + Overseas Trips (3 Qs)',
    subtitle: '2 Combos: Travel Narratives (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Domestic Trips questions (Description of favorite local destination & prep routine, First Time / Childhood domestic trip, Memorable/Problem during a domestic trip) PLUS 3 Overseas Trips questions (Description of ideal overseas destination/travel style, First Time traveling abroad or Past vs Present, Memorable cultural shock or unexpected problem abroad).',
  },
  {
    day: 9,
    dateDisplay: '05/12',
    isoDate: '2026-12-05',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Role Play: Hotel (Q11–13) + Travel Agency (Q11–13)',
    subtitle: 'Double Role Play Intensive (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) for travel/hospitality and exactly 6 Role Play questions: Triad 1 — Hotel (Q11: call hotel reception to ask 3-4 questions about room/amenities; Q12: room AC broken/wrong booking upon check-in - resolve with 2-3 options; Q13: past real hotel or accommodation issue) AND Triad 2 — Travel Agency (Q11: call agency to ask 3-4 questions about a tour package; Q12: tour schedule cancelled due to weather - negotiate 2-3 alternatives; Q13: past real travel disruption).',
  },
  {
    day: 10,
    dateDisplay: '06/12',
    isoDate: '2026-12-06',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Health & Food (3 Qs)',
    subtitle: 'Habits, Past vs Present & Memorable Health Experience',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 3 questions on Health & Food: (1) Description of daily diet and exercise/health routine, (2) Past vs Present changes in eating or fitness habits since starting work, (3) Memorable / Problem experience related to health, stress, or food.',
  },
  {
    day: 11,
    dateDisplay: '07/12',
    isoDate: '2026-12-07',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Restaurants (3 Qs)',
    subtitle: 'Dining Preferences, Evolution & Memorable Visit',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 3 questions on Restaurants: (1) Description of favorite restaurant/cuisine and atmosphere, (2) Childhood / First Time or Past vs Present dining-out habits, (3) Memorable / Problem dining experience (great service or long wait/wrong order).',
  },
  {
    day: 12,
    dateDisplay: '08/12',
    isoDate: '2026-12-08',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Shopping & Fashion (3 Qs) + Role Play: Clothing (Q11–13)',
    subtitle: '3 Combo Qs + 3 Role Play Qs (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Shopping & Fashion questions (Description of shopping habits & preferred style, Past vs Present online vs in-store shopping, Memorable shopping mistake or great bargain) PLUS 3 Role Play questions on Clothing (Q11: call store to ask 3-4 questions about a jacket/outfit; Q12: wrong size/defective item delivered - ask for refund/exchange with 2-3 solutions; Q13: past time you returned/exchanged an item).',
  },
  {
    day: 13,
    dateDisplay: '09/12',
    isoDate: '2026-12-09',
    phase: 2,
    phaseName: 'Travel, Nature & Lifestyle',
    title: 'Phase 2 Mini Mock Test',
    subtitle: '20 phút · 8 câu hỏi áp lực thời gian (Park/Travel/Hotel/Shopping)',
    mode: 'mini_mock',
    promptRequirement:
      'Mini Mock Test covering Phase 2 topics (Park, Weather, Domestic/Overseas Trips, Hotel, Health & Food, Restaurants, Shopping). 8 questions total.',
  },

  // Phase 3
  {
    day: 14,
    dateDisplay: '10/12',
    isoDate: '2026-12-10',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Internet (3 Qs) + Banks (3 Qs)',
    subtitle: '2 Combos: Digital Life & Banking (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Internet questions (Description of daily internet/device usage, First Time using internet or Past vs Present evolution, Memorable/Problem with internet outage or online scam/issue) PLUS 3 Banks questions (Description of typical banking habits & mobile banking apps, Past vs Present cashless shift, Memorable/Problem at a bank or with an online transaction).',
  },
  {
    day: 15,
    dateDisplay: '11/12',
    isoDate: '2026-12-11',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Transportation (3 Qs) + Appointment (3 Qs)',
    subtitle: '2 Combos: Commuting & Scheduling (Total 6 Qs)',
    mode: 'standard',
    promptRequirement:
      'Generate exactly 6 questions: 3 Transportation questions (Description of daily commute/local transit, Past vs Present transportation changes in your city, Memorable/Problem with severe traffic jam or transit delay) PLUS 3 Appointment questions (Description of how you schedule/manage appointments, Past vs Present changes in punctuality/tools, Memorable/Problem when you were late or an appointment got rescheduled).',
  },
  {
    day: 16,
    dateDisplay: '12/12',
    isoDate: '2026-12-12',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Discussion (Q14–15): Tourism & Environment',
    subtitle: '2 cặp câu hỏi Q14–15 tầm vĩ mô (Không kể chuyện cá nhân)',
    mode: 'standard',
    promptRequirement:
      'Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) for Tourism & Environment and exactly 4 Discussion questions (2 pairs of Q14-Q15): Pair 1 Tourism (Discussion Q14: compare tourism trends past vs present or domestic vs international; Discussion Q15: social/economic/environmental impact or challenge of overtourism in Vietnam/globally) AND Pair 2 Environment (Discussion Q14: changes in public awareness or environmental policies over recent years; Discussion Q15: major environmental challenge like air pollution/plastic waste and what governments/corporations should do). Questions MUST require impersonal societal analysis, NOT personal stories.',
  },
  {
    day: 17,
    dateDisplay: '13/12',
    isoDate: '2026-12-13',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Discussion (Q14–15): Culture & Society',
    subtitle: '2 cặp câu hỏi Q14–15 tầm vĩ mô (Culture & Modern Society)',
    mode: 'standard',
    promptRequirement:
      'Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) for Culture & Society and exactly 4 Discussion questions (2 pairs of Q14-Q15): Pair 1 Culture (Discussion Q14: how entertainment/traditional festivals have evolved with technology; Discussion Q15: preserving cultural heritage vs globalization) AND Pair 2 Society (Discussion Q14: changes in work-life balance or housing/lifestyle among young professionals; Discussion Q15: pressing social issue like urban stress or remote work impact). Questions MUST require abstract societal analysis.',
  },
  {
    day: 18,
    dateDisplay: '14/12',
    isoDate: '2026-12-14',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Discussion (Q14–15): Sports & Health',
    subtitle: '2 cặp câu hỏi Q14–15 tầm vĩ mô (Sports & Public Health)',
    mode: 'standard',
    promptRequirement:
      'Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) for Sports & Public Health and exactly 4 Discussion questions (2 pairs of Q14-Q15): Pair 1 Sports (Discussion Q14: how fitness/sports culture in cities has changed over the last decade; Discussion Q15: role of sports facilities/community programs in society) AND Pair 2 Public Health (Discussion Q14: comparison of public health/diet habits past vs present; Discussion Q15: modern health challenge like sedentary office lifestyle or mental health and systemic solutions).',
  },
  {
    day: 19,
    dateDisplay: '15/12',
    isoDate: '2026-12-15',
    phase: 3,
    phaseName: 'Utilities & Discussion Q14–15',
    title: 'Phase 3 Review & Emergency Fillers',
    subtitle: 'Cụm từ câu giờ thông minh + 1 Combo Phase 3 + 1 cặp Q14–15',
    mode: 'phase_review',
    hasEmergencyFillers: true,
    promptRequirement:
      'Phase 3 Review & Emergency Fillers. Generate 20 flashcards (9 Core Vocab + 11 AL Collocations/Phrasal Verbs/Idioms) for Utilities & Abstract Discussions, and exactly 5 questions: 1 standard 3-question combo from Phase 3 (Internet, Banks, Transportation, or Appointments) PLUS 1 pair of Discussion Q14-Q15 on technology/urban infrastructure.',
  },

  // Phase 4
  {
    day: 20,
    dateDisplay: '16/12',
    isoDate: '2026-12-16',
    phase: 4,
    phaseName: 'Final Sprint',
    title: 'Full Mock Test 1 (15 Qs - 40 mins)',
    subtitle: 'Thi thử toàn diện chuẩn OPIc (Intro + 3 Combos + RP + Q14–15)',
    mode: 'full_mock',
    promptRequirement: 'Full 15-question OPIc Mock Test #1.',
  },
  {
    day: 21,
    dateDisplay: '17/12',
    isoDate: '2026-12-17',
    phase: 4,
    phaseName: 'Final Sprint',
    title: 'Weakness Fixing (Redo worst 5 answers)',
    subtitle: 'Thu âm lại 5 câu điểm thấp nhất để nâng từ IH lên AL',
    mode: 'weakness_fix',
    promptRequirement:
      'Generate 5 challenging OPIc AL trap questions (mixing Past Tense narrative, Role Play Q12 complication, and Discussion Q14-15 abstract issue) as fallback drills if user has fewer than 5 graded low-score answers.',
  },
  {
    day: 22,
    dateDisplay: '18/12',
    isoDate: '2026-12-18',
    phase: 4,
    phaseName: 'Final Sprint',
    title: 'Full Mock Test 2 (15 Qs - 40 mins)',
    subtitle: 'Thi thử toàn diện #2 — Rèn nhịp thở & từ nối AL',
    mode: 'full_mock',
    promptRequirement: 'Full 15-question OPIc Mock Test #2 with fresh topics.',
  },
  {
    day: 23,
    dateDisplay: '19/12',
    isoDate: '2026-12-19',
    phase: 4,
    phaseName: 'Final Sprint',
    title: 'Full Mock Test 3 (15 Qs - 40 mins)',
    subtitle: 'Thi thử chốt hạ #3 trước ngày thi thật',
    mode: 'full_mock',
    promptRequirement: 'Full 15-question OPIc Mock Test #3 with unpredictable twists.',
  },
  {
    day: 24,
    dateDisplay: '20/12',
    isoDate: '2026-12-20',
    phase: 4,
    phaseName: 'Final Sprint',
    title: 'Final Review (Connectors & 5 Stories)',
    subtitle: 'Không nhồi nhét từ mới — Chỉ ôn Từ nối, Fillers & 5 Câu chuyện vạn năng',
    mode: 'final_review',
    hasEmergencyFillers: true,
    promptRequirement: 'Final calm review day — no new lesson generation required.',
  },
];
