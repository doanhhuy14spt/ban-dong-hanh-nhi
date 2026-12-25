export type TrainSkyTheme =
  | "sunrise"
  | "midday_bubbles"
  | "noon_warm"
  | "sunset_lamp"
  | "starry_night";

export interface HabitWagon {
  id: string;
  order: 1 | 2 | 3 | 4;
  emoji: string;
  label: string;
  voiceover: string;
  paradoxHint: string;
}

export interface HabitTrainTrip {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  skyTheme: TrainSkyTheme;
  bgImage: string;
  voiceRate: number;
  introVoice: string;
  wagons: HabitWagon[];
}

export const HABIT_TRAIN_TRIPS: HabitTrainTrip[] = [
  {
    id: "trip-01-morning",
    order: 1,
    title: "Buổi Sáng Vui Vẻ Đến Trường",
    subtitle: "Chuyến 1 • Bình minh rực rỡ",
    skyTheme: "sunrise",
    bgImage: "/images/stories/train/train-bg-01-morning.jpg",
    voiceRate: 0.94,
    introVoice:
      "Chuyến tàu Sao Mai buổi sáng đã tới ga! Bé hãy lắp đúng 4 toa thói quen để cùng bạn đến trường thật vui nhé!",
    wagons: [
      {
        id: "t1-w1",
        order: 1,
        emoji: "🪥",
        label: "Đánh răng, rửa mặt",
        voiceover: "Đầu tiên, mình đánh răng thơm tho và rửa mặt thật tỉnh táo!",
        paradoxHint:
          "Khoan đã nào! Mình phải đánh răng rửa mặt trước cho thơm tho đã chứ!",
      },
      {
        id: "t1-w2",
        order: 2,
        emoji: "👕",
        label: "Mặc đồng phục gọn",
        voiceover: "Tiếp theo, mặc bộ đồng phục gọn gàng, chỉnh tề nè!",
        paradoxHint:
          "Hihi vẫn còn mặc đồ ngủ mà chạy đi ăn sáng hay đeo cặp là buồn cười lắm nha!",
      },
      {
        id: "t1-w3",
        order: 3,
        emoji: "🍜",
        label: "Ăn sáng ấm bụng",
        voiceover: "Ăn một bữa sáng thật ngon để có nhiều năng lượng học tập!",
        paradoxHint:
          "Bụng còn đang kêu rột rột mà đã vội đeo cặp ra cổng trường rồi kìa!",
      },
      {
        id: "t1-w4",
        order: 4,
        emoji: "🎒",
        label: "Đeo cặp tới trường",
        voiceover: "Cuối cùng, đeo ba lô xinh xắn và vẫy tay chào bố mẹ tới trường!",
        paradoxHint:
          "Ối! Chưa thay đồ ngủ khủng long mà đã đeo cặp chạy ra cổng trường là gió mát lạnh luôn đó nha!",
      },
    ],
  },
  {
    id: "trip-02-washhands",
    order: 2,
    title: "Đôi Bàn Tay Sạch Thơm",
    subtitle: "Chuyến 2 • Bong bóng xà phòng",
    skyTheme: "midday_bubbles",
    bgImage: "/images/stories/train/train-bg-02-washhands.jpg",
    voiceRate: 0.94,
    introVoice:
      "Cùng bạn Cún lắp 4 toa rửa tay sạch thơm để đánh bay vi khuẩn tinh nghịch nào!",
    wagons: [
      {
        id: "t2-w1",
        order: 1,
        emoji: "🚰",
        label: "Làm ướt hai tay",
        voiceover: "Bước 1, mở vòi nước nhẹ nhàng làm ướt cả hai bàn tay!",
        paradoxHint:
          "Tay đang khô cong mà xoa xà phòng hay lau khăn là chưa sạch đâu nha!",
      },
      {
        id: "t2-w2",
        order: 2,
        emoji: "🫧",
        label: "Xoa bọt xà phòng",
        voiceover: "Bước 2, xoa đều xà phòng tạo thật nhiều bọt trắng xinh!",
        paradoxHint:
          "Mình vừa mới mở nước chưa kịp xoa bọt xà phòng thơm mà đã tráng rồi à!",
      },
      {
        id: "t2-w3",
        order: 3,
        emoji: "💧",
        label: "Tráng sạch dưới nước",
        voiceover: "Bước 3, rửa trôi hết bọt xà phòng dưới làn nước mát!",
        paradoxHint:
          "Ối, tay vẫn còn đầy bọt xà phòng mà chưa tráng nước sạch nè!",
      },
      {
        id: "t2-w4",
        order: 4,
        emoji: "🧻",
        label: "Thấm khô bằng khăn",
        voiceover: "Bước 4, lấy khăn sạch thấm khô đôi bàn tay thơm tho!",
        paradoxHint:
          "Ơ kìa, tay còn khô cong hoặc đang đầy bọt xà phòng mà lau khăn là khăn nở đầy bong bóng đó!",
      },
    ],
  },
  {
    id: "trip-03-lunch",
    order: 3,
    title: "Giờ Ăn Trưa Bán Trú",
    subtitle: "Chuyến 3 • Nhà ăn ấm áp",
    skyTheme: "noon_warm",
    bgImage: "/images/stories/train/train-bg-03-lunch.jpg",
    voiceRate: 0.94,
    introVoice:
      "Tới giờ ăn trưa ở lớp rồi! Bé hãy xếp 4 toa tàu thói quen ăn trưa thật ngoan nhé!",
    wagons: [
      {
        id: "t3-w1",
        order: 1,
        emoji: "👣",
        label: "Xếp hàng nhận khay",
        voiceover: "Đầu tiên, xếp hàng ngay ngắn theo dấu chân để nhận khay cơm!",
        paradoxHint:
          "Mình cần xếp hàng nhận khay cơm trước đã rồi mới có đồ ăn ngon chứ!",
      },
      {
        id: "t3-w2",
        order: 2,
        emoji: "🍱",
        label: "Mời cô bạn, ăn từ tốn",
        voiceover: "Lễ phép mời cô và các bạn ăn cơm, nhai thật kỹ và từ tốn!",
        paradoxHint:
          "Chưa kịp ăn cơm đã đòi đi cất khay rồi là bụng đói meo đó nha!",
      },
      {
        id: "t3-w3",
        order: 3,
        emoji: "🍽️",
        label: "Cất khay gọn vào xe",
        voiceover: "Ăn xong, tự giác mang khay cất gọn gàng lên xe đẩy!",
        paradoxHint:
          "Hihi bụng còn chưa được ăn miếng nào mà đã mang khay đi cất mất tiêu rồi!",
      },
      {
        id: "t3-w4",
        order: 4,
        emoji: "😌",
        label: "Lau miệng, đi nghỉ trưa",
        voiceover: "Lau miệng sạch sẽ và nhẹ nhàng vào chỗ ngủ trưa thật ngoan!",
        paradoxHint:
          "Khoan đã, mình cần ăn xong và cất khay gọn gàng trước khi đi nghỉ trưa nha!",
      },
    ],
  },
  {
    id: "trip-04-packbag",
    order: 4,
    title: "Soạn Cặp Tối Hôm Trước",
    subtitle: "Chuyến 4 • Góc bàn đèn vàng",
    skyTheme: "sunset_lamp",
    bgImage: "/images/stories/train/train-bg-04-packbag.jpg",
    voiceRate: 0.94,
    introVoice:
      "Buổi tối trước khi đi ngủ, cùng bạn nhỏ soạn ba lô thật chu đáo qua 4 toa tàu nào!",
    wagons: [
      {
        id: "t4-w1",
        order: 1,
        emoji: "📅",
        label: "Xem Thời khóa biểu",
        voiceover: "Đầu tiên, nhìn Thời khóa biểu xem ngày mai học những môn gì!",
        paradoxHint:
          "Chưa xem Thời khóa biểu mà đã xếp sách là dễ mang nhầm môn lắm đó!",
      },
      {
        id: "t4-w2",
        order: 2,
        emoji: "📚",
        label: "Xếp đủ sách vở",
        voiceover: "Tiếp theo, xếp từng quyển sách, quyển vở ngay ngắn vào cặp!",
        paradoxHint:
          "Xem Thời khóa biểu xong mình phải xếp sách vở vào cặp đã chứ!",
      },
      {
        id: "t4-w3",
        order: 3,
        emoji: "✏️",
        label: "Kiểm tra hộp bút",
        voiceover: "Kiểm tra hộp bút xem có đủ bút chì, tẩy và thước kẻ chưa!",
        paradoxHint:
          "Kéo khóa cặp rồi mà quên kiểm tra hộp bút là mai vẽ bằng gì nhỉ?",
      },
      {
        id: "t4-w4",
        order: 4,
        emoji: "🎒",
        label: "Kéo khóa đặt góc bàn",
        voiceover: "Cuối cùng, kéo khóa ba lô cẩn thận và đặt gọn ở góc bàn!",
        paradoxHint:
          "Cốc cốc! Bạn Sách Vở với Hộp Bút còn đứng ngoài sân ga mà kéo khóa kín mít rồi kìa!",
      },
    ],
  },
  {
    id: "trip-05-bedtime",
    order: 5,
    title: "Giờ Đi Ngủ Đón Giấc Mơ Đẹp",
    subtitle: "Chuyến 5 • Bầu trời trăng sao",
    skyTheme: "starry_night",
    bgImage: "/images/stories/train/train-bg-05-bedtime.jpg",
    voiceRate: 0.86,
    introVoice:
      "Ông trăng lên cao rồi... Bé hãy nhẹ nhàng lắp 4 toa tàu giờ đi ngủ để đón giấc mơ đẹp nhé.",
    wagons: [
      {
        id: "t5-w1",
        order: 1,
        emoji: "🧸",
        label: "Cất gọn đồ chơi",
        voiceover: "Đầu tiên, mình đưa các bạn gấu bông về giỏ đồ chơi gọn gàng.",
        paradoxHint:
          "Bạn gấu bông vẫn đang ngồi giữa thảm đợi được cất gọn vào giỏ kìa!",
      },
      {
        id: "t5-w2",
        order: 2,
        emoji: "🌙",
        label: "Đánh răng, thay đồ ngủ",
        voiceover: "Đánh răng thật sạch và mặc bộ đồ ngủ khủng long êm ái.",
        paradoxHint:
          "Mình cần cất đồ chơi rồi đánh răng thay đồ ngủ trước khi lên giường nhé!",
      },
      {
        id: "t5-w3",
        order: 3,
        emoji: "📖",
        label: "Nghe đọc truyện ấm",
        voiceover: "Nằm trên giường êm lắng nghe một câu chuyện cổ tích dịu dàng.",
        paradoxHint:
          "Chưa kịp đánh răng thay đồ ngủ mà đã lên giường nghe truyện rồi sao?",
      },
      {
        id: "t5-w4",
        order: 4,
        emoji: "😴",
        label: "Chúc ngủ ngon, khép mắt",
        voiceover: "Chúc bố mẹ và bạn Cún ngủ ngon, rồi khép mắt đón giấc mơ đẹp.",
        paradoxHint:
          "Suỵt! Bạn Bàn Chải đang vẫy tay rủ đi đánh răng thơm tho trước khi đắp chăn kìa!",
      },
    ],
  },
];
