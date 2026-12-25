import type {
  AgeGroup,
  RoutineSequenceTask,
  RoutineStepCard,
} from "@/types";

export const ROUTINE_SEQUENCE_TASKS: RoutineSequenceTask[] = [
  {
    id: "routine-1-morning",
    title: "Buổi Sáng Vui Vẻ Chuẩn Bị Đến Trường",
    contextPrompt:
      "Mặt trời lên rồi! Bé hãy xếp các toa tàu theo đúng thứ tự buổi sáng để mình đến lớp thật đúng giờ và thoải mái nhé!",
    illustrationKey: "home_living",
    steps: [
      {
        stepId: "m1",
        orderNumber: 1,
        title: "Đánh răng và rửa mặt mát lành",
        emoji: "🪥",
        whyItHelps: "Giúp miệng thơm tho và bé tỉnh táo đón ngày mới!",
        includeForYoungest: true,
      },
      {
        stepId: "m2",
        orderNumber: 2,
        title: "Mặc quần áo đồng phục gọn gàng",
        emoji: "👕",
        whyItHelps: "Quần áo sạch đẹp giúp bé tự tin bước vào lớp học.",
        includeForYoungest: true,
      },
      {
        stepId: "m3",
        orderNumber: 3,
        title: "Ăn bữa sáng ấm bụng cùng gia đình",
        emoji: "🍜",
        whyItHelps: "Nạp đầy năng lượng để bé học và chơi suốt buổi sáng.",
        includeForYoungest: false,
      },
      {
        stepId: "m4",
        orderNumber: 4,
        title: "Đeo cặp sách, đi giày và chào bố mẹ tới trường",
        emoji: "🎒",
        whyItHelps: "Kiểm tra đủ đồ dùng và khởi hành an toàn, vui vẻ!",
        includeForYoungest: true,
      },
    ],
  },
  {
    id: "routine-2-handwash",
    title: "Đôi Bàn Tay Sạch Thơm Trước Giờ Ăn",
    contextPrompt:
      "Sắp đến giờ ăn trưa rồi, bé hãy giúp Đoàn Tàu Sao Mai xếp đúng các bước rửa tay sạch khuẩn nhé!",
    illustrationKey: "canteen",
    steps: [
      {
        stepId: "h1",
        orderNumber: 1,
        title: "Làm ướt hai bàn tay dưới vòi nước mát",
        emoji: "🚰",
        whyItHelps: "Nước giúp xà phòng dễ tạo bọt mềm mại trên tay.",
        includeForYoungest: true,
      },
      {
        stepId: "h2",
        orderNumber: 2,
        title: "Xoa đều bọt xà phòng vào lòng bàn tay và kẽ ngón tay",
        emoji: "🫧",
        whyItHelps: "Bọt xà phòng cuốn trôi bụi bẩn sau giờ chơi xếp gỗ.",
        includeForYoungest: true,
      },
      {
        stepId: "h3",
        orderNumber: 3,
        title: "Tráng sạch hết bọt dưới làn nước trong",
        emoji: "💧",
        whyItHelps: "Đôi tay sạch bong không còn trơn bọt xà phòng.",
        includeForYoungest: false,
      },
      {
        stepId: "h4",
        orderNumber: 4,
        title: "Thấm khô tay nhẹ nhàng bằng khăn sạch",
        emoji: "🧻",
        whyItHelps: "Tay khô ráo giúp bé cầm thìa và khay cơm thật chắc chắn!",
        includeForYoungest: true,
      },
    ],
  },
  {
    id: "routine-3-lunch",
    title: "Giờ Ăn Trưa Bán Trú Ngăn Nắp",
    contextPrompt:
      "Ở nhà ăn của trường, các bạn nhỏ thực hiện lần lượt những bước nào để bữa trưa thật bình yên nhỉ?",
    illustrationKey: "canteen",
    steps: [
      {
        stepId: "l1",
        orderNumber: 1,
        title: "Đứng đúng vạch dấu chân xếp hàng nhận khay cơm",
        emoji: "👣",
        whyItHelps: "Giữ trật tự và an toàn khi bưng canh ấm.",
        includeForYoungest: true,
      },
      {
        stepId: "l2",
        orderNumber: 2,
        title: "Ngồi vào bàn, mời cô và các bạn rồi ăn từ tốn",
        emoji: "🍱",
        whyItHelps: "Ăn chậm nhai kỹ giúp bụng bé tiêu hóa thật khỏe.",
        includeForYoungest: true,
      },
      {
        stepId: "l3",
        orderNumber: 3,
        title: "Đặt khay và thìa đã dùng gọn vào xe thu dọn",
        emoji: "🍽️",
        whyItHelps: "Phụ giúp các cô cấp dưỡng giữ nhà ăn sạch tinh tươm.",
        includeForYoungest: true,
      },
      {
        stepId: "l4",
        orderNumber: 4,
        title: "Uống nước, lau miệng sạch và về phòng nghỉ trưa êm ái",
        emoji: "😌",
        whyItHelps: "Giấc nghỉ trưa giúp đôi mắt và cơ thể bé hồi sức!",
        includeForYoungest: false,
      },
    ],
  },
  {
    id: "routine-4-schoolbag",
    title: "Soạn Cặp Sách Tối Hôm Trước",
    contextPrompt:
      "Chuẩn bị cặp sách từ tối hôm trước giúp sáng mai bé không bao giờ lo quên vở. Mình xếp các toa tàu theo thứ tự nào?",
    illustrationKey: "classroom",
    steps: [
      {
        stepId: "b1",
        orderNumber: 1,
        title: "Mở tờ Thời khóa biểu xem ngày mai có những môn học gì",
        emoji: "📅",
        whyItHelps: "Biết trước các môn học giúp mình chọn đúng sách vở.",
        includeForYoungest: true,
      },
      {
        stepId: "b2",
        orderNumber: 2,
        title: "Xếp đủ sách giáo khoa và vở ghi của ngày mai vào ngăn lớn",
        emoji: "📚",
        whyItHelps: "Sách vở phẳng phiu, không bị quăn góc.",
        includeForYoungest: true,
      },
      {
        stepId: "b3",
        orderNumber: 3,
        title: "Kiểm tra bút chì, thước kẻ, tẩy trong hộp bút nhỏ",
        emoji: "✏️",
        whyItHelps: "Sẵn sàng dụng cụ để viết và vẽ thật đẹp ở lớp.",
        includeForYoungest: false,
      },
      {
        stepId: "b4",
        orderNumber: 4,
        title: "Kéo khóa cặp gọn gàng và đặt ngay ngắn ở góc bàn học",
        emoji: "🎒",
        whyItHelps: "Sáng mai thức dậy là chiếc cặp thân quen đã chờ sẵn rồi!",
        includeForYoungest: true,
      },
    ],
  },
  {
    id: "routine-5-bedtime",
    title: "Giờ Đi Ngủ Bình Yên Đón Giấc Mơ Đẹp",
    contextPrompt:
      "Trời tối dịu dàng rồi, bé hãy xếp đoàn tàu thói quen buổi tối để có giấc ngủ thật ngon nhé!",
    illustrationKey: "home_living",
    steps: [
      {
        stepId: "s1",
        orderNumber: 1,
        title: "Cất đồ chơi vào giỏ và chào tạm biệt góc học tập",
        emoji: "🧸",
        whyItHelps: "Căn phòng gọn gàng giúp tâm trí bé thư thái.",
        includeForYoungest: true,
      },
      {
        stepId: "s2",
        orderNumber: 2,
        title: "Vệ sinh cá nhân, đánh răng sạch và thay bộ đồ ngủ mềm mại",
        emoji: "🌙",
        whyItHelps: "Chất vải mềm không cộm mác giúp cơ thể dễ chịu suốt đêm.",
        includeForYoungest: true,
      },
      {
        stepId: "s3",
        orderNumber: 3,
        title: "Nghe bố mẹ đọc một câu chuyện ấm áp dưới ánh đèn vàng dịu",
        emoji: "📖",
        whyItHelps: "Giọng đọc trầm ấm giúp mắt bé dịu lại sau một ngày.",
        includeForYoungest: false,
      },
      {
        stepId: "s4",
        orderNumber: 4,
        title: "Chúc bố mẹ ngủ ngon, hít thở êm và khép đôi mắt lại",
        emoji: "😴",
        whyItHelps: "Đưa bé vào giấc ngủ sâu để ngày mai cao lớn, khỏe mạnh!",
        includeForYoungest: true,
      },
    ],
  },
];

export function getRoutineStepsForAge(
  task: RoutineSequenceTask,
  ageGroup: AgeGroup
): RoutineStepCard[] {
  const raw =
    ageGroup === "5-6"
      ? task.steps.filter((s) => s.includeForYoungest)
      : task.steps;

  return raw.map((step, idx) => ({
    ...step,
    orderNumber: idx + 1,
  }));
}
