import type {
  AgeGroup,
  EmotionChoice,
  EmotionSituationCard,
} from "@/types";

export const EMOTION_SITUATION_CARDS: EmotionSituationCard[] = [
  {
    id: "emo-1-icecream",
    ageGroups: ["5-6", "7-8"],
    title: "Cây kem rơi trên sân",
    shortPrompt5to6: "Cây kem của bạn bị rơi rồi. Bạn cảm thấy thế nào?",
    promptText:
      "Bạn Lan vừa cầm cây kem mát lạnh thì trượt tay làm kem rơi xuống đất. Khóe miệng bạn hướng xuống và mắt rơm rớm. Bạn Lan đang cảm thấy thế nào và mình nên nói gì?",
    illustrationKey: "ice_cream_drop",
    emotionHint: "Nhìn khóe miệng hướng xuống và giọt nước mắt nhỏ trên má bạn.",
    choices: [
      {
        id: "c1",
        label: "Bạn đang buồn — Mình chia khăn giấy và an ủi bạn nhé!",
        emoji: "🤗",
        isAppropriate: true,
        feedbackText:
          "Con quan sát tinh tế lắm! Khóe miệng bạn hướng xuống vì cây kem bị rơi, mình cùng nói lời an ủi bạn nhé!",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Bạn đang rất vui vẻ và muốn nhảy múa",
        emoji: "😄",
        isAppropriate: false,
        feedbackText:
          "Mình cùng nhìn kỹ khóe miệng hướng xuống và đôi mắt rơm rớm nhé. Khi món quà yêu thích bị rơi, lòng bạn sẽ thấy tiếc và buồn đấy.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Chỉ tay cười to vì kem rơi xuống đất",
        emoji: "😮",
        isAppropriate: false,
        feedbackText:
          "Nếu mình cười lúc bạn đang tiếc cây kem, bạn sẽ càng tủi thân hơn. Mình thử chọn lời hỏi thăm dịu dàng nhé!",
      },
    ],
  },
  {
    id: "emo-2-speech",
    ageGroups: ["5-6", "7-8", "9-10"],
    title: "Trước giờ lên bảng kể chuyện",
    shortPrompt5to6: "Bạn ôm chặt cặp sách trước lớp. Bạn đang thấy sao nhỉ?",
    promptText:
      "Sắp đến lượt bạn Minh đứng lên kể chuyện trước cả lớp. Đôi lông mày bạn hơi nhíu lại và hai tay bạn ôm thật chặt chiếc cặp sách vào ngực.",
    illustrationKey: "nervous_speech",
    emotionHint: "Đôi lông mày hơi nhíu nhẹ và hai bàn tay ôm chặt cặp sách.",
    choices: [
      {
        id: "c1",
        label: "Bạn đang hồi hộp — Mình mỉm cười vẫy tay cổ vũ bạn!",
        emoji: "👏",
        isAppropriate: true,
        feedbackText:
          "Tuyệt vời quá! Con nhận ra bạn đang hồi hộp và biết mỉm cười tiếp thêm sự tự tin cho bạn rồi đấy!",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Bạn đang buồn ngủ vì trời tối",
        emoji: "😴",
        isAppropriate: false,
        feedbackText:
          "Mình cùng nhìn kỹ đôi lông mày hơi nhíu lại và tay bạn ôm chặt cặp sách nhé. Khi sắp đứng lên phát biểu, bạn đang cảm thấy thế nào nhỉ?",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Giục bạn phải nói thật nhanh lên",
        emoji: "⏩",
        isAppropriate: false,
        feedbackText:
          "Khi đang hồi hộp mà bị giục nhanh, tim bạn sẽ đập nhanh hơn. Một cái gật đầu khích lệ sẽ giúp bạn bình tĩnh lắm đấy!",
      },
    ],
  },
  {
    id: "emo-3-painting",
    ageGroups: ["5-6", "7-8"],
    title: "Bức tranh chú khủng long xanh",
    shortPrompt5to6: "Bạn khoe tranh khủng long và cười tươi. Bạn thấy sao?",
    promptText:
      "Giờ Mỹ thuật, bạn An vừa tô xong bức tranh chú khủng long cổ dài rất đẹp. Đôi mắt bạn sáng lấp lánh và miệng cười thật tươi quay sang khoe với bé.",
    illustrationKey: "happy_painting",
    emotionHint: "Đôi mắt cong lên lấp lánh và khuôn miệng mở rộng tươi tắn.",
    choices: [
      {
        id: "c1",
        label: "Bạn rất vui và tự hào — Khen bức tranh màu đẹp quá!",
        emoji: "🌟",
        isAppropriate: true,
        feedbackText:
          "Ấm áp lắm! Khi bạn chủ động khoe niềm vui, lời khen chân thành của con làm tình bạn thêm gắn bó.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Bạn đang giận dữ vì hết giờ học",
        emoji: "😣",
        isAppropriate: false,
        feedbackText:
          "Mình nhìn lại khóe miệng cười tươi và ánh mắt lấp lánh của bạn nhé! Bạn đang muốn chia sẻ niềm vui cùng bé đấy.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Lấy bút vẽ đè thêm lên tờ giấy của bạn",
        emoji: "🖍️",
        isAppropriate: false,
        feedbackText:
          "Đó là bức tranh riêng bạn rất nâng niu. Mình cùng ngắm và khen bạn thay vì tự ý vẽ lên giấy của bạn nhé!",
      },
    ],
  },
  {
    id: "emo-4-loud-drum",
    ageGroups: ["5-6", "7-8", "9-10"],
    title: "Tiếng loa lớn ngoài sân trường",
    shortPrompt5to6: "Tiếng loa kêu to làm bạn che hai tai. Mình làm gì nhé?",
    promptText:
      "Giờ chuẩn bị hội diễn, chiếc loa ngoài sân bất ngờ phát tiếng hơi to. Bạn Khoa nhăn mặt và lấy hai bàn tay áp lên tai.",
    illustrationKey: "loud_drum",
    emotionHint: "Đôi mắt nheo lại và hai bàn tay che lên hai bên tai.",
    choices: [
      {
        id: "c1",
        label: "Bạn bị chói tai — Rủ bạn lùi vào góc hành lang yên tĩnh hơn",
        emoji: "🌿",
        isAppropriate: true,
        feedbackText:
          "Con thật biết quan tâm! Lùi sang góc yên tĩnh và hít thở êm sẽ giúp đôi tai bạn dễ chịu ngay.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Bạn đang chơi trò trốn tìm vui nhộn",
        emoji: "🙈",
        isAppropriate: false,
        feedbackText:
          "Bạn che tai chứ không phải che mắt trốn tìm đâu bé ơi. Tiếng loa to đang làm tai bạn hơi mệt đấy, mình giúp bạn thế nào nhỉ?",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Đứng sát lại gần và hét to hỏi chuyện bạn",
        emoji: "📢",
        isAppropriate: false,
        feedbackText:
          "Tai bạn đang quá tải âm thanh rồi, nếu mình nói thật to bạn sẽ càng mệt hơn. Mình nhẹ nhàng ra hiệu mời bạn sang chỗ êm tĩnh nhé!",
      },
    ],
  },
  {
    id: "emo-5-accidental-bump",
    ageGroups: ["5-6", "7-8", "9-10"],
    title: "Va chạm vô tình ở lối đi",
    shortPrompt5to6: "Bạn vấp chân làm rơi hộp bút và vội xin lỗi. Mình nói gì?",
    promptText:
      "Lối đi giữa hai dãy bàn hơi hẹp, bạn Hà đi ngang qua chẳng may vấp nhẹ làm rơi hộp bút màu của bé. Mặt bạn Hà thoáng bối rối, cúi xuống nhặt ngay và nói: “Tớ xin lỗi cậu nhé!”.",
    illustrationKey: "broken_crayon",
    emotionHint: "Vẻ mặt bạn bối rối hối lỗi và đôi tay vội vàng nhặt bút giúp bé.",
    choices: [
      {
        id: "c1",
        label: "Bạn chỉ vô tình thôi — Đáp nhẹ nhàng: “Không sao đâu, mình cùng nhặt nhé!”",
        emoji: "🤝",
        isAppropriate: true,
        feedbackText:
          "Con phân biệt rất giỏi giữa việc vô tình và cố ý! Lời đáp bao dung của con giúp cả hai bạn đều vui vẻ.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Nghĩ bạn cố tình phá đồ nên xô lại bàn của bạn",
        emoji: "😤",
        isAppropriate: false,
        feedbackText:
          "Mình quan sát nét mặt bối rối và câu xin lỗi của bạn nhé — bạn chỉ vấp chân vô tình chứ không cố ý trêu bé đâu.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Giận dỗi không nói chuyện với bạn suốt buổi học",
        emoji: "😶",
        isAppropriate: false,
        feedbackText:
          "Bạn đã chủ động nhặt bút và xin lỗi chân thành rồi. Nếu mình mỉm cười bỏ qua, giờ học của hai bạn sẽ nhẹ nhàng hơn nhiều!",
      },
    ],
  },
  {
    id: "emo-6-friendly-joke",
    ageGroups: ["7-8", "9-10"],
    title: "Câu nói đùa về chiếc áo mưa khủng long",
    shortPrompt5to6: "Bạn cười hiền khen áo mưa ngộ nghĩnh. Mình đáp sao?",
    promptText:
      "Trời mưa nhỏ, bé mặc chiếc áo mưa xanh lá có mũ hình chú khủng long. Bạn thân cùng tổ mắt cong lên vui vẻ nói: “Oa, hôm nay có một chú khủng long con đi học cùng lớp mình kìa!”.",
    illustrationKey: "friendly_joke",
    emotionHint: "Ánh mắt bạn lấp lánh thích thú và giọng nói vui tươi thân thiện.",
    choices: [
      {
        id: "c1",
        label: "Hiểu bạn đang khen áo mưa dễ thương — Cười đáp: “Khủng long che mưa giỏi lắm đấy!”",
        emoji: "🦕",
        isAppropriate: true,
        feedbackText:
          "Xuất sắc! Con đọc được ánh mắt vui vẻ và hiểu được câu nói đùa thân thiện của bạn rồi!",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Lo lắng đi soi gương xem mình có biến thành khủng long thật không",
        emoji: "🪞",
        isAppropriate: false,
        feedbackText:
          "Đó là cách nói ví von vui vẻ vì chiếc áo mưa có hình khủng long đáng yêu thôi, bé vẫn là học sinh của lớp mình mà!",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Nghĩ bạn chê mình kỳ lạ nên cởi phăng áo mưa ra",
        emoji: "🌧️",
        isAppropriate: false,
        feedbackText:
          "Nhìn đôi mắt cười hiền của bạn kìa — bạn đang rất thích chiếc áo mưa của con chứ không phải chê bai đâu nhé.",
      },
    ],
  },
  {
    id: "emo-7-team-project",
    ageGroups: ["9-10"],
    title: "Thương lượng khi làm báo tường nhóm",
    shortPrompt5to6: "Hai bạn muốn vẽ hai chủ đề khác nhau. Mình bàn bạc thế nào?",
    promptText:
      "Trong nhóm làm tập san lớp, bé rất muốn vẽ đoàn tàu vũ trụ ở trang bìa, còn bạn Mai lại muốn vẽ vườn hoa mùa xuân. Mặt bạn Mai đang đắn đo lắng nghe ý kiến của bé.",
    illustrationKey: "team_project",
    emotionHint: "Ánh mắt bạn Mai chăm chú lắng nghe, sẵn sàng cùng tìm cách kết hợp.",
    choices: [
      {
        id: "c1",
        label: "Đề xuất kết hợp: “Hay là mình vẽ đoàn tàu bay qua vườn hoa mùa xuân nhé!”",
        emoji: "🎨",
        isAppropriate: true,
        feedbackText:
          "Một ý tưởng hợp tác tuyệt đẹp! Tôn trọng sở thích của cả hai giúp bức tranh nhóm vừa độc đáo vừa hòa thuận.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c2",
        label: "Giữ chặt tờ giấy lớn để tự vẽ một mình theo ý riêng",
        emoji: "✋",
        isAppropriate: false,
        feedbackText:
          "Tập san là sản phẩm chung của cả nhóm. Nếu chỉ làm một mình, các bạn khác sẽ thấy buồn vì không được đóng góp.",
        coreChoiceForYoungest: true,
      },
      {
        id: "c3",
        label: "Bỏ về chỗ ngồi, không tham gia cùng nhóm nữa",
        emoji: "🚶",
        isAppropriate: false,
        feedbackText:
          "Mỗi người có một ý tưởng khác nhau là chuyện rất tự nhiên. Mình thử gợi ý cách ghép hai ý tưởng lại với nhau nhé!",
      },
    ],
  },
];

export function getEmotionCardsForAgeGroup(
  ageGroup: AgeGroup
): EmotionSituationCard[] {
  const matched = EMOTION_SITUATION_CARDS.filter((card) =>
    card.ageGroups.includes(ageGroup)
  );
  return matched.slice(0, 5);
}

export function getEmotionChoicesForAge(
  card: EmotionSituationCard,
  ageGroup: AgeGroup
): EmotionChoice[] {
  if (ageGroup === "5-6") {
    return card.choices.filter((c) => c.coreChoiceForYoungest).slice(0, 2);
  }
  return card.choices;
}
