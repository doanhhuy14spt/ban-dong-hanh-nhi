import type { CommunicationCardCategory } from "@/types";

export interface AacCardDef {
  id: string;
  order: number;
  category: CommunicationCardCategory;
  title: string;
  spokenPhrase: string;
  combineClause: string;
  imageSrc: string;
  fallbackEmoji: string;
  parentTip: string;
  isCalmAura: boolean;
  accentBorder: string;
  accentBg: string;
}

export interface AacCategoryTab {
  id: CommunicationCardCategory | "all";
  label: string;
  emoji: string;
}

export interface AacRoleplayScenario {
  id: string;
  order: number;
  location: string;
  prompt: string;
  emoji: string;
  acceptedCardIds: string[];
  gentleHint: string;
}

export const AAC_CATEGORY_TABS: AacCategoryTab[] = [
  { id: "all", label: "Tất cả 12 thẻ", emoji: "✨" },
  { id: "feelings", label: "Cảm nhận của con", emoji: "💛" },
  { id: "support_needs", label: "Nhờ bố mẹ & thầy cô", emoji: "🌿" },
  { id: "peer_social", label: "Kết bạn ở lớp", emoji: "🤝" },
];

export const AAC_CARDS_DATA: AacCardDef[] = [
  {
    id: "card-01-loud",
    order: 1,
    category: "feelings",
    title: "Hơi ồn tai",
    spokenPhrase: "Con đang thấy hơi ồn tai ạ.",
    combineClause: "Con đang thấy hơi ồn tai",
    imageSrc: "/images/stories/aac/card-01-loud.png",
    fallbackEmoji: "🎧",
    parentTip: "Giúp bé báo hiệu quá tải âm thanh trước khi bị căng thẳng.",
    isCalmAura: true,
    accentBorder: "border-sky-300",
    accentBg: "bg-sky-50/70",
  },
  {
    id: "card-02-tired",
    order: 2,
    category: "feelings",
    title: "Con hơi mệt",
    spokenPhrase: "Con đang hơi mệt, cho con nghỉ một lát nhé ạ.",
    combineClause: "Con đang hơi mệt",
    imageSrc: "/images/stories/aac/card-02-tired.png",
    fallbackEmoji: "😴",
    parentTip: "Cho phép bé xin tạm nghỉ ngắn khi hết năng lượng.",
    isCalmAura: true,
    accentBorder: "border-amber-300",
    accentBg: "bg-amber-50/70",
  },
  {
    id: "card-03-nervous",
    order: 3,
    category: "feelings",
    title: "Đang hồi hộp",
    spokenPhrase: "Con đang thấy hơi hồi hộp và lo lắng ạ.",
    combineClause: "Con đang thấy hơi hồi hộp",
    imageSrc: "/images/stories/aac/card-03-nervous.png",
    fallbackEmoji: "💓",
    parentTip: "Gọi tên cảm xúc lo lắng để người lớn kịp thời trấn an.",
    isCalmAura: true,
    accentBorder: "border-rose-300",
    accentBg: "bg-rose-50/70",
  },
  {
    id: "card-04-happy",
    order: 4,
    category: "feelings",
    title: "Vui & Bình yên",
    spokenPhrase: "Lúc này con đang thấy rất vui và bình yên ạ!",
    combineClause: "Lúc này con thấy rất vui",
    imageSrc: "/images/stories/aac/card-04-happy.png",
    fallbackEmoji: "🌸",
    parentTip: "Khuyến khích bé chia sẻ trạng thái tích cực với mọi người.",
    isCalmAura: false,
    accentBorder: "border-pink-300",
    accentBg: "bg-pink-50/70",
  },
  {
    id: "card-05-quiet",
    order: 5,
    category: "support_needs",
    title: "Xin ngồi góc yên tĩnh",
    spokenPhrase: "Cho con ngồi ở góc yên tĩnh năm phút nhé ạ.",
    combineClause: "cho con ngồi ở góc yên tĩnh năm phút nhé ạ!",
    imageSrc: "/images/stories/aac/card-05-quiet.png",
    fallbackEmoji: "⛺",
    parentTip: "Kỹ năng tự điều hòa chủ động tại lớp học hoặc ở nhà.",
    isCalmAura: true,
    accentBorder: "border-emerald-300",
    accentBg: "bg-emerald-50/70",
  },
  {
    id: "card-06-slow",
    order: 6,
    category: "support_needs",
    title: "Xin nói chậm lại",
    spokenPhrase: "Mời bố mẹ, thầy cô nói chậm và ngắn gọn giúp con với ạ.",
    combineClause: "bố mẹ nói chậm và ngắn gọn giúp con với ạ!",
    imageSrc: "/images/stories/aac/card-06-slow.png",
    fallbackEmoji: "🐢",
    parentTip: "Hỗ trợ bé tiếp nhận thông tin từng bước rõ ràng.",
    isCalmAura: false,
    accentBorder: "border-teal-300",
    accentBg: "bg-teal-50/70",
  },
  {
    id: "card-07-water",
    order: 7,
    category: "support_needs",
    title: "Uống ngụm nước mát",
    spokenPhrase: "Cho con uống một ngụm nước mát để bình tĩnh hơn nhé ạ.",
    combineClause: "cho con uống một ngụm nước mát để bình tĩnh hơn nhé ạ!",
    imageSrc: "/images/stories/aac/card-07-water.png",
    fallbackEmoji: "💧",
    parentTip: "Uống nước mát là cách hạ nhiệt giác quan rất hiệu quả.",
    isCalmAura: true,
    accentBorder: "border-cyan-300",
    accentBg: "bg-cyan-50/70",
  },
  {
    id: "card-08-hug",
    order: 8,
    category: "support_needs",
    title: "Cần một cái ôm êm",
    spokenPhrase: "Con muốn được bố mẹ ôm một cái thật êm ạ.",
    combineClause: "con muốn được ôm một cái thật êm ạ!",
    imageSrc: "/images/stories/aac/card-08-hug.png",
    fallbackEmoji: "🤗",
    parentTip: "Ôm nhẹ tạo cảm giác an toàn sâu (deep pressure) cho bé.",
    isCalmAura: false,
    accentBorder: "border-orange-300",
    accentBg: "bg-orange-50/70",
  },
  {
    id: "card-09-join",
    order: 9,
    category: "peer_social",
    title: "Xin chơi chung",
    spokenPhrase: "Cho tớ chơi chung lượt tiếp theo với các cậu nhé!",
    combineClause: "cho tớ chơi chung lượt tiếp theo với các cậu nhé!",
    imageSrc: "/images/stories/aac/card-09-join.png",
    fallbackEmoji: "🧩",
    parentTip: "Mẫu câu ngắn giúp bé tự tin hòa nhập nhóm bạn.",
    isCalmAura: false,
    accentBorder: "border-violet-300",
    accentBg: "bg-violet-50/70",
  },
  {
    id: "card-10-turns",
    order: 10,
    category: "peer_social",
    title: "Hẹn đổi lượt đồ chơi",
    spokenPhrase: "Đợi tớ chơi xong lượt này rồi mình đổi đồ chơi cho nhau nhé!",
    combineClause: "đợi tớ chơi xong lượt này rồi mình đổi đồ chơi nhé!",
    imageSrc: "/images/stories/aac/card-10-turns.png",
    fallbackEmoji: "⏳",
    parentTip: "Giúp bé giải quyết chờ lượt công bằng, không giật đồ.",
    isCalmAura: false,
    accentBorder: "border-indigo-300",
    accentBg: "bg-indigo-50/70",
  },
  {
    id: "card-11-okay",
    order: 11,
    category: "peer_social",
    title: "Không sao đâu bạn ơi",
    spokenPhrase: "Không sao đâu, mình cùng nhặt đồ lên nhé!",
    combineClause: "không sao đâu, mình cùng nhặt đồ lên nhé!",
    imageSrc: "/images/stories/aac/card-11-okay.png",
    fallbackEmoji: "🖍️",
    parentTip: "Giảm căng thẳng khi bạn vô tình làm rơi đồ của bé.",
    isCalmAura: false,
    accentBorder: "border-lime-300",
    accentBg: "bg-lime-50/70",
  },
  {
    id: "card-12-joke",
    order: 12,
    category: "peer_social",
    title: "Hỏi lại câu nói đùa",
    spokenPhrase: "Cậu đang nói đùa vui với tớ phải không?",
    combineClause: "cậu đang nói đùa vui với tớ phải không?",
    imageSrc: "/images/stories/aac/card-12-joke.png",
    fallbackEmoji: "😄",
    parentTip: "Giúp bé kiểm chứng câu nói đùa thay vì hiểu nhầm.",
    isCalmAura: false,
    accentBorder: "border-fuchsia-300",
    accentBg: "bg-fuchsia-50/70",
  },
];

export const AAC_ROLEPLAY_SCENARIOS: AacRoleplayScenario[] = [
  {
    id: "rp-1",
    order: 1,
    location: "Ở sân trường",
    emoji: "🥁🏫",
    prompt:
      "Tiếng loa và tiếng trống vang to làm hai tai bé mỏi quá — bé rút thẻ nào để báo hiệu hoặc tìm chỗ dịu êm?",
    acceptedCardIds: ["card-01-loud", "card-05-quiet"],
    gentleHint:
      "Tai đang thấy ồn quá nè! Bé tìm thẻ 'Hơi ồn tai' hoặc 'Xin ngồi góc yên tĩnh' nhé!",
  },
  {
    id: "rp-2",
    order: 2,
    location: "Trong lớp học",
    emoji: "🖍️🤝",
    prompt:
      "Bạn bên cạnh vô tình chạm tay làm rơi hộp bút màu của bé xuống sàn và đang luống cuống kìa!",
    acceptedCardIds: ["card-11-okay"],
    gentleHint:
      "Bạn ấy chỉ lỡ tay thôi! Bé rút thẻ 'Không sao đâu bạn ơi' để cùng bạn nhặt bút lên nhé!",
  },
  {
    id: "rp-3",
    order: 3,
    location: "Giờ ra chơi",
    emoji: "🧩⏳",
    prompt:
      "Thấy các bạn đang chơi xếp hình rất vui và bé muốn tham gia lượt sau cùng các bạn!",
    acceptedCardIds: ["card-09-join", "card-10-turns"],
    gentleHint:
      "Mình thử rút thẻ 'Xin chơi chung' hoặc 'Hẹn đổi lượt đồ chơi' để rủ các bạn thật lịch sự nha!",
  },
  {
    id: "rp-4",
    order: 4,
    location: "Nghe chuyện lạ",
    emoji: "😄❓",
    prompt:
      "Bạn nói một câu nghe rất buồn cười nhưng bé chưa chắc bạn nói thật hay đang trêu vui!",
    acceptedCardIds: ["card-12-joke"],
    gentleHint:
      "Khi chưa rõ bạn nói thật hay đùa, mình rút thẻ 'Hỏi lại câu nói đùa' nhé!",
  },
];
