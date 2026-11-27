import { UniversalStory } from '../types';

export interface ConnectorGroup {
  category: string;
  items: Array<{
    phrase: string;
    usage_vi: string;
  }>;
}

export const AL_CONNECTORS_LIBRARY: ConnectorGroup[] = [
  {
    category: 'Opening / Fillers',
    items: [
      { phrase: 'To be honest', usage_vi: 'Mở đầu tự nhiên, chân thật' },
      { phrase: 'Off the top of my head', usage_vi: 'Nghĩ ngay ra lúc này (câu giờ tự nhiên)' },
      { phrase: 'When it comes to...', usage_vi: 'Khi nhắc đến chủ đề...' },
    ],
  },
  {
    category: 'Adding',
    items: [
      { phrase: 'On top of that', usage_vi: 'Thêm vào đó (tự nhiên hơn Besides)' },
      { phrase: 'Another thing worth mentioning is...', usage_vi: 'Một điểm đáng chú ý nữa là...' },
    ],
  },
  {
    category: 'Past vs Present',
    items: [
      { phrase: 'Back in the day', usage_vi: 'Hồi xưa / Ngày trước' },
      { phrase: "It's a whole different story", usage_vi: 'Giờ là một câu chuyện hoàn toàn khác' },
      { phrase: 'Looking back', usage_vi: 'Nhìn lại khoảng thời gian đó' },
    ],
  },
  {
    category: 'Storytelling',
    items: [
      { phrase: 'Out of nowhere', usage_vi: 'Bất thình lình / Tự dưng' },
      { phrase: 'To make matters worse', usage_vi: 'Tệ hơn nữa là (tạo cao trào)' },
      { phrase: 'Long story short', usage_vi: 'Nói tóm lại là (kết truyện gọn)' },
    ],
  },
  {
    category: 'Discussion',
    items: [
      { phrase: 'From my perspective', usage_vi: 'Theo góc nhìn của tôi' },
      { phrase: 'A double-edged sword', usage_vi: 'Con dao hai lưỡi (cân bằng 2 mặt)' },
      { phrase: 'A prime example of this is...', usage_vi: 'Một ví dụ điển hình cho điều này là...' },
    ],
  },
];

export const EMERGENCY_FILLERS: Array<{
  situation: string;
  phrases: string[];
  tip_vi: string;
}> = [
  {
    situation: 'Cần 3–4 giây suy nghĩ (Thay thế "uh / um")',
    phrases: [
      "That's actually a really interesting question—let me think for a second.",
      "Off the top of my head, the first thing that comes to mind is...",
      "To be completely honest, I haven't thought about that in a while, but...",
    ],
    tip_vi: 'Giữ tông giọng đi xuống tự nhiên, tuyệt đối không im lặng quá 2 giây.',
  },
  {
    situation: 'Gặp chủ đề lạ (Lái về 1 trong 5 Câu chuyện vạn năng)',
    phrases: [
      'I may not have a ton of experience with that exact thing, but it actually reminds me of a time when...',
      "Speaking of unexpected situations, a prime example from my own life was when...",
    ],
    tip_vi: 'Trong OPIc, giám khảo chấm năng lực diễn đạt tiếng Anh, không chấm sự thật 100% — hãy lái mượt về chuyện bạn nói trôi chảy nhất.',
  },
  {
    situation: 'Lỡ nói sai thì quá khứ / dùng nhầm từ (Self-Correction chuẩn AL)',
    phrases: [
      '...sorry, I meant to say...',
      '...or rather, what actually happened was...',
    ],
    tip_vi: 'Tự sửa ngay lập tức một cách bình tĩnh là dấu hiệu của mức Advanced Low!',
  },
];

export const DEFAULT_UNIVERSAL_STORIES: UniversalStory[] = [
  {
    id: 'story-ac',
    title: 'AC Broke Down (Điều hòa hỏng giữa mùa hè)',
    icon: '❄️',
    bestForTopics: ['Housing', 'Weather', 'Hotel RP', 'Appointment', 'Memorable Problem'],
    keyPhrases: ['sweltering heat', 'stopped working out of nowhere', 'call in a technician', 'sweating buckets'],
    outlineNotes:
      '• Context: Last July, brutal heatwave after a long day at the office.\n• Climax: AC started blowing warm air -> stopped working out of nowhere -> apartment felt like a sauna.\n• Resolution: Had to contact the landlord & schedule an urgent technician visit the next morning.\n• Lesson/Feeling: Exhausting night, now I always get appliances serviced regularly.',
  },
  {
    id: 'story-desk',
    title: 'Defective Online Desk (Bàn làm việc đặt online bị lỗi)',
    icon: '🪑',
    bestForTopics: ['Furniture', 'Shopping', 'Internet', 'Role Play Q12–13', 'Banks/Refund'],
    keyPhrases: ['splurged on', 'scratched and wobbly', 'hassle-free refund', 'customer support'],
    outlineNotes:
      '• Context: Ordered an ergonomic desk online to upgrade my work-from-home setup.\n• Climax: Arrived 3 days late; when I unboxed it, the surface was badly scratched and missing screws.\n• Resolution: Took photos immediately, called customer service -> got a replacement + discount voucher.\n• Lesson: Always check verified reviews and unboxing policies.',
  },
  {
    id: 'story-rain',
    title: 'Sudden Rainstorm (Mưa giông bất chợt làm hỏng kế hoạch)',
    icon: '⛈️',
    bestForTopics: ['Park', 'Weather', 'Movies/Music', 'Domestic Trips', 'Travel Agency RP'],
    keyPhrases: ['caught in a downpour', 'drenched from head to toe', 'out of nowhere', 'salvage the weekend'],
    outlineNotes:
      '• Context: Planned an outdoor weekend outing / park walk with friends on a sunny morning.\n• Climax: Dark clouds rolled in out of nowhere -> torrential rainstorm, nowhere to take shelter.\n• Resolution: Ran into a cozy nearby café/cinema, ordered hot drinks, laughed it off.\n• Lesson: Unexpected pivots sometimes create the best memories.',
  },
  {
    id: 'story-traffic',
    title: 'Traffic Jam (Kẹt xe kinh hoàng giờ cao điểm)',
    icon: '🚦',
    bestForTopics: ['Transportation', 'Appointment', 'Restaurants', 'Overseas/Domestic Trips'],
    keyPhrases: ['bumper-to-bumper traffic', 'running behind schedule', 'stuck at a standstill', 'reschedule on the spot'],
    outlineNotes:
      '• Context: Rushing across town for an important client appointment / dinner reservation.\n• Climax: Heavy rain + minor fender-bender caused bumper-to-bumper gridlock for 45 minutes.\n• Resolution: Called ahead immediately to apologize and push the meeting back 30 mins, took an alternate alley route.\n• Lesson: Always leave a 20-minute buffer in the city.',
  },
  {
    id: 'story-friends',
    title: 'Hanging Out With Friends (Tụ tập bạn thân cuối tuần)',
    icon: '☕',
    bestForTopics: ['Free Time', 'Family & Friends', 'Restaurants', 'Health & Food', 'Movies/Music'],
    keyPhrases: ['catch up with', 'unwind after a hectic week', 'lose track of time', 'recharge my batteries'],
    outlineNotes:
      '• Context: Friday evening or Sunday afternoon after a hectic week at work.\n• Activity: Met close friends at a quiet street-food spot or acoustic café -> shared updates & laughed non-stop.\n• Twist/Highlight: Ended up walking around the park/lake until late.\n• Feeling: Best stress reliever that helps me recharge for Monday.',
  },
];
