import { SampleAnswerItem } from '../types';

export const EXAM_2_UNIQUE_ITEMS: SampleAnswerItem[] = [
  // Combo 1: Parks & Volleyball (Q2-Q4)
  {
    id: 'ex2-q2',
    questionNumber: 2,
    topicId: 'parks',
    topicTitle: 'Công viên & Bóng chuyền — Công viên ruột gần nhà',
    category: 'Description',
    prompt:
      'Tell me about a park you like to visit. What does it look like, and what activities do people usually do there?',
    sections: [
      {
        stepLabel: '1. Opening — Giới thiệu công viên ven hồ',
        en: "Off the top of my head, my favorite spot in town is the lakeside park just ten minutes from my apartment. It's lined with tall shady trees, a wide paved jogging loop, and two outdoor sports courts right near the water.",
        vi: 'Nghĩ nhanh ngay lúc này thì điểm tôi thích nhất thành phố là công viên ven hồ cách căn hộ chừng mười phút đi bộ. Ở đó có hàng cây cao râm mát, đường chạy bộ lát đá rộng rãi và hai sân thể thao ngoài trời ngay sát mặt nước.',
      },
      {
        stepLabel: '2. Main — Hoạt động chiều cuối tuần & Bóng chuyền',
        en: 'Whenever I drop by around five in the afternoon, the park has such a bustling atmosphere. You see elderly couples doing tai chi, parents pushing strollers, and groups playing badminton. As for me, I usually take a leisurely stroll around the lake first, then jump into an impromptu volleyball match with local regulars who are super energetic.',
        vi: 'Mỗi lần tôi ghé tầm năm giờ chiều, công viên có bầu không khí nhộn nhịp cực kỳ dễ chịu. Bạn sẽ thấy các cặp vợ chồng lớn tuổi tập dưỡng sinh, bố mẹ đẩy xe nôi và nhiều nhóm đánh cầu lông. Riêng tôi thường đi dạo thong thả một vòng quanh hồ trước, rồi nhảy vào làm trận bóng chuyền ngẫu hứng cùng mấy anh em hay chơi siêu năng động ở sân.',
      },
      {
        stepLabel: '3. Wrap-up — Năng lượng tích cực',
        en: 'Spending just an hour under the open sky always leaves me full of energy and clears out all the screen fatigue from my day.',
        vi: 'Chỉ cần dành một tiếng ngoài trời thôi cũng luôn khiến tôi tràn đầy năng lượng và xua tan hết mỏi mắt do nhìn màn hình cả ngày.',
      },
    ],
    highlights: [
      'Off the top of my head',
      'bustling atmosphere',
      'take a leisurely stroll',
      'impromptu volleyball match',
      'super energetic',
      'full of energy',
    ],
    keywordOutline: [
      'Lakeside park 10 mins away · shady trees · sports courts',
      '5 PM: bustling atmosphere · tai chi · families',
      'My routine: leisurely stroll + impromptu volleyball',
      'Leaves me full of energy',
    ],
  },
  {
    id: 'ex2-q3',
    questionNumber: 3,
    topicId: 'parks',
    topicTitle: 'Công viên & Vận động — Tuổi thơ chăn trâu vs Công viên hiện đại',
    category: 'Past vs Present',
    prompt:
      'Compare the outdoor places where you used to play as a child with the parks or outdoor spaces you visit today.',
    sections: [
      {
        stepLabel: '1. Opening — Không gian thiên nhiên hoang sơ hồi bé',
        en: 'Back in the day, we didn’t even have manicured city parks with paved walkways or streetlights in my hometown. After school, neighborhood kids ran straight out to open grassy dikes where some villagers still used to herd buffaloes before sunset.',
        vi: 'Hồi xưa ở quê tôi còn chẳng có công viên thành phố cắt tỉa gọn gàng với lối đi lát gạch hay đèn đường. Tan học xong, lũ trẻ trong xóm chạy thẳng ra mấy triền đê cỏ rộng, nơi vài bác nông dân vẫn còn chăn trâu trước lúc mặt trời lặn.',
      },
      {
        stepLabel: '2. Main — Công viên đô thị ngày nay',
        en: "Nowadays, living in the city, it's a whole different story. Parks are clean, brightly lit, and thoughtfully designed with fitness equipment, smooth running tracks, and drinking fountains. On top of that, people show up specifically to work out or stay healthy rather than just play barefoot games.",
        vi: 'Còn bây giờ sống ở thành phố thì câu chuyện khác hẳn rồi. Công viên sạch đẹp, sáng đèn và được thiết kế bài bản với máy tập ngoài trời, đường chạy êm và vòi nước uống. Thêm vào đó, mọi người tới đây có chủ đích để rèn sức khỏe hơn là chơi mấy trò chân đất ngày bé.',
      },
      {
        stepLabel: '3. Wrap-up — So sánh thú vị',
        en: 'Looking back, both environments gave me incredible memories—the countryside taught me pure freedom, while modern parks help me keep up a disciplined fitness routine.',
        vi: 'Nhìn lại, cả hai không gian đều cho tôi những ký ức tuyệt vời—miền quê cho tôi sự tự do thuần khiết, còn công viên hiện đại giúp tôi duy trì kỷ luật tập luyện đều đặn.',
      },
    ],
    highlights: [
      'Back in the day',
      'herd buffaloes',
      "It's a whole different story",
      'On top of that',
      'Looking back',
    ],
    keywordOutline: [
      'Childhood: open grassy dikes · herd buffaloes · no parks',
      'Now: well-lit city parks · gym machines · running tracks',
      'Intentional workouts vs carefree play',
      'Freedom back then vs fitness discipline today',
    ],
  },
  {
    id: 'ex2-q4',
    questionNumber: 4,
    topicId: 'sports_volleyball',
    topicTitle: 'Công viên & Thể thao — Lần đầu chơi bóng chuyền kết bạn mới',
    category: 'Childhood / First Time',
    prompt:
      'Tell me about a memorable time you met new people or tried a sport activity at a park or outdoor court.',
    sections: [
      {
        stepLabel: '1. Opening — Lần đầu dạo công viên lúc mới chuyển nhà',
        en: 'Actually, one of my best memories happened shortly after I moved into my current neighborhood two years ago. I didn’t know a single soul nearby, so one Sunday afternoon I wandered over to the park court just to watch a few locals play.',
        vi: 'Thực ra một trong những kỷ niệm đẹp nhất của tôi diễn ra ngay sau khi tôi chuyển đến khu phố hiện tại cách đây hai năm. Lúc ấy tôi chẳng quen ai quanh đây, nên một chiều Chủ nhật tôi lang thang ra sân công viên chỉ định đứng xem vài người dân chơi.',
      },
      {
        stepLabel: '2. Main — Được rủ vào sân & Hợp rơ tức thì',
        en: 'Out of nowhere, one guy noticed they were short one player and waved me onto the court for an impromptu volleyball match! At first I felt a bit awkward because I was rusty, and when I missed two easy serves, I apologized. Fortunately, they cheered me on, gave me quick tips, and joked around until we managed to break the ice completely.',
        vi: 'Bất ngờ là một anh nhận ra đội thiếu một người nên vẫy tay gọi tôi vào sân đánh luôn trận bóng chuyền ngẫu hứng! Ban đầu tôi hơi ngại vì lâu rồi không chơi, lúc đánh hỏng hai quả giao bóng dễ tôi cứ rối rít xin lỗi. May sao mấy anh em cổ vũ nhiệt tình, chỉ mẹo nhanh rồi đùa vui giúp bọn tôi xóa tan sự ngại ngùng hoàn toàn.',
      },
      {
        stepLabel: '3. Wrap-up — Tình bạn kéo dài tới nay',
        en: 'Long story short, we clicked instantly, exchanged phone numbers after the game, and that crew is still my regular weekend sports squad today!',
        vi: 'Tóm lại là bọn tôi hợp rơ ngay lập tức, trao đổi số điện thoại sau trận và nhóm đó đến tận bây giờ vẫn là đội thể thao cuối tuần cố định của tôi!',
      },
    ],
    highlights: [
      'Out of nowhere',
      'impromptu volleyball match',
      'break the ice',
      'Long story short',
      'click instantly',
    ],
    keywordOutline: [
      '2 years ago · new neighborhood · knew nobody',
      'Park court: invited into impromptu volleyball match',
      'Missed serves at first -> teammates joked, broke the ice',
      'Clicked instantly -> regular weekend crew now',
    ],
  },

  // Combo 2: Music & Storytelling Rap (Q5-Q7)
  {
    id: 'ex2-q5',
    questionNumber: 5,
    topicId: 'music',
    topicTitle: 'Âm nhạc — Đam mê Storytelling Rap & Thói quen nghe nhạc',
    category: 'Description',
    prompt:
      'What type of music do you like listening to the most, and when do you usually listen to it?',
    sections: [
      {
        stepLabel: '1. Opening — Gu nhạc Storytelling Rap',
        en: "When it comes to music, my go-to genre is definitely storytelling rap and chill lo-fi hip-hop. While some people assume rap is all aggressive, I love tracks built around thoughtful lyrics and super catchy beats.",
        vi: 'Nói về âm nhạc, thể loại tủ của tôi chắc chắn là nhạc rap kể chuyện và lo-fi hip-hop nhẹ nhàng. Trong khi nhiều người hay nghĩ nhạc rap toàn gắt gỏng, tôi lại mê những bản nhạc có ca từ sâu sắc và nhịp beat cực bắt tai.',
      },
      {
        stepLabel: '2. Main — Sáng tác vần rap & Thói quen nghe hàng ngày',
        en: "Whenever a song walks listeners through a real-life struggle or a big turning point, I play it on repeat during my morning commute or evening walks. On top of that, as a fun creative hobby, I occasionally put on instrumental beats at home and write my own rhymes just to vent my thoughts and put me in a good mood.",
        vi: 'Mỗi khi có bài hát dẫn dắt người nghe qua một câu chuyện vượt khó ngoài đời thật hay bước ngoặt thay đổi lớn, tôi nghe đi nghe lại suốt lúc đi đường sáng hoặc đi dạo tối. Thêm nữa, như một thú vui sáng tạo, thỉnh thoảng tôi bật beat không lời ở nhà và tự viết vần rap của riêng mình chỉ để giải tỏa suy nghĩ và giúp tâm trạng vui vẻ.',
      },
      {
        stepLabel: '3. Wrap-up — Vai trò tinh thần',
        en: 'Honestly, music acts like an instant mood reset button for me—five minutes with headphones on can turn around any stressful afternoon.',
        vi: 'Thú thật âm nhạc giống như nút cài lại tâm trạng tức thời với tôi—chỉ năm phút đeo tai nghe có thể xoay chuyển cả một buổi chiều căng thẳng.',
      },
    ],
    highlights: [
      'When it comes to',
      'storytelling rap',
      'catchy beats',
      'turning point',
      'On top of that',
      'write my own rhymes',
      'put me in a good mood',
    ],
    keywordOutline: [
      'Go-to genre: storytelling rap + catchy beats',
      'Relatable lyrics about life turning points',
      'Play on walks/commute + write own rhymes at home',
      'Instant mood reset button',
    ],
  },
  {
    id: 'ex2-q6',
    questionNumber: 6,
    topicId: 'music',
    topicTitle: 'Âm nhạc — Lần đầu biết đến nhạc Rap & Tự viết lyric',
    category: 'Childhood / First Time',
    prompt:
      'Tell me about how you first got into your favorite type of music, or your earliest memory of loving a particular song or artist.',
    sections: [
      {
        stepLabel: '1. Opening — Tình cờ nghe đĩa nhạc thời cấp ba',
        en: 'Back in high school, I mostly listened to mainstream pop ballads until one afternoon when I happened to stumble upon an old underground rap track shared by a classmate. Right away, I was hooked by the artist’s fast-flow delivery combined with deeply emotional piano samples.',
        vi: 'Hồi cấp ba tôi chủ yếu chỉ nghe nhạc pop ballad thị trường cho tới một buổi chiều tôi vô tình bắt gặp một bản rap underground cũ do bạn cùng lớp gửi. Ngay lập tức, tôi bị cuốn hút bởi cách đi flow nhanh của ca sĩ hòa quyện với tiếng piano đầy cảm xúc.',
      },
      {
        stepLabel: '2. Main — Cú hích thử tự viết lời rap đầu tiên',
        en: 'That single song became a real turning point in my music taste. I started studying how rappers structure punchlines, rhyme schemes, and rhythm. A few weeks later, I stayed up past midnight in my bedroom and tried to write my own rhymes about school pressure for the very first time. Looking back, my first verse sounded pretty cheesy, yet performing it softly over headphones felt thrilling.',
        vi: 'Đúng một bài hát ấy đã trở thành bước ngoặt thật sự trong gu âm nhạc của tôi. Tôi bắt đầu tìm hiểu cách các rapper xây dựng câu chữ, gieo vần và giữ nhịp. Vài tuần sau, tôi thức quá nửa đêm trong phòng ngủ và lần đầu tiên thử tự viết vần rap về áp lực thi cử. Nhìn lại, đoạn rap đầu tay nghe khá sến, nhưng tự đọc nhỏ theo tai nghe lúc đó lại thấy phấn khích vô cùng.',
      },
      {
        stepLabel: '3. Wrap-up — Gắn bó đến tận hôm nay',
        en: "Ever since that night, storytelling rap has stayed close to my heart because it taught me how to turn everyday feelings into rhythm.",
        vi: 'Kể từ đêm hôm ấy, nhạc rap kể chuyện luôn giữ vị trí đặc biệt trong lòng tôi vì nó dạy tôi cách biến cảm xúc thường nhật thành nhịp điệu.',
      },
    ],
    highlights: [
      'stumble upon',
      'fast-flow delivery',
      'turning point',
      'write my own rhymes',
      'Looking back',
      'storytelling rap',
    ],
    keywordOutline: [
      'High school · classmate shared underground track',
      'Hooked by fast-flow delivery + emotional lyrics',
      'Turning point: stayed up late writing first rhymes',
      'Cheesy first verse, lifelong love for storytelling rap',
    ],
  },
  {
    id: 'ex2-q7',
    questionNumber: 7,
    topicId: 'music',
    topicTitle: 'Âm nhạc — Đêm nhạc Live & Xin chữ ký ca sĩ dưới mưa',
    category: 'Memorable / Problem',
    prompt:
      'Have you ever attended a memorable live concert or musical performance? Describe what made that night unforgettable.',
    sections: [
      {
        stepLabel: '1. Opening — Không khí bùng nổ trước sân khấu ngoài trời',
        en: 'Two winters ago, I went to an outdoor hip-hop festival featuring one of my favorite Vietnamese rappers. Thousands of fans packed the venue, and as soon as the DJ dropped those heavy, catchy beats, the rapper knew exactly how to hype up the crowd until everyone was jumping in unison.',
        vi: 'Hai mùa đông trước, tôi đi xem một lễ hội hip-hop ngoài trời có sự góp mặt của một rapper Việt tôi cực thích. Hàng nghìn khán giả đứng chật kín sân, và ngay khi DJ thả những nhịp beat bắt tai, anh ca sĩ biết cách khuấy động đám đông đến mức cả biển người nhảy theo nhịp.',
      },
      {
        stepLabel: '2. Main — Cơn mưa bất ngờ & Khoảnh khắc hậu trường',
        en: 'Out of nowhere, a light drizzle turned into pouring rain halfway through the headliner’s set! Instead of running for cover, both the artist and the crowd kept singing louder in the rain, which made the whole moment feel electric. Afterward, I waited near the side exit with a soggy cap and somehow managed to get the singer’s autograph right before his van pulled away!',
        vi: 'Bất thình lình, cơn mưa phùn biến thành mưa xối xả đúng giữa set diễn chính! Thay vì chạy đi trú, cả nghệ sĩ lẫn khán giả đều hát to hơn dưới mưa, khiến khoảnh khắc ấy bùng nổ cảm xúc. Sau buổi diễn, tôi đứng chờ gần lối ra phụ với chiếc mũ ướt sũng và may mắn thế nào lại xin được chữ ký của ca sĩ ngay trước khi xe anh ấy lăn bánh!',
      },
      {
        stepLabel: '3. Wrap-up — Chiếc mũ kỷ vật',
        en: 'Long story short, I caught a minor cold the next morning, yet that signed cap still sits proudly on my bookshelf today.',
        vi: 'Tóm lại là sáng hôm sau tôi hơi sụt sịt cảm nhẹ, nhưng chiếc mũ có chữ ký ấy đến giờ vẫn được đặt trang trọng trên giá sách nhà tôi.',
      },
    ],
    highlights: [
      'catchy beats',
      'hype up the crowd',
      'Out of nowhere',
      'pouring rain',
      "get the singer's autograph",
      'Long story short',
    ],
    keywordOutline: [
      '2 winters ago · outdoor hip-hop concert',
      'Rapper hyped up crowd with catchy beats',
      'Out of nowhere: pouring rain -> sang louder together',
      'Waited at exit -> got autograph on cap',
    ],
  },

  // Combo 3: Non-Survey Surprise — Furniture (Q8-Q10)
  {
    id: 'ex2-q8',
    questionNumber: 8,
    topicId: 'furniture',
    topicTitle: 'Nội thất (Bất ngờ) — Món đồ nội thất tâm đắc nhất',
    category: 'Description',
    prompt:
      "Let's talk about furniture in your home. What is your favorite piece of furniture, and how does it fit into your daily routine?",
    sections: [
      {
        stepLabel: '1. Opening — Chiếc bàn gỗ kết hợp ghế công thái học',
        en: "To be honest, my favorite piece of furniture by far is my solid oak desk paired with a supportive ergonomic chair near my window. Since I spend hours reading, writing code, and practicing English there, investing in a solid setup felt essential.",
        vi: 'Thú thật là món nội thất tôi ưng nhất từ trước đến nay là chiếc bàn gỗ sồi nguyên khối đi kèm ghế công thái học đặt cạnh cửa sổ. Vì tôi dành hàng giờ đọc sách, gõ code và luyện tiếng Anh ở đó nên việc đầu tư góc ngồi tử tế rất cần thiết.',
      },
      {
        stepLabel: '2. Main — Trang trí góc bàn & Độ bền đẹp',
        en: "Over the past year, I've tried to spruce up my work desk with a vintage aesthetic—using a warm brass lamp, a walnut monitor stand, and hidden cable trays so nothing looks cluttered. On top of that, the chair lets me adjust lumbar support effortlessly, which keeps my back comfortable even during marathon focus sessions.",
        vi: 'Suốt năm qua, tôi cố gắng trang trí góc bàn làm việc theo phong cách thẩm mỹ cổ điển—dùng đèn đồng ánh vàng, kệ màn hình gỗ óc chó và khay giấu dây gọn gàng. Thêm vào đó, chiếc ghế cho phép chỉnh phần đỡ lưng cực kỳ mượt mà, giúp lưng tôi luôn thoải mái kể cả khi ngồi tập trung nhiều tiếng liền.',
      },
      {
        stepLabel: '3. Wrap-up — Đáng đồng tiền',
        en: 'All in all, that desk setup looks great in my cozy, spacious, and airy living room and truly gives me great value for money.',
        vi: 'Nhìn chung góc bàn ấy vừa hợp mắt trong phòng khách ấm cúng, rộng rãi và thoáng đãng, vừa thực sự đáng đồng tiền bát gạo.',
      },
    ],
    highlights: [
      'To be honest',
      'spruce up my work desk',
      'vintage aesthetic',
      'On top of that',
      'cozy, spacious, and airy',
      'value for money',
    ],
    keywordOutline: [
      'Solid oak desk + ergonomic chair by window',
      'Spruced up with vintage aesthetic · neat cables',
      'Supports posture during coding & English study',
      'Great value for money',
    ],
  },
  {
    id: 'ex2-q9',
    questionNumber: 9,
    topicId: 'furniture',
    topicTitle: 'Nội thất (Bất ngờ) — Thói quen mua nội thất xưa vs nay',
    category: 'Past vs Present',
    prompt:
      'How has the way people choose and buy furniture changed compared to the past in your country?',
    sections: [
      {
        stepLabel: '1. Opening — Ngày xưa đi xem tận showroom, chuộng gỗ nặng',
        en: 'Back in the day, buying furniture was a major family outing. My parents used to visit brick-and-mortar workshops across town, tap on heavy carved wooden cabinets, and try hard to bargain the price down directly with the shop owner.',
        vi: 'Ngày xưa đi mua nội thất đúng là cả một chuyến đi của gia đình. Bố mẹ tôi từng phải lặn lội tới các xưởng mộc truyền thống khắp phố, gõ thử từng chiếc tủ gỗ chạm trổ nặng trịch rồi cố mặc cả giảm giá trực tiếp với chủ tiệm.',
      },
      {
        stepLabel: '2. Main — Mua online tối giản & giao tận phòng ngày nay',
        en: "Nowadays, it's a whole different story. Young apartment dwellers prefer minimalist, modular designs over bulky heirlooms. On top of that, most shoppers simply browse furniture apps with a user-friendly interface, check real customer photos, hunt for discounts during flash sales, and pay via cashless payment for doorstep assembly.",
        vi: 'Ngày nay câu chuyện khác hẳn rồi. Người trẻ ở chung cư chuộng thiết kế tối giản, lắp ghép gọn hơn là đồ gỗ cồng kềnh truyền đời. Thêm vào đó, đa số người mua chỉ việc lướt app nội thất có giao diện dễ dùng, xem ảnh chụp thật của khách trước, săn mã giảm giá giờ vàng rồi thanh toán không tiền mặt để thợ giao lắp tận cửa.',
      },
      {
        stepLabel: '3. Wrap-up — Nhanh gọn nhưng cần kiểm tra kỹ',
        en: 'Looking back, online shopping saves tons of time, though you definitely have to read dimensions carefully before clicking order!',
        vi: 'Nhìn lại, mua online tiết kiệm cả đống thời gian, dù chắc chắn bạn vẫn phải đọc kỹ kích thước trước khi bấm đặt hàng!',
      },
    ],
    highlights: [
      'Back in the day',
      'bargain the price down',
      "It's a whole different story",
      'On top of that',
      'user-friendly interface',
      'hunt for discounts',
      'cashless payment',
      'Looking back',
    ],
    keywordOutline: [
      'Past: physical workshops · heavy carved wood · bargaining',
      'Present: minimalist modular · online apps · flash discounts',
      'Cashless payment + doorstep delivery',
      'Fast & convenient if dimensions checked carefully',
    ],
  },
  {
    id: 'ex2-q10',
    questionNumber: 10,
    topicId: 'furniture',
    topicTitle: 'Nội thất (Bất ngờ) — Tự lắp tủ sách mất một mảnh vít',
    category: 'Memorable / Problem',
    prompt:
      'Have you ever had a funny or frustrating experience buying, assembling, or moving a piece of furniture? Tell me the story.',
    sections: [
      {
        stepLabel: '1. Opening — Đặt tủ sách tự lắp giao cuối tuần',
        en: 'Last spring, I hunted for discounts online and bought a tall flat-pack bookshelf because I wanted to spruce up my work desk area on a budget. When the box arrived on Saturday morning, I felt super confident and skipped half the instruction manual.',
        vi: 'Mùa xuân năm ngoái, tôi săn mã giảm giá trên mạng và mua một chiếc kệ sách dạng tự lắp ráp vì muốn trang trí lại góc bàn làm việc thật tiết kiệm. Lúc hộp hàng giao tới sáng thứ Bảy, tôi tự tin thái quá nên đọc lướt bỏ mất nửa quyển hướng dẫn.',
      },
      {
        stepLabel: '2. Main — Lắp ngược mặt gỗ & Thiếu ốc vít',
        en: 'Halfway through, I noticed two wooden panels were installed upside down, leaving the ugly raw wood facing outward! To make matters worse, when I took it apart to flip them, one crucial metal bracket slipped right out of my hand and vanished behind a heavy wardrobe—and the bag had zero spares.',
        vi: 'Lắp được nửa đường, tôi phát hiện hai tấm gỗ bị bắt ngược chiều, làm phần gỗ thô xấu xí quay hết ra mặt trước! Tệ hơn nữa, lúc tháo ra để lật lại thì một chiếc ke sắt quan trọng trượt khỏi tay lăn tuột vào sau tủ quần áo nặng—mà túi phụ kiện lại chẳng có ốc dự phòng.',
      },
      {
        stepLabel: '3. Wrap-up — Nhờ hàng xóm cứu nguy',
        en: 'Long story short, I walked down to a neighborhood hardware shop, grabbed a spare bracket for fifty cents, and finished the shelf three hours late—with zero leftover screws!',
        vi: 'Tóm lại là tôi chạy xuống tiệm kim khí đầu ngõ mua tạm một chiếc ke thay thế chỉ tốn vài nghìn, và lắp xong chiếc kệ trễ mất ba tiếng đồng hồ—mà không hề dư thừa con ốc nào!',
      },
    ],
    highlights: [
      'hunt for discounts',
      'spruce up my work desk',
      'To make matters worse',
      'Long story short',
    ],
    keywordOutline: [
      'Bought flat-pack bookshelf · skipped manual',
      'Assembled panels upside down -> tore apart',
      'Lost crucial bracket behind heavy wardrobe',
      'Bought cheap hardware spare -> finished 3 hrs late',
    ],
  },

  // Role Play Triad: Defective Furniture Delivery (Q11-Q13)
  {
    id: 'ex2-q11',
    questionNumber: 11,
    topicId: 'furniture',
    topicTitle: 'Role Play Q11 — Hỏi cửa hàng nội thất trước khi đặt bàn mới',
    category: 'Role Play Q11',
    prompt:
      'You want to buy a new study desk from a furniture store you saw online. Call the store and ask three or four questions about the desk, pricing, and delivery.',
    sections: [
      {
        stepLabel: '1. Opening — Chào & Hỏi đúng mẫu bàn đang tìm',
        en: "Hi there! I'm looking at your minimalist wooden study desk on your website, and I'd like to ask a few quick questions before placing my order.",
        vi: 'Chào bạn! Mình đang xem mẫu bàn học gỗ tối giản trên website bên bạn, nên gọi hỏi nhanh vài thông tin trước khi chốt đơn.',
      },
      {
        stepLabel: '2. Main — 4 Câu hỏi rõ ràng (Còn hàng, Kích thước/Màu, Giao lắp, Bảo hành)',
        en: "First, could you check the availability of the 140-centimeter oak finish in your local warehouse? Second, does the price listed online include free doorstep delivery and assembly to a tenth-floor apartment? Next, if I order today, when is the earliest time slot your team can deliver? And finally, what's your warranty or return policy in case the tabletop arrives scratched?",
        vi: 'Đầu tiên, bạn kiểm tra giúp mình tình trạng còn hàng mẫu gỗ sồi dài 1 mét 4 trong kho nội thành nhé? Thứ hai, giá niêm yết trên web đã bao gồm miễn phí giao hàng và lắp đặt tận căn hộ tầng mười chưa? Kế tiếp, nếu mình đặt hôm nay thì khung giờ giao sớm nhất của bên bạn là khi nào? Và cuối cùng, chính sách bảo hành hoặc đổi trả ra sao nếu mặt bàn giao tới bị trầy xước?',
      },
      {
        stepLabel: '3. Wrap-up — Cảm ơn & Chờ báo giá',
        en: 'Thanks a bunch for clarifying those details for me!',
        vi: 'Cảm ơn bạn rất nhiều đã giải đáp rõ mấy thông tin này cho mình!',
      },
    ],
    highlights: [
      'check the availability',
    ],
    keywordOutline: [
      'Greeting + wooden study desk inquiry',
      'Q1: Check availability 140cm oak in warehouse?',
      'Q2: Free delivery & assembly to 10th floor?',
      'Q3: Earliest delivery slot? Q4: Scratch return policy?',
    ],
  },
  {
    id: 'ex2-q12',
    questionNumber: 12,
    topicId: 'furniture',
    topicTitle: 'Role Play Q12 — Bàn giao tới bị nứt góc, yêu cầu 2–3 phương án',
    category: 'Role Play Q12',
    prompt:
      'There is a problem with your delivery. The desk you ordered just arrived at your apartment, but one corner is badly cracked and a drawer is jammed. Call customer service to explain the problem and propose two or three solutions.',
    sections: [
      {
        stepLabel: '1. Opening — Thông báo tình trạng hàng lỗi ngay khi mở hộp',
        en: "Hi, I'm calling about order number 4082—the oak desk that your driver dropped off twenty minutes ago. To be honest, right when I unboxed it, I noticed the front-right corner of the tabletop is badly cracked, and to make matters worse, the side drawer is completely jammed.",
        vi: 'Chào bạn, mình gọi về đơn hàng mã 4082—chiếc bàn gỗ sồi tài xế bên bạn vừa giao cách đây hai mươi phút. Thật lòng là ngay khi mở hộp mình thấy góc phải mặt bàn bị nứt toác, và tệ hơn nữa là ngăn kéo bên hông bị kẹt cứng luôn.',
      },
      {
        stepLabel: '2. Main — Đề xuất 3 giải pháp hợp tác (Đổi mới / Bù tiền + Thợ sửa / Hoàn tiền 100%)',
        en: "I already snapped clear photos and sent them to your support email. Since I really need a working desk by Monday, here are three ways we could fix this. Option one: if you still have another unit in stock, please send a replacement desk tomorrow morning and pick up this damaged one at no delivery charge. Option two: if the crack is fixable, you could send a carpenter over to swap just the tabletop panel and give me a partial discount for the hassle. Or option three, if neither works this weekend, I'd prefer to return it and get a full refund right away.",
        vi: 'Mình đã chụp ảnh rõ nét gửi vào email hỗ trợ của bên bạn rồi. Vì mình rất cần bàn làm việc trước thứ Hai nên đây là ba hướng xử lý mình đề xuất. Phương án một: nếu kho còn mẫu khác, bạn cho giao bàn thay thế vào sáng mai và thu hồi chiếc lỗi này miễn phí vận chuyển. Phương án hai: nếu sửa được, bên bạn cử thợ mộc qua thay riêng tấm mặt bàn kèm giảm giá nhẹ bù phiền phức. Hoặc phương án ba, nếu cuối tuần này không kịp cả hai cách trên thì mình xin trả hàng để được hoàn tiền 100% ngay lập tức.',
      },
      {
        stepLabel: '3. Wrap-up — Nhấn mạnh mong muốn đổi mới',
        en: 'Replacing it tomorrow would honestly be my top choice, so please check your warehouse and call me back within the hour!',
        vi: 'Đổi chiếc mới vào ngày mai thực sự là lựa chọn ưu tiên nhất của mình, nên bạn kiểm tra kho rồi gọi lại cho mình trong vòng một tiếng nhé!',
      },
    ],
    highlights: [
      'To be honest',
      'To make matters worse',
      'get a full refund',
    ],
    keywordOutline: [
      'Order #4082: cracked corner + jammed drawer + photos sent',
      'Opt 1: Free next-morning replacement swap',
      'Opt 2: Carpenter swaps tabletop + partial discount',
      'Opt 3: Return for full refund if neither works',
    ],
  },
  {
    id: 'ex2-q13',
    questionNumber: 13,
    topicId: 'furniture',
    topicTitle: 'Role Play Q13 — Từng nhận hàng lỗi mua online & Đổi trả thành công',
    category: 'Role Play Q13',
    prompt:
      'Tell me about a real time in the past when something you bought arrived damaged or didn’t match your expectations. How did you deal with it?',
    sections: [
      {
        stepLabel: '1. Opening — Sự cố mua ghế công thái học qua mạng',
        en: 'Back in the day—actually about a year ago—I ordered an ergonomic mesh chair online during a big seasonal sale because the deal seemed like tremendous value for money. When the courier dropped off the carton, everything outside looked sealed and clean.',
        vi: 'Cách đây khoảng một năm, tôi từng đặt online một chiếc ghế lưới công thái học trong đợt sale lớn vì thấy mức giá quá đáng đồng tiền bát gạo. Lúc shipper giao thùng hàng tới, vỏ ngoài trông vẫn nguyên đai nguyên kiện sạch sẽ.',
      },
      {
        stepLabel: '2. Main — Phát hiện chân ghế cong & Xử lý khôn khéo bằng video mở hộp',
        en: "However, out of nowhere, when I pulled out the metal base, one wheel socket was bent at an angle, making the whole chair wobble! To make matters worse, the seller initially claimed it got damaged during assembly. Fortunately, I always film an unboxing video for pricey items, so I uploaded the clip straight to the platform's dispute center and stayed super polite yet firm.",
        vi: 'Thế nhưng bất ngờ là lúc nhấc phần chân kim loại ra, một lỗ cắm bánh xe bị bẻ cong góc khiến cả chiếc ghế bập bênh! Tệ hơn nữa, ban đầu shop khăng khăng đổ lỗi do tôi lắp sai làm hỏng. May sao tôi luôn có thói quen quay video khui hàng với đồ giá trị, nên tôi tải thẳng đoạn clip lên mục khiếu nại của sàn và trao đổi cực kỳ lịch sự nhưng dứt khoát.',
      },
      {
        stepLabel: '3. Wrap-up — Đổi mới miễn phí & Kinh nghiệm xương máu',
        en: 'Long story short, the seller apologized after seeing the footage, sent a brand-new base two days later, and ever since, I never open a package without hitting record first.',
        vi: 'Tóm lại là shop xin lỗi ngay sau khi xem clip, gửi bù chân ghế mới tinh hai ngày sau đó, và từ dạo ấy tôi chẳng bao giờ bóc kiện hàng nào mà không bấm quay video trước.',
      },
    ],
    highlights: [
      'Back in the day',
      'value for money',
      'Out of nowhere',
      'To make matters worse',
      'Long story short',
    ],
    keywordOutline: [
      '1 year ago: bought ergonomic chair online',
      'Bent wheel socket -> seller blamed assembly',
      'Sent unboxing video to platform dispute center',
      'Received new replacement base -> always film unboxing',
    ],
  },

  // Discussion AL Gatekeeper: Tourism & Environment (Q14-Q15)
  {
    id: 'ex2-q14',
    questionNumber: 14,
    topicId: 'disc_tourism_env',
    topicTitle: 'Thảo luận Q14 — Sự thay đổi văn hóa du lịch xưa vs nay',
    category: 'Discussion Q14',
    prompt:
      'Let’s move to a broader social topic. How has domestic and international tourism changed in your country over the past decade or two?',
    sections: [
      {
        stepLabel: '1. Opening — Sự chuyển dịch từ du lịch theo đoàn sang tự túc',
        en: 'From my perspective, travel culture across Vietnam has undergone a huge transformation over the last fifteen years. Back in the day, leisure travel was seen as an occasional luxury, and most families booked rigid package bus tours hitting the same crowded checkpoints.',
        vi: 'Theo góc nhìn của tôi, văn hóa du lịch khắp Việt Nam đã trải qua cuộc lột xác lớn trong mười lăm năm qua. Ngày trước, đi du lịch nghỉ dưỡng là điều khá xa xỉ, và phần lớn gia đình đặt tour xe khách trọn gói gò bó chỉ ghé đi ghé lại vài điểm đông đúc.',
      },
      {
        stepLabel: '2. Main — Du lịch trải nghiệm, Check-in số & Mùa vắng khách',
        en: "Today, it's a whole different story. Rising disposable incomes and budget airlines have made spontaneous trips accessible to everyday citizens. A prime example of this is how younger travelers now design custom weekend getaways via booking apps, intentionally aiming for the shoulder seasons to enjoy virtually deserted beaches and authentic local food rather than tourist traps.",
        vi: 'Ngày nay câu chuyện đã hoàn toàn khác. Thu nhập khả dụng tăng lên cùng các hãng bay giá rẻ giúp những chuyến đi ngẫu hứng trở nên vừa túi tiền với đông đảo người dân. Một ví dụ điển hình là giới trẻ giờ tự thiết kế các chuyến đổi gió cuối tuần qua ứng dụng đặt phòng, chủ đích chọn mùa đầu hoặc cuối vụ để tận hưởng những bãi biển gần như vắng bóng người và ẩm thực bản địa chuẩn vị thay vì các khu du lịch đại trà.',
      },
      {
        stepLabel: '3. Wrap-up — Mở rộng hiểu biết xã hội',
        en: 'Overall, modern travel has shifted from passive sightseeing toward meaningful cultural immersion and wellness.',
        vi: 'Nhìn chung, du lịch hiện đại đã chuyển từ kiểu tham quan thụ động sang trải nghiệm văn hóa sâu sắc và chăm sóc tinh thần.',
      },
    ],
    highlights: [
      'From my perspective',
      'Back in the day',
      "It's a whole different story",
      'A prime example of this is',
      'weekend getaway',
      'the shoulder seasons',
      'virtually deserted',
    ],
    keywordOutline: [
      '15-year shift: rigid group tours -> custom DIY travel',
      'Driven by higher incomes + budget flights + apps',
      'Youngsters pick shoulder seasons -> authentic, deserted spots',
      'Focus moved from sightseeing to immersion',
    ],
  },
  {
    id: 'ex2-q15',
    questionNumber: 15,
    topicId: 'disc_tourism_env',
    topicTitle: 'Thảo luận Q15 — Quá tải du lịch (Overtourism) & Bảo vệ môi trường biển',
    category: 'Discussion Q15',
    prompt:
      'Booming tourism brings economic growth, yet it also puts pressure on local nature and heritage. What environmental problems come from overtourism, and how can society balance tourism with preservation?',
    sections: [
      {
        stepLabel: '1. Opening — Du lịch là con dao hai lưỡi với thiên nhiên',
        en: 'From my perspective, mass tourism is undeniably a double-edged sword for developing coastal nations. While it fuels jobs and local revenue, unchecked crowds quickly threaten pristine beaches and fragile marine ecosystems.',
        vi: 'Từ góc nhìn của tôi, du lịch đại chúng chắc chắn là con dao hai lưỡi đối với các quốc gia ven biển đang phát triển. Dù tạo công ăn việc làm và nguồn thu địa phương, lượng khách mất kiểm soát nhanh chóng đe dọa các bãi biển nguyên sơ và hệ sinh thái biển mong manh.',
      },
      {
        stepLabel: '2. Main — Rác thải nhựa, bê tông hóa & Giải pháp đồng bộ',
        en: 'A prime example of this is when famous islands become flooded with single-use plastic bottles, untreated wastewater, and noisy resorts along a once quiet long coastline. On top of that, local communities sometimes lose their quiet traditional way of life. To strike a healthy balance, authorities must enforce strict visitor caps on sensitive reserves, ban disposable plastics at beaches, and reinvest tourism taxes directly into waste treatment and eco-friendly transit.',
        vi: 'Một ví dụ rõ nét là nhiều hòn đảo nổi tiếng bị ngập trong chai nhựa dùng một lần, nước thải chưa qua xử lý và các khu nghỉ dưỡng ồn ào dọc theo đường bờ biển dài vốn yên tĩnh. Thêm vào đó, cộng đồng dân cư bản địa đôi khi đánh mất nếp sống truyền thống thanh bình. Để đạt sự cân bằng bền vững, nhà chức trách cần áp giới hạn lượng khách ở khu bảo tồn nhạy cảm, cấm đồ nhựa dùng một lần tại bãi biển và tái đầu tư thuế du lịch thẳng vào xử lý rác thải cùng giao thông xanh.',
      },
      {
        stepLabel: '3. Wrap-up — Trách nhiệm chung',
        en: 'Only when governments regulate strictly and travelers practice responsible eco-habits can natural beauty survive for future generations.',
        vi: 'Chỉ khi chính phủ quản lý chặt chẽ và du khách thực hành thói quen du lịch xanh có trách nhiệm, vẻ đẹp tự nhiên mới có thể tồn tại cho các thế hệ tương lai.',
      },
    ],
    highlights: [
      'From my perspective',
      'A double-edged sword',
      'pristine beaches',
      'A prime example of this is',
      'long coastline',
      'On top of that',
    ],
    keywordOutline: [
      'Mass tourism = double-edged sword (jobs vs nature)',
      'Problems: plastic waste + wastewater + coastal crowding',
      'Fixes: daily visitor caps + beach plastic ban',
      'Reinvest tourism taxes into green waste systems',
    ],
  },
];
