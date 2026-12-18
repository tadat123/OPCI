import { SampleAnswerItem } from '../types';

export const EXAM_3_UNIQUE_ITEMS: SampleAnswerItem[] = [
  // Combo 1: Beach & Staycation (Q2-Q4)
  {
    id: 'ex3-q2',
    questionNumber: 2,
    topicId: 'beach',
    topicTitle: 'Du lịch biển & Staycation — Gu nghỉ dưỡng biển vắng mùa thấp điểm',
    category: 'Description',
    prompt:
      'Do you enjoy visiting the beach or coastal towns? Describe your favorite beach destination and what you usually do there.',
    sections: [
      {
        stepLabel: '1. Opening — Yêu đường bờ biển dài Việt Nam',
        en: "To be honest, living in an S-shaped country with such a long coastline makes beach trips one of my favorite ways to escape city stress. My ideal spot isn't a loud party beach, though—I prefer smaller coastal towns down central Vietnam.",
        vi: 'Thành thật mà nói, sống ở một đất nước hình chữ S có đường bờ biển dài khiến những chuyến đi biển trở thành cách xả căng thẳng đô thị tôi thích nhất. Tuy nhiên, điểm đến lý tưởng của tôi không phải bãi biển tiệc tùng ồn ào—mà là những thị trấn ven biển nhỏ ở miền Trung.',
      },
      {
        stepLabel: '2. Main — Bãi biển nguyên sơ mùa chuyển giao & Đặc sản',
        en: "Whenever I can plan a weekend getaway, I purposely travel during the shoulder seasons so the pristine beaches are virtually deserted instead of packed shoulder-to-shoulder. I love swimming in the crystal-clear water early in the morning before the sun gets harsh, reading under palm trees, and heading to local markets before flying home to buy local specialties for my family.",
        vi: 'Mỗi khi sắp xếp được chuyến đổi gió cuối tuần, tôi cố tình đi vào mùa chuyển giao đầu hoặc cuối vụ để những bãi biển nguyên sơ hầu như vắng bóng người thay vì chen chúc vai kề vai. Tôi thích bơi trong làn nước trong vắt vào sáng sớm trước khi nắng gắt, đọc sách dưới hàng dừa và ghé chợ địa phương trước khi bay về để mua đặc sản làm quà cho gia đình.',
      },
      {
        stepLabel: '3. Wrap-up — So sánh với Staycation tại gia',
        en: "And if work keeps me in the city, I happily swap the beach for a quiet staycation at home—because both let me truly recharge my batteries.",
        vi: 'Còn nếu bận việc phải ở lại thành phố, tôi vui vẻ đổi chuyến đi biển thành một kỳ nghỉ tại gia yên tĩnh ở nhà—bởi cả hai cách đều giúp tôi nạp lại năng lượng thực sự.',
      },
    ],
    highlights: [
      'To be honest',
      'S-shaped country',
      'long coastline',
      'weekend getaway',
      'the shoulder seasons',
      'pristine beaches',
      'virtually deserted',
      'crystal-clear water',
      'buy local specialties',
      'staycation',
      'recharge my batteries',
    ],
    keywordOutline: [
      'S-shaped country + long coastline · quiet central beaches',
      'Travel in shoulder seasons -> pristine & deserted',
      'Swim crystal-clear water + buy local specialties',
      'Too busy -> cozy staycation recharges batteries too',
    ],
  },
  {
    id: 'ex3-q3',
    questionNumber: 3,
    topicId: 'beach',
    topicTitle: 'Du lịch biển — Kỷ niệm chuyến đi biển đầu tiên cùng gia đình',
    category: 'Childhood / First Time',
    prompt:
      'Think back to the first time you visited the beach or went on a memorable domestic trip. Tell me all about it.',
    sections: [
      {
        stepLabel: '1. Opening — Lần đầu thấy biển năm 9 tuổi',
        en: "Back in the day, when I was about nine years old, my parents surprised my sister and me with our very first summer train trip to the coast. Growing up inland, I had only seen oceans on television, so I barely slept the whole night before arrival.",
        vi: 'Ngày xưa hồi khoảng chín tuổi, bố mẹ từng tạo bất ngờ cho hai anh em tôi bằng chuyến tàu hỏa mùa hè đầu tiên ra biển. Lớn lên ở vùng không có biển, tôi mới chỉ thấy đại dương trên tivi nên gần như thức trắng cả đêm trước lúc tàu cập ga.',
      },
      {
        stepLabel: '2. Main — Choáng ngợp trước sóng biển & Bữa hải sản đầu đời',
        en: "The moment we stepped off the sand dunes, I was blown away by the breathtaking scenery—endless blue waves crashing under a bright morning sky. My dad immediately taught me how to float on gentle waves, even though I accidentally swallowed half a mouthful of salty water and coughed like crazy! That evening, we walked along the pier and shared mouth-watering grilled squid from a tiny seaside stall.",
        vi: 'Ngay khoảnh khắc bước qua đồi cát, tôi sững sờ trước phong cảnh đẹp ngoạn mục—những con sóng xanh bất tận vỗ bờ dưới bầu trời sáng sớm. Bố tôi lập tức dạy tôi cách thả nổi trên sóng nhẹ, dù tôi lỡ uống nhầm nửa ngụm nước mặn rồi sặc ho sù sụ! Tối hôm ấy, cả nhà đi dạo dọc cầu cảng và ăn chung món mực nướng thơm lừng chảy nước miếng ở một quán nhỏ ven biển.',
      },
      {
        stepLabel: '3. Wrap-up — Dấu ấn tuổi thơ không phai',
        en: 'Looking back, that simple trip wasn’t fancy at all, yet the sound of those ocean waves still feels crystal clear in my memory.',
        vi: 'Nhìn lại, chuyến đi giản dị ấy chẳng hề sang chảnh chút nào, nhưng tiếng sóng vỗ ngày ấy đến giờ vẫn vang vọng rõ mồn một trong ký ức của tôi.',
      },
    ],
    highlights: [
      'Back in the day',
      'breathtaking scenery',
      'mouth-watering',
      'Looking back',
    ],
    keywordOutline: [
      'Age 9 · first summer train trip to coast · couldn’t sleep',
      'Breathtaking scenery -> dad taught me floating (swallowed salt)',
      'Evening: mouth-watering grilled squid by pier',
      'Simple trip -> unforgettable childhood memory',
    ],
  },
  {
    id: 'ex3-q4',
    questionNumber: 4,
    topicId: 'domestic_trips',
    topicTitle: 'Du lịch — Lần đổi sang Staycation vì mưa bão phút chót',
    category: 'Memorable / Problem',
    prompt:
      'Have you ever had travel plans ruined or unexpectedly changed? What happened, and how did you turn it around?',
    sections: [
      {
        stepLabel: '1. Opening — Chuyến đi biển cuối tuần bị bão chặn đường',
        en: 'Oh, definitely! Last October, a small group of friends and I planned a beach weekend getaway to celebrate a birthday. Everything was packed by Friday night—swimsuits, sunscreen, even a portable speaker.',
        vi: 'Ồ, chắc chắn rồi! Tháng Mười năm ngoái, tôi cùng nhóm bạn thân lên kế hoạch cho chuyến đổi gió cuối tuần đi biển để mừng sinh nhật. Mọi thứ đã xếp gọn từ tối thứ Sáu—đồ bơi, kem chống nắng, thậm chí cả loa di động.',
      },
      {
        stepLabel: '2. Main — Cảnh báo bão & Biến tấu thành Staycation tại gia cực vui',
        en: 'Out of nowhere, at six Saturday morning, our phones buzzed with an urgent storm warning forecasting pouring rain and rough waves all weekend. To make matters worse, our coastal bus operator suspended trips at the last minute. Rather than sulking, we flipped the script right away—turned my apartment into a cozy staycation base, stopped by a supermarket for fresh seafood, and cooked a hotpot feast while playing board games.',
        vi: 'Bất thình lình, sáu giờ sáng thứ Bảy điện thoại cả đám rung lên với cảnh báo bão khẩn cấp dự báo mưa xối xả và sóng dữ suốt cuối tuần. Tệ hơn nữa, nhà xe tuyến biển đột ngột hủy chuyến phút chót. Thay vì ủ rũ buồn bã, tụi tôi lật ngược tình thế ngay—biến căn hộ của tôi thành điểm nghỉ dưỡng tại gia ấm cúng, ghé siêu thị mua hải sản tươi rồi nấu một bữa lẩu tưng bừng kèm chơi board game.',
      },
      {
        stepLabel: '3. Wrap-up — Vui chẳng kém đi xa',
        en: 'Long story short, staying dry inside together turned out to be ten times more relaxing than getting stuck in a rainy hotel room.',
        vi: 'Tóm lại là việc quây quần khô ráo trong nhà hóa ra lại thư giãn gấp mười lần so với cảnh mắc kẹt trong phòng khách sạn mưa gió.',
      },
    ],
    highlights: [
      'weekend getaway',
      'Out of nowhere',
      'pouring rain',
      'To make matters worse',
      'staycation',
      'Long story short',
    ],
    keywordOutline: [
      'Oct birthday beach getaway · fully packed Friday night',
      '6 AM: storm warning + pouring rain -> buses cancelled',
      'Pivoted to apartment staycation + seafood hotpot',
      'More relaxing than stranded rainy hotel',
    ],
  },

  // Combo 2: Health, Diet & Go-to Restaurants (Q5-Q7)
  {
    id: 'ex3-q5',
    questionNumber: 5,
    topicId: 'restaurants',
    topicTitle: 'Ăn uống & Quán ruột — Quán ăn ruột cuối tuần & Món tủ',
    category: 'Description',
    prompt:
      'Tell me about a restaurant or cafe you love going to. What kind of food do they serve, and why is it your favorite?',
    sections: [
      {
        stepLabel: '1. Opening — Quán Việt hiện đại góc phố yên tĩnh',
        en: "Off the top of my head, my absolute go-to restaurant is a small family-run Vietnamese bistro tucked down a leafy alley ten minutes from my place. It doesn't look flashy from the street, yet inside it has warm wooden tables and clean lighting.",
        vi: 'Nghĩ nhanh ngay lúc này thì quán ăn ruột số một của tôi là một tiệm món Việt nhỏ do gia đình tự quản nằm nép trong con ngõ nhiều cây cách nhà chừng mười phút. Nhìn từ ngoài phố không quá hào nhoáng, nhưng bên trong bày bàn gỗ ấm áp và ánh đèn dịu mắt.',
      },
      {
        stepLabel: '2. Main — Món tủ đậm đà & Dịch vụ xuất sắc',
        en: "Whenever friends come to visit, I always order their signature dish—slow-simmered lemongrass rice bowls paired with fresh herbs and crispy tofu or grilled chicken. The broth and sauces taste remarkably rich and flavorful without feeling greasy or heavy. On top of that, the staff deliver truly top-notch service; the owner remembers how I like my tea and never rushes tables.",
        vi: 'Mỗi lần bạn bè ghé chơi, tôi luôn gọi món tủ đặc trưng của quán—cơm bát sả ớt ninh chậm ăn kèm rau thơm tươi và đậu phụ giòn hoặc gà nướng. Nước sốt và gia vị đậm đà hương vị mà hoàn toàn không bị ngấy dầu mỡ. Thêm vào đó, nhân viên phục vụ phải nói là xuất sắc hàng đầu; cô chủ nhớ cả gu uống trà của tôi và chẳng bao giờ giục khách.',
      },
      {
        stepLabel: '3. Wrap-up — Giá hợp lý & Thoải mái như cơm nhà',
        en: "Honestly, eating there feels almost as comforting as a home-cooked meal, and the prices offer unbeatable value for money.",
        vi: 'Thật sự là ăn ở đó dễ chịu gần như một bữa cơm nhà nấu, còn giá cả thì đáng đồng tiền bát gạo không chê vào đâu được.',
      },
    ],
    highlights: [
      'Off the top of my head',
      'go-to restaurant',
      'signature dish',
      'rich and flavorful',
      'On top of that',
      'top-notch service',
      'home-cooked meal',
      'value for money',
    ],
    keywordOutline: [
      'Go-to restaurant: tucked-away family Vietnamese bistro',
      'Signature dish: rich, flavorful, non-greasy',
      'Top-notch service · owner remembers tea order',
      'Comfort like home-cooked meal + great value',
    ],
  },
  {
    id: 'ex3-q6',
    questionNumber: 6,
    topicId: 'health_food',
    topicTitle: 'Sức khỏe & Ăn uống — Từ cú đêm ăn vặt sang lối sống lành mạnh',
    category: 'Past vs Present',
    prompt:
      'Have your eating habits and daily health routines changed compared to a few years ago? Explain how and why.',
    sections: [
      {
        stepLabel: '1. Opening — Quá khứ thức khuya bỏ bữa sáng',
        en: 'Back in the day, especially during my early twenties, I was a classic night owl with terrible eating habits. I regularly skipped breakfast, grabbed sugary milk tea or instant noodles past midnight, and barely paid attention to nutrition labels.',
        vi: 'Hồi trước, đặc biệt là quãng đầu đôi mươi, tôi đúng chuẩn cú đêm với thói quen ăn uống tệ hại. Tôi thường xuyên nhịn bữa sáng, tiện tay uống trà sữa nhiều đường hay úp mì tôm sau nửa đêm và chẳng mấy khi thèm ngó tới thành phần dinh dưỡng.',
      },
      {
        stepLabel: '2. Main — Chuyển sang thực vật & 3 bữa điều độ',
        en: "Today, it's a whole different story. After feeling constantly sluggish at twenty-five, I forced myself to build a proper three-meal routine and shift toward a mostly plant-based diet packed with steamed veggies, nuts, and lean protein. Adopting those clean eating habits took remarkable discipline during the first month, especially turning down late-night fried snacks.",
        vi: 'Ngày nay câu chuyện đã hoàn toàn khác. Sau thời gian dài thấy người uể oải ở tuổi hai lăm, tôi ép mình xây dựng lịch ăn điều độ đủ ba bữa mỗi ngày và chuyển dần sang chế độ ăn giàu thực vật đầy rau hấp, hạt dinh dưỡng và đạm nạc. Duy trì những thói quen ăn uống lành mạnh ấy đòi hỏi tính kỷ luật đáng kinh ngạc suốt tháng đầu tiên, nhất là lúc phải từ chối đồ chiên rán đêm khuya.',
      },
      {
        stepLabel: '3. Wrap-up — Thành quả vóc dáng & Tinh thần',
        en: 'Looking back, pairing healthy meals with gym workouts gradually helped me build a toned muscular physique and stay full of energy from morning to night.',
        vi: 'Nhìn lại, việc kết hợp ăn sạch với tập gym dần giúp tôi có vóc dáng cơ bắp săn chắc và luôn tràn đầy năng lượng từ sáng tới tối.',
      },
    ],
    highlights: [
      'Back in the day',
      'night owl',
      "It's a whole different story",
      'proper three-meal routine',
      'plant-based diet',
      'clean eating habits',
      'remarkable discipline',
      'Looking back',
      'toned muscular physique',
      'full of energy',
    ],
    keywordOutline: [
      'Early 20s: night owl · skipped breakfast · midnight noodles',
      'Now: proper 3-meal routine · mostly plant-based diet',
      'Clean eating took remarkable discipline at first',
      'Combined with gym -> toned physique & steady energy',
    ],
  },
  {
    id: 'ex3-q7',
    questionNumber: 7,
    topicId: 'restaurants',
    topicTitle: 'Ăn uống — Lần phục vụ giao nhầm món & Cách xử lý tinh tế',
    category: 'Memorable / Problem',
    prompt:
      'Tell me about a memorable or unexpected dining experience you had at a restaurant—either wonderfully good or surprisingly frustrating.',
    sections: [
      {
        stepLabel: '1. Opening — Tối cuối tuần ở quán đông nghịt',
        en: "A few months ago, I took my parents out to a trendy new fusion spot to celebrate my mom's birthday. Because it had just gone viral online, the dining room had an intensely bustling atmosphere with every single table packed.",
        vi: 'Vài tháng trước, tôi đưa bố mẹ đi ăn ở một quán ẩm thực kết hợp mới nổi để mừng sinh nhật mẹ. Vì quán vừa gây sốt trên mạng nên phòng ăn có bầu không khí cực kỳ náo nhiệt, bàn nào bàn nấy chật kín.',
      },
      {
        stepLabel: '2. Main — Đợi 50 phút & Nhầm hoàn toàn đơn gọi món',
        en: 'Out of nowhere, after waiting nearly fifty minutes, the waiter finally carried out three plates—except none of them matched what we ordered! To make matters worse, my dad was starving, and the kitchen had accidentally sent our real dishes to a nearby table. Instead of raising my voice, I calmly flagged the floor manager, showed our table receipt, and asked what could come out fastest.',
        vi: 'Bất ngờ là sau gần năm mươi phút chờ đợi, bạn phục vụ mới bưng ra ba đĩa thức ăn—nhưng chẳng món nào khớp với thực đơn bọn tôi đã gọi! Tệ hơn nữa, bố tôi lúc đó đói meo, còn bếp thì lỡ mang phần của bàn tôi sang bàn bên cạnh. Thay vì to tiếng, tôi bình tĩnh vẫy quản lý sảnh lại, đưa hóa đơn tại bàn và hỏi xem món nào có thể lên nhanh nhất.',
      },
      {
        stepLabel: '3. Wrap-up — Cách cứu vãn cực chuyên nghiệp của quán',
        en: 'Long story short, the manager sincerely apologized, rushed our signature dishes out in ten minutes, and offered complimentary desserts, which totally saved the birthday mood!',
        vi: 'Tóm lại là anh quản lý xin lỗi chân thành, thúc bếp ra ngay các món tủ của quán trong mười phút và tặng thêm đĩa tráng miệng miễn phí, cứu trọn vẹn không khí sinh nhật hôm đó!',
      },
    ],
    highlights: [
      'bustling atmosphere',
      'Out of nowhere',
      'To make matters worse',
      'Long story short',
      'signature dish',
    ],
    keywordOutline: [
      "Mom's birthday · viral busy restaurant",
      'Waited 50 mins -> wrong dishes arrived · dad starving',
      'Stayed calm · spoke with manager politely',
      'Got rushed signature dishes + free dessert -> saved night',
    ],
  },

  // Combo 3: Non-Survey Surprise — Transportation & Appointments (Q8-Q10)
  {
    id: 'ex3-q8',
    questionNumber: 8,
    topicId: 'transportation',
    topicTitle: 'Giao thông (Bất ngờ) — Cách di chuyển hàng ngày & Giờ cao điểm',
    category: 'Description',
    prompt:
      "Now let's talk about transportation. How do you usually get around your city, and what is commuting like where you live?",
    sections: [
      {
        stepLabel: '1. Opening — Đa dạng phương tiện tùy chặng đường',
        en: 'To be honest, getting around my city mostly comes down to mixing a personal scooter with ride-hailing bikes or the elevated metro whenever possible. For short errands around my neighborhood, walking or hopping on a scooter beats sitting in four-wheel traffic.',
        vi: 'Thú thật là việc đi lại trong thành phố của tôi chủ yếu kết hợp giữa xe máy cá nhân, xe công nghệ hoặc tuyến tàu điện trên cao khi tiện đường. Với việc vặt gần khu nhà, đi bộ hoặc chạy xe máy vẫn nhanh hơn hẳn cảnh ngồi kẹt trong ô tô.',
      },
      {
        stepLabel: '2. Main — Áp lực hạ tầng giờ cao điểm',
        en: 'During non-peak hours, moving around feels fairly effortless. On the flip side, between 7:30 and 9:00 AM, our aging traffic infrastructure gets overwhelmed quickly, and a simple fifteen-minute ride can turn into a nightmare traffic jam at major intersections. Some friends who work in industrial zones prefer taking a company shuttle bus so they can nap or listen to podcasts instead of staring at brake lights.',
        vi: 'Ngoài giờ cao điểm thì đi lại khá nhẹ nhàng. Ngược lại, từ 7 rưỡi đến 9 giờ sáng, cơ sở hạ tầng giao thông cũ kỹ nhanh chóng bị quá tải, và quãng đường vốn chỉ mười lăm phút dễ biến thành trận kẹt xe ác mộng ở các ngã tư lớn. Vài người bạn làm khu công nghiệp lại thích đi xe đưa đón của công ty để tranh thủ chợp mắt hoặc nghe podcast thay vì nhìn chằm chằm vào đèn phanh.',
      },
      {
        stepLabel: '3. Wrap-up — Bí quyết tránh kẹt xe',
        en: 'Personally, I try to shift my errands outside rush hour whenever I can—it saves both fuel and my sanity!',
        vi: 'Cá nhân tôi luôn cố gắng dời việc ra đường lệch giờ cao điểm bất cứ khi nào có thể—vừa đỡ tốn xăng vừa giữ được bình tĩnh!',
      },
    ],
    highlights: [
      'To be honest',
      'traffic infrastructure',
      'nightmare traffic jam',
      'company shuttle bus',
    ],
    keywordOutline: [
      'Mix personal scooter + ride-hailing + metro',
      'Off-peak easy · 7:30–9 AM traffic infrastructure overloaded',
      '15-min ride -> nightmare traffic jam',
      'Shift errands off-peak to stay sane',
    ],
  },
  {
    id: 'ex3-q9',
    questionNumber: 9,
    topicId: 'transportation',
    topicTitle: 'Giao thông (Bất ngờ) — Giao thông thành phố 10 năm trước vs nay',
    category: 'Past vs Present',
    prompt:
      'Compare how transportation in your city looked ten years ago with how people travel around today.',
    sections: [
      {
        stepLabel: '1. Opening — 10 năm trước chủ yếu xe máy cũ & bản đồ giấy',
        en: 'Back in the day, maybe ten or twelve years ago, streets in my city looked quite different. Almost everyone relied on basic motorbikes or slow public buses, and if you drove to an unfamiliar district, you literally had to pull over and ask locals for directions.',
        vi: 'Quay lại khoảng mười hay mười hai năm trước, đường phố ở thành phố tôi trông khá khác. Hầu như ai cũng đi xe máy phổ thông hoặc xe buýt chậm, và hễ lái tới quận lạ là y như rằng phải tấp vào lề hỏi đường người dân bản địa.',
      },
      {
        stepLabel: '2. Main — Giao thông công nghệ, EV & tàu điện hiện đại',
        en: "Nowadays, it's a whole different story. Ride-hailing apps let you book a car, bike, or delivery in seconds using cashless payment, and live GPS navigation instantly warns you about congestion ahead. On top of that, city traffic infrastructure has expanded with elevated rail lines, electric buses, and way more private cars sharing the lanes.",
        vi: 'Ngày nay câu chuyện đã hoàn toàn khác. Các ứng dụng gọi xe giúp đặt ô tô, xe máy hay giao hàng chỉ trong vài giây bằng thanh toán không tiền mặt, còn bản đồ GPS trực tiếp lập tức cảnh báo đoạn tắc phía trước. Thêm vào đó, hạ tầng giao thông đô thị đã mở rộng thêm tàu điện trên cao, xe buýt điện và lượng ô tô cá nhân lưu thông nhiều hơn hẳn.',
      },
      {
        stepLabel: '3. Wrap-up — Tiện lợi hơn nhưng vẫn tắc đường vì đông dân',
        en: 'Looking back, technology made navigating the city ten times smarter, though rapid population growth means urban traffic still tests our patience daily.',
        vi: 'Nhìn lại, công nghệ giúp việc di chuyển trong phố thông minh hơn gấp bội, dù dân số tăng nhanh vẫn khiến giao thông đô thị thử thách sự kiên nhẫn của mọi người mỗi ngày.',
      },
    ],
    highlights: [
      'Back in the day',
      "It's a whole different story",
      'cashless payment',
      'On top of that',
      'traffic infrastructure',
      'Looking back',
    ],
    keywordOutline: [
      '10+ yrs ago: motorbikes, old buses, asking directions',
      'Now: ride-hailing apps + cashless payment + live GPS',
      'Elevated rail + electric buses + way more private cars',
      'Smarter navigation, heavier congestion',
    ],
  },
  {
    id: 'ex3-q10',
    questionNumber: 10,
    topicId: 'appointments',
    topicTitle: 'Lịch hẹn (Bất ngờ) — Trễ hẹn nha sĩ vì kẹt xe phải dời lịch',
    category: 'Memorable / Problem',
    prompt:
      'Have you ever run late for an important appointment or had to reschedule plans unexpectedly? Walk me through what happened.',
    sections: [
      {
        stepLabel: '1. Opening — Khởi hành sớm vẫn dính kẹt xe ngày mưa',
        en: 'Oh yes—just a couple of months ago, I had a 4:00 PM dental appointment booked weeks in advance. Knowing afternoon traffic can get tricky, I left my apartment a full forty-five minutes early for a trip that normally takes twenty.',
        vi: 'Ồ có chứ—chỉ vài tháng trước, tôi có lịch hẹn nha sĩ lúc 4 giờ chiều đặt trước cả mấy tuần. Biết buổi chiều đường hay đông nên tôi rời căn hộ sớm hẳn bốn mươi lăm phút cho quãng đường bình thường chỉ đi mất hai mươi phút.',
      },
      {
        stepLabel: '2. Main — Tai nạn kẹt cứng & Chủ động gọi dời lịch sớm',
        en: 'Out of nowhere, a minor fender-bender blocked two lanes on the main bridge, triggering an absolute nightmare traffic jam. To make matters worse, pouring rain started halfway across, locking every motorbike and car completely still for thirty minutes. Realizing I was going to miss my slot anyway, I pulled up instant messaging apps and called the clinic reception twenty minutes before my time to apologize and ask to reschedule an appointment.',
        vi: 'Bất thình lình, một vụ va quệt nhẹ chắn mất hai làn trên cầu chính, gây ra trận kẹt xe ác mộng thực sự. Tệ hơn nữa, giữa cầu trời còn đổ mưa xối xả khiến toàn bộ xe máy lẫn ô tô đứng chôn chân tại chỗ suốt ba mươi phút. Nhận ra đằng nào cũng trễ giờ khám, tôi mở ngay ứng dụng nhắn tin và gọi thẳng quầy lễ tân phòng khám trước giờ hẹn hai mươi phút để xin lỗi và xin dời lịch sang hôm khác.',
      },
      {
        stepLabel: '3. Wrap-up — Phòng khám cảm thông & Đổi lịch êm đẹp',
        en: 'Long story short, because I gave them early notice instead of just showing up late, the receptionist happily checked availability and moved me to Saturday morning without any penalty fee!',
        vi: 'Tóm lại là nhờ tôi báo trước sớm chứ không cố chạy tới muộn, chị lễ tân vui vẻ kiểm tra lịch trống rồi chuyển giúp tôi sang sáng thứ Bảy mà chẳng mất đồng phí hủy nào!',
      },
    ],
    highlights: [
      'Out of nowhere',
      'nightmare traffic jam',
      'To make matters worse',
      'pouring rain',
      'instant messaging apps',
      'reschedule an appointment',
      'Long story short',
      'check the availability',
    ],
    keywordOutline: [
      '4 PM dentist · left 45 mins early for 20-min ride',
      'Bridge accident + pouring rain -> nightmare traffic jam',
      'Called clinic 20 mins ahead to reschedule appointment',
      'Early notice -> moved smoothly to Saturday morning',
    ],
  },

  // Role Play Triad: Hotel Broken AC (Q11-Q13)
  {
    id: 'ex3-q11',
    questionNumber: 11,
    topicId: 'rp_hotel',
    topicTitle: 'Role Play Q11 — Gọi lễ tân khách sạn hỏi 4 thông tin trước khi đặt',
    category: 'Role Play Q11',
    prompt:
      'You are planning a relaxing coastal weekend trip and want to book a hotel room. Call the hotel front desk and ask three or four questions about room availability, amenities, and policies.',
    sections: [
      {
        stepLabel: '1. Opening — Chào lễ tân & Nêu ngày nhận phòng',
        en: "Good afternoon! I'm planning a quiet weekend getaway next Friday through Sunday, and your boutique hotel caught my eye. Could I ask a few quick questions before locking in my reservation?",
        vi: 'Chào buổi chiều bạn! Mình đang lên kế hoạch cho chuyến đổi gió cuối tuần từ thứ Sáu đến Chủ nhật tuần tới, và mình khá ưng khách sạn bên bạn. Cho mình hỏi nhanh vài thông tin trước khi chốt đặt phòng nhé?',
      },
      {
        stepLabel: '2. Main — 4 Câu hỏi đủ ý (Phòng trống, Tiện nghi/Ăn sáng, Check-in sớm, Hủy phòng)',
        en: 'First off, could you check the availability of a quiet upper-floor ocean-view room for those two nights? Second, is daily breakfast buffet and high-speed Wi-Fi included in the nightly rate? Third, if my morning flight lands early, is there any extra fee for early check-in around 11:00 AM? And lastly, in case sudden bad weather forces us to reschedule, can we cancel up to 48 hours prior and get a full refund?',
        vi: 'Đầu tiên, bạn kiểm tra giúp mình tình trạng còn phòng hướng biển tầng cao yên tĩnh cho hai đêm đó nhé? Thứ hai, giá phòng mỗi đêm đã bao gồm buffet sáng và Wi-Fi tốc độ cao chưa? Thứ ba, nếu chuyến bay sáng của mình đáp sớm thì nhận phòng sớm tầm 11 giờ trưa có mất phụ phí không? Và cuối cùng, lỡ thời tiết xấu bất chợt buộc tụi mình phải dời lịch thì hủy trước 48 tiếng có được hoàn tiền 100% không?',
      },
      {
        stepLabel: '3. Wrap-up — Cảm ơn lịch sự',
        en: 'Thanks so much for helping me check all of that!',
        vi: 'Cảm ơn bạn rất nhiều đã kiểm tra hết các thông tin giúp mình!',
      },
    ],
    highlights: [
      'weekend getaway',
      'check the availability',
      'get a full refund',
    ],
    keywordOutline: [
      'Greeting + next Fri–Sun reservation inquiry',
      'Q1: Quiet upper-floor ocean-view availability?',
      'Q2: Breakfast + Wi-Fi included? Q3: Early 11 AM check-in?',
      'Q4: Free cancellation / full refund 48h prior?',
    ],
  },
  {
    id: 'ex3-q12',
    questionNumber: 12,
    topicId: 'rp_hotel',
    topicTitle: 'Role Play Q12 — Điều hòa phòng khách sạn hỏng + Tiếng ồn công trường',
    category: 'Role Play Q12',
    prompt:
      'There is a problem right after you check into your hotel room. The air conditioner is broken and there is loud construction noise right outside your window. Call the front desk to explain the issue and propose two or three solutions.',
    sections: [
      {
        stepLabel: '1. Opening — Báo lịch sự 2 lỗi khó chịu ngay khi nhận phòng',
        en: "Hi front desk, this is room 402 speaking. I just checked in ten minutes ago, and to be honest, we've got two frustrating issues here. The air conditioner isn't cooling the room at all—it's blowing warm air—and to make matters worse, there's loud drilling noise from construction right below my window.",
        vi: 'Chào quầy lễ tân, mình gọi từ phòng 402. Mình vừa nhận phòng cách đây mười phút và thật lòng là phòng đang có hai vấn đề hơi khó chịu. Máy điều hòa không hề mát—toàn phả hơi nóng—và tệ hơn nữa là bên dưới cửa sổ có tiếng khoan đục công trình ồn kinh khủng.',
      },
      {
        stepLabel: '2. Main — Đưa 3 phương án giải quyết cụ thể',
        en: "Since I came here to rest, I definitely can't stay in this room tonight. Could we look at three options? First and best: if you have another vacant room on the opposite side away from the street, could you upgrade or move me there right away? Second, if the hotel is completely booked, can a technician fix the AC within thirty minutes while offering heavy earplugs plus a discount on tonight's rate? Or third, if the AC can't be repaired quickly, I'll need to check out and get a full refund so I can book another hotel nearby.",
        vi: 'Vì mình tới đây để nghỉ ngơi nên chắc chắn tối nay không thể ở phòng này được. Mình xem thử ba phương án nhé? Cách một tốt nhất là nếu khách sạn còn phòng trống phía mặt kia tránh xa mặt đường, bạn chuyển hoặc nâng hạng giúp mình qua đó ngay được không? Cách hai, nếu kín phòng hoàn toàn thì bạn cho kỹ thuật sửa xong điều hòa trong ba mươi phút kèm hỗ trợ nút tai chống ồn và giảm giá tiền phòng đêm nay nhé? Hoặc cách ba, nếu điều hòa không sửa kịp nhanh, cho phép mình trả phòng và được hoàn tiền 100% để mình đặt sang khách sạn khác gần đây.',
      },
      {
        stepLabel: '3. Wrap-up — Nhấn mạnh ưu tiên chuyển phòng',
        en: 'Moving to a quiet room on the back side would really be amazing—thank you so much for sorting this out quickly!',
        vi: 'Chuyển được sang một phòng yên tĩnh ở mặt sau thì quá tuyệt vời luôn—cảm ơn bạn rất nhiều đã xử lý nhanh giúp mình!',
      },
    ],
    highlights: [
      'To be honest',
      'To make matters worse',
      'get a full refund',
    ],
    keywordOutline: [
      'Room 402: broken warm AC + loud construction noise',
      'Opt 1: Move immediately to quiet opposite-side room',
      'Opt 2: Fix AC in 30 mins + room discount (if full)',
      'Opt 3: Full refund to rebook nearby if unfixable',
    ],
  },
  {
    id: 'ex3-q13',
    questionNumber: 13,
    topicId: 'rp_hotel',
    topicTitle: 'Role Play Q13 — Từng gặp sự cố đặt phòng / chỗ ở trong chuyến đi trước',
    category: 'Role Play Q13',
    prompt:
      'Have you ever experienced a problem with a hotel or accommodation while traveling? Describe what went wrong and how it was solved.',
    sections: [
      {
        stepLabel: '1. Opening — Tới homestay miền núi lúc tối muộn',
        en: 'Yes, actually! Two years ago, a friend and I took a weekend getaway to a foggy mountain town. We arrived exhausted at nine at night in pouring rain, excited to drop our bags at a wooden guesthouse we had booked weeks earlier.',
        vi: 'Có chứ! Hai năm trước, tôi và một người bạn đi đổi gió cuối tuần lên một thị trấn miền núi nhiều sương mù. Bọn tôi tới nơi lúc chín giờ tối trong cơn mưa xối xả, mệt rã rời và chỉ mong đặt ba lô xuống nhà nghỉ gỗ đã đặt từ mấy tuần trước.',
      },
      {
        stepLabel: '2. Main — Chủ nhà quên ghi sổ + Bể ống nước nóng & Cách xử lý',
        en: "Out of nowhere, when we stepped inside, the host realized they had mixed up our check-in dates and given our reserved room to another couple! To make matters worse, the only leftover room on the ground floor had a leaky hot-water pipe right in the middle of winter. Instead of arguing while freezing, we stayed calm and politely asked the host to either refund our deposit or call their partner boutique hotel five minutes uphill.",
        vi: 'Bất ngờ là lúc bước vào, chủ nhà mới tá hỏa nhận ra họ ghi nhầm ngày nhận phòng và lỡ giao căn phòng tụi tôi đặt cho cặp đôi khác rồi! Tệ hơn nữa, phòng trống duy nhất còn lại ở tầng trệt lại bị rò ống nước nóng ngay giữa mùa đông rét buốt. Thay vì cãi vã trong lúc rét run, tụi tôi giữ bình tĩnh và lịch sự đề nghị chủ nhà hoặc hoàn lại tiền cọc, hoặc gọi sang khách sạn đối tác cách đó năm phút lên dốc.',
      },
      {
        stepLabel: '3. Wrap-up — Được nâng hạng phòng ấm áp hơn',
        en: 'Long story short, the host felt terribly sorry, personally drove us uphill in his car, and covered the price difference for a much nicer, warmer room!',
        vi: 'Tóm lại là anh chủ nhà áy náy quá, đích thân lái ô tô đưa tụi tôi lên dốc và chịu luôn phần tiền chênh lệch để tụi tôi ở phòng đẹp và ấm hơn hẳn!',
      },
    ],
    highlights: [
      'weekend getaway',
      'pouring rain',
      'Out of nowhere',
      'To make matters worse',
      'Long story short',
    ],
    keywordOutline: [
      '2 yrs ago · mountain trip · 9 PM pouring rain',
      'Host double-booked room · spare room leaked hot water',
      'Calmly asked: deposit refund OR partner hotel uphill',
      'Host drove us uphill & paid upgrade difference',
    ],
  },

  // Discussion AL Gatekeeper: Public Health & Modern Lifestyle (Q14-Q15)
  {
    id: 'ex3-q14',
    questionNumber: 14,
    topicId: 'disc_sports_health',
    topicTitle: 'Thảo luận Q14 — Phong trào thể thao & Ăn sạch trong xã hội hiện đại',
    category: 'Discussion Q14',
    prompt:
      'Let’s wrap up with a broader question about health trends. How have public attitudes toward fitness and healthy eating changed in your society over recent years?',
    sections: [
      {
        stepLabel: '1. Opening — Chuyển từ ăn no sang ăn lành mạnh & vận động chủ động',
        en: 'From my perspective, public awareness around physical health in urban Vietnam has grown tremendously over the last decade. Back in the day, older generations mostly focused on having enough food on the table and rarely thought about structured exercise unless a doctor warned them.',
        vi: 'Theo góc nhìn của tôi, nhận thức cộng đồng về sức khỏe thể chất tại các đô thị Việt Nam đã tăng vọt trong thập kỷ qua. Ngày trước, các thế hệ đi trước chủ yếu lo sao cho bữa cơm đủ no và hiếm khi nghĩ tới tập luyện bài bản trừ khi bác sĩ lên tiếng cảnh báo.',
      },
      {
        stepLabel: '2. Main — Marathon, Gym & Xu hướng Clean Eating lan rộng',
        en: "Nowadays, it's a whole different story. You see clean eating habits, running clubs, and neighborhood gyms booming everywhere. A prime example of this is how city parks fill up at 5:30 AM with commuters jogging before work, while supermarkets have expanded entire aisles dedicated to organic produce and plant-based diet options.",
        vi: 'Ngày nay câu chuyện đã hoàn toàn khác. Bạn có thể thấy thói quen ăn uống lành mạnh, các câu lạc bộ chạy bộ và phòng gym khu phố mọc lên rầm rộ khắp nơi. Một ví dụ điển hình là các công viên thành phố đông nghịt từ 5 rưỡi sáng với dân văn phòng chạy bộ trước giờ làm, trong khi siêu thị mở rộng cả dãy kệ riêng cho nông sản hữu cơ và thực đơn giàu thực vật.',
      },
      {
        stepLabel: '3. Wrap-up — Xu hướng tích cực lâu dài',
        en: 'Overall, treating fitness as a preventive daily habit rather than emergency medicine is one of the healthiest cultural shifts happening today.',
        vi: 'Nhìn chung, việc xem tập luyện như thói quen phòng bệnh hàng ngày thay vì đợi có bệnh mới chữa là một trong những chuyển biến văn hóa tích cực nhất hiện nay.',
      },
    ],
    highlights: [
      'From my perspective',
      'Back in the day',
      "It's a whole different story",
      'clean eating habits',
      'A prime example of this is',
      'plant-based diet',
    ],
    keywordOutline: [
      'Huge 10-year health shift in urban Vietnam',
      'Back then: enough calories · exercise only after warning',
      'Now: 5:30 AM joggers, running clubs, plant-based aisles',
      'Preventive daily lifestyle > reactive medicine',
    ],
  },
  {
    id: 'ex3-q15',
    questionNumber: 15,
    topicId: 'disc_culture_society',
    topicTitle: 'Thảo luận Q15 — Áp lực Deadline, Lối sống ít vận động & Work-Life Balance',
    category: 'Discussion Q15',
    prompt:
      'At the same time, many modern professionals suffer from high stress, tight deadlines, and sedentary lifestyles. What causes this issue in modern society, and what can companies and cities do to improve work-life balance?',
    sections: [
      {
        stepLabel: '1. Opening — Mặt trái của văn hóa kết nối 24/7',
        en: 'From my perspective, modern workplace connectivity has become a classic double-edged sword. While digital tools boost output, always-on messaging cultures force employees to meet tight deadlines at the expense of sleep, nutrition, and true work-life balance.',
        vi: 'Từ góc nhìn của tôi, sự kết nối liên tục nơi công sở hiện đại đã trở thành con dao hai lưỡi điển hình. Dù công cụ số giúp tăng năng suất, văn hóa nhắn tin trực chiến mọi lúc lại ép người lao động chạy tiến độ gấp bằng cách đánh đổi giấc ngủ, dinh dưỡng và sự cân bằng công việc với cuộc sống.',
      },
      {
        stepLabel: '2. Main — Hậu quả sức khỏe & Giải pháp từ Doanh nghiệp + Đô thị',
        en: 'On top of that, long commutes through heavy traffic leave workers exhausted and trapped in sedentary routines, raising rates of back pain and burnout across whole cities. To reverse this trend, employers need to stop rewarding late-night messages, promote flexible hybrid schedules, and offer wellness stipends or supportive team norms. Meanwhile, city planners should invest in safer walkable sidewalks and public parks so staying active feels effortless rather than a chore.',
        vi: 'Thêm vào đó, những chặng đường đi làm dài qua dòng xe kẹt cứng khiến người lao động kiệt sức và rơi vào lối sống ít vận động, đẩy cao tỷ lệ đau lưng cùng hội chứng kiệt sức khắp các đô thị. Để đảo ngược xu hướng này, doanh nghiệp cần ngừng cổ súy việc nhắn việc lúc đêm muộn, khuyến khích lịch làm việc linh hoạt và hỗ trợ chi phí thể thao cho nhân viên. Song song đó, quy hoạch đô thị nên đầu tư vỉa hè an toàn cho người đi bộ và công viên công cộng để vận động trở thành điều tự nhiên chứ không phải gánh nặng.',
      },
      {
        stepLabel: '3. Wrap-up — Cân bằng là nền tảng phát triển bền vững',
        en: 'Ultimately, healthier citizens don’t just live happier lives—they also sustain far stronger productivity in the long run.',
        vi: 'Sau cùng, công dân khỏe mạnh không chỉ sống hạnh phúc hơn—mà còn duy trì năng suất lao động bền vững hơn rất nhiều về lâu dài.',
      },
    ],
    highlights: [
      'From my perspective',
      'A double-edged sword',
      'meet tight deadlines',
      'work-life balance',
      'On top of that',
    ],
    keywordOutline: [
      '24/7 work connectivity = double-edged sword',
      'Tight deadlines + traffic -> burnout & sedentary life',
      'Employers: no late messages + hybrid + wellness perks',
      'Cities: walkable sidewalks + accessible public parks',
    ],
  },
];
