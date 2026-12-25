import type {
  CommunicationCardCategory,
  CommunicationCardItem,
} from "@/types";

export const COMMUNICATION_CATEGORIES: Array<{
  id: CommunicationCardCategory | "all";
  label: string;
  emoji: string;
}> = [
  { id: "all", label: "Tất cả 12 thẻ", emoji: "🌟" },
  { id: "feelings", label: "Cảm nhận của con", emoji: "💛" },
  { id: "support_needs", label: "Nhờ bố mẹ & thầy cô", emoji: "🌿" },
  { id: "peer_social", label: "Lời nói kết bạn ở lớp", emoji: "🤝" },
];

export const VIETNAMESE_COMMUNICATION_CARDS: CommunicationCardItem[] = [
  // Nhóm 1: Cảm nhận của con lúc này
  {
    id: "aac-1-noisy",
    category: "feelings",
    shortTitle: "Hơi ồn tai",
    spokenPhrase: "Con đang thấy hơi ồn tai ạ.",
    helperNote: "Dùng khi tiếng ồn xung quanh làm hai tai bé mệt.",
    emoji: "🙉",
    accentClass: "border-[#C7D2FE] bg-[#EEF2FF]",
  },
  {
    id: "aac-2-tired",
    category: "feelings",
    shortTitle: "Con hơi mệt",
    spokenPhrase: "Con đang hơi mệt, cho con nghỉ một lát nhé ạ.",
    helperNote: "Dùng khi cơ thể bé cần tạm dừng hoạt động.",
    emoji: "😪",
    accentClass: "border-[#BAE6FD] bg-[#F0F9FF]",
  },
  {
    id: "aac-3-nervous",
    category: "feelings",
    shortTitle: "Đang hồi hộp",
    spokenPhrase: "Con đang thấy hơi hồi hộp và lo lắng ạ.",
    helperNote: "Dùng trước hoạt động mới hoặc chỗ đông người.",
    emoji: "💓",
    accentClass: "border-[#FDE68A] bg-[#FFFBEB]",
  },
  {
    id: "aac-4-happy",
    category: "feelings",
    shortTitle: "Vui & Bình yên",
    spokenPhrase: "Lúc này con đang thấy rất vui và bình yên ạ!",
    helperNote: "Dùng để chia sẻ niềm vui cùng bố mẹ và thầy cô.",
    emoji: "😊",
    accentClass: "border-[#99F6E4] bg-[#F0FDFA]",
  },

  // Nhóm 2: Điều con muốn nhờ hỗ trợ
  {
    id: "aac-5-quiet-corner",
    category: "support_needs",
    shortTitle: "Xin ngồi góc yên tĩnh",
    spokenPhrase: "Cho con ngồi ở góc yên tĩnh năm phút nhé ạ.",
    helperNote: "Xin phép thầy cô hoặc bố mẹ ra không gian êm tĩnh.",
    emoji: "🌿",
    accentClass: "border-[#99F6E4] bg-[#F0FDFA]",
  },
  {
    id: "aac-6-speak-slowly",
    category: "support_needs",
    shortTitle: "Xin nói chậm lại",
    spokenPhrase: "Mời bố mẹ, thầy cô nói chậm và ngắn gọn giúp con với ạ.",
    helperNote: "Giúp bé kịp lắng nghe và hiểu trọn vẹn lời dặn.",
    emoji: "🗣️",
    accentClass: "border-[#BAE6FD] bg-[#F0F9FF]",
  },
  {
    id: "aac-7-drink-water",
    category: "support_needs",
    shortTitle: "Uống ngụm nước mát",
    spokenPhrase: "Cho con uống một ngụm nước mát để bình tĩnh hơn nhé ạ.",
    helperNote: "Giúp cơ thể bé hạ nhiệt và thư giãn.",
    emoji: "💧",
    accentClass: "border-[#BAE6FD] bg-[#E0F2FE]/60",
  },
  {
    id: "aac-8-gentle-hug",
    category: "support_needs",
    shortTitle: "Cần một cái ôm êm",
    spokenPhrase: "Con muốn được bố mẹ ôm một cái thật êm ạ.",
    helperNote: "Tìm kiếm cảm giác an toàn từ người thân.",
    emoji: "🤗",
    accentClass: "border-[#FDE68A] bg-[#FFFBEB]",
  },

  // Nhóm 3: Lời nói kết bạn ở lớp
  {
    id: "aac-9-join-play",
    category: "peer_social",
    shortTitle: "Xin chơi chung",
    spokenPhrase: "Cho tớ chơi chung lượt tiếp theo với các cậu nhé!",
    helperNote: "Mẫu câu mỉm cười bắt chuyện ở sân trường.",
    emoji: "🤝",
    accentClass: "border-[#99F6E4] bg-[#F0FDFA]",
  },
  {
    id: "aac-10-take-turns",
    category: "peer_social",
    shortTitle: "Hẹn đổi lượt đồ chơi",
    spokenPhrase: "Đợi tớ chơi xong lượt này rồi mình đổi đồ chơi cho nhau nhé!",
    helperNote: "Thương lượng lịch sự khi cùng thích một món đồ.",
    emoji: "🔄",
    accentClass: "border-[#C7D2FE] bg-[#EEF2FF]",
  },
  {
    id: "aac-11-no-worries",
    category: "peer_social",
    shortTitle: "Không sao đâu bạn ơi",
    spokenPhrase: "Không sao đâu, mình cùng nhặt đồ lên nhé!",
    helperNote: "Đáp lại bao dung khi bạn vô tình chạm phải.",
    emoji: "🖍️",
    accentClass: "border-[#BAE6FD] bg-[#F0F9FF]",
  },
  {
    id: "aac-12-clarify-joke",
    category: "peer_social",
    shortTitle: "Hỏi lại câu nói đùa",
    spokenPhrase: "Cậu đang nói đùa vui với tớ phải không?",
    helperNote: "Cách hỏi nhẹ nhàng khi chưa rõ bạn nói thật hay đùa.",
    emoji: "😄",
    accentClass: "border-[#FDE68A] bg-[#FFFBEB]",
  },
];
