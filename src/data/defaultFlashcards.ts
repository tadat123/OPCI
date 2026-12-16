import { Flashcard, FlashcardCategory } from '../types';

export interface DefaultFlashcardItem extends Flashcard {
  days: number[];
}

function defCard(
  index: number,
  term: string,
  ipa: string,
  meaning_vi: string,
  type: FlashcardCategory,
  example: string,
  days: number[]
): DefaultFlashcardItem {
  return {
    id: `def-fc-${index}`,
    term,
    type,
    ipa,
    meaning_vi,
    example,
    days,
  };
}

export const DEFAULT_FLASHCARDS: DefaultFlashcardItem[] = [
  defCard(
    1,
    'Extroverted person',
    '/ˈek.strə.vɜːr.tɪd ˈpɜːr.sən/',
    'Người hướng ngoại',
    'Core Vocab',
    "Even though I work in tech, I'm actually an extroverted person who loves meeting new friends.",
    [5, 6]
  ),
  defCard(
    2,
    'Family reunion feast',
    '/ˈfæm.əl.i riːˈjuː.njən fiːst/',
    'Bữa tiệc đoàn viên gia đình',
    'Collocation',
    'Every Tet holiday, my relatives gather for a huge family reunion feast that lasts all afternoon.',
    [5, 6, 11, 17]
  ),
  defCard(
    3,
    'Traditional delicacies',
    '/trəˈdɪʃ.ən.əl ˈdel.ɪ.kə.siz/',
    'Các món ăn truyền thống cầu kỳ',
    'Collocation',
    'My mom spends days preparing traditional delicacies like banh chung and braised pork.',
    [5, 10, 11, 17]
  ),
  defCard(
    4,
    'Hand out lucky money',
    '/hænd aʊt ˈlʌk.i ˈmʌn.i/',
    'Phát tiền lì xì may mắn',
    'Phrasal Verb',
    'After dinner, the elders hand out lucky money in bright red envelopes to the kids.',
    [5, 17]
  ),
  defCard(
    5,
    'Financial prosperity',
    '/faɪˈnæn.ʃəl prɑːˈsper.ə.t̬i/',
    'Sự thịnh vượng về tài chính, tài lộc',
    'Collocation',
    'People exchange wishes for good health and financial prosperity at the start of the year.',
    [5, 14, 17]
  ),
  defCard(
    6,
    'Rustic farmhouse',
    '/ˈrʌs.tɪk ˈfɑːrm.haʊs/',
    'Ngôi nhà nông thôn mộc mạc',
    'Core Vocab',
    'Back in the day, my grandparents lived in a rustic farmhouse surrounded by rice fields.',
    [1, 6, 8]
  ),
  defCard(
    7,
    'Herd buffaloes',
    '/hɜːrd ˈbʌf.ə.loʊz/',
    'Chăn trâu',
    'Core Vocab',
    'When I visited the countryside as a kid, I used to watch local farmers herd buffaloes at sunset.',
    [5, 7, 8]
  ),
  defCard(
    8,
    'Tie the knot',
    '/taɪ ðə nɑːt/',
    'Kết hôn, thành hôn',
    'Idiom',
    'Two of my closest college friends decided to tie the knot last spring.',
    [5, 17]
  ),
  defCard(
    9,
    'Staycation',
    '/steɪˈkeɪ.ʃən/',
    'Kỳ nghỉ tại gia (không đi xa)',
    'Core Vocab',
    'When work gets too busy for a flight, I just take a relaxing staycation at home.',
    [1, 5, 8]
  ),
  defCard(
    10,
    'Catch up on sleep',
    '/kætʃ ʌp ɑːn sliːp/',
    'Ngủ bù',
    'Phrasal Verb',
    'After pulling late nights on a release, my top priority on Saturday is to catch up on sleep.',
    [5, 10]
  ),
  defCard(
    11,
    'Binge-watch a series',
    '/bɪndʒ wɑːtʃ ə ˈsɪr.iːz/',
    'Cày trọn một bộ phim dài tập',
    'Collocation',
    'On rainy Sundays, I love ordering comfort food and binge-watching a series on Netflix.',
    [3, 5, 6]
  ),
  defCard(
    12,
    'Recharge my batteries',
    '/riːˈtʃɑːrdʒ maɪ ˈbæt̬.ɚ.iz/',
    'Nạp lại năng lượng',
    'Idiom',
    'Stepping away from screens for a weekend really helps me recharge my batteries.',
    [5, 7, 10]
  ),
  defCard(
    13,
    'Weekend getaway',
    '/ˈwiːk.end ˈɡet̬.ə.weɪ/',
    'Chuyến đi đổi gió cuối tuần',
    'Collocation',
    'My friends and I planned a quick weekend getaway to the coast to escape city noise.',
    [5, 8, 9, 13]
  ),
  defCard(
    14,
    'Breathtaking scenery',
    '/ˈbreθˌteɪ.kɪŋ ˈsiː.nər.i/',
    'Phong cảnh đẹp ngoạn mục',
    'Collocation',
    'Once we reached the mountain pass, we were blown away by the breathtaking scenery.',
    [7, 8, 16]
  ),
  defCard(
    15,
    'Buy local specialties',
    '/baɪ ˈloʊ.kəl ˈspeʃ.əl.tiz/',
    'Mua đặc sản địa phương làm quà',
    'Collocation',
    'Before heading to the airport, I always drop by a market to buy local specialties for coworkers.',
    [8, 12, 16]
  ),
  defCard(
    16,
    'Pristine beaches',
    '/ˈprɪs.tiːn ˈbiː.tʃɪz/',
    'Những bãi biển nguyên sơ',
    'Collocation',
    'Phu Quoc used to be famous for its pristine beaches before mass tourism boomed.',
    [8, 16]
  ),
  defCard(
    17,
    'Crystal-clear water',
    '/ˈkrɪs.təl klɪr ˈwɑː.t̬ɚ/',
    'Làn nước trong vắt',
    'Collocation',
    'We went snorkeling in the crystal-clear water and saw colorful coral reefs right beneath us.',
    [7, 8, 13]
  ),
  defCard(
    18,
    'The shoulder seasons',
    '/ðə ˈʃoʊl.dɚ ˈsiː.zənz/',
    'Mùa du lịch đầu/cuối mùa (vắng khách)',
    'Core Vocab',
    'I prefer traveling during the shoulder seasons because flights are cheaper and hotels are quieter.',
    [8, 9, 16]
  ),
  defCard(
    19,
    'Virtually deserted',
    '/ˈvɜːr.tʃu.ə.li dɪˈzɜːr.t̬ɪd/',
    'Hầu như vắng tanh không bóng người',
    'Collocation',
    'We woke up at dawn, so the whole beach was virtually deserted except for a few joggers.',
    [7, 8, 16]
  ),
  defCard(
    20,
    'Bargain the price down',
    '/ˈbɑːr.ɡɪn ðə praɪs daʊn/',
    'Mặc cả giảm giá xuống',
    'Phrasal Verb',
    'At traditional night markets, you can easily bargain the price down by twenty percent if you smile.',
    [12, 13]
  ),
  defCard(
    21,
    'Bustling atmosphere',
    '/ˈbʌs.lɪŋ ˈæt.mə.sfɪr/',
    'Bầu không khí nhộn nhịp (âm t câm)',
    'Collocation',
    'Even though it gets crowded, I kind of enjoy the bustling atmosphere of street food alleys.',
    [1, 11, 12, 17]
  ),
  defCard(
    22,
    'Super energetic',
    '/ˈsuː.pɚ ˌen.ɚˈdʒet̬.ɪk/',
    'Siêu năng động, tràn đầy năng lượng',
    'Collocation',
    'The crowd at the live concert was super energetic from the very first beat.',
    [4, 5, 18]
  ),
  defCard(
    23,
    'Impromptu volleyball match',
    '/ɪmˈprɑːmp.tuː ˈvɑː.li.bɑːl mætʃ/',
    'Trận bóng chuyền ngẫu hứng',
    'Collocation',
    'Out of nowhere, a group of travelers invited us to join an impromptu volleyball match on the sand.',
    [5, 8, 18]
  ),
  defCard(
    24,
    'Click instantly',
    '/klɪk ˈɪn.stənt.li/',
    'Hợp rơ ngay lập tức',
    'Collocation',
    'When I met my current best friend at work, we clicked instantly over our shared love of sci-fi.',
    [5, 6]
  ),
  defCard(
    25,
    'Break the ice',
    '/breɪk ðə aɪs/',
    'Xóa tan sự ngại ngùng giữa người lạ',
    'Idiom',
    'Sharing snacks during the bus ride was a great way to break the ice with everyone.',
    [5, 8, 17]
  ),
  defCard(
    26,
    'Take a leisurely stroll',
    '/teɪk ə ˈliː.ʒɚ.li stroʊl/',
    'Đi dạo thong thả, tản bộ',
    'Collocation',
    'Every evening after dinner, I like to take a leisurely stroll around the neighborhood park.',
    [5, 7, 10]
  ),
  defCard(
    27,
    'Remain remarkably consistent',
    '/rɪˈmeɪn rɪˈmɑːr.kə.bli kənˈsɪs.tənt/',
    'Giữ nguyên nhất quán không đổi',
    'Collocation',
    'Unlike the northern provinces, the temperature here tends to remain remarkably consistent year-round.',
    [7, 16, 18]
  ),
  defCard(
    28,
    'Four distinct seasons',
    '/fɔːr dɪˈstɪŋkt ˈsiː.zənz/',
    'Bốn mùa rõ rệt',
    'Collocation',
    'Up north, people experience four distinct seasons, from chilly winters to humid summers.',
    [7, 16]
  ),
  defCard(
    29,
    'Unpredictable weather',
    '/ˌʌn.prɪˈdɪk.tə.bəl ˈweð.ɚ/',
    'Thời tiết thất thường, khó đoán',
    'Collocation',
    'With such unpredictable weather lately, I never leave my apartment without a compact umbrella.',
    [7, 13, 16]
  ),
  defCard(
    30,
    'Pouring rain',
    '/ˈpɔːr.ɪŋ reɪn/',
    'Mưa xối xả như trút nước',
    'Collocation',
    'We got stuck outside in the pouring rain and had to sprint to the nearest coffee shop.',
    [7, 15]
  ),
  defCard(
    31,
    'High humidity',
    '/haɪ hjuːˈmɪd.ə.t̬i/',
    'Độ ẩm cao',
    'Core Vocab',
    'The heat itself isn’t too bad, but the high humidity makes walking outside exhausting.',
    [7, 10]
  ),
  defCard(
    32,
    'S-shaped country',
    '/es ʃeɪpt ˈkʌn.tri/',
    'Đất nước hình chữ S',
    'Core Vocab',
    'Vietnam is an S-shaped country stretching from rugged northern mountains down to tropical islands.',
    [8, 16]
  ),
  defCard(
    33,
    'Diverse terrain',
    '/dɪˈvɜːrs təˈreɪn/',
    'Địa hình đa dạng',
    'Collocation',
    'Thanks to its diverse terrain, you can go trekking in the morning and hit the beach by afternoon.',
    [8, 16]
  ),
  defCard(
    34,
    'Storytelling rap',
    '/ˈstɔːr.iˌtel.ɪŋ ræp/',
    'Nhạc rap kể chuyện',
    'Core Vocab',
    "I'm really drawn to storytelling rap because the lyrics paint vivid pictures of real life.",
    [4, 6]
  ),
  defCard(
    35,
    'Catchy beats',
    '/ˈkætʃ.i biːts/',
    'Nhịp beat bắt tai',
    'Collocation',
    'That track has such catchy beats that I keep humming it on my morning commute.',
    [4, 6]
  ),
  defCard(
    36,
    'Write my own rhymes',
    '/raɪt maɪ oʊn raɪmz/',
    'Tự viết vần rap của riêng mình',
    'Collocation',
    'Back in college, I used to write my own rhymes in a notebook whenever I felt stressed.',
    [4, 5]
  ),
  defCard(
    37,
    'Turning point',
    '/ˈtɜːr.nɪŋ pɔɪnt/',
    'Bước ngoặt thay đổi',
    'Core Vocab',
    'Landing my first engineering job was a huge turning point in how I managed my time.',
    [3, 4, 17]
  ),
  defCard(
    38,
    'Fast-flow delivery',
    '/fæst floʊ dɪˈlɪv.ɚ.i/',
    'Cách đi flow nhanh, nhả chữ tốc độ',
    'Collocation',
    'His fast-flow delivery live on stage left the entire audience speechless.',
    [4]
  ),
  defCard(
    39,
    'Hype up the crowd',
    '/haɪp ʌp ðə kraʊd/',
    'Khuấy động đám đông',
    'Phrasal Verb',
    'Before dropping the chorus, the rapper always knows how to hype up the crowd.',
    [4, 6]
  ),
  defCard(
    40,
    "Get the singer's autograph",
    '/ɡet ðə ˈsɪŋ.ɚz ˈɔː.t̬ə.ɡræf/',
    'Xin chữ ký của ca sĩ',
    'Collocation',
    "After waiting by the backstage exit, I managed to get the singer's autograph on my ticket stub.",
    [4, 6]
  ),
  defCard(
    41,
    'Sci-fi blockbuster',
    '/ˈsaɪ.faɪ ˈblɑːkˌbʌs.tɚ/',
    'Phim bom tấn khoa học viễn tưởng',
    'Core Vocab',
    'Nothing beats watching a sci-fi blockbuster on an IMAX screen with surround sound.',
    [3, 6]
  ),
  defCard(
    42,
    'Plot twist',
    '/plɑːt twɪst/',
    'Cú bẻ lái cốt truyện bất ngờ',
    'Core Vocab',
    'The movie seemed predictable until a shocking plot twist in the final ten minutes.',
    [3, 6]
  ),
  defCard(
    43,
    'Escape from reality',
    '/ɪˈskeɪp frʌm riˈæl.ə.t̬i/',
    'Tạm thoát khỏi thực tại',
    'Collocation',
    'Going to the cinema on Friday night lets me completely escape from reality for two hours.',
    [3, 5]
  ),
  defCard(
    44,
    'Scorching midday sun',
    '/ˈskɔːr.tʃɪŋ ˈmɪd.deɪ sʌn/',
    'Nắng gay gắt giữa trưa',
    'Collocation',
    'I avoid riding my motorbike under the scorching midday sun whenever possible.',
    [7, 15]
  ),
  defCard(
    45,
    'Plant-based diet',
    '/plænt beɪst ˈdaɪ.ət/',
    'Chế độ ăn giàu thực vật, rau củ',
    'Collocation',
    'Lately, I’ve been shifting toward a plant-based diet to keep my digestion light.',
    [10, 18]
  ),
  defCard(
    46,
    'Clean eating habits',
    '/kliːn ˈiː.t̬ɪŋ ˈhæb.ɪts/',
    'Thói quen ăn uống lành mạnh, thanh đạm',
    'Collocation',
    'Maintaining clean eating habits during busy sprints takes planning, especially on weekdays.',
    [10, 18]
  ),
  defCard(
    47,
    'Remarkable discipline',
    '/rɪˈmɑːr.kə.bəl ˈdɪs.ə.plɪn/',
    'Tính kỷ luật đáng kinh ngạc',
    'Collocation',
    'Working out at six every morning requires remarkable discipline, rain or shine.',
    [10, 18]
  ),
  defCard(
    48,
    'Toned muscular physique',
    '/toʊnd ˈmʌs.kjə.lɚ fɪˈziːk/',
    'Vóc dáng cơ bắp săn chắc',
    'Collocation',
    'After sticking to calisthenics for a year, he built a toned muscular physique.',
    [10, 18]
  ),
  defCard(
    49,
    'Night owl',
    '/naɪt aʊl/',
    'Cú đêm (người hay thức khuya)',
    'Idiom',
    'I used to be a total night owl, coding until two in the morning without noticing the clock.',
    [5, 10, 14]
  ),
  defCard(
    50,
    'Proper three-meal routine',
    '/ˈprɑː.pɚ θriː miːl ruːˈtiːn/',
    'Lịch ăn điều độ đủ 3 bữa/ngày',
    'Collocation',
    'My doctor told me to stick to a proper three-meal routine instead of skipping breakfast.',
    [10, 18]
  ),
  defCard(
    51,
    'Clear my mind',
    '/klɪr maɪ maɪnd/',
    'Thư thái đầu óc, xua tan căng thẳng',
    'Collocation',
    'A quick walk through the park at dusk always helps clear my mind after debugging all day.',
    [5, 7, 10]
  ),
  defCard(
    52,
    'Put me in a good mood',
    '/pʊt miː ɪn ə ɡʊd muːd/',
    'Giúp tôi có tâm trạng vui vẻ',
    'Idiom',
    'Listening to upbeat indie music in the morning immediately puts me in a good mood.',
    [4, 5, 11]
  ),
  defCard(
    53,
    'Mouth-watering',
    '/ˈmaʊθˌwɑː.t̬ɚ.ɪŋ/',
    'Ngon hấp dẫn (chảy nước miếng)',
    'Core Vocab',
    'The aroma of grilled pork floating out of the kitchen was absolutely mouth-watering.',
    [10, 11]
  ),
  defCard(
    54,
    'Home-cooked meal',
    '/hoʊm kʊkt miːl/',
    'Bữa cơm nhà nấu',
    'Collocation',
    'No matter how good restaurants get, nothing beats a warm home-cooked meal with family.',
    [1, 10, 11]
  ),
  defCard(
    55,
    'Go-to restaurant',
    '/ˈɡoʊ.tuː ˈres.tə.rɑːnt/',
    'Quán ăn "ruột" hay ghé',
    'Collocation',
    'There is a cozy noodle spot near my office that has become my go-to restaurant for lunch.',
    [11, 13]
  ),
  defCard(
    56,
    'Top-notch service',
    '/ˌtɑːpˈnɑːtʃ ˈsɜːr.vɪs/',
    'Dịch vụ xuất sắc hàng đầu',
    'Collocation',
    'The food was pricey, yet the top-notch service made the celebration totally worth it.',
    [9, 11]
  ),
  defCard(
    57,
    'Caffeine boost',
    '/kæˈfiːn buːst/',
    'Cú hích tỉnh táo nhờ caffein',
    'Core Vocab',
    'I grab an iced black coffee every morning for a quick caffeine boost before stand-up.',
    [10, 11]
  ),
  defCard(
    58,
    'Vintage aesthetic',
    '/ˈvɪn.tɪdʒ esˈθet̬.ɪk/',
    'Phong cách thẩm mỹ cổ điển',
    'Collocation',
    'That hidden café has a charming vintage aesthetic with wooden bookshelves and warm lamps.',
    [1, 2, 11]
  ),
  defCard(
    59,
    'Write code and debug',
    '/raɪt koʊd ænd diːˈbʌɡ/',
    'Viết mã và sửa lỗi chương trình',
    'Collocation',
    'Most of my workday is spent in front of dual monitors where I write code and debug tricky issues.',
    [2, 14, 19]
  ),
  defCard(
    60,
    'Spruce up my work desk',
    '/spruːs ʌp maɪ wɜːrk desk/',
    'Trang trí góc bàn làm việc',
    'Phrasal Verb',
    'I bought a mechanical keyboard and a small fern to spruce up my work desk at home.',
    [1, 2, 6]
  ),
  defCard(
    61,
    'Sneak past my father',
    '/sniːk pæst maɪ ˈfɑː.ðɚ/',
    'Lén trốn bố',
    'Phrasal Verb',
    'As a teenager, I tried to sneak past my father after coming home past curfew, only to get caught.',
    [3, 5]
  ),
  defCard(
    62,
    'Stumble upon',
    '/ˈstʌm.bəl əˈpɑːn/',
    'Vô tình tìm thấy, bắt gặp',
    'Phrasal Verb',
    'While wandering down a quiet alley, we happened to stumble upon an amazing acoustic café.',
    [4, 8, 11, 12]
  ),
  defCard(
    63,
    'User-friendly interface',
    '/ˈjuː.zɚ ˈfrend.li ˈɪn.t̬ɚ.feɪs/',
    'Giao diện thân thiện dễ dùng',
    'Collocation',
    'My favorite banking app stands out because of its clean, user-friendly interface.',
    [14, 19]
  ),
  defCard(
    64,
    'Cozy, spacious, and airy',
    '/ˈkoʊ.zi ˈspeɪ.ʃəs ænd ˈer.i/',
    'Ấm cúng, rộng rãi và thoáng đãng',
    'Collocation',
    'Thanks to the large balcony windows, my living room feels cozy, spacious, and airy.',
    [1, 2, 6]
  ),
  defCard(
    65,
    'Robotic vacuum cleaner',
    '/roʊˈbɑː.t̬ɪk ˈvæk.juːm ˈkliː.nɚ/',
    'Robot hút bụi',
    'Core Vocab',
    'Getting a robotic vacuum cleaner saved me hours of sweeping every single week.',
    [1, 2, 12]
  ),
  defCard(
    66,
    'Hunt for discounts',
    '/hʌnt fɔːr ˈdɪs.kaʊnts/',
    'Săn mã giảm giá, săn sale',
    'Phrasal Verb',
    'Before checking out online, I always hunt for discounts and free-shipping vouchers.',
    [12, 13, 14]
  ),
  defCard(
    67,
    'Value for money',
    '/ˈvæl.juː fɔːr ˈmʌn.i/',
    'Đáng đồng tiền bát gạo',
    'Idiom',
    'This ergonomic chair wasn’t cheap, but in terms of back support, it’s great value for money.',
    [2, 12]
  ),
  defCard(
    68,
    'Casual and comfortable',
    '/ˈkæʒ.uː.əl ænd ˈkʌm.fɚ.t̬ə.bəl/',
    'Giản dị và thoải mái',
    'Collocation',
    'Since our office has no strict dress code, I stick to casual and comfortable outfits.',
    [12, 13]
  ),
  defCard(
    69,
    'Cashless payment',
    '/ˈkæʃ.ləs ˈpeɪ.mənt/',
    'Thanh toán không tiền mặt',
    'Core Vocab',
    'Even small street stalls now accept QR codes, so cashless payment has become the norm.',
    [12, 14, 19]
  ),
  defCard(
    70,
    'Traffic infrastructure',
    '/ˈtræf.ɪk ˈɪn.frəˌstrʌk.tʃɚ/',
    'Cơ sở hạ tầng giao thông',
    'Core Vocab',
    'Rapid urbanization has put massive pressure on the city’s traffic infrastructure.',
    [15, 16, 17, 19]
  ),
  defCard(
    71,
    'Company shuttle bus',
    '/ˈkʌm.pə.ni ˈʃʌt̬.əl bʌs/',
    'Xe đưa đón của công ty',
    'Core Vocab',
    'Taking the company shuttle bus lets me read or nap instead of fighting rush-hour traffic.',
    [15, 19]
  ),
  defCard(
    72,
    'Nightmare traffic jam',
    '/ˈnaɪt.mer ˈtræf.ɪk dʒæm/',
    'Trận kẹt xe ác mộng',
    'Collocation',
    'Because of a minor accident and heavy rain, I got trapped in a nightmare traffic jam for an hour.',
    [15, 19]
  ),
  defCard(
    73,
    'Meet tight deadlines',
    '/miːt taɪt ˈded.laɪnz/',
    'Đảm bảo tiến độ gấp',
    'Collocation',
    'Our engineering team often pulls together to meet tight deadlines before a product launch.',
    [15, 17]
  ),
  defCard(
    74,
    'Work-life balance',
    '/ˌwɜːrk.laɪf ˈbæl.əns/',
    'Cân bằng công việc và cuộc sống',
    'Core Vocab',
    'Young professionals today care way more about work-life balance than working overtime.',
    [5, 17, 18]
  ),
  defCard(
    75,
    'Instant messaging apps',
    '/ˈɪn.stənt ˈmes.ɪ.dʒɪŋ æps/',
    'Ứng dụng nhắn tin tức thời',
    'Collocation',
    'Instant messaging apps allow remote teams to share files and resolve bugs in seconds.',
    [14, 17, 19]
  ),
  defCard(
    76,
    'Reschedule an appointment',
    '/ˌriːˈskedʒ.uːl ən əˈpɔɪnt.mənt/',
    'Dời lịch hẹn sang hôm khác',
    'Collocation',
    'As soon as I realized my flight was delayed, I called to reschedule an appointment with my dentist.',
    [15, 19]
  ),
  defCard(
    77,
    'Check the availability',
    '/tʃek ðə əˌveɪ.ləˈbɪl.ə.t̬i/',
    'Kiểm tra tình trạng còn chỗ/còn hàng',
    'Collocation',
    'Could you please check the availability of a quiet room with a balcony for this Friday?',
    [2, 9, 12, 15]
  ),
  defCard(
    78,
    'Get a full refund',
    '/ɡet ə fʊl ˈriː.fʌnd/',
    'Được hoàn tiền 100%',
    'Collocation',
    'Since the desk arrived scratched, I asked customer service if I could get a full refund.',
    [2, 9, 12, 14]
  ),
  defCard(
    79,
    'Off the top of my head',
    '/ɑːf ðə tɑːp ʌv maɪ hed/',
    'Nghĩ nhanh ngay lúc này thì...',
    'Idiom',
    "Off the top of my head, I'd say the biggest change in my city is the new metro line.",
    [16, 17, 18, 19, 24]
  ),
  defCard(
    80,
    'Double-edged sword',
    '/ˌdʌb.əl ˈedʒd sɔːrd/',
    'Con dao hai lưỡi (có cả lợi và hại)',
    'Idiom',
    'Social media is a double-edged sword: it connects people globally yet hurts real-life focus.',
    [14, 16, 17, 18, 19, 24]
  ),
  defCard(
    81,
    'Full of energy',
    '/fʊl ʌv ˈen.ɚ.dʒi/',
    'Tràn đầy năng lượng',
    'Collocation',
    'After a solid eight-hour sleep and a morning jog, I feel completely full of energy.',
    [5, 10, 18]
  ),
  defCard(
    82,
    'Long coastline',
    '/lɔːŋ ˈkoʊst.laɪn/',
    'Đường bờ biển dài',
    'Core Vocab',
    'Thanks to its long coastline, Vietnam offers dozens of stunning coastal towns to explore.',
    [8, 16]
  ),
  defCard(
    83,
    'Rich and flavorful',
    '/rɪtʃ ænd ˈfleɪ.vɚ.fəl/',
    'Đậm đà hương vị',
    'Collocation',
    'They simmer the beef broth overnight, which makes the soup remarkably rich and flavorful.',
    [10, 11]
  ),
  defCard(
    84,
    'Signature dish',
    '/ˈsɪɡ.nə.tʃɚ dɪʃ/',
    'Món tủ đặc trưng của quán',
    'Core Vocab',
    'Whenever friends visit from out of town, I always order the restaurant’s signature dish for them.',
    [11, 13]
  ),
  defCard(
    85,
    'Run smoothly',
    '/rʌn ˈsmuːð.li/',
    'Chạy mượt mà không giật lag',
    'Collocation',
    'After upgrading the RAM on my laptop, my coding tools finally run smoothly.',
    [14, 19]
  ),
  defCard(
    86,
    'Smart home devices',
    '/smɑːrt hoʊm dɪˈvaɪ.sɪz/',
    'Thiết bị nhà thông minh',
    'Core Vocab',
    'Smart home devices let me turn on the air conditioner from my phone before I get home.',
    [1, 2, 14]
  ),
  defCard(
    87,
    'Mobile banking app',
    '/ˈmoʊ.bəl ˈbæŋ.kɪŋ æp/',
    'Ứng dụng ngân hàng điện tử',
    'Core Vocab',
    'I handle almost every utility bill through my mobile banking app instead of visiting a branch.',
    [14, 19]
  ),
  defCard(
    88,
    'Supportive coworkers',
    '/səˈpɔːr.t̬ɪv ˈkoʊˌwɜːr.kɚz/',
    'Đồng nghiệp nhiệt tình hỗ trợ',
    'Collocation',
    'What keeps me motivated during busy releases is having such supportive coworkers on my team.',
    [5, 17]
  ),
  defCard(
    89,
    'Stay in touch',
    '/steɪ ɪn tʌtʃ/',
    'Giữ liên lạc thường xuyên',
    'Phrasal Verb',
    'Even though my university friends live in different cities now, we still stay in touch every week.',
    [5, 14, 17]
  ),
];

export function getDefaultFlashcardsForDay(day: number): Flashcard[] {
  return DEFAULT_FLASHCARDS.filter((c) => c.days.includes(day)).map(
    ({ days: _days, ...card }) => card
  );
}

export function buildSimilarVocabMasterPrompt(topicOrIdea?: string): string {
  const targetTopic =
    topicOrIdea?.trim() || '[ĐIỀN CHỦ ĐỀ / Ý TƯỞNG BÀI NÓI CỦA BẠN VÀO ĐÂY]';

  return `Bạn là chuyên gia luyện thi OPIc Advanced Low (AL) cho người Việt.
Hãy tạo giúp tôi **15–20 từ vựng / cụm từ tiếng Anh Mỹ (US English)** theo đúng phong cách của bộ từ mẫu dưới đây để tôi dùng viết kịch bản & luyện nói OPIc AL cho chủ đề / ý tưởng:
👉 **"${targetTopic}"**

### Phong cách bắt buộc (học theo đúng 8 ví dụ mẫu của tôi):
- Extroverted person /ˈek.strə.vɜːr.tɪd ˈpɜːr.sən/ | Người hướng ngoại
- Binge-watch a series /bɪndʒ wɑːtʃ ə ˈsɪr.iːz/ | Cày trọn một bộ phim dài tập
- Recharge my batteries /riːˈtʃɑːrdʒ maɪ ˈbæt̬.ɚ.iz/ | Nạp lại năng lượng
- Virtually deserted /ˈvɜːr.tʃu.ə.li dɪˈzɜːr.t̬ɪd/ | Hầu như vắng tanh không bóng người
- Bustling atmosphere /ˈbʌs.lɪŋ ˈæt.mə.sfɪr/ | Bầu không khí nhộn nhịp (âm t câm)
- Spruce up my work desk /spruːs ʌp maɪ wɜːrk desk/ | Trang trí góc bàn làm việc
- Nightmare traffic jam /ˈnaɪt.mer ˈtræf.ɪk dʒæm/ | Trận kẹt xe ác mộng
- Double-edged sword /ˌdʌb.əl ˈedʒd sɔːrd/ | Con dao hai lưỡi (có cả lợi và hại)

### Quy tắc đầu ra:
1. Chỉ chọn **cụm 2–4 từ giàu hình ảnh, tự nhiên trong văn nói Mỹ** (chia đều: Từ cốt lõi chủ đề, Collocation, Phrasal Verb, Idiom) — **KHÔNG dùng từ học thuật cứng nhắc kiểu IELTS Writing**.
2. Giữ đúng định dạng từng dòng:
   \`Cụm từ /IPA tiếng Anh Mỹ có dấu chấm tách âm tiết/ | Nghĩa tiếng Việt súc tích (kèm mẹo phát âm nếu hay nuốt âm)\`
3. Sau danh sách, kèm thêm **1 đoạn mẫu OPIc AL ngắn (5–6 câu)** lồng ghép tự nhiên 5–6 cụm vừa tạo theo bối cảnh nhân viên văn phòng / kỹ sư Việt Nam.`;
}
