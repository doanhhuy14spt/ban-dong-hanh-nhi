export type EventSoundKind =
  | "haircut"
  | "dentist"
  | "picnic"
  | "guests"
  | "exam"
  | "hometown"
  | "custom";

export interface PresetEventConfig {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  sceneImage: string;
  soundKind: EventSoundKind;
  soundLabel: string;
}

export interface SensoryBackpackTool {
  id: "earmuffs" | "comfort" | "quietzone";
  label: string;
  emoji: string;
  imageSrc: string;
  description: string;
}

export const PRESET_EVENT_CONFIGS: PresetEventConfig[] = [
  {
    id: "haircut",
    title: "Đi cắt tóc gọn gàng ở tiệm",
    emoji: "✂️💈",
    subtitle: "Làm quen tiếng kéo lách tách và tấm khăn choàng mềm",
    sceneImage: "/images/stories/events/event-01-haircut.jpg",
    soundKind: "haircut",
    soundLabel: "Tiếng kéo lách tách nhẹ",
  },
  {
    id: "dentist",
    title: "Đi khám răng cùng bác sĩ hiền",
    emoji: "🦷💺",
    subtitle: "Làm quen ghế phi thuyền êm và há miệng chữ A đếm răng",
    sceneImage: "/images/stories/events/event-02-dentist.jpg",
    soundKind: "dentist",
    soundLabel: "Tiếng chuông khám êm dịu",
  },
  {
    id: "field-trip",
    title: "Đi dã ngoại vui khỏe cùng lớp",
    emoji: "🚌🌳",
    subtitle: "Chuẩn bị ba lô, đi theo hàng cùng cô giáo và các bạn",
    sceneImage: "/images/stories/events/event-03-picnic.jpg",
    soundKind: "picnic",
    soundLabel: "Tiếng còi xe buýt bíp bíp hiền",
  },
  {
    id: "guests-home",
    title: "Nhà mình đón khách đến chơi",
    emoji: "🏡🍵",
    subtitle: "Chào hỏi lễ phép và biết góc yên tĩnh khi muốn nghỉ ngơi",
    sceneImage: "/images/stories/events/event-04-guests.jpg",
    soundKind: "guests",
    soundLabel: "Tiếng chuông cửa đinh đong ấm",
  },
  {
    id: "school-test",
    title: "Ngày làm bài kiểm tra ở trường",
    emoji: "📝⭐",
    subtitle: "Hít thở bình tĩnh, đọc từng câu và làm bài vừa sức",
    sceneImage: "/images/stories/events/event-05-exam.jpg",
    soundKind: "exam",
    soundLabel: "Tiếng đồng hồ lớp tích tắc",
  },
  {
    id: "grandparents",
    title: "Về quê thăm Ông Bà yêu thương",
    emoji: "🌾👵",
    subtitle: "Làm quen chuyến xe về quê và không gian sân vườn",
    sceneImage: "/images/stories/events/event-06-hometown.jpg",
    soundKind: "hometown",
    soundLabel: "Tiếng gió đồng quê êm ả",
  },
];

export const SENSORY_BACKPACK_TOOLS: SensoryBackpackTool[] = [
  {
    id: "earmuffs",
    label: "Chụp tai giảm ồn",
    emoji: "🎧",
    imageSrc: "/images/stories/events/tool-earmuffs.png",
    description: "Làm êm dịu các âm thanh lạ xung quanh",
  },
  {
    id: "comfort",
    label: "Áo mềm trấn an",
    emoji: "🦖",
    imageSrc: "/images/stories/events/tool-comfort.png",
    description: "Mang theo hơi ấm quen thuộc bên mình",
  },
  {
    id: "quietzone",
    label: "Thẻ Góc yên tĩnh",
    emoji: "⛺",
    imageSrc: "/images/stories/events/tool-quietzone.png",
    description: "Giơ thẻ khi muốn nghỉ ngơi một chút",
  },
];

export function resolvePresetEventByTopic(
  topic: string
): PresetEventConfig | null {
  const lower = topic.toLowerCase();
  if (lower.includes("cắt tóc")) return PRESET_EVENT_CONFIGS[0];
  if (lower.includes("khám răng") || lower.includes("nha sĩ")) {
    return PRESET_EVENT_CONFIGS[1];
  }
  if (lower.includes("dã ngoại")) return PRESET_EVENT_CONFIGS[2];
  if (lower.includes("đón khách") || lower.includes("khách")) {
    return PRESET_EVENT_CONFIGS[3];
  }
  if (lower.includes("kiểm tra")) return PRESET_EVENT_CONFIGS[4];
  if (lower.includes("về quê") || lower.includes("ông bà")) {
    return PRESET_EVENT_CONFIGS[5];
  }
  return null;
}
