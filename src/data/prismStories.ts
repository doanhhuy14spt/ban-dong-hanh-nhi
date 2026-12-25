export type PrismAmbientKind = "candy" | "flower" | "rain" | "foot" | "hungry";

export interface PrismChoice {
  id: string;
  emoji: string;
  label: string;
  isCorrect: boolean;
  showInPreschool: boolean;
  gentleHint?: string;
}

export interface PrismStoryScene {
  id: string;
  order: number;
  ambientKind: PrismAmbientKind;
  quote: string;
  literalCaption: string;
  clueToast: string;
  voiceoverIntro: string;
  literalImage: string;
  realImage: string;
  choices: PrismChoice[];
}

export function isVideoAsset(src: string): boolean {
  const lower = src.toLowerCase();
  return lower.endsWith(".mp4") || lower.endsWith(".webm");
}

export const PRISM_STORIES: PrismStoryScene[] = [
  {
    id: "prism-01-candy",
    order: 1,
    ambientKind: "candy",
    quote: "Bài Toán hôm nay dễ như ăn kẹo ấy nhỉ!",
    literalCaption: "Ủa, quyển vở Toán biến thành kẹo dâu ngọt lịm thật sao?",
    clueToast:
      "Trên bàn chỉ có vở và bút chì, bạn Nam đang cười rất nhẹ nhõm!",
    voiceoverIntro:
      "Giờ học Toán, bạn Nam làm xong bài tính cộng rồi cười nói: Bài Toán hôm nay dễ như ăn kẹo ấy nhỉ! Ủa, chẳng lẽ vở Toán biến thành kẹo thật sao? Bé kéo Lăng Kính Cầu Vồng quét lên tranh để giải mã nhé!",
    literalImage: "/images/stories/prism/prism-01-candy-literal.jpg",
    realImage: "/images/stories/prism/prism-01-candy-real.jpg",
    choices: [
      {
        id: "p1-correct",
        emoji: "💡",
        label: "Bài Toán dễ hiểu, làm xong thật nhanh!",
        isCorrect: true,
        showInPreschool: true,
      },
      {
        id: "p1-literal",
        emoji: "🍬",
        label: "Xé giấy vở Toán bỏ vào miệng nhai thử",
        isCorrect: false,
        showInPreschool: true,
        gentleHint:
          "Hihi giấy vở không ăn được đâu! Nhìn qua lăng kính kìa, bạn Nam vừa làm bài xong nhanh lắm!",
      },
      {
        id: "p1-distract",
        emoji: "🎒",
        label: "Bạn Nam lén giấu túi kẹo trong ngăn bàn",
        isCorrect: false,
        showInPreschool: false,
        gentleHint:
          "Ngăn bàn không có kẹo đâu, bạn ấy chỉ ví von bài Toán dễ làm như lúc ăn kẹo thôi!",
      },
    ],
  },
  {
    id: "prism-02-flower",
    order: 2,
    ambientKind: "flower",
    quote: "Sáng nay nhìn mặt con tươi như hoa mùa xuân thế!",
    literalCaption: "Ơ kìa, trên má bé có mọc cánh hoa hồng thật không nhỉ?",
    clueToast: "Ánh mắt cô trìu mến xoa đầu khen nụ cười của bé!",
    voiceoverIntro:
      "Buổi sáng bé mỉm cười chào cô giáo. Cô hiền hậu khen: Sáng nay nhìn mặt con tươi như hoa mùa xuân thế! Có phải má bé mọc cánh hoa thật không? Mình chiếu lăng kính xem nào!",
    literalImage: "/images/stories/prism/prism-02-flower-literal.jpg",
    realImage: "/images/stories/prism/prism-02-flower-real.jpg",
    choices: [
      {
        id: "p2-correct",
        emoji: "🌞",
        label: "Cô khen nụ cười bé rạng rỡ, vui tươi!",
        isCorrect: true,
        showInPreschool: true,
      },
      {
        id: "p2-literal",
        emoji: "🪞",
        label: "Lo lắng chạy đi soi gương tìm cánh hoa",
        isCorrect: false,
        showInPreschool: true,
        gentleHint:
          "Trên má không mọc hoa thật đâu! Cô đang khen nụ cười của bé xinh tươi như hoa đấy!",
      },
      {
        id: "p2-distract",
        emoji: "🚰",
        label: "Tưởng mặt dính phấn hoa bẩn cần đi rửa",
        isCorrect: false,
        showInPreschool: false,
        gentleHint:
          "Mặt bé sạch tinh và đáng yêu lắm, đó là lời khen ấm áp của cô giáo nha!",
      },
    ],
  },
  {
    id: "prism-03-rain",
    order: 3,
    ambientKind: "rain",
    quote: "Mưa rào to thế này chắc trôi cả cái sân mất thôi!",
    literalCaption: "Ối, sân gạch biến thành chiếc thuyền bồng bềnh rồi sao?",
    clueToast: "Bác Ba vẫn ngồi uống trà thư thái, giọng nói đùa vui vẻ!",
    voiceoverIntro:
      "Nhìn mưa mùa hạ rơi ào ào ngoài hiên, Bác Ba mỉm cười nói: Mưa rào to thế này chắc trôi cả cái sân mất thôi! Cái sân gạch có biến thành thuyền trôi đi thật không nhỉ? Bé quét lăng kính kiểm tra nhé!",
    literalImage: "/images/stories/prism/prism-03-rain-literal.jpg",
    realImage: "/images/stories/prism/prism-03-rain-real.jpg",
    choices: [
      {
        id: "p3-correct",
        emoji: "🌧️",
        label: "Cơn mưa hôm nay rất to và nhiều nước!",
        isCorrect: true,
        showInPreschool: true,
      },
      {
        id: "p3-literal",
        emoji: "🏃",
        label: "Hoảng hốt chạy ra giữ gạch kẻo sân trôi",
        isCorrect: false,
        showInPreschool: true,
        gentleHint:
          "Sân gạch vẫn nằm yên chắc chắn lắm! Bác Ba chỉ nói phóng đại vui vì mưa quá to thôi!",
      },
      {
        id: "p3-distract",
        emoji: "😠",
        label: "Giận Bác Ba vì nghĩ bác nói sai sự thật",
        isCorrect: false,
        showInPreschool: false,
        gentleHint:
          "Bác Ba đang mỉm cười cảm thán vui vẻ thôi chứ không nói dối đâu nè!",
      },
    ],
  },
  {
    id: "prism-04-foot",
    order: 4,
    ambientKind: "foot",
    quote: "Chà, cái chân tớ hôm nay ngủ quên mất rồi!",
    literalCaption: "Chiếc giày đang đắp chăn ngủ khò khò với bong bóng kìa!",
    clueToast: "Bạn Tuấn cười hiền hòa nhặt cầu lên chuẩn bị đá lượt mới!",
    voiceoverIntro:
      "Giờ ra chơi đá cầu, bạn Tuấn lỡ đỡ hụt quả cầu rồi gãi đầu cười nói: Chà, cái chân tớ hôm nay ngủ quên mất rồi! Ủa, chiếc giày của bạn ấy đắp chăn ngủ khò khò thật hả? Chiếu lăng kính giải mã ngay!",
    literalImage: "/images/stories/prism/prism-04-foot-literal.jpg",
    realImage: "/images/stories/prism/prism-04-foot-real.jpg",
    choices: [
      {
        id: "p4-correct",
        emoji: "😄",
        label: "Bạn nói đùa vui vì chân phản xạ hơi chậm!",
        isCorrect: true,
        showInPreschool: true,
      },
      {
        id: "p4-literal",
        emoji: "📢",
        label: "Cúi sát xuống giày gọi to đánh thức chân dậy",
        isCorrect: false,
        showInPreschool: true,
        gentleHint:
          "Bàn chân không ngủ thật đâu! Bạn Tuấn nói đùa cho đỡ ngại khi lỡ đá hụt cầu thôi!",
      },
      {
        id: "p4-distract",
        emoji: "🏥",
        label: "Lo lắng đưa bạn xuống phòng Y tế khám bệnh ngủ",
        isCorrect: false,
        showInPreschool: false,
        gentleHint:
          "Chân bạn Tuấn vẫn khỏe re và đang nhặt cầu chơi tiếp kìa!",
      },
    ],
  },
  {
    id: "prism-05-hungry",
    order: 5,
    ambientKind: "hungry",
    quote: "Học xong giờ Thể dục bụng tớ đói meo rồi!",
    literalCaption: "Có chú mèo cam đang nằm kêu meo meo trong bụng bạn ấy à?",
    clueToast:
      "Bạn Khoa xoa bụng và háo hức ngửi mùi cơm trưa thơm phức!",
    voiceoverIntro:
      "Hết giờ Thể dục, bạn Khoa xoa bụng đi về nhà ăn và nói: Bụng tớ đói meo rồi! Có phải trong bụng bạn Khoa có chú mèo con đang kêu meo meo không? Bé dùng lăng kính soi thử nhé!",
    literalImage: "/images/stories/prism/prism-05-hungry-literal.jpg",
    realImage: "/images/stories/prism/prism-05-hungry-real.jpg",
    choices: [
      {
        id: "p5-correct",
        emoji: "🍱",
        label: "Bụng bạn đang rất đói, mong tới giờ ăn trưa!",
        isCorrect: true,
        showInPreschool: true,
      },
      {
        id: "p5-literal",
        emoji: "👂",
        label: "Áp tai vào bụng bạn nghe tiếng mèo con kêu",
        isCorrect: false,
        showInPreschool: true,
        gentleHint:
          "Không có chú mèo nào trong bụng đâu! Từ 'đói meo' nghĩa là bụng đang rất đói đấy!",
      },
      {
        id: "p5-distract",
        emoji: "🐟",
        label: "Đi tìm cá khô cho bạn vì tưởng bạn hóa mèo",
        isCorrect: false,
        showInPreschool: false,
        gentleHint:
          "Hihi bạn Khoa đang thèm suất cơm trưa thơm phức ở nhà ăn cơ!",
      },
    ],
  },
];
