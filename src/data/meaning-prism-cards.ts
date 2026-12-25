import type { AgeGroup, MeaningPrismCard } from "@/types";

export const MEANING_PRISM_CARDS: MeaningPrismCard[] = [
  {
    id: "prism-1-candy-math",
    ageGroups: ["5-6", "7-8", "9-10"],
    spokenPhrase: "“Bài Toán hôm nay dễ như ăn kẹo ấy nhỉ!”",
    speakerContext:
      "Giờ học Toán, Bạn Nam vừa giải xong bài tính cộng rồi quay sang mỉm cười vui vẻ nói với bé.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Quyển vở Toán biến thành viên kẹo ngọt để bỏ vào miệng nhai!",
    literalFunnyEmoji: "📘➡️🍬",
    toneAndFaceCue:
      "Giọng nói bạn nhẹ nhõm, đôi mắt tươi vui, trên bàn chỉ có vở và bút chì.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của bạn: Bài tập Toán hôm nay khá vừa sức, dễ hiểu và làm nhanh!",
        emoji: "💡",
        isRealMeaning: true,
        gentleExplanation:
          "Chuẩn xác! Vì ăn một viên kẹo là việc rất dễ dàng, nên người Việt hay ví von “dễ như ăn kẹo” để khen một bài tập vừa sức.",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Bạn Nam đang rủ mình xé giấy vở Toán ăn thử xem có vị ngọt không",
        emoji: "🍬",
        isRealMeaning: false,
        gentleExplanation:
          "Giấy vở không ăn được đâu bé ơi! Đó chỉ là hình ảnh so sánh vui thôi, mình thử nghĩ xem việc ăn kẹo thì khó hay dễ nhé?",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Bạn Nam lén giấu túi kẹo trong ngăn bàn để ăn vụng trong lớp",
        emoji: "🎒",
        isRealMeaning: false,
        gentleExplanation:
          "Bạn Nam không mang kẹo đến lớp đâu, bạn đang nói về bài tập Toán trên trang vở mà!",
      },
    ],
  },
  {
    id: "prism-2-flower-smile",
    ageGroups: ["5-6", "7-8", "9-10"],
    spokenPhrase: "“Sáng nay nhìn mặt con tươi như hoa mùa xuân thế!”",
    speakerContext:
      "Buổi sáng đến lớp, bé mỉm cười chào cô giáo rất lễ phép. Cô giáo hiền hậu xoa đầu bé và khen.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Khuôn mặt của bé mọc ra những cánh hoa đào, hoa mai xung quanh má!",
    literalFunnyEmoji: "😊➡️🌸",
    toneAndFaceCue:
      "Ánh mắt cô giáo trìu mến, giọng cô ấm áp khen ngợi tinh thần vui vẻ của bé.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của cô: Khen nụ cười của bé rạng rỡ, vui vẻ và tràn đầy sức sống!",
        emoji: "🌞",
        isRealMeaning: true,
        gentleExplanation:
          "Tuyệt vời! Hoa mùa xuân nở rất đẹp và rạng rỡ, nên “tươi như hoa” là lời khen nụ cười đáng yêu của con đấy!",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Lo lắng chạy đi soi gương xem trên má mình có mọc cánh hoa thật không",
        emoji: "🪞",
        isRealMeaning: false,
        gentleExplanation:
          "Má của bé vẫn hồng hào bình thường chứ không mọc cánh hoa đâu! Cô đang khen nụ cười của con đẹp như bông hoa thôi.",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Nghĩ cô bảo trên mặt mình bị dính phấn hoa bẩn cần đi rửa",
        emoji: "🚰",
        isRealMeaning: false,
        gentleExplanation:
          "Mặt bé rất sạch sẽ rồi! Nhìn ánh mắt cười hiền của cô nhé — đây là một lời khen thật ấm áp.",
      },
    ],
  },
  {
    id: "prism-3-rain-yard",
    ageGroups: ["5-6", "7-8", "9-10"],
    spokenPhrase: "“Mưa rào to thế này chắc trôi cả cái sân mất thôi!”",
    speakerContext:
      "Ngồi trong phòng khách ấm áp nhìn cơn mưa mùa hạ rơi rào rào ngoài hiên, Bác Ba mỉm cười cảm thán.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Cả sân gạch trước nhà nổi lềnh bềnh như chiếc thuyền trôi ra ngoài ngõ!",
    literalFunnyEmoji: "🏡🌧️➡️⛵",
    toneAndFaceCue:
      "Bác Ba vẫn ngồi uống trà thư thái, giọng nói phóng đại vui vẻ chứ không hề hốt hoảng.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của bác: Cơn mưa hôm nay rất lớn và nhiều nước hơn ngày thường!",
        emoji: "🌧️",
        isRealMeaning: true,
        gentleExplanation:
          "Giỏi lắm! Bác Ba dùng cách nói phóng đại nhẹ nhàng để diễn tả cơn mưa rất to, chứ sân gạch xây chắc chắn luôn nằm yên tại chỗ!",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Hoảng hốt chạy ra cửa giữ lấy gạch ngoài sân vì sợ sân nhà trôi mất thật",
        emoji: "🏃",
        isRealMeaning: false,
        gentleExplanation:
          "Sân nhà được lát cố định trên nền đất vững chắc nên không bao giờ trôi đi được đâu, bé hoàn toàn yên tâm nhé!",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Nghĩ Bác Ba nói sai sự thật nên giận bác",
        emoji: "😕",
        isRealMeaning: false,
        gentleExplanation:
          "Đó không phải nói dối đâu con, mà là cách nói cường điệu quen thuộc trong tiếng Việt khi thấy mưa lớn thôi!",
      },
    ],
  },
  {
    id: "prism-4-sleepy-foot",
    ageGroups: ["7-8", "9-10"],
    spokenPhrase: "“Chà, cái chân tớ hôm nay ngủ quên mất rồi!”",
    speakerContext:
      "Giờ ra chơi đá cầu, Bạn Tuấn đỡ hụt quả cầu rơi xuống đất rồi tự gãi đầu bật cười nói với cả nhóm.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Chiếc giày và bàn chân của bạn Tuấn đắp chăn nằm ngáy khò khò trên sân!",
    literalFunnyEmoji: "👟💤",
    toneAndFaceCue:
      "Bạn Tuấn cười hiền hòa, cúi nhặt quả cầu lên chuẩn bị phát lại lượt mới.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của bạn: Bạn nói đùa vui cho đỡ ngại vì lượt vừa rồi phản xạ chân hơi chậm nên đá hụt cầu!",
        emoji: "😄",
        isRealMeaning: true,
        gentleExplanation:
          "Con đọc tình huống cực kỳ tinh tế! Nói đùa “chân ngủ quên” giúp không khí trò chơi vui vẻ khi lỡ đỡ trượt cầu.",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Cúi sát xuống giày bạn Tuấn gọi to để đánh thức bàn chân bạn dậy",
        emoji: "📢",
        isRealMeaning: false,
        gentleExplanation:
          "Bàn chân không có tai hay mắt để ngủ thật đâu bé ơi! Bạn Tuấn nói vui vì vừa đỡ chậm một nhịp thôi.",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Lo lắng đưa bạn Tuấn xuống phòng Y tế vì tưởng chân bạn bị bệnh ngủ",
        emoji: "🏥",
        isRealMeaning: false,
        gentleExplanation:
          "Chân bạn Tuấn vẫn chạy nhảy khỏe mạnh bình thường mà! Mình cười động viên bạn đá lại lượt tiếp theo nhé!",
      },
    ],
  },
  {
    id: "prism-5-hungry-cat",
    ageGroups: ["5-6", "7-8", "9-10"],
    spokenPhrase: "“Học xong giờ Thể dục bụng tớ đói meo rồi!”",
    speakerContext:
      "Hết tiết vận động buổi sáng, Bạn Khoa xoa nhẹ bụng, mỉm cười đi bên cạnh bé về phía nhà ăn bán trú.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Bên trong bụng bạn Khoa có một chú mèo con đang ngồi kêu meo meo!",
    literalFunnyEmoji: "👦🐱🔊",
    toneAndFaceCue:
      "Bạn Khoa xoa bụng và háo hức ngửi mùi thức ăn thơm từ nhà bếp.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của bạn: Bụng bạn đang rất đói và mong tới giờ ăn trưa!",
        emoji: "🍱",
        isRealMeaning: true,
        gentleExplanation:
          "Chính xác luôn! Trong tiếng Việt, “đói meo” là từ ghép gợi tả chiếc bụng đang trống rỗng và rất muốn ăn cơm.",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Áp tai vào bụng bạn Khoa để nghe xem có chú mèo nào ở trong bụng bạn không",
        emoji: "👂",
        isRealMeaning: false,
        gentleExplanation:
          "Không có chú mèo nào ở trong bụng đâu! Từ “đói meo” trong tiếng Việt dùng để chỉ cảm giác rất đói bụng thôi.",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Tưởng bạn Khoa biến thành mèo nên đi tìm cá khô cho bạn",
        emoji: "🐟",
        isRealMeaning: false,
        gentleExplanation:
          "Bạn Khoa vẫn đang đi xếp hàng nhận khay cơm gà rán cùng lớp mình đấy!",
      },
    ],
  },
  {
    id: "prism-6-fast-squirrel",
    ageGroups: ["7-8", "9-10"],
    spokenPhrase: "“Con thu dọn đồ chơi nhanh như một chú sóc nhỏ vậy!”",
    speakerContext:
      "Bé vừa xếp gọn các khối gỗ vào hộp chỉ trong nháy mắt trước giờ ăn tối. Bố nhìn bé tấm tắc khen.",
    literalFunnyPictureLabel:
      "Nếu hiểu từng chữ: Bé mọc thêm chiếc đuôi bông xù và nhảy thoăn thoắt lên cành cây tìm hạt dẻ!",
    literalFunnyEmoji: "🧒➡️🐿️",
    toneAndFaceCue:
      "Bố giơ ngón tay cái khen ngợi, ánh mắt bố tự hào nhìn hộp đồ chơi ngăn nắp.",
    choices: [
      {
        choiceId: "a",
        meaningText:
          "Ý thật của bố: Khen đôi tay bé nhanh nhẹn, khéo léo và cất đồ chơi rất gọn gàng!",
        emoji: "👏",
        isRealMeaning: true,
        gentleExplanation:
          "Đúng rồi! Chú sóc ngoài tự nhiên nổi tiếng nhanh nhẹn, nên bố so sánh con với sóc nhỏ là lời khen ngợi đáng tự hào đấy!",
        coreForYoungest: true,
      },
      {
        choiceId: "b",
        meaningText:
          "Sờ ra sau lưng kiểm tra xem mình có mọc đuôi sóc thật không",
        emoji: "🐿️",
        isRealMeaning: false,
        gentleExplanation:
          "Từ “như” báo hiệu đây là một câu so sánh ví von đáng yêu thôi, bé vẫn là em bé ngoan của bố mẹ mà!",
        coreForYoungest: true,
      },
      {
        choiceId: "c",
        meaningText: "Buồn vì nghĩ bố không muốn mình làm em bé mà muốn mình làm con sóc",
        emoji: "🥺",
        isRealMeaning: false,
        gentleExplanation:
          "Bố yêu con lắm! Khen “nhanh như sóc nhỏ” là cách người Việt thể hiện sự trìu mến với các bạn nhỏ tháo vát đấy.",
      },
    ],
  },
];

export function getMeaningPrismCardsForAge(
  ageGroup: AgeGroup
): MeaningPrismCard[] {
  const list = MEANING_PRISM_CARDS.filter((c) =>
    c.ageGroups.includes(ageGroup)
  );
  return list.slice(0, 5);
}
