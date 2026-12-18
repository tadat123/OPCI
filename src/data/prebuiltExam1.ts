import { SampleAnswerItem } from '../types';

export const SHARED_Q1_INTRO: SampleAnswerItem = {
  id: 'shared-q1-intro',
  questionNumber: 1,
  topicId: 'self_intro',
  topicTitle: 'Giới thiệu bản thân (Đạt / Lukas · Dùng chung 3 đề)',
  category: 'Self Intro',
  prompt:
    "Let's start the interview now. Tell me a little bit about yourself, where you are from, what you do, and what you enjoy doing in your free time.",
  sections: [
    {
      stepLabel: '1. Opening — Chào Eva, tên Lukas & quê hương Hà Giang',
      en: "Hello Eva! It's really nice to meet you today. My name is Dat, or you can call me Lukas, which is actually named after my biggest idol. I was born and raised in Ha Giang, a beautiful mountainous province in northern Vietnam known for its breathtaking scenery.",
      vi: 'Chào Eva! Rất vui được gặp bạn hôm nay. Tên tôi là Đạt, hoặc bạn có thể gọi tôi là Lukas — cái tên được đặt theo thần tượng lớn nhất của tôi. Tôi sinh ra và lớn lên ở Hà Giang, một tỉnh miền núi xinh đẹp ở phía Bắc Việt Nam nổi tiếng với phong cảnh đẹp ngoạn mục.',
    },
    {
      stepLabel: '2. Main — Công việc Dev tại Samsung Việt Nam & Đồng nghiệp',
      en: "Currently, I'm working as a software developer at Samsung Vietnam. To be honest, I feel really happy and lucky to work there. My colleagues are super kind and helpful—having such supportive coworkers makes every day enjoyable. On top of that, the best thing about my workplace is definitely the modern, safe facilities.",
      vi: 'Hiện tại, tôi đang làm lập trình viên phần mềm tại Samsung Việt Nam. Thành thật mà nói, tôi cảm thấy rất vui và may mắn khi được làm việc tại đây. Đồng nghiệp của tôi cực kỳ tốt bụng và nhiệt tình — có những người đồng nghiệp luôn hỗ trợ như vậy khiến mỗi ngày đi làm đều rất dễ chịu. Thêm vào đó, điều tuyệt vời nhất ở nơi làm việc của tôi chắc chắn là cơ sở vật chất hiện đại và an toàn.',
    },
    {
      stepLabel: '3. Wrap-up — Sở thích Bóng rổ tái tạo năng lượng & Chốt bài',
      en: "When it comes to my free time, my favorite hobby is playing basketball. Hitting the court keeps me healthy and helps me reset my mood and clear my mind after a long workday. Anyway, that's a little bit about myself. Thank you for listening!",
      vi: 'Nói về thời gian rảnh, sở thích yêu thích của tôi là chơi bóng rổ. Ra sân giúp tôi giữ sức khỏe dẻo dai, cân bằng lại cảm xúc và thư thái đầu óc sau một ngày làm việc dài. Đó là đôi nét về bản thân tôi. Cảm ơn bạn đã lắng nghe!',
    },
  ],
  highlights: [
    'breathtaking scenery',
    'To be honest',
    'supportive coworkers',
    'On top of that',
    'modern, safe facilities',
    'When it comes to',
    'reset my mood',
    'clear my mind',
  ],
  keywordOutline: [
    'Dat / Lukas (idol) · born & raised in Ha Giang',
    'Software developer at Samsung Vietnam · happy & lucky',
    'Supportive coworkers + modern, safe facilities',
    'Hobby: basketball -> healthy, reset mood & clear mind',
    'Short warm wrap-up',
  ],
};

export const EXAM_1_UNIQUE_ITEMS: SampleAnswerItem[] = [
  // Combo 1: Housing (Q2-Q4)
  {
    id: 'ex1-q2',
    questionNumber: 2,
    topicId: 'housing',
    topicTitle: 'Nhà ở — Miêu tả căn hộ hiện tại',
    category: 'Description',
    prompt:
      'Tell me about the place where you live right now. What does it look like, and which room or corner is your favorite?',
    sections: [
      {
        stepLabel: '1. Opening — Tổng quan căn hộ',
        en: "Off the top of my head, I've been living alone in a one-bedroom apartment on the tenth floor for over two years. It isn't huge, yet large glass windows make it feel super cozy, spacious, and airy all day long.",
        vi: 'Nghĩ nhanh ngay lúc này thì tôi đã sống một mình trong căn hộ một phòng ngủ ở tầng mười hơn hai năm nay. Nó không quá khổng lồ, nhưng cửa kính lớn giúp không gian cực kỳ ấm cúng, rộng rãi và thoáng đãng suốt cả ngày.',
      },
      {
        stepLabel: '2. Main — Góc yêu thích & Thiết bị thông minh',
        en: 'My absolute favorite spot is the corner by the balcony where I managed to spruce up my work desk with warm lamps and a few green plants. On top of that, I rely on smart home devices like an automatic curtain and a robotic vacuum cleaner, which keeps the floor spotless without eating up my weekend.',
        vi: 'Góc yêu thích nhất của tôi là khoảng gần ban công, nơi tôi tự tay trang trí góc bàn làm việc với đèn vàng ấm và vài chậu cây xanh. Hơn nữa, tôi dùng các thiết bị nhà thông minh như rèm tự động và robot hút bụi, giúp sàn nhà luôn sạch bong mà chẳng tốn thời gian cuối tuần.',
      },
      {
        stepLabel: '3. Wrap-up — Cảm giác bình yên',
        en: 'Whenever I walk through the door after a busy day, that peaceful little setup instantly helps me clear my mind and feel completely at home.',
        vi: 'Mỗi khi bước qua cửa sau một ngày bận rộn, góc nhỏ yên bình ấy lập tức giúp tôi thư thái đầu óc và thấy thực sự thoải mái như ở nhà.',
      },
    ],
    highlights: [
      'Off the top of my head',
      'cozy, spacious, and airy',
      'spruce up my work desk',
      'On top of that',
      'smart home devices',
      'robotic vacuum cleaner',
      'clear my mind',
    ],
    keywordOutline: [
      '10th floor 1BR · glass windows · cozy, airy',
      'Favorite: balcony corner · spruced up work desk',
      'Smart home devices + robotic vacuum cleaner',
      'After long day -> clears mind',
    ],
  },
  {
    id: 'ex1-q3',
    questionNumber: 3,
    topicId: 'housing',
    topicTitle: 'Nhà ở — Ngày xưa ở quê vs Nay ở phố',
    category: 'Past vs Present',
    prompt:
      'How is the home you live in now different from the house you grew up in as a child? Tell me about those changes.',
    sections: [
      {
        stepLabel: '1. Opening — Ngôi nhà tuổi thơ ở quê',
        en: 'Back in the day, when I was growing up in my hometown, my whole family lived together in a rustic farmhouse surrounded by wide gardens and rice fields. Everything moved at a slow pace, and we knew every single neighbor on our street.',
        vi: 'Quay lại ngày xưa khi tôi lớn lên ở quê, cả gia đình sống cùng nhau trong một ngôi nhà nông thôn mộc mạc bao quanh bởi vườn rộng và đồng lúa. Mọi thứ trôi rất chậm, và chúng tôi quen mặt từng người hàng xóm trên con đường đó.',
      },
      {
        stepLabel: '2. Main — Chuyển lên thành phố hiện tại',
        en: "Nowadays, it's a whole different story. Moving to a modern high-rise in the city gave me convenience, better air conditioning, and fast internet, though the bustling atmosphere outside can get loud during rush hour. Also, in my building, people mostly stay inside and rarely chat in the hallway.",
        vi: 'Ngày nay thì câu chuyện đã hoàn toàn khác. Chuyển lên chung cư hiện đại ở thành phố mang lại tiện nghi, điều hòa mát và mạng nhanh, dù bầu không khí nhộn nhịp bên ngoài đôi lúc khá ồn vào giờ cao điểm. Thêm nữa, ở tòa nhà tôi, mọi người chủ yếu đóng cửa ở trong và hiếm khi trò chuyện ngoài hành lang.',
      },
      {
        stepLabel: '3. Wrap-up — Chiêm nghiệm sự đánh đổi',
        en: "Looking back, I truly miss the fresh breeze and big yard of my childhood house, but for my current lifestyle, living in a compact smart apartment simply fits me much better.",
        vi: 'Nhìn lại, tôi thực sự nhớ làn gió mát và khoảng sân rộng của ngôi nhà tuổi thơ, nhưng với nhịp sống hiện tại, ở căn hộ gọn gàng thông minh lại hợp với tôi hơn hẳn.',
      },
    ],
    highlights: [
      'Back in the day',
      'rustic farmhouse',
      "It's a whole different story",
      'bustling atmosphere',
      'Looking back',
    ],
    keywordOutline: [
      'Childhood: rustic farmhouse · gardens · knew neighbors',
      'Present: city high-rise · fast internet · noisy rush hour',
      'Neighbors keep to themselves',
      'Miss childhood breeze, prefer smart comfort now',
    ],
  },
  {
    id: 'ex1-q4',
    questionNumber: 4,
    topicId: 'housing',
    topicTitle: 'Nhà ở — Sự cố mất điện / hỏng điều hòa giữa trưa',
    category: 'Memorable / Problem',
    prompt:
      'Have you ever had an unexpected problem or repair issue at your home? Walk me through what happened and how you handled it.',
    sections: [
      {
        stepLabel: '1. Opening — Bối cảnh trưa hè oi bức',
        en: 'Oh, I still remember a crazy afternoon two summers ago during a weekend staycation at my apartment. The scorching midday sun was blazing outside, so I stayed indoors planning to catch up on sleep.',
        vi: 'Ồ, tôi vẫn nhớ một buổi chiều dở khóc dở cười cách đây hai mùa hè trong kỳ nghỉ tại gia cuối tuần ở căn hộ. Nắng gay gắt giữa trưa đổ lửa bên ngoài nên tôi ở lì trong nhà định ngủ bù.',
      },
      {
        stepLabel: '2. Main — Sự cố kép & Cách xoay xở',
        en: 'Out of nowhere, my air conditioner made a loud clicking noise and started blowing warm air. To make matters worse, when I called the building technician, all the repair slots were booked until late evening. Instead of sweating inside, I quickly grabbed my laptop, walked down to a vintage cafe across the street, and worked there with an iced coffee while waiting.',
        vi: 'Bất thình lình, máy điều hòa kêu lạch cạch to rồi phả ra toàn hơi nóng. Tệ hơn nữa, khi tôi gọi kỹ thuật tòa nhà thì toàn bộ lịch sửa đã kín đến tối muộn. Thay vì ngồi vã mồ hôi trong phòng, tôi vội ôm laptop đi bộ sang quán cà phê phong cách cổ điển đối diện và ngồi làm việc với ly cà phê đá trong lúc chờ.',
      },
      {
        stepLabel: '3. Wrap-up — Kết thúc nhẹ nhàng & Bài học',
        en: 'Long story short, the technician finally replaced a broken sensor at eight that night, and ever since that day, I always get my AC serviced right before summer hits.',
        vi: 'Tóm gọn câu chuyện là anh thợ cuối cùng cũng thay được cảm biến hỏng lúc tám giờ tối hôm đó, và kể từ dạo ấy tôi luôn bảo dưỡng điều hòa ngay trước khi mùa hè ập tới.',
      },
    ],
    highlights: [
      'staycation',
      'scorching midday sun',
      'catch up on sleep',
      'Out of nowhere',
      'To make matters worse',
      'Long story short',
    ],
    keywordOutline: [
      '2 summers ago · staycation · scorching midday sun',
      'Out of nowhere: AC blew hot air · techs booked',
      'Moved to nearby vintage cafe with laptop',
      'Fixed at 8 PM -> now service AC early',
    ],
  },

  // Combo 2: Movies (Q5-Q7)
  {
    id: 'ex1-q5',
    questionNumber: 5,
    topicId: 'movies',
    topicTitle: 'Phim ảnh — Thể loại phim yêu thích & Thói quen xem',
    category: 'Description',
    prompt:
      'What kinds of movies or shows do you enjoy watching the most, and how do you usually watch them?',
    sections: [
      {
        stepLabel: '1. Opening — Gu phim chính',
        en: "When it comes to movies, I'm a huge fan of mind-bending thrillers and any big-budget sci-fi blockbuster. Nothing grabs my attention faster than a clever plot twist that makes me rethink the entire story.",
        vi: 'Nói đến phim ảnh, tôi là fan cứng của dòng phim giật gân hack não và các phim bom tấn khoa học viễn tưởng đầu tư lớn. Không gì cuốn tôi nhanh bằng một cú bẻ lái cốt truyện thông minh khiến tôi phải ngẫm lại cả mạch phim.',
      },
      {
        stepLabel: '2. Main — Rạp chiếu vs Ở nhà cày Series',
        en: 'Normally, for huge action films, I book an IMAX seat on Friday night because the massive screen and surround sound help me completely escape from reality. On the flip side, on lazy Sundays, I love to binge-watch a series curled up on my couch with some homemade popcorn.',
        vi: 'Thông thường, với phim hành động lớn, tôi đặt vé IMAX tối thứ Sáu vì màn hình khổng lồ và âm thanh vòm giúp tôi tạm thoát khỏi thực tại hoàn toàn. Ngược lại, vào những ngày Chủ nhật lười biếng, tôi lại thích nằm cuộn trên sofa cày trọn một bộ phim dài tập cùng ít bắp rang tự làm.',
      },
      {
        stepLabel: '3. Wrap-up — Giá trị giải trí & Ngôn ngữ',
        en: 'Besides helping me unwind, watching English shows with English subtitles has actually done wonders for my listening rhythm.',
        vi: 'Ngoài việc giúp tôi thư giãn, việc xem phim tiếng Anh kèm phụ đề tiếng Anh còn cải thiện rõ rệt nhịp nghe của tôi nữa.',
      },
    ],
    highlights: [
      'When it comes to',
      'sci-fi blockbuster',
      'plot twist',
      'escape from reality',
      'binge-watch a series',
    ],
    keywordOutline: [
      'Love thrillers + sci-fi blockbuster + plot twist',
      'Friday: IMAX theater -> escape from reality',
      'Sunday: couch -> binge-watch a series',
      'Bonus: boosts English listening rhythm',
    ],
  },
  {
    id: 'ex1-q6',
    questionNumber: 6,
    topicId: 'movies',
    topicTitle: 'Phim ảnh — Hồi nhỏ lén xem phim vs Bây giờ',
    category: 'Past vs Present',
    prompt:
      'Think back to how you watched movies as a kid compared to today. What has changed the most?',
    sections: [
      {
        stepLabel: '1. Opening — Kỷ niệm hồi nhỏ lén xem tivi',
        en: "Back in the day, watching a movie felt like a rare treat. I actually remember trying to sneak past my father after bedtime just to catch late-night action films on our tiny living-room TV.",
        vi: 'Ngày trước, được xem một bộ phim giống như món quà hiếm. Tôi vẫn nhớ hồi đó từng cố lén trốn bố sau giờ đi ngủ chỉ để xem ké phim hành động khuya trên chiếc tivi nhỏ ở phòng khách.',
      },
      {
        stepLabel: '2. Main — Sự thay đổi thời đại Streaming',
        en: "Nowadays, it's a whole different story. Instead of waiting a whole week for one episode on broadcast television, I can stumble upon hundreds of global movies in seconds through streaming apps with a super user-friendly interface. I can pause, rewind, and watch anytime on my tablet or smart TV.",
        vi: 'Còn bây giờ là một câu chuyện hoàn toàn khác. Thay vì đợi cả tuần mới được xem một tập trên truyền hình, tôi có thể vô tình bắt gặp hàng trăm phim toàn cầu chỉ trong vài giây qua các app xem phim có giao diện thân thiện dễ dùng. Tôi có thể tạm dừng, tua lại và xem bất cứ lúc nào trên máy tính bảng hay tivi.',
      },
      {
        stepLabel: '3. Wrap-up — Cảm nhận chung',
        en: "Looking back, today's convenience is unbeatable, though part of me still misses the thrill of crowding around one screen with the whole family.",
        vi: 'Nhìn lại, sự tiện lợi ngày nay đúng là vô đối, dù một phần trong tôi vẫn nhớ cảm giác hồi hộp tụ tập quanh một màn hình cùng cả nhà.',
      },
    ],
    highlights: [
      'Back in the day',
      'sneak past my father',
      "It's a whole different story",
      'stumble upon',
      'user-friendly interface',
      'Looking back',
    ],
    keywordOutline: [
      'Childhood: rare treat · sneak past father late night',
      'Now: streaming apps · user-friendly interface · watch anywhere',
      'Stumble upon global titles instantly',
      'Convenient now, nostalgic family TV nights',
    ],
  },
  {
    id: 'ex1-q7',
    questionNumber: 7,
    topicId: 'movies',
    topicTitle: 'Phim ảnh — Lần đi rạp nhớ đời vì đặt nhầm ngày',
    category: 'Memorable / Problem',
    prompt:
      'Tell me about a memorable or unexpected experience you had while going to the movies.',
    sections: [
      {
        stepLabel: '1. Opening — Háo hức đi xem phim bom tấn mới',
        en: 'One night last year, two close buddies and I were super pumped to watch a highly anticipated sci-fi blockbuster on its opening Friday. We grabbed popcorn, rushed up to the ticket counter, and handed over my phone QR code.',
        vi: 'Một tối năm ngoái, tôi cùng hai cậu bạn thân háo hức đi xem một bộ phim bom tấn khoa học viễn tưởng rất được mong chờ ngay tối thứ Sáu công chiếu. Bọn tôi mua bắp rang, chạy vội tới quầy vé và đưa mã QR trên điện thoại.',
      },
      {
        stepLabel: '2. Main — Phát hiện nhầm ngày & Chữa cháy vui vẻ',
        en: 'Out of nowhere, the staff member scanned it, frowned, and told us the tickets were actually booked for Saturday night instead of Friday! To make matters worse, every single decent seat for that Friday screening was already sold out. Rather than going home empty-handed, we laughed it off, bought tickets for a quirky comedy starting twenty minutes later, and honestly clicked instantly with the absurd humor.',
        vi: 'Bất ngờ là nhân viên quét mã xong, nhíu mày rồi báo vé thực ra đặt cho tối thứ Bảy chứ không phải thứ Sáu! Tệ hơn nữa, toàn bộ ghế đẹp của suất tối thứ Sáu đó đều đã hết sạch. Thay vì lủi thủi về tay không, bọn tôi cười xòa, mua đại vé xem một phim hài quái chiêu chiếu sau đó hai mươi phút, và thật sự bị cuốn theo nét hài hước tưng tửng ấy ngay lập tức.',
      },
      {
        stepLabel: '3. Wrap-up — Kết quả bất ngờ',
        en: 'Long story short, that accidental backup movie ended up being way funnier than the blockbuster we watched the next evening, and now I triple-check every booking date!',
        vi: 'Tóm lại là bộ phim chữa cháy bất đắc dĩ hôm ấy lại hài hơn hẳn phim bom tấn bọn tôi xem tối hôm sau, và giờ tôi luôn kiểm tra kỹ ngày đặt vé tới ba lần!',
      },
    ],
    highlights: [
      'sci-fi blockbuster',
      'Out of nowhere',
      'To make matters worse',
      'click instantly',
      'Long story short',
    ],
    keywordOutline: [
      'Opening Friday · friends excited for sci-fi blockbuster',
      'QR scan failed: booked Saturday by mistake · sold out',
      'Switched to random comedy -> laughed nonstop',
      'Way better than expected · double-check dates now',
    ],
  },

  // Combo 3: Non-Survey Surprise — Weather (Q8-Q10)
  {
    id: 'ex1-q8',
    questionNumber: 8,
    topicId: 'weather',
    topicTitle: 'Thời tiết (Bất ngờ) — Đặc trưng mùa tại nơi sống',
    category: 'Description',
    prompt:
      "Let's switch topics and talk about the weather. What is the weather typically like where you live throughout the year?",
    sections: [
      {
        stepLabel: '1. Opening — Tổng quan 4 mùa',
        en: "To be honest, living in northern Vietnam means experiencing four distinct seasons every year, though lately it feels like unpredictable weather is becoming the norm. Each season brings a completely different mood to the city.",
        vi: 'Thành thật mà nói, sống ở miền Bắc Việt Nam đồng nghĩa với việc trải qua bốn mùa rõ rệt mỗi năm, dù gần đây thời tiết thất thường dường như đang trở thành chuyện bình thường. Mỗi mùa lại mang đến một sắc thái rất riêng cho thành phố.',
      },
      {
        stepLabel: '2. Main — Hè nóng ẩm vs Thu đông mát mẻ',
        en: 'During the summer, we deal with scorching midday sun followed by sudden afternoon pouring rain, along with pretty high humidity that makes you break a sweat in five minutes. On the bright side, autumn is absolutely gorgeous—cool breezes, clear blue skies, and crisp mornings that put me in a good mood instantly.',
        vi: 'Vào mùa hè, chúng tôi phải đối mặt với nắng gay gắt giữa trưa rồi bất chợt mưa xối xả vào buổi chiều, đi kèm độ ẩm cao khiến mới ra đường năm phút đã toát mồ hôi. Bù lại, mùa thu ở đây đẹp tuyệt vời—gió mát, trời xanh trong và buổi sáng se lạnh lập tức khiến tôi có tâm trạng vui vẻ.',
      },
      {
        stepLabel: '3. Wrap-up — Mùa yêu thích nhất',
        en: "If I had to pick, autumn is easily my favorite time of year because I can finally stay outdoors all weekend without melting in the heat.",
        vi: 'Nếu phải chọn, mùa thu chắc chắn là khoảng thời gian tôi thích nhất trong năm vì cuối cùng tôi có thể ở ngoài trời cả cuối tuần mà không sợ chảy mỡ dưới nắng.',
      },
    ],
    highlights: [
      'To be honest',
      'four distinct seasons',
      'unpredictable weather',
      'scorching midday sun',
      'pouring rain',
      'high humidity',
      'put me in a good mood',
    ],
    keywordOutline: [
      'Northern Vietnam · four distinct seasons · unpredictable lately',
      'Summer: scorching midday sun + high humidity + pouring rain',
      'Autumn: cool breeze + crisp air -> good mood',
      'Favorite: autumn for outdoor weekends',
    ],
  },
  {
    id: 'ex1-q9',
    questionNumber: 9,
    topicId: 'weather',
    topicTitle: 'Thời tiết (Bất ngờ) — Thời tiết xưa vs nay',
    category: 'Past vs Present',
    prompt:
      'Do you think the weather in your area has changed compared to ten or fifteen years ago? Give me some specific examples.',
    sections: [
      {
        stepLabel: '1. Opening — Khẳng định sự biến đổi rõ rệt',
        en: 'Definitely yes. Back in the day, when I was in elementary school, the seasonal shifts used to remain remarkably consistent year after year. We knew almost to the exact week when cold winter winds would arrive.',
        vi: 'Chắc chắn là có. Ngày xưa khi tôi còn học tiểu học, nhịp chuyển mùa trước đây giữ nguyên nhất quán không đổi hết năm này qua năm khác. Chúng tôi gần như biết chính xác từng tuần khi nào gió lạnh mùa đông sẽ về.',
      },
      {
        stepLabel: '2. Main — Sự thất thường hiện tại',
        en: "Nowadays, it's a whole different story. Because of rapid urbanization and climate shifts, summer stretches way longer with extreme heatwaves, while winter feels noticeably shorter and warmer. Another thing worth mentioning is how sudden downpours now flood busy streets within thirty minutes.",
        vi: 'Ngày nay thì hoàn toàn khác. Do đô thị hóa nhanh và biến đổi khí hậu, mùa hè kéo dài hơn hẳn với những đợt nắng nóng kỷ lục, trong khi mùa đông ngắn và ấm hơn rõ rệt. Một điều đáng nhắc nữa là những cơn mưa trút bất chợt giờ làm ngập nhiều tuyến phố đông chỉ trong ba mươi phút.',
      },
      {
        stepLabel: '3. Wrap-up — Thích nghi thói quen mới',
        en: 'Looking back, weather apps have become an everyday essential for me—I never leave my apartment without checking the radar and tossing a compact umbrella into my backpack.',
        vi: 'Nhìn lại, ứng dụng thời tiết đã thành vật bất ly thân của tôi—tôi chẳng bao giờ rời căn hộ mà không xem radar mưa và nhét sẵn chiếc ô gấp gọn vào ba lô.',
      },
    ],
    highlights: [
      'Back in the day',
      'remain remarkably consistent',
      "It's a whole different story",
      'Another thing worth mentioning is',
      'Looking back',
    ],
    keywordOutline: [
      '15 years ago: seasons remarkably consistent',
      'Now: longer heatwaves · shorter winter · flash floods',
      'Rapid urbanization + climate shifts',
      'Always check weather app + carry umbrella',
    ],
  },
  {
    id: 'ex1-q10',
    questionNumber: 10,
    topicId: 'weather',
    topicTitle: 'Thời tiết (Bất ngờ) — Trận mưa lớn kẹt giữa đường',
    category: 'Memorable / Problem',
    prompt:
      'Tell me about a memorable experience you had because of sudden bad weather. Where were you and how did you get through it?',
    sections: [
      {
        stepLabel: '1. Opening — Khởi đầu chiều cuối tuần nắng đẹp',
        en: 'A couple of months ago, I decided to take a leisurely stroll around a lakeside park on a bright Saturday afternoon. The sky looked completely clear when I left home, so I wore white sneakers and left my raincoat behind.',
        vi: 'Vài tháng trước, tôi quyết định đi dạo thong thả quanh công viên ven hồ vào một chiều thứ Bảy nắng đẹp. Trời lúc tôi ra khỏi nhà quang đãng hoàn toàn nên tôi đi giày thể thao trắng và bỏ lại áo mưa ở nhà.',
      },
      {
        stepLabel: '2. Main — Cơn giông ập tới & Mắc kẹt cùng người lạ',
        en: 'Out of nowhere, dark clouds rolled in and it turned into pouring rain within seconds! To make matters worse, heavy wind blew water sideways, turning the footpath into a shallow puddle. I sprinted under the awning of a tiny convenience store, where five other soaked strangers were shivering too. We started joking about our ruined shoes, which helped break the ice right away.',
        vi: 'Bất thình lình, mây đen kéo tới và trời đổ mưa xối xả chỉ trong vài giây! Tệ hơn nữa, gió lớn tạt mưa xiên ngang biến lối đi thành vũng nước nông. Tôi chạy thục mạng vào dưới mái hiên một cửa hàng tiện lợi nhỏ, nơi có năm người lạ ướt nhẹp khác cũng đang run cầm cập. Cả nhóm bắt đầu trêu nhau về đôi giày tan tành, giúp xóa tan sự ngại ngùng ngay lập tức.',
      },
      {
        stepLabel: '3. Wrap-up — Về nhà an toàn & Cười xòa',
        en: 'Long story short, after waiting forty minutes for the storm to ease up, I shared a cab home with one neighbor from my block and treated myself to a hot home-cooked meal.',
        vi: 'Tóm lại là sau bốn mươi phút chờ bão ngớt, tôi đi chung taxi về với một anh hàng xóm cùng khu và tự thưởng cho mình một bữa cơm nhà nóng hổi.',
      },
    ],
    highlights: [
      'take a leisurely stroll',
      'Out of nowhere',
      'pouring rain',
      'To make matters worse',
      'break the ice',
      'Long story short',
      'home-cooked meal',
    ],
    keywordOutline: [
      'Sunny Saturday park stroll · white sneakers · no raincoat',
      'Out of nowhere: pouring rain -> hid under store awning',
      'Joked with soaked strangers -> broke the ice',
      'Shared cab home -> hot meal',
    ],
  },

  // Role Play Triad: Movie/Event Tickets (Q11-Q13)
  {
    id: 'ex1-q11',
    questionNumber: 11,
    topicId: 'rp_events_movies',
    topicTitle: 'Role Play Q11 — Hỏi thông tin suất chiếu IMAX đặc biệt',
    category: 'Role Play Q11',
    prompt:
      'I would like to give you a situation to act out. You want to go to a special premiere screening with a friend this weekend. Call the cinema box office and ask three or four specific questions about the tickets and screening.',
    sections: [
      {
        stepLabel: '1. Opening — Chào nhân viên rạp & Nêu mục đích',
        en: "Hi there! I saw your poster about the special sci-fi blockbuster premiere this Saturday evening, and I'm calling to check a few details before booking tickets for me and my friend.",
        vi: 'Chào bạn! Mình có thấy áp phích về suất chiếu đặc biệt phim bom tấn khoa học viễn tưởng tối thứ Bảy này, nên gọi điện để hỏi vài thông tin trước khi đặt vé cho mình và bạn.',
      },
      {
        stepLabel: '2. Main — 4 Câu hỏi cụ thể (Chỗ, Giá, Ngôn ngữ, Đổi vé)',
        en: "First off, could you help me check the availability of center-row IMAX seats for the 7:30 PM show? Also, how much is a pair of tickets, and are there any combo discounts if we pay via a mobile banking app? Next, does this screening come with English audio and Vietnamese subtitles? And one last thing—in case my friend has to reschedule, can we get a full refund or switch to Sunday?",
        vi: 'Đầu tiên, bạn kiểm tra giúp mình tình trạng còn ghế IMAX hàng giữa cho suất 7 rưỡi tối nhé? Thêm nữa, giá một cặp vé là bao nhiêu và có ưu đãi combo nào nếu thanh toán qua app ngân hàng không? Kế tiếp, suất này là âm thanh tiếng Anh kèm phụ đề tiếng Việt đúng không bạn? Và câu cuối là lỡ bạn mình phải dời lịch thì tụi mình có được hoàn tiền 100% hay đổi sang Chủ nhật không?',
      },
      {
        stepLabel: '3. Wrap-up — Cảm ơn lịch sự',
        en: 'Thanks so much for looking into that for me—I really appreciate your help!',
        vi: 'Cảm ơn bạn rất nhiều đã kiểm tra giúp mình nhé!',
      },
    ],
    highlights: [
      'sci-fi blockbuster',
      'check the availability',
      'mobile banking app',
      'get a full refund',
    ],
    keywordOutline: [
      'Greeting + Saturday premiere purpose',
      'Q1: Check availability center IMAX seats 7:30 PM',
      'Q2: Ticket price + banking app discount?',
      'Q3: English audio + VI subs? Q4: Refund/switch rule?',
    ],
  },
  {
    id: 'ex1-q12',
    questionNumber: 12,
    topicId: 'rp_events_movies',
    topicTitle: 'Role Play Q12 — Lỗi hệ thống đặt nhầm ghế & Hủy đột xuất',
    category: 'Role Play Q12',
    prompt:
      'There is a sudden complication. You bought two tickets online, only to discover the cinema double-booked your seats, AND your friend just texted saying he caught a mild fever. Call your friend (or the cinema) to explain the problem and propose two or three solutions.',
    sections: [
      {
        stepLabel: '1. Opening — Báo tin rắc rối kép cho bạn',
        en: "Hey man, I'm calling because we just ran into a bit of a situation with tonight's movie. To be honest, the cinema's booking system glitched and accidentally double-booked our center seats. To make matters worse, I just read your text saying you've come down with a fever—hope you're resting up!",
        vi: 'Này ông, tôi gọi vì tối nay mình gặp chút rắc rối với buổi xem phim rồi. Thật lòng là hệ thống đặt vé của rạp bị lỗi và xếp trùng mất hai ghế giữa của tụi mình. Tệ hơn nữa, tôi vừa đọc tin nhắn thấy ông bị sốt—mong là ông đang nằm nghỉ ngơi đấy!',
      },
      {
        stepLabel: '2. Main — Đề xuất 3 phương án xử lý rõ ràng',
        en: "Since you're definitely not up for going out, let's look at three practical options. First, I can call the box office right now and ask to get a full refund directly back to my account since it was their system glitch. Second, if you still want to catch it together later, I can ask them to reschedule our tickets for next Friday with complimentary VIP upgrades. Or third, we can just cancel the cinema tonight, and once you feel better, we'll have a relaxed staycation at my place and binge-watch a series instead.",
        vi: 'Vì chắc chắn ông không đi nổi rồi nên mình xem thử ba phương án thực tế này nhé. Một là tôi gọi quầy vé ngay bây giờ yêu cầu hoàn tiền 100% về tài khoản vì lỗi hệ thống bên họ. Hai là nếu ông vẫn muốn xem chung, tôi xin họ dời vé sang thứ Sáu tuần sau kèm nâng hạng ghế VIP miễn phí. Hoặc ba là hủy luôn rạp tối nay, khi nào ông khỏe lại thì qua nhà tôi nghỉ ngơi thư giãn rồi cày chung một series phim.',
      },
      {
        stepLabel: '3. Wrap-up — Chốt ưu tiên sức khỏe',
        en: "Honestly, health comes first, so don't worry about the tickets at all—let me know which option sounds best when you wake up!",
        vi: 'Nói thật là sức khỏe trên hết nên ông đừng lo chuyện vé vọt gì cả—lúc nào ngủ dậy nhắn cho tôi biết ông ưng phương án nào nhất nhé!',
      },
    ],
    highlights: [
      'To be honest',
      'To make matters worse',
      'get a full refund',
      'staycation',
      'binge-watch a series',
    ],
    keywordOutline: [
      'Double problem: double-booked glitch + friend has fever',
      'Option 1: Demand full refund due to system error',
      'Option 2: Reschedule next Friday + free VIP upgrade',
      'Option 3: Cancel & later staycation binge-watch at home',
    ],
  },
  {
    id: 'ex1-q13',
    questionNumber: 13,
    topicId: 'rp_events_movies',
    topicTitle: 'Role Play Q13 — Từng gặp sự cố đặt chỗ / sự kiện tương tự',
    category: 'Role Play Q13',
    prompt:
      'Have you ever had a real experience where an event, movie, or ticket plan changed at the last minute? Tell me what happened and how you resolved it.',
    sections: [
      {
        stepLabel: '1. Opening — Bối cảnh đặt nhầm địa điểm rạp năm ngoái',
        en: 'Oh, definitely—in fact, something super chaotic happened to me last December when I planned a surprise movie night for my younger cousin. I booked two tickets quickly on my phone, grabbed snacks early, and met him at the mall downtown.',
        vi: 'Ồ, có chứ—thực ra năm ngoái hồi tháng Mười Hai tôi từng gặp một pha rối tung khi tổ chức buổi xem phim bất ngờ cho cậu em họ. Tôi đặt nhanh hai vé trên điện thoại, mua sẵn đồ ăn rồi hẹn nó ở trung tâm thương mại trong phố.',
      },
      {
        stepLabel: '2. Main — Sai rạp + Chữa cháy kẹt giờ',
        en: 'Out of nowhere, when the usher scanned our tickets ten minutes before showtime, he politely pointed out that we were at the wrong branch—I had accidentally booked the same cinema chain twenty minutes across town! To make matters worse, a nightmare traffic jam was building outside. Instead of panicking, I quickly checked availability at our current mall, swapped into two front-ish seats for a comedy starting half an hour later, and got partial credit back through their app.',
        vi: 'Bất ngờ là lúc nhân viên soát vé quét mã mười phút trước giờ chiếu, bạn ấy lịch sự chỉ ra rằng tụi tôi đang đứng nhầm chi nhánh—tôi đã đặt lộn sang rạp cùng hệ thống ở tận bên kia thành phố cách hai mươi phút chạy xe! Tệ hơn nữa, bên ngoài bắt đầu kẹt xe ác mộng. Thay vì hoảng loạn, tôi kiểm tra nhanh ghế trống ngay tại trung tâm hiện tại, đổi sang hai ghế hơi gần màn hình cho một phim hài chiếu sau nửa tiếng, và nhận lại một phần tiền ví qua app của họ.',
      },
      {
        stepLabel: '3. Wrap-up — Kết thúc vui vẻ & Bài học',
        en: 'Long story short, we ate dinner right next door while waiting, caught the comedy, and my cousin still had a blast.',
        vi: 'Tóm lại là hai anh em ăn tối ngay quán bên cạnh trong lúc đợi, xem được phim hài và cậu em tôi vẫn vui hết nấc.',
      },
    ],
    highlights: [
      'Out of nowhere',
      'To make matters worse',
      'nightmare traffic jam',
      'check the availability',
      'Long story short',
    ],
    keywordOutline: [
      'Last Dec · cousin movie night · booked wrong branch',
      'Outside: nightmare traffic jam',
      'Checked current mall · swapped to comedy + app credit',
      'Grabbed dinner waiting -> cousin still loved it',
    ],
  },

  // Discussion AL Gatekeeper: Tech & Cashless Society (Q14-Q15)
  {
    id: 'ex1-q14',
    questionNumber: 14,
    topicId: 'banks_cashless',
    topicTitle: 'Thảo luận Q14 — Chuyển dịch Ngân hàng & Thanh toán không tiền mặt',
    category: 'Discussion Q14',
    prompt:
      'Now I would like to ask about broader changes in society. How have everyday banking and payment habits changed in your country over the last ten years?',
    sections: [
      {
        stepLabel: '1. Opening — Khẳng định cú nhảy vọt toàn xã hội',
        en: 'From my perspective, the shift in how people handle money in Vietnam over the past decade has been nothing short of dramatic. Back in the day, society ran almost entirely on paper bills—citizens had to line up at physical bank counters for hours just to transfer funds or pay utility bills.',
        vi: 'Từ góc nhìn của tôi, sự thay đổi trong cách người dân sử dụng tiền tệ tại Việt Nam thập kỷ qua thực sự ngoạn mục. Trước kia, xã hội vận hành gần như hoàn toàn bằng tiền mặt—người dân phải xếp hàng ở quầy ngân hàng hàng giờ đồng hồ chỉ để chuyển khoản hay đóng tiền điện nước.',
      },
      {
        stepLabel: '2. Main — Phổ cập QR & Mobile Banking mọi ngóc ngách',
        en: "Today, it's a whole different story. Cashless payment via QR codes and mobile banking apps has swept across every corner of the economy. A prime example of this is how even street-food vendors and traditional market stalls now display printed QR stands so customers can pay in seconds. Apps with a user-friendly interface run smoothly and have dramatically boosted transaction transparency.",
        vi: 'Ngày nay câu chuyện đã hoàn toàn khác. Thanh toán không tiền mặt qua mã QR và ứng dụng ngân hàng điện tử đã lan rộng khắp mọi ngóc ngách của nền kinh tế. Một ví dụ điển hình là ngay cả các quán ăn vỉa hè hay sạp chợ truyền thống giờ cũng đặt sẵn bảng mã QR để khách quét trả tiền trong vài giây. Các ứng dụng có giao diện thân thiện chạy mượt mà và giúp tăng mạnh tính minh bạch giao dịch.',
      },
      {
        stepLabel: '3. Wrap-up — Nhìn chung xu hướng tất yếu',
        en: 'Overall, digital finance has removed tremendous friction from daily commerce and pulled millions of ordinary consumers into the modern financial system.',
        vi: 'Nhìn chung, tài chính số đã xóa bỏ vô số rào cản trong giao dịch thường nhật và đưa hàng triệu người tiêu dùng phổ thông tiếp cận hệ thống tài chính hiện đại.',
      },
    ],
    highlights: [
      'From my perspective',
      'Back in the day',
      "It's a whole different story",
      'Cashless payment',
      'mobile banking app',
      'A prime example of this is',
      'user-friendly interface',
      'run smoothly',
    ],
    keywordOutline: [
      'Dramatic 10-year shift: paper cash -> digital',
      'Back then: long bank counter queues',
      'Now: QR + mobile banking even at street markets',
      'Smooth UX -> greater convenience & transparency',
    ],
  },
  {
    id: 'ex1-q15',
    questionNumber: 15,
    topicId: 'banks_cashless',
    topicTitle: 'Thảo luận Q15 — Mặt trái xã hội không tiền mặt & An ninh mạng',
    category: 'Discussion Q15',
    prompt:
      'While digital payments and apps bring huge convenience, they also create new concerns for society. What challenges do you see, and what should banks or governments do to address them?',
    sections: [
      {
        stepLabel: '1. Opening — Con dao hai lưỡi của tài chính số',
        en: 'From my perspective, going cashless is truly a double-edged sword for modern society. While speed and convenience are undeniable, rapid digitization has opened the door to two serious challenges: cyber fraud and the exclusion of elderly citizens.',
        vi: 'Theo góc nhìn của tôi, việc tiến tới xã hội không tiền mặt thực sự là con dao hai lưỡi đối với xã hội hiện đại. Dù tốc độ và sự tiện lợi không thể phủ nhận, quá trình số hóa quá nhanh lại mở đường cho hai thách thức lớn: lừa đảo mạng và sự gạt ra ngoài lề của người cao tuổi.',
      },
      {
        stepLabel: '2. Main — Rủi ro lừa đảo & Khoảng cách thế hệ + Giải pháp',
        en: 'On one hand, scammers constantly exploit fake banking links and social engineering to drain victims’ savings within minutes. On top of that, older adults who struggle with smartphones often feel left behind when shops refuse physical cash. To tackle this, banks must deploy stricter biometric verification and real-time fraud alerts, while local authorities should run hands-on digital literacy workshops and legally require businesses to keep accepting cash as an option.',
        vi: 'Một mặt, kẻ gian liên tục lợi dụng đường link ngân hàng giả và chiêu trò tâm lý để rút sạch tiền tiết kiệm của nạn nhân chỉ trong vài phút. Thêm vào đó, người lớn tuổi không rành điện thoại thông minh dễ bị bỏ lại phía sau khi nhiều cửa hàng từ chối nhận tiền mặt. Để giải quyết, ngân hàng cần triển khai xác thực sinh trắc học chặt hơn cùng cảnh báo gian lận tức thời, còn chính quyền địa phương nên tổ chức các lớp hướng dẫn kỹ năng số và yêu cầu cửa hàng vẫn duy trì lựa chọn nhận tiền mặt.',
      },
      {
        stepLabel: '3. Wrap-up — Cân bằng bảo mật & Nhân văn',
        en: 'Ultimately, technological progress only succeeds when strict cybersecurity walks hand in hand with inclusive policies that protect every generation.',
        vi: 'Sau cùng, tiến bộ công nghệ chỉ thực sự thành công khi an ninh mạng nghiêm ngặt song hành cùng chính sách bao trùm bảo vệ mọi thế hệ.',
      },
    ],
    highlights: [
      'From my perspective',
      'A double-edged sword',
      'On top of that',
    ],
    keywordOutline: [
      'Cashless = double-edged sword',
      'Risks: online banking scams + elderly exclusion',
      'Solutions: biometric security + fraud alerts (banks)',
      'Digital workshops + keep cash legal option (gov)',
    ],
  },
];
