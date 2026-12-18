import { QuestionCategory } from '../types';

export interface OpicFormBlueprint {
  category: QuestionCategory;
  title_vi: string;
  targetDuration: string;
  steps: [string, string, string];
  recommendedConnectors: string[];
  examinerTip_vi: string;
}

export type SampleTopicGroup =
  | 'Đời sống & Giải trí'
  | 'Thiên nhiên, Thể thao & Ẩm thực'
  | 'Du lịch & Role Play'
  | 'Tiện ích & Thảo luận Vĩ mô';

export interface SampleTopicOption {
  id: string;
  group: SampleTopicGroup;
  title_vi: string;
  title_en: string;
  defaultForms: QuestionCategory[];
  suggestedVocab: string[];
}

export const OPIC_FORM_ORDER: QuestionCategory[] = [
  'Description',
  'Past vs Present',
  'Childhood / First Time',
  'Memorable / Problem',
  'Role Play Q11',
  'Role Play Q12',
  'Role Play Q13',
  'Discussion Q14',
  'Discussion Q15',
  'Self Intro',
];

export const OPIC_FORM_BLUEPRINTS: Record<QuestionCategory, OpicFormBlueprint> = {
  'Self Intro': {
    category: 'Self Intro',
    title_vi: 'Giới thiệu bản thân (Q1 Warm-up)',
    targetDuration: '00:30 – 00:45 (~75–90 từ · Ngắn gọn, không tính điểm)',
    steps: [
      '1. Opening: Chào Examiner Eva tự nhiên, giới thiệu nơi sống & tính cách/lối sống khớp với Background Survey.',
      '2. Main / Details: Chia sẻ 2–3 thói quen thường nhật nổi bật (ở nhà, thể thao/giải trí, bạn bè) để mở đường cho Survey.',
      '3. Wrap-up: Câu chốt thân thiện, thể hiện sự hào hứng với buổi phỏng vấn hôm nay.',
    ],
    recommendedConnectors: ['To be honest', 'When it comes to', 'On top of that'],
    examinerTip_vi:
      'Q1 không tính điểm trực tiếp nhưng định hình âm lượng & sự tự tin; tránh nói trùng lặp hoặc mâu thuẫn với Survey đã tích.',
  },
  Description: {
    category: 'Description',
    title_vi: 'Miêu tả không gian / Thói quen (Description)',
    targetDuration: '01:15 – 01:40 (~155–180 từ)',
    steps: [
      '1. Opening: Mở câu tự nhiên với filler + nêu bức tranh tổng quan (tên, vị trí hoặc tần suất).',
      '2. Main / Visual Details: Miêu tả theo trình tự không gian hoặc thời gian + 2–3 tính từ/cụm AL giàu hình ảnh.',
      '3. Wrap-up: Nêu cảm xúc cá nhân hoặc lý do gắn bó (kết nối lại bằng 1 câu chốt gọn).',
    ],
    recommendedConnectors: ['Off the top of my head', 'On top of that', 'Another thing worth mentioning is'],
    examinerTip_vi:
      'Giám khảo tìm kiếm cấu trúc đoạn văn (Paragraph-length discourse). Đừng chỉ liệt kê danh từ — hãy ghép lý do và cảm nhận.',
  },
  'Past vs Present': {
    category: 'Past vs Present',
    title_vi: 'So sánh Quá khứ vs Hiện tại (Past vs Present)',
    targetDuration: '01:15 – 01:45 (~160–185 từ)',
    steps: [
      '1. Opening: Neo mốc thời gian quá khứ (hồi nhỏ / 5–10 năm trước) bằng cụm Back in the day.',
      '2. Main / Contrast: Kể rõ hồi đó như thế nào (chia đúng thì Quá khứ đơn / used to) rồi chuyển gắt sang Hiện tại (It’s a whole different story).',
      '3. Wrap-up: Lý giải nguyên nhân thay đổi & đánh giá bản thân thích sự thay đổi này hay không.',
    ],
    recommendedConnectors: ['Back in the day', "It's a whole different story", 'Looking back'],
    examinerTip_vi:
      'Bẫy rớt AL số 1: Quên chia động từ Quá khứ ở vế đầu rồi lẫn lộn sang Hiện tại giữa chừng.',
  },
  'Childhood / First Time': {
    category: 'Childhood / First Time',
    title_vi: 'Kỷ niệm tuổi thơ / Lần đầu tiên (First Time)',
    targetDuration: '01:20 – 01:45 (~160–185 từ)',
    steps: [
      '1. Opening: Bối cảnh lúc đó mấy tuổi / năm nào, đi cùng ai, tại sao lại có lần đầu ấy.',
      '2. Main / Story Arc: Diễn biến theo trình tự thời gian — cảm giác bỡ ngỡ ban đầu -> khoảnh khắc bước ngoặt (Turning point).',
      '3. Wrap-up: Cảm xúc đọng lại đến tận bây giờ (Looking back...) & bài học hoặc sở thích hình thành từ đó.',
    ],
    recommendedConnectors: ['Back in the day', 'Out of nowhere', 'Looking back'],
    examinerTip_vi:
      'Toàn bộ đoạn thân bài bắt buộc chia chuẩn thì Quá khứ đơn / Quá khứ tiếp diễn (was/were + V-ing) và bật rõ âm đuôi -ed.',
  },
  'Memorable / Problem': {
    category: 'Memorable / Problem',
    title_vi: 'Sự cố bất ngờ / Kỷ niệm đáng nhớ (Problem Story)',
    targetDuration: '01:20 – 01:45 (~165–190 từ)',
    steps: [
      '1. Opening: Thiết lập bối cảnh yên bình ban đầu (tưởng mọi thứ suôn sẻ) để tạo tương phản.',
      '2. Main / Climax: Biến cố ập đến bất ngờ (Out of nowhere... / To make matters worse...) + cách bạn xoay xở xử lý.',
      '3. Wrap-up: Kết quả cuối cùng (Long story short...) và góc nhìn tích cực/bài học rút ra.',
    ],
    recommendedConnectors: ['Out of nowhere', 'To make matters worse', 'Long story short'],
    examinerTip_vi:
      'Kể chuyện có cao trào (Complication -> Resolution) giúp tự nhiên phô diễn các thì phức tạp và ngữ điệu lên xuống chuẩn AL.',
  },
  'Role Play Q11': {
    category: 'Role Play Q11',
    title_vi: 'Nhập vai Q11: Hỏi thông tin (Ask 3–4 Questions)',
    targetDuration: '01:05 – 01:25 (~135–160 từ)',
    steps: [
      '1. Opening: Chào lịch sự, tự giới thiệu ngắn mục đích cuộc gọi/trò chuyện.',
      '2. Main / 3–4 Questions: Hỏi thẳng 3–4 câu hỏi cụ thể (giá, thời gian/tình trạng còn chỗ, chính sách/tính năng) dùng câu hỏi gián tiếp lịch sự.',
      '3. Wrap-up: Cảm ơn & xác nhận chờ phản hồi trước khi cúp máy.',
    ],
    recommendedConnectors: ['Excuse me / Hi there', 'First off', 'On top of that'],
    examinerTip_vi:
      'Bắt buộc hỏi đủ 3–4 câu hỏi rõ ngữ điệu câu hỏi (Yes/No lên giọng, Wh- xuống giọng tự nhiên) — thiếu số câu hỏi sẽ kẹt ở IH.',
  },
  'Role Play Q12': {
    category: 'Role Play Q12',
    title_vi: 'Nhập vai Q12: Giải quyết sự cố (2–3 Alternatives)',
    targetDuration: '01:15 – 01:40 (~155–180 từ)',
    steps: [
      '1. Opening: Giải thích rõ tình huống rắc rối phát sinh (hoặc xin lỗi chân thành tùy vai diễn).',
      '2. Main / 2–3 Solutions: Đề xuất ngay 2–3 phương án xử lý cụ thể (hoàn tiền, đổi phương án, dời lịch...) với thái độ hợp tác.',
      '3. Wrap-up: Chốt phương án ưu tiên nhất và cảm ơn sự hỗ trợ.',
    ],
    recommendedConnectors: ['To be honest', 'To make matters worse', 'Another option would be'],
    examinerTip_vi:
      'Q12 là chốt chặn AL: phải đưa ra được ít nhất 2–3 giải pháp cụ thể thay vì chỉ than phiền về sự cố.',
  },
  'Role Play Q13': {
    category: 'Role Play Q13',
    title_vi: 'Nhập vai Q13: Kể lại trải nghiệm tương tự (Past Problem)',
    targetDuration: '01:20 – 01:45 (~160–185 từ)',
    steps: [
      '1. Opening: Xác nhận từng gặp cảnh tương tự trong quá khứ (thời gian, địa điểm cụ thể).',
      '2. Main / Resolution: Kể gọn sự cố xảy ra như thế nào (Quá khứ đơn) và bạn đã giải quyết ra sao.',
      '3. Wrap-up: Kết quả cuối cùng (Long story short...) và thói quen cẩn thận hơn sau lần đó.',
    ],
    recommendedConnectors: ['Back in the day', 'To make matters worse', 'Long story short'],
    examinerTip_vi:
      'Không được lặp y hệt kịch bản Q12 — Q13 hỏi trải nghiệm thật trong quá khứ nên phải kể khác bối cảnh và giữ chắc thì Quá khứ.',
  },
  'Discussion Q14': {
    category: 'Discussion Q14',
    title_vi: 'Thảo luận vĩ mô Q14: Xu hướng & So sánh xã hội',
    targetDuration: '01:20 – 01:45 (~165–190 từ)',
    steps: [
      '1. Opening: Đưa ra nhận định khách quan ở tầm xã hội ("From my perspective, society has shifted...").',
      '2. Main / Macro Trends: So sánh thói quen cộng đồng xưa và nay kèm 1 ví dụ tổng quát ("A prime example of this is...").',
      '3. Wrap-up: Nhận định xu hướng sắp tới hoặc tác động chung lên đời sống người dân.',
    ],
    recommendedConnectors: ['From my perspective', 'Back in the day', 'A prime example of this is'],
    examinerTip_vi:
      'TUYỆT ĐỐI tránh sa vào "I / my family". Q14 yêu cầu góc nhìn vĩ mô khách quan về xã hội, thế hệ, hoặc xu hướng thị trường.',
  },
  'Discussion Q15': {
    category: 'Discussion Q15',
    title_vi: 'Thảo luận vĩ mô Q15: Vấn đề xã hội & Giải pháp đa chiều',
    targetDuration: '01:25 – 01:45 (~170–195 từ)',
    steps: [
      '1. Opening: Đặt vấn đề đa chiều (công nhận 2 mặt: A double-edged sword hoặc tính cấp bách).',
      '2. Main / Analysis + Solutions: Phân tích nguyên nhân/tác động lên cộng đồng + đề xuất giải pháp từ góc độ chính quyền/doanh nghiệp/người dân.',
      '3. Wrap-up: Tổng kết thông điệp cân bằng và bền vững.',
    ],
    recommendedConnectors: ['A double-edged sword', 'On top of that', 'From my perspective'],
    examinerTip_vi:
      'Câu quyết định AL! Hãy dùng đại từ tổng quát ("people", "communities", "authorities") và câu điều kiện/nguyên nhân-kết quả rõ ràng.',
  },
};

export const ALL_OPIC_SAMPLE_TOPICS: SampleTopicOption[] = [
  // Nhóm 1: Đời sống & Giải trí
  {
    id: 'housing',
    group: 'Đời sống & Giải trí',
    title_vi: 'Nhà ở & Hàng xóm',
    title_en: 'Housing & Neighborhood',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Cozy, spacious, and airy', 'Smart home devices', 'Robotic vacuum cleaner', 'Rustic farmhouse'],
  },
  {
    id: 'furniture',
    group: 'Đời sống & Giải trí',
    title_vi: 'Nội thất & Bàn làm việc',
    title_en: 'Furniture & Workspace',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Role Play Q11', 'Role Play Q12', 'Role Play Q13'],
    suggestedVocab: ['Spruce up my work desk', 'Vintage aesthetic', 'Cozy, spacious, and airy', 'Get a full refund'],
  },
  {
    id: 'movies',
    group: 'Đời sống & Giải trí',
    title_vi: 'Phim ảnh & Cày Series',
    title_en: 'Movies & Streaming Series',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Role Play Q11', 'Role Play Q12'],
    suggestedVocab: ['Sci-fi blockbuster', 'Plot twist', 'Binge-watch a series', 'Escape from reality'],
  },
  {
    id: 'music',
    group: 'Đời sống & Giải trí',
    title_vi: 'Âm nhạc & Nhạc Rap',
    title_en: 'Music & Rap / Performances',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem', 'Role Play Q11', 'Role Play Q12'],
    suggestedVocab: ['Storytelling rap', 'Catchy beats', 'Write my own rhymes', 'Fast-flow delivery', 'Hype up the crowd'],
  },
  {
    id: 'free_time',
    group: 'Đời sống & Giải trí',
    title_vi: 'Thời gian rảnh & Staycation',
    title_en: 'Free Time & Weekends',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Staycation', 'Catch up on sleep', 'Recharge my batteries', 'Night owl'],
  },
  {
    id: 'family_friends',
    group: 'Đời sống & Giải trí',
    title_vi: 'Gia đình, Bạn bè & Ngày Tết',
    title_en: 'Family, Friends & Celebrations',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem'],
    suggestedVocab: ['Extroverted person', 'Family reunion feast', 'Traditional delicacies', 'Hand out lucky money', 'Click instantly'],
  },
  {
    id: 'reading_gaming',
    group: 'Đời sống & Giải trí',
    title_vi: 'Đọc sách, Game & Chụp ảnh',
    title_en: 'Reading, Gaming & Photography',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem'],
    suggestedVocab: ['Stumble upon', 'Clear my mind', 'Put me in a good mood', 'Escape from reality'],
  },

  // Nhóm 2: Thiên nhiên, Thể thao & Ẩm thực
  {
    id: 'parks',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Công viên & Dạo bộ',
    title_en: 'Parks & Outdoor Walks',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Take a leisurely stroll', 'Clear my mind', 'Bustling atmosphere', 'Virtually deserted'],
  },
  {
    id: 'sports_volleyball',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Bóng chuyền, Gym & Chạy bộ',
    title_en: 'Sports, Volleyball & Working Out',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem', 'Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Impromptu volleyball match', 'Super energetic', 'Break the ice', 'Toned muscular physique', 'Full of energy'],
  },
  {
    id: 'weather',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Thời tiết & Bốn mùa',
    title_en: 'Weather & Sudden Rainstorms',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Four distinct seasons', 'Unpredictable weather', 'Pouring rain', 'High humidity', 'Scorching midday sun'],
  },
  {
    id: 'health_food',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Sức khỏe & Ăn uống lành mạnh',
    title_en: 'Health, Diet & Clean Eating',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Plant-based diet', 'Clean eating habits', 'Remarkable discipline', 'Proper three-meal routine', 'Home-cooked meal'],
  },
  {
    id: 'restaurants',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Nhà hàng & Quán cà phê ruột',
    title_en: 'Restaurants & Cafes',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Go-to restaurant', 'Mouth-watering', 'Signature dish', 'Rich and flavorful', 'Top-notch service', 'Caffeine boost'],
  },
  {
    id: 'shopping_fashion',
    group: 'Thiên nhiên, Thể thao & Ẩm thực',
    title_vi: 'Mua sắm & Thời trang',
    title_en: 'Shopping & Fashion',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Role Play Q11', 'Role Play Q12', 'Role Play Q13'],
    suggestedVocab: ['Hunt for discounts', 'Value for money', 'Casual and comfortable', 'Bargain the price down', 'Get a full refund'],
  },

  // Nhóm 3: Du lịch & Role Play
  {
    id: 'beach',
    group: 'Du lịch & Role Play',
    title_vi: 'Đi biển & Thể thao biển',
    title_en: 'Going to the Beach',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem'],
    suggestedVocab: ['Pristine beaches', 'Crystal-clear water', 'Long coastline', 'The shoulder seasons', 'Scorching midday sun'],
  },
  {
    id: 'domestic_trips',
    group: 'Du lịch & Role Play',
    title_vi: 'Du lịch trong nước',
    title_en: 'Domestic Travel',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem'],
    suggestedVocab: ['Weekend getaway', 'Breathtaking scenery', 'Buy local specialties', 'S-shaped country', 'Diverse terrain'],
  },
  {
    id: 'overseas_trips',
    group: 'Du lịch & Role Play',
    title_vi: 'Du lịch nước ngoài',
    title_en: 'Overseas Travel',
    defaultForms: ['Description', 'Childhood / First Time', 'Memorable / Problem'],
    suggestedVocab: ['Breathtaking scenery', 'Break the ice', 'Virtually deserted', 'Top-notch service'],
  },
  {
    id: 'rp_hotel',
    group: 'Du lịch & Role Play',
    title_vi: 'Role Play: Khách sạn & Phòng ở',
    title_en: 'Role Play: Hotel & Check-in Issue',
    defaultForms: ['Role Play Q11', 'Role Play Q12', 'Role Play Q13'],
    suggestedVocab: ['Check the availability', 'Top-notch service', 'Get a full refund', 'Out of nowhere'],
  },
  {
    id: 'rp_travel_agency',
    group: 'Du lịch & Role Play',
    title_vi: 'Role Play: Đại lý Du lịch & Tour',
    title_en: 'Role Play: Travel Agency & Tour Package',
    defaultForms: ['Role Play Q11', 'Role Play Q12', 'Role Play Q13'],
    suggestedVocab: ['Check the availability', 'Reschedule an appointment', 'Pouring rain', 'Get a full refund'],
  },
  {
    id: 'rp_events_movies',
    group: 'Du lịch & Role Play',
    title_vi: 'Role Play: Đặt vé Phim / Concert',
    title_en: 'Role Play: Movies & Concert Tickets',
    defaultForms: ['Role Play Q11', 'Role Play Q12', 'Role Play Q13'],
    suggestedVocab: ['Get the singer’s autograph', 'Hype up the crowd', 'Reschedule an appointment', 'Check the availability'],
  },

  // Nhóm 4: Tiện ích & Thảo luận Vĩ mô
  {
    id: 'internet_tech',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Internet, Mạng & Ứng dụng',
    title_en: 'Internet & Messaging Apps',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['User-friendly interface', 'Run smoothly', 'Instant messaging apps', 'Stay in touch', 'Double-edged sword'],
  },
  {
    id: 'banks_cashless',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Ngân hàng & Thanh toán không tiền mặt',
    title_en: 'Banks & Cashless Payments',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Mobile banking app', 'Cashless payment', 'Run smoothly', 'Remain remarkably consistent'],
  },
  {
    id: 'transportation',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Giao thông & Kẹt xe',
    title_en: 'Transportation & Commuting',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem', 'Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Traffic infrastructure', 'Nightmare traffic jam', 'Company shuttle bus', 'Out of nowhere'],
  },
  {
    id: 'appointments',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Lịch hẹn & Trễ hẹn',
    title_en: 'Appointments & Rescheduling',
    defaultForms: ['Description', 'Past vs Present', 'Memorable / Problem'],
    suggestedVocab: ['Reschedule an appointment', 'Meet tight deadlines', 'Nightmare traffic jam', 'To make matters worse'],
  },
  {
    id: 'disc_tourism_env',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Thảo luận Q14–15: Du lịch & Môi trường',
    title_en: 'Discussion: Tourism & Environment',
    defaultForms: ['Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Pristine beaches', 'Overtourism', 'The shoulder seasons', 'A prime example of this is', 'Double-edged sword'],
  },
  {
    id: 'disc_culture_society',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Thảo luận Q14–15: Văn hóa & Xã hội hiện đại',
    title_en: 'Discussion: Culture & Modern Society',
    defaultForms: ['Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Work-life balance', 'Traditional delicacies', 'Family reunion feast', 'From my perspective', 'A prime example of this is'],
  },
  {
    id: 'disc_sports_health',
    group: 'Tiện ích & Thảo luận Vĩ mô',
    title_vi: 'Thảo luận Q14–15: Thể thao & Sức khỏe cộng đồng',
    title_en: 'Discussion: Sports & Public Health',
    defaultForms: ['Discussion Q14', 'Discussion Q15'],
    suggestedVocab: ['Clean eating habits', 'Plant-based diet', 'Super energetic', 'Double-edged sword', 'From my perspective'],
  },
];
