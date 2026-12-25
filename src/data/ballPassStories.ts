export type AgeMode = "preschool" | "primary";
export type BallSkillTag = "Mở lời" | "Nối mạch" | "Đồng cảm" | "Hỏi ngược lại";
export type ChoiceKind = "on_topic" | "off_topic" | "too_short";

export interface BallPassChoice {
  id: string;
  text: string;
  emoji: string;
  kind: ChoiceKind;
  showInPreschool: boolean;
  bushHint?: string;
  gentleHint?: string;
}

export interface BallPassTurn {
  turnNumber: 1 | 2 | 3 | 4;
  skillTag: BallSkillTag;
  puppyLine: string;
  choices: BallPassChoice[];
}

export interface BallPassTopic {
  id: string;
  title: string;
  subtitle: string;
  iconSrc: string;
  fallbackEmoji: string;
  accentColor: string;
  badgeBg: string;
  turns: BallPassTurn[];
}

export interface ParentChildTopicCard {
  id: string;
  emoji: string;
  topicTitle: string;
  parentPrompt: string;
  kidPrompt: string;
}

export const BALL_PASS_TOPICS: BallPassTopic[] = [
  {
    id: "food",
    title: "Bữa Trưa Ngon Lành",
    subtitle: "Kể về món ăn yêu thích và chia sẻ cùng bạn Cún",
    iconSrc: "/images/stories/ball/topic-food.png",
    fallbackEmoji: "🍕",
    accentColor: "#FB923C",
    badgeBg: "#FFF7ED",
    turns: [
      {
        turnNumber: 1,
        skillTag: "Mở lời",
        puppyLine:
          "Gâu gâu! Bụng tớ kêu rột rột rồi. Hôm nay tớ thèm ăn pizza phô mai lắm! Còn cậu thích ăn món gì nhất?",
        choices: [
          {
            id: "food-t1-on",
            text: "Tớ thích ăn mì Ý và dâu tây ngọt lắm!",
            emoji: "🍝🍓",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "food-t1-off",
            text: "Chiếc xe đạp của tớ màu xanh dương!",
            emoji: "🚲",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Ối, bóng lăn sang bụi hoa mất rồi! Xe đạp màu xanh đẹp lắm, nhưng mình kể về món ăn cậu thích trước nhé!",
          },
          {
            id: "food-t1-short",
            text: "Không biết đâu!",
            emoji: "🙅",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Cậu thử nghĩ xem món nào ăn vào thấy ngon nhất rồi kể cho tớ nghe nha!",
          },
        ],
      },
      {
        turnNumber: 2,
        skillTag: "Nối mạch",
        puppyLine:
          "Oa, mì Ý và dâu tây nghe hấp dẫn quá đi! Cậu thích ăn dâu tây chấm sữa hay làm sinh tố?",
        choices: [
          {
            id: "food-t2-on",
            text: "Tớ thích uống sinh tố dâu mát lạnh luôn!",
            emoji: "🥤",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "food-t2-off",
            text: "Con mèo nhà tớ biết trèo cây cao lắm!",
            emoji: "🐱",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Quả bóng lại ghé thăm bụi hoa rồi! Lát nữa mình kể chuyện mèo sau, giờ chọn cách ăn dâu tây trước nha!",
          },
          {
            id: "food-t2-short",
            text: "Tớ không muốn nói nữa.",
            emoji: "😶",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Bóng đang đợi ở chân cậu nè! Kể cho tớ biết cậu thích chấm sữa hay uống sinh tố nhé!",
          },
        ],
      },
      {
        turnNumber: 3,
        skillTag: "Đồng cảm",
        puppyLine:
          "Tuyệt vời! Tớ thì hơi sợ ăn ớt cay, ăn vào là tớ phải uống cả cốc nước to luôn á!",
        choices: [
          {
            id: "food-t3-on",
            text: "Hihi, tớ cũng thấy ớt cay lắm, uống nước là đỡ ngay!",
            emoji: "💧",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "food-t3-off",
            text: "Trời hôm nay có nhiều mây trắng quá!",
            emoji: "☁️",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng bay lạc lên đám mây mất rồi! Mình chuyền bóng chia sẻ với bạn Cún về vị cay trước nhé!",
          },
          {
            id: "food-t3-short",
            text: "Mặc kệ cậu chứ!",
            emoji: "🙈",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Bạn Cún đang kể chuyện thật lòng đó, mình nói một câu ấm áp chia sẻ với bạn nhé!",
          },
        ],
      },
      {
        turnNumber: 4,
        skillTag: "Hỏi ngược lại",
        puppyLine:
          "Nói chuyện đồ ăn vui quá! Cuối tuần này nhà tớ định làm một bữa tiệc nhỏ đó.",
        choices: [
          {
            id: "food-t4-on",
            text: "Thích quá! Nhà cậu định làm những món gì thế?",
            emoji: "🎉",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "food-t4-off",
            text: "Tớ có bộ xếp hình khủng long mới!",
            emoji: "🦕",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng lăn vào bụi hoa kìa! Cậu thử hỏi thăm về bữa tiệc nhà Cún để câu chuyện vui tiếp nhé!",
          },
          {
            id: "food-t4-short",
            text: "Thế à, hết chuyện rồi.",
            emoji: "👋",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Chỉ còn một cú chuyền cuối thôi! Cậu hỏi thăm bữa tiệc nhà Cún để bóng biến thành Siêu Sao nha!",
          },
        ],
      },
    ],
  },
  {
    id: "play",
    title: "Giờ Ra Chơi Vui Nhộn",
    subtitle: "Cùng bạn Cún kể chuyện trò chơi ngoài sân trường",
    iconSrc: "/images/stories/ball/topic-play.png",
    fallbackEmoji: "🛝",
    accentColor: "#2DD4BF",
    badgeBg: "#F0FDFA",
    turns: [
      {
        turnNumber: 1,
        skillTag: "Mở lời",
        puppyLine:
          "Tùng tùng! Giờ ra chơi đến rồi! Tớ thích nhất là chơi cầu trượt ngoài sân. Còn cậu thích chơi trò gì nhất?",
        choices: [
          {
            id: "play-t1-on",
            text: "Tớ thích chơi trốn tìm cùng các bạn lắm!",
            emoji: "🙈",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "play-t1-off",
            text: "Tối qua tớ ăn canh bí đỏ!",
            emoji: "🥣",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Ối, bóng lăn vào bụi hoa rồi! Canh bí đỏ ngon lắm, nhưng giờ mình kể về trò chơi ở sân trường trước nhé!",
          },
          {
            id: "play-t1-short",
            text: "Chẳng thích gì cả.",
            emoji: "😐",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Cậu thử chọn một trò chơi vui mà cậu hay chơi với bạn bè để kể cho Cún nghe nha!",
          },
        ],
      },
      {
        turnNumber: 2,
        skillTag: "Nối mạch",
        puppyLine:
          "Trốn tìm hồi hộp cực kỳ luôn! Khi chơi trốn tìm, cậu hay trốn ở chỗ nào bí mật nhất?",
        choices: [
          {
            id: "play-t2-on",
            text: "Tớ hay núp sau gốc cây to ở góc sân trường!",
            emoji: "🌳",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "play-t2-off",
            text: "Cặp sách của tớ có hình siêu nhân!",
            emoji: "🎒",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng lại chạy vào bụi hoa mất rồi! Mình giữ đúng mạch chuyện trốn tìm và kể chỗ trốn bí mật nhé!",
          },
          {
            id: "play-t2-short",
            text: "Bí mật, không nói!",
            emoji: "🤫",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Bật mí nhỏ cho bạn Cún thôi nào, bạn ấy hứa không mách ai đâu!",
          },
        ],
      },
      {
        turnNumber: 3,
        skillTag: "Đồng cảm",
        puppyLine:
          "Hihi chỗ đó khó tìm thật! Hôm qua tớ chạy nhanh quá nên hơi vấp nhẹ một xíu, may mà có bạn đỡ dậy.",
        choices: [
          {
            id: "play-t3-on",
            text: "Ôi cậu có bị đau chân không? Có bạn đỡ dậy thật ấm áp!",
            emoji: "🩹",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "play-t3-off",
            text: "Con cá vàng bơi trong bể đẹp ghê!",
            emoji: "🐠",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Quả bóng lạc sang bụi hoa rồi! Bạn Cún vừa kể bị vấp ngã, mình hỏi thăm bạn một câu ấm áp nhé!",
          },
          {
            id: "play-t3-short",
            text: "Ai bảo cậu chạy nhanh.",
            emoji: "🙄",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Mình thử nói một câu quan tâm dịu dàng để bạn Cún thấy vui hơn nhé!",
          },
        ],
      },
      {
        turnNumber: 4,
        skillTag: "Hỏi ngược lại",
        puppyLine:
          "Tớ hết đau ngay rồi, cảm ơn cậu hỏi thăm nha! Sắp vào lớp rồi đó.",
        choices: [
          {
            id: "play-t4-on",
            text: "Hôm nay tan học cậu có muốn chơi cầu trượt cùng tớ không?",
            emoji: "🛝",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "play-t4-off",
            text: "Mẹ tớ mới mua đôi giày màu đỏ!",
            emoji: "👟",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng chạm bụi hoa rồi! Cậu thử rủ bạn Cún chơi cùng lúc tan học để kết thúc thật vui nhé!",
          },
          {
            id: "play-t4-short",
            text: "Ừ, đi vào lớp đi.",
            emoji: "🏫",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Cú chuyền cuối nè! Cậu hãy hỏi rủ Cún chơi cầu trượt để mở khóa Bóng Siêu Sao nhé!",
          },
        ],
      },
    ],
  },
  {
    id: "pet",
    title: "Thế Giới Thú Cưng",
    subtitle: "Trò chuyện về các bạn động vật dễ thương",
    iconSrc: "/images/stories/ball/topic-pet.png",
    fallbackEmoji: "🐰",
    accentColor: "#A78BFA",
    badgeBg: "#F5F3FF",
    turns: [
      {
        turnNumber: 1,
        skillTag: "Mở lời",
        puppyLine:
          "Gâu gâu! Cậu có thích các bạn thú cưng lông xù không? Cậu thích con vật nào nhất?",
        choices: [
          {
            id: "pet-t1-on",
            text: "Tớ thích bạn Thỏ Trắng tai dài dễ thương lắm!",
            emoji: "🐰",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "pet-t1-off",
            text: "Hôm nay trời nắng ấm áp ghê!",
            emoji: "☀️",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Ối, bóng lăn vào bụi hoa rồi! Mình đang nói về thú cưng nè, cậu kể tên bạn thú cưng cậu thích nhé!",
          },
          {
            id: "pet-t1-short",
            text: "Không biết.",
            emoji: "🤷",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Thỏ, mèo, hay cún con đều đáng yêu lắm! Cậu chọn một bạn để kể cho Cún nghe nha!",
          },
        ],
      },
      {
        turnNumber: 2,
        skillTag: "Nối mạch",
        puppyLine:
          "Bạn Thỏ Trắng đáng yêu thật đấy! Theo cậu thì bạn Thỏ thích ăn món gì nhất nhỉ?",
        choices: [
          {
            id: "pet-t2-on",
            text: "Bạn Thỏ mê nhất là cà rốt giòn và rau xanh!",
            emoji: "🥕",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "pet-t2-off",
            text: "Tớ biết vẽ hình chiếc ô tô tải!",
            emoji: "🚚",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Quả bóng lạc sang bụi hoa mất rồi! Mình trả lời xem bạn Thỏ thích ăn gì để nối tiếp câu chuyện nha!",
          },
          {
            id: "pet-t2-short",
            text: "Ăn gì cũng được.",
            emoji: "🍽️",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Gợi ý nhỏ nè: bạn Thỏ rất thích củ màu cam giòn rụm đó!",
          },
        ],
      },
      {
        turnNumber: 3,
        skillTag: "Đồng cảm",
        puppyLine:
          "Đúng rồi! Mỗi khi tớ được vuốt ve nhẹ nhàng sau tai là tớ thấy êm ái và vui lắm luôn.",
        choices: [
          {
            id: "pet-t3-on",
            text: "Tớ cũng luôn nhẹ tay vuốt ve để các bạn thú cưng thấy an tâm!",
            emoji: "💛",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "pet-t3-off",
            text: "Đồng hồ treo tường đang kêu tích tắc!",
            emoji: "⏰",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng chạm bụi hoa rồi! Cậu hãy chia sẻ cảm giác dịu dàng khi chăm sóc thú cưng cùng bạn Cún nhé!",
          },
          {
            id: "pet-t3-short",
            text: "Kệ cậu chứ.",
            emoji: "🙊",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Cún thích được khen và lắng nghe lắm, mình chọn câu nói ấm áp hơn nhé!",
          },
        ],
      },
      {
        turnNumber: 4,
        skillTag: "Hỏi ngược lại",
        puppyLine:
          "Cậu đúng là người bạn dịu dàng của động vật! Tớ rất thích chơi cùng cậu.",
        choices: [
          {
            id: "pet-t4-on",
            text: "Cún ơi, lúc rảnh cậu thích chơi trò gì với bạn bè nhất?",
            emoji: "🎾",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "pet-t4-off",
            text: "Quả bóng bay màu tím bay cao quá!",
            emoji: "🎈",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng lăn vào bụi hoa kìa! Cậu hỏi thăm sở thích của bạn Cún để hoàn thành 4 lượt chuyền bóng nhé!",
          },
          {
            id: "pet-t4-short",
            text: "Ừ, xong rồi.",
            emoji: "✋",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Hỏi ngược lại bạn Cún một câu nữa là bóng Siêu Sao sẽ tỏa sáng ngay!",
          },
        ],
      },
    ],
  },
  {
    id: "trip",
    title: "Chuyến Đi Cuối Tuần",
    subtitle: "Lên kế hoạch đi chơi và chia sẻ cảm xúc cùng nhau",
    iconSrc: "/images/stories/ball/topic-trip.png",
    fallbackEmoji: "🏖️",
    accentColor: "#38BDF8",
    badgeBg: "#F0F9FF",
    turns: [
      {
        turnNumber: 1,
        skillTag: "Mở lời",
        puppyLine:
          "Cuối tuần này nắng đẹp lắm! Nếu được đi chơi xa, cậu muốn đi đâu nhất?",
        choices: [
          {
            id: "trip-t1-on",
            text: "Tớ muốn đi biển xây lâu đài cát thật to!",
            emoji: "🏖️",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "trip-t1-off",
            text: "Bút chì của tớ vừa gọt nhọn xong!",
            emoji: "✏️",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Ối, bóng lăn sang bụi hoa rồi! Mình đang bàn chuyện đi chơi cuối tuần nè, cậu muốn đi đâu nhất?",
          },
          {
            id: "trip-t1-short",
            text: "Ở nhà thôi.",
            emoji: "🏠",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Cậu thử tưởng tượng một nơi thật vui như bãi biển hay công viên xem nào!",
          },
        ],
      },
      {
        turnNumber: 2,
        skillTag: "Nối mạch",
        puppyLine:
          "Đi biển thích mê! Cậu nhớ phải mang theo món đồ gì để khỏi bị nắng và chơi vui hơn nào?",
        choices: [
          {
            id: "trip-t2-on",
            text: "Tớ sẽ mang mũ rộng vành, kính mát và xô xẻng!",
            emoji: "🕶️🪣",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "trip-t2-off",
            text: "Tớ đang mặc áo thun màu vàng!",
            emoji: "👕",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng lại ghé bụi hoa rồi! Mình kể tên đồ dùng mang theo đi biển để bạn Cún học hỏi cùng nhé!",
          },
          {
            id: "trip-t2-short",
            text: "Không cần mang gì.",
            emoji: "🎒",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Mang theo mũ và xô xẻng xây lâu đài cát sẽ vui hơn nhiều đó, cậu thử chọn lại nha!",
          },
        ],
      },
      {
        turnNumber: 3,
        skillTag: "Đồng cảm",
        puppyLine:
          "Chuẩn bị chu đáo quá! Tớ hơi hồi hộp một xíu khi thấy sóng biển vỗ vào chân, nhưng quen rồi thì mát cực!",
        choices: [
          {
            id: "trip-t3-on",
            text: "Đừng lo, mình nắm tay nhau đi sát mép nước cho an toàn nhé!",
            emoji: "🤝🌊",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "trip-t3-off",
            text: "Cái bàn học này làm bằng gỗ nâu!",
            emoji: "🪑",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng lạc sang bụi hoa mất rồi! Bạn Cún đang hơi hồi hộp với sóng biển, mình cổ vũ bạn nhé!",
          },
          {
            id: "trip-t3-short",
            text: "Sóng nhỏ xíu mà cũng sợ.",
            emoji: "🌊",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Khi bạn hơi hồi hộp, một lời động viên ấm áp sẽ giúp bạn dũng cảm hơn đấy!",
          },
        ],
      },
      {
        turnNumber: 4,
        skillTag: "Hỏi ngược lại",
        puppyLine:
          "Nghe cậu nói tớ thấy tự tin hẳn lên rồi! Chắc chắn chuyến đi sẽ vui lắm.",
        choices: [
          {
            id: "trip-t4-on",
            text: "Cuối tuần này cậu muốn cùng tớ xây lâu đài cát khổng lồ không?",
            emoji: "🏰",
            kind: "on_topic",
            showInPreschool: true,
          },
          {
            id: "trip-t4-off",
            text: "Tớ có năm cái kẹo mút!",
            emoji: "🍭",
            kind: "off_topic",
            showInPreschool: true,
            bushHint:
              "Bóng chạm bụi hoa rồi! Cậu thử rủ Cún cùng xây lâu đài cát ở lượt chuyền cuối nhé!",
          },
          {
            id: "trip-t4-short",
            text: "Thôi tạm biệt.",
            emoji: "👋",
            kind: "too_short",
            showInPreschool: false,
            gentleHint:
              "Chỉ 1 câu rủ bạn nữa thôi là bóng biến thành Siêu Sao rực rỡ rồi!",
          },
        ],
      },
    ],
  },
];

export const PARENT_CHILD_TOPIC_CARDS: ParentChildTopicCard[] = [
  {
    id: "pc-1",
    emoji: "🍕",
    topicTitle: "Món ăn yêu thích",
    parentPrompt: "Hôm nay con thích ăn món gì nhất và vì sao món đó ngon?",
    kidPrompt: "Bố/Mẹ ơi, hồi nhỏ Bố/Mẹ thích ăn món gì nhất ạ?",
  },
  {
    id: "pc-2",
    emoji: "🏫",
    topicTitle: "Điều vui nhất hôm nay ở lớp",
    parentPrompt: "Hôm nay ở lớp có điều gì làm con cười vui nhất kể bố/mẹ nghe với!",
    kidPrompt: "Hôm nay đi làm Bố/Mẹ có chuyện gì vui không ạ?",
  },
  {
    id: "pc-3",
    emoji: "🦸",
    topicTitle: "Siêu năng lực mơ ước",
    parentPrompt: "Nếu có một siêu năng lực kỳ diệu, con muốn làm được điều gì?",
    kidPrompt: "Nếu Bố/Mẹ có phép thuật, Bố/Mẹ muốn biến ra gì ạ?",
  },
  {
    id: "pc-4",
    emoji: "🐶",
    topicTitle: "Con vật muốn nuôi",
    parentPrompt: "Nếu nhà mình nuôi một bạn thú cưng, con muốn chăm sóc bạn nào?",
    kidPrompt: "Bố/Mẹ thích bạn cún hay bạn mèo hơn ạ?",
  },
  {
    id: "pc-5",
    emoji: "🏖️",
    topicTitle: "Chuyến đi cuối tuần",
    parentPrompt: "Cuối tuần này con muốn cả nhà mình cùng đi đâu chơi nhất?",
    kidPrompt: "Đi chơi thì mình mang theo món đồ gì vui nhất ạ?",
  },
  {
    id: "pc-6",
    emoji: "⚽",
    topicTitle: "Trò chơi thích nhất",
    parentPrompt: "Con thích chơi trò gì nhất cùng các bạn hoặc cùng bố mẹ?",
    kidPrompt: "Tối nay Bố/Mẹ chơi trò đó cùng con nhé?",
  },
  {
    id: "pc-7",
    emoji: "🎵",
    topicTitle: "Bài hát yêu thích",
    parentPrompt: "Dạo này con thích hát theo bài hát nào nhất, hát một đoạn nghe thử nào!",
    kidPrompt: "Bố/Mẹ thích nghe bài hát nào nhất ạ?",
  },
  {
    id: "pc-8",
    emoji: "🤝",
    topicTitle: "Người bạn thân ở lớp",
    parentPrompt: "Bạn thân của con ở lớp tên là gì và hai bạn hay chơi gì với nhau?",
    kidPrompt: "Hồi nhỏ bạn thân của Bố/Mẹ tên là gì ạ?",
  },
  {
    id: "pc-9",
    emoji: "🌈",
    topicTitle: "Màu sắc yêu thích",
    parentPrompt: "Con thích màu sắc nào nhất? Màu đó giống đồ vật gì xung quanh mình?",
    kidPrompt: "Bố/Mẹ thích màu gì nhất ạ?",
  },
  {
    id: "pc-10",
    emoji: "🎁",
    topicTitle: "Món quà mơ ước",
    parentPrompt: "Nếu nhận được một hộp quà bí mật, con mong bên trong có gì?",
    kidPrompt: "Bố/Mẹ thích được tặng món quà gì nhất ạ?",
  },
  {
    id: "pc-11",
    emoji: "☀️",
    topicTitle: "Mùa trong năm",
    parentPrompt: "Con thích trời nắng mùa hè, gió mát mùa thu hay trời se lạnh mùa đông?",
    kidPrompt: "Bố/Mẹ thích mùa nào nhất trong năm ạ?",
  },
  {
    id: "pc-12",
    emoji: "📖",
    topicTitle: "Cuốn truyện yêu thích",
    parentPrompt: "Trong các câu chuyện con từng đọc, con nhớ nhất nhân vật nào?",
    kidPrompt: "Tối nay Bố/Mẹ đọc cho con nghe một câu chuyện nhé?",
  },
];
