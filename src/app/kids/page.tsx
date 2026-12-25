"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, MessageSquareHeart, X } from "lucide-react";
import { ActivityCoverBanner } from "@/components/kids/ActivityCoverBanner";
import {
  MascotHeroAvatar,
  StarBadgeArtwork,
} from "@/components/kids/HeroMascotArtwork";
import {
  Kid3DButton,
  type Kid3DButtonVariant,
} from "@/components/kids/Kid3DButton";
import { ReadAloudButton } from "@/components/kids/ReadAloudButton";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";
import { stopVietnameseSpeech } from "@/lib/speech/tts";
import {
  STORAGE_CHANGE_EVENT,
  ensureActiveChildForPlay,
  getSensoryPreferences,
  listGameSessionsByChild,
} from "@/lib/storage";
import type { ChildProfile } from "@/types";

type KidsZoneId = "emotion_friends" | "routine_flexibility" | "sensory_garden";

interface StationThemeStyle {
  /** Viền 3D bao quanh thẻ (border-2 + border-b-[7px] đồng bộ ảnh bìa) */
  cardBorderClass: string;
  cardLaunchingRingClass: string;
  cardGlow: string;
  cardGlowHover: string;
  cardHalo: string;
  /** Nhãn số chặng 3D ở góc trên trái ảnh bìa (bg-white/90 backdrop-blur-sm + viền màu chủ đạo) */
  badgeBorderClass: string;
  badgeTextColorClass: string;
  badgeRimColor: string;
  /** Biến thể màu Main 3D Button khớp 100% ảnh bìa */
  buttonVariant: Kid3DButtonVariant;
  /** Viền & đế 3D của nút Loa Đọc To */
  speakerBorderClass: string;
  speakerLipColor: string;
  /** Nền minh họa dự phòng nếu ảnh gặp sự cố tải */
  fallbackCoverGradient: string;
}

interface ActivityCardItem {
  id: string;
  zone: KidsZoneId;
  href: string;
  title: string;
  kidStageBadge: string;
  kidInviteText: string;
  kidButtonLabel: string;
  kidButtonEmoji: string;
  parentSkillNote: string;
  emoji: string;
  coverImageSrc: string;
  theme: StationThemeStyle;
}

interface KidsZoneTab {
  id: KidsZoneId;
  title: string;
  emoji: string;
  activeClass: string;
}

const KIDS_ZONE_TABS: KidsZoneTab[] = [
  {
    id: "emotion_friends",
    title: "4 Trạm Cảm Xúc & Kết Bạn",
    emoji: "💛",
    activeClass:
      "border-[#38BDF8] border-b-[5px] border-b-[#0284C7] bg-white text-[#0369A1] shadow-xs",
  },
  {
    id: "routine_flexibility",
    title: "Thói Quen & Đổi Luật",
    emoji: "🚂",
    activeClass:
      "border-[#2DD4BF] border-b-[5px] border-b-[#0D9488] bg-white text-[#0F766E] shadow-xs",
  },
  {
    id: "sensory_garden",
    title: "Chuông Gió & Vườn Sao",
    emoji: "🎐",
    activeClass:
      "border-[#FBBF24] border-b-[5px] border-b-[#D97706] bg-white text-[#92400E] shadow-xs",
  },
];

const KIDS_ACTIVITIES: ActivityCardItem[] = [
  // ==========================================================================
  // GÓC 1: CHẶNG 1 – CHẶNG 4 (4 TRẠM CẢM XÚC & KẾT BẠN)
  // ==========================================================================
  {
    id: "emotion-detective",
    zone: "emotion_friends",
    href: "/kids/emotion-detective",
    title: "Thám Tử Cảm Xúc",
    kidStageBadge: "Chặng 1 • Tinh mắt",
    kidInviteText:
      "Cầm kính lúp soi ánh mắt, nụ cười và đoán xem bạn đang vui hay buồn nhé!",
    kidButtonLabel: "Cầm kính lúp thôi!",
    kidButtonEmoji: "🔍",
    parentSkillNote:
      "Nhận diện cảm xúc: Quan sát tín hiệu ánh mắt, lông mày và lựa chọn lời chia sẻ ấm áp.",
    emoji: "🔍😊",
    coverImageSrc: "/illustrations/covers/tham-tu-cam-xuc.jpg",
    theme: {
      cardBorderClass:
        "border-2 border-[#7DD3FC] border-b-[7px] border-b-[#0284C7]",
      cardLaunchingRingClass: "ring-4 ring-[#38BDF8]/50 border-[#0284C7]",
      cardGlow: "rgba(56, 189, 248, 0.22)",
      cardGlowHover: "rgba(2, 132, 199, 0.34)",
      cardHalo: "rgba(251, 191, 36, 0.45)",
      badgeBorderClass: "border-[#7DD3FC]",
      badgeTextColorClass: "text-[#0369A1]",
      badgeRimColor: "#38BDF8",
      buttonVariant: "sky",
      speakerBorderClass: "border-[#7DD3FC]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#BAE6FD] via-[#E0F2FE] to-[#FEF3C7]",
    },
  },
  {
    id: "chat-ball-station",
    zone: "emotion_friends",
    href: "/kids/chat-ball-station",
    title: "Trạm Chuyền Bóng Trò Chuyện",
    kidStageBadge: "Chặng 2 • Kết bạn",
    kidInviteText:
      "Lăn quả bóng sắc màu qua lại để vừa kể chuyện vui vừa lắng nghe bạn nhé!",
    kidButtonLabel: "Vào chuyền bóng!",
    kidButtonEmoji: "⚽",
    parentSkillNote:
      "Hội thoại qua lại 4 lượt: Thực hành luân phiên kể chuyện, chờ đến lượt và lắng nghe chủ động.",
    emoji: "🟠💬",
    coverImageSrc: "/illustrations/covers/tram-chuyen-bong.jpg",
    theme: {
      cardBorderClass:
        "border-2 border-[#5EEAD4] border-b-[7px] border-b-[#0D9488]",
      cardLaunchingRingClass: "ring-4 ring-[#2DD4BF]/50 border-[#0D9488]",
      cardGlow: "rgba(45, 212, 191, 0.22)",
      cardGlowHover: "rgba(13, 148, 136, 0.34)",
      cardHalo: "rgba(251, 146, 60, 0.42)",
      badgeBorderClass: "border-[#5EEAD4]",
      badgeTextColorClass: "text-[#0F766E]",
      badgeRimColor: "#2DD4BF",
      buttonVariant: "mint",
      speakerBorderClass: "border-[#5EEAD4]",
      speakerLipColor: "#FB923C",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#99F6E4] via-[#CCFBF1] to-[#FFEDD5]",
    },
  },
  {
    id: "meaning-prism",
    zone: "emotion_friends",
    href: "/kids/meaning-prism",
    title: "Lăng Kính Hiểu Ý Bạn Bè",
    kidStageBadge: "Chặng 3 • Thấu hiểu",
    kidInviteText:
      "Mở lăng kính phép thuật để khám phá bí mật ẩn sau những câu nói thú vị!",
    kidButtonLabel: "Mở lăng kính!",
    kidButtonEmoji: "✨",
    parentSkillNote:
      "Hiểu câu ví von & Ngữ cảnh: Giải mã ý nghĩa thân thiện ẩn sau các lối nói ví von tiếng Việt như 'dễ như ăn kẹo'.",
    emoji: "🔮💡",
    coverImageSrc: "/illustrations/covers/lang-kinh-hieu-y.jpg",
    theme: {
      cardBorderClass:
        "border-2 border-[#C4B5FD] border-b-[7px] border-b-[#7C3AED]",
      cardLaunchingRingClass: "ring-4 ring-[#A78BFA]/50 border-[#7C3AED]",
      cardGlow: "rgba(167, 139, 250, 0.24)",
      cardGlowHover: "rgba(124, 58, 237, 0.34)",
      cardHalo: "rgba(244, 114, 182, 0.42)",
      badgeBorderClass: "border-[#C4B5FD]",
      badgeTextColorClass: "text-[#6D28D9]",
      badgeRimColor: "#A78BFA",
      buttonVariant: "lavender",
      speakerBorderClass: "border-[#C4B5FD]",
      speakerLipColor: "#EC4899",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#DDD6FE] via-[#F5F3FF] to-[#FCE7F3]",
    },
  },
  {
    id: "social-stories",
    zone: "emotion_friends",
    href: "/kids/social-stories",
    title: "Câu Chuyện Của Mình",
    kidStageBadge: "Chặng 4 • Sáng tạo",
    kidInviteText:
      "Cùng bạn Khủng Long Xanh xem truyện tranh 4 cảnh hoặc tự sáng tác chuyện mới!",
    kidButtonLabel: "Sáng tác truyện!",
    kidButtonEmoji: "📖",
    parentSkillNote:
      "Truyện tương tác 4 cảnh (Trợ lý AI): Khám phá 10 truyện mẫu hoặc sáng tác câu chuyện xã hội cá nhân hóa cùng nhân vật bé yêu thích.",
    emoji: "📖🦕",
    coverImageSrc: "/illustrations/covers/cau-chuyen-cua-minh.jpg",
    theme: {
      cardBorderClass:
        "border-2 border-[#6EE7B7] border-b-[7px] border-b-[#059669]",
      cardLaunchingRingClass: "ring-4 ring-[#34D399]/50 border-[#059669]",
      cardGlow: "rgba(52, 211, 153, 0.22)",
      cardGlowHover: "rgba(5, 150, 105, 0.34)",
      cardHalo: "rgba(52, 211, 153, 0.44)",
      badgeBorderClass: "border-[#6EE7B7]",
      badgeTextColorClass: "text-[#047857]",
      badgeRimColor: "#34D399",
      buttonVariant: "emerald",
      speakerBorderClass: "border-[#6EE7B7]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#BFDBFE] via-[#ECFDF5] to-[#FEF3C7]",
    },
  },

  // ==========================================================================
  // GÓC 2: CHẶNG 5 – CHẶNG 7 (THÓI QUEN & ĐỔI LUẬT — CÓ ĐỦ 3 ẢNH BÌA 3D MỚI)
  // ==========================================================================
  {
    id: "routine-train",
    zone: "routine_flexibility",
    href: "/kids/routine-train",
    title: "Đoàn Tàu Thói Quen Vui Vẻ",
    kidStageBadge: "Chặng 5 • Ngăn nắp",
    kidInviteText:
      "Nối từng toa tàu Sao Mai theo đúng thứ tự việc làm từ sáng tới tối nhé!",
    kidButtonLabel: "Lên đoàn tàu!",
    kidButtonEmoji: "🚂",
    parentSkillNote:
      "Chức năng điều hành & Trình tự thời gian (TEACCH): Giúp trẻ hình dung bước trước – bước sau trong 5 thói quen hằng ngày.",
    emoji: "🚂📅",
    coverImageSrc: "/illustrations/covers/doan-tau-thoi-quen.jpg",
    // Xanh da trời tươi #38BDF8 -> #0284C7 | Đế 3D #0369A1
    theme: {
      cardBorderClass:
        "border-2 border-[#7DD3FC] border-b-[7px] border-b-[#0284C7]",
      cardLaunchingRingClass: "ring-4 ring-[#38BDF8]/50 border-[#0284C7]",
      cardGlow: "rgba(56, 189, 248, 0.22)",
      cardGlowHover: "rgba(2, 132, 199, 0.34)",
      cardHalo: "rgba(56, 189, 248, 0.42)",
      badgeBorderClass: "border-[#7DD3FC]",
      badgeTextColorClass: "text-[#0369A1]",
      badgeRimColor: "#38BDF8",
      buttonVariant: "sky",
      speakerBorderClass: "border-[#7DD3FC]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#BAE6FD] via-[#E0F2FE] to-[#FEF9C3]",
    },
  },
  {
    id: "rule-switch-dance",
    zone: "routine_flexibility",
    href: "/kids/rule-switch-dance",
    title: "Vũ Điệu Đổi Luật Vui Vẻ",
    kidStageBadge: "Chặng 6 • Nhanh trí",
    kidInviteText:
      "Giúp Gấu Nhỏ chọn thẻ màu sắc, hình khối và đoán xem Bạn Thỏ nhìn đi đâu!",
    kidButtonLabel: "Cùng nhảy nào!",
    kidButtonEmoji: "🐻",
    parentSkillNote:
      "Linh hoạt nhận thức & Chú ý chung: Thực hành thích nghi êm ái khi đổi quy tắc phân loại và dõi theo hướng ánh mắt.",
    emoji: "🐻🎨",
    coverImageSrc: "/illustrations/covers/vu-dieu-doi-luat.jpg",
    // Tím Lavender tươi #A78BFA -> #7C3AED | Đế 3D #5B21B6
    theme: {
      cardBorderClass:
        "border-2 border-[#C4B5FD] border-b-[7px] border-b-[#7C3AED]",
      cardLaunchingRingClass: "ring-4 ring-[#A78BFA]/50 border-[#7C3AED]",
      cardGlow: "rgba(167, 139, 250, 0.24)",
      cardGlowHover: "rgba(124, 58, 237, 0.34)",
      cardHalo: "rgba(167, 139, 250, 0.42)",
      badgeBorderClass: "border-[#C4B5FD]",
      badgeTextColorClass: "text-[#5B21B6]",
      badgeRimColor: "#A78BFA",
      buttonVariant: "lavender",
      speakerBorderClass: "border-[#C4B5FD]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#C7D2FE] via-[#EDE9FE] to-[#FEF3C7]",
    },
  },
  {
    id: "event-prep-buddy",
    zone: "routine_flexibility",
    href: "/kids/event-prep-buddy",
    title: "Hành Trang Sự Kiện Mới",
    kidStageBadge: "Chặng 7 • Tự tin",
    kidInviteText:
      "Xem trước 4 bước nhẹ nhàng khi sắp đi cắt tóc, khám răng hay đi dã ngoại nhé!",
    kidButtonLabel: "Xem hành trang!",
    kidButtonEmoji: "🎒",
    parentSkillNote:
      "Trợ lý AI Báo trước Trực quan (Visual Previewing): Giảm lo âu trước sự kiện lạ qua lịch trình 4 bước và gợi ý điều hòa giác quan.",
    emoji: "🎒✨",
    coverImageSrc: "/illustrations/covers/hanh-trang-su-kien-moi.jpg",
    // Xanh Ngọc lam sáng #2DD4BF -> #0D9488 | Đế 3D #0F766E
    theme: {
      cardBorderClass:
        "border-2 border-[#5EEAD4] border-b-[7px] border-b-[#0D9488]",
      cardLaunchingRingClass: "ring-4 ring-[#2DD4BF]/50 border-[#0D9488]",
      cardGlow: "rgba(45, 212, 191, 0.22)",
      cardGlowHover: "rgba(13, 148, 136, 0.34)",
      cardHalo: "rgba(45, 212, 191, 0.42)",
      badgeBorderClass: "border-[#5EEAD4]",
      badgeTextColorClass: "text-[#0F766E]",
      badgeRimColor: "#2DD4BF",
      buttonVariant: "mint",
      speakerBorderClass: "border-[#5EEAD4]",
      speakerLipColor: "#FB923C",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#99F6E4] via-[#E0F2FE] to-[#FEF3C7]",
    },
  },

  // ==========================================================================
  // GÓC 3: CHẶNG 8, CHẶNG 9 & TIỆN ÍCH (CÓ ĐỦ 3 ẢNH BÌA 3D MỚI)
  // ==========================================================================
  {
    id: "wind-chime-orchestra",
    zone: "sensory_garden",
    href: "/kids/wind-chime-orchestra",
    title: "Dàn Nhạc Chuông Gió Tinh Tú",
    kidStageBadge: "Chặng 8 • Êm tai",
    kidInviteText:
      "Gảy 5 ống chuông tre ngân vang dịu dàng và tập nói khẽ ở nơi yên tĩnh nhé!",
    kidButtonLabel: "Gảy chuông gió!",
    kidButtonEmoji: "🎐",
    parentSkillNote:
      "Điều hòa thính giác & Âm lượng ngữ cảnh: Nhạc cụ ngũ cung khóa trần âm lượng an toàn kèm bài tập điều chỉnh giọng nói theo không gian.",
    emoji: "🎐🎵",
    coverImageSrc: "/illustrations/covers/dan-nhac-chuong-gio.jpg",
    // Xanh Ngọc bích dịu #34D399 -> #0D9488 | Đế 3D #115E59
    theme: {
      cardBorderClass:
        "border-2 border-[#6EE7B7] border-b-[7px] border-b-[#0D9488]",
      cardLaunchingRingClass: "ring-4 ring-[#2DD4BF]/50 border-[#115E59]",
      cardGlow: "rgba(52, 211, 153, 0.22)",
      cardGlowHover: "rgba(13, 148, 136, 0.34)",
      cardHalo: "rgba(45, 212, 191, 0.42)",
      badgeBorderClass: "border-[#5EEAD4]",
      badgeTextColorClass: "text-[#115E59]",
      badgeRimColor: "#2DD4BF",
      buttonVariant: "jade",
      speakerBorderClass: "border-[#5EEAD4]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#99F6E4] via-[#E0F2FE] to-[#F0FDF4]",
    },
  },
  {
    id: "star-garden",
    zone: "sensory_garden",
    href: "/kids/star-garden",
    title: "Khu Vườn Sao Ánh Sáng",
    kidStageBadge: "Chặng 9 • Tưới hoa",
    kidInviteText:
      "Dùng ngôi sao bé tích lũy được để tưới 6 chậu hoa nở rộ rực rỡ trong vườn!",
    kidButtonLabel: "Vào tưới hoa!",
    kidButtonEmoji: "🌟",
    parentSkillNote:
      "Củng cố động lực tích cực không áp lực: Đổi Sao Ánh Sáng chăm sóc 6 loài hoa Việt Nam sinh trưởng qua 3 giai đoạn.",
    emoji: "🌟🌱",
    coverImageSrc: "/illustrations/covers/khu-vuon-sao-anh-sang.jpg",
    // Vàng Nắng ấm chuyển Cam mật ong #FBBF24 -> #D97706 | Đế 3D #B45309
    theme: {
      cardBorderClass:
        "border-2 border-[#FCD34D] border-b-[7px] border-b-[#D97706]",
      cardLaunchingRingClass: "ring-4 ring-[#FBBF24]/55 border-[#D97706]",
      cardGlow: "rgba(251, 191, 36, 0.24)",
      cardGlowHover: "rgba(217, 119, 6, 0.36)",
      cardHalo: "rgba(251, 191, 36, 0.45)",
      badgeBorderClass: "border-[#FCD34D]",
      badgeTextColorClass: "text-[#B45309]",
      badgeRimColor: "#F59E0B",
      buttonVariant: "amber",
      speakerBorderClass: "border-[#FCD34D]",
      speakerLipColor: "#D97706",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#FEF08A] via-[#FEF3C7] to-[#DCFCE7]",
    },
  },
  {
    id: "communication-cards",
    zone: "sensory_garden",
    href: "/kids/communication-cards",
    title: "Bảng 12 Thẻ Nói Giúp Con",
    kidStageBadge: "Tiện ích • Nói giúp bé",
    kidInviteText:
      "Chạm vào thẻ hình để máy đọc to điều con đang cảm thấy hoặc muốn nhờ bố mẹ!",
    kidButtonLabel: "Mở thẻ nói!",
    kidButtonEmoji: "🗣️",
    parentSkillNote:
      "Giao tiếp bổ trợ và thay thế (AAC Tiếng Việt): 12 mẫu câu lễ phép giúp trẻ dễ dàng bày tỏ cảm xúc, nhu cầu giác quan và kết bạn.",
    emoji: "🗣️💚",
    coverImageSrc: "/illustrations/covers/bang-12-the-noi-giup-con.jpg",
    // Xanh Lá mầm tươi #34D399 -> #10B981 | Đế 3D #047857
    theme: {
      cardBorderClass:
        "border-2 border-[#6EE7B7] border-b-[7px] border-b-[#10B981]",
      cardLaunchingRingClass: "ring-4 ring-[#34D399]/50 border-[#047857]",
      cardGlow: "rgba(52, 211, 153, 0.22)",
      cardGlowHover: "rgba(16, 185, 129, 0.34)",
      cardHalo: "rgba(52, 211, 153, 0.44)",
      badgeBorderClass: "border-[#6EE7B7]",
      badgeTextColorClass: "text-[#047857]",
      badgeRimColor: "#10B981",
      buttonVariant: "sprout",
      speakerBorderClass: "border-[#6EE7B7]",
      speakerLipColor: "#F59E0B",
      fallbackCoverGradient:
        "bg-gradient-to-b from-[#A7F3D0] via-[#E0F2FE] to-[#FFFDF6]",
    },
  },
];

export default function KidsWorldMapPage() {
  const router = useRouter();
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [exploredStationsCount, setExploredStationsCount] = useState<number>(1);
  const [selectedZone, setSelectedZone] =
    useState<KidsZoneId>("emotion_friends");
  const [launchingCardId, setLaunchingCardId] = useState<string | null>(null);
  const [pressedCoverCardId, setPressedCoverCardId] = useState<string | null>(
    null
  );
  const [openInfoCardId, setOpenInfoCardId] = useState<string | null>(null);

  const isNavigatingRef = useRef<boolean>(false);
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const child = ensureActiveChildForPlay();
      setActiveChild(child);
      const sessions = listGameSessionsByChild(child.id);
      const distinctActivities = new Set(
        sessions.map((s) => s.summaryMetrics?.activityKey ?? s.gameType)
      );
      setExploredStationsCount(Math.max(1, distinctActivities.size));
    };

    sync();
    window.addEventListener(STORAGE_CHANGE_EVENT, sync);
    return () => {
      stopVietnameseSpeech();
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
      window.removeEventListener(STORAGE_CHANGE_EVENT, sync);
    };
  }, []);

  const visibleActivities = KIDS_ACTIVITIES.filter(
    (act) => act.zone === selectedZone
  );

  const triggerStationLaunch = (
    activity: ActivityCardItem,
    e?: MouseEvent<HTMLElement>
  ) => {
    if (e) {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        ("button" in e && e.button !== 0)
      ) {
        return;
      }
      e.preventDefault();
    }

    if (isNavigatingRef.current) return;
    isNavigatingRef.current = true;

    stopVietnameseSpeech();
    playSoftWoodTap();
    setLaunchingCardId(activity.id);

    const osReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const appReducedMotion = getSensoryPreferences().reducedMotion;
    const delayMs = osReducedMotion || appReducedMotion ? 90 : 185;

    navTimerRef.current = window.setTimeout(() => {
      router.push(activity.href);
    }, delayMs);
  };

  return (
    <div className="space-y-8">
      {/* 1. KHUNG CHÀO MỪNG TRUNG TÂM "3D HERO WELCOME BANNER" */}
      <section
        aria-label="Lời chào mừng Khu Vườn Tinh Tú"
        className="animate-hero-spring relative overflow-hidden rounded-[32px] border-4 border-white bg-gradient-to-r from-sky-100/90 via-white to-amber-50/90 p-5 shadow-[0_16px_34px_-12px_rgba(2,132,199,0.16),0_6px_0_0_#BAE6FD] sm:p-7"
      >
        <span
          aria-hidden="true"
          className="animate-star-soft pointer-events-none absolute top-3.5 left-4 text-base opacity-70 select-none"
        >
          ✨
        </span>
        <span
          aria-hidden="true"
          className="animate-cloud-float-delayed pointer-events-none absolute right-5 bottom-3 text-base opacity-70 select-none"
        >
          ⭐
        </span>

        <div className="relative z-10 flex flex-col items-center justify-between gap-5 md:flex-row">
          <MascotHeroAvatar />

          <div className="flex-1 space-y-1.5 text-center md:text-left">
            {activeChild && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/90 px-3 py-0.5 text-xs font-extrabold text-sky-700 shadow-2xs">
                <span>🌟 Hành trình của {activeChild.nickname}</span>
              </span>
            )}
            <h1 className="text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">
              Chào nhà thám hiểm nhí! 👋
            </h1>
            <p className="text-lg font-bold leading-relaxed text-slate-600 sm:text-xl">
              Hôm nay mình cùng ghé chơi trạm nào nhỉ?
            </p>
          </div>

          <Link
            href="/kids/star-garden"
            onClick={() => playSoftWoodTap()}
            title="Ghé Khu Vườn Sao Ánh Sáng tưới hoa"
            className="flex shrink-0 items-center gap-3.5 rounded-[26px] border-2 border-[#FDE68A] border-b-[6px] border-b-[#F59E0B] bg-gradient-to-b from-white via-[#FFFBEB] to-[#FEF3C7] px-5 py-3.5 text-[#78350F] shadow-sm transition-transform hover:-translate-y-1 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <StarBadgeArtwork />
            <div className="text-left">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black leading-none text-[#92400E] sm:text-3xl">
                  {activeChild ? activeChild.lightStars : 5}
                </span>
                <span className="text-sm font-extrabold text-[#B45309]">
                  Sao vàng
                </span>
              </div>
              <span className="mt-1 block rounded-full bg-amber-200/60 px-2.5 py-0.5 text-xs font-extrabold text-[#92400E]">
                Đã mở {exploredStationsCount} trạm vui
              </span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sky-200/60 pt-4">
          <div
            role="tablist"
            aria-label="Chọn nhóm trạm vui chơi"
            className="flex flex-wrap items-center gap-2.5"
          >
            {KIDS_ZONE_TABS.map((zone) => {
              const isSelected = zone.id === selectedZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    stopVietnameseSpeech();
                    setOpenInfoCardId(null);
                    playSoftWoodTap();
                    setSelectedZone(zone.id);
                  }}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-extrabold whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 sm:text-base ${
                    isSelected
                      ? zone.activeClass
                      : "border-slate-200/90 border-b-[4px] border-b-slate-300/80 bg-white/80 text-slate-600 hover:border-sky-300 hover:bg-white"
                  }`}
                >
                  <span aria-hidden="true">{zone.emoji}</span>
                  <span>{zone.title}</span>
                </button>
              );
            })}
          </div>

          <Link
            href="/kids/communication-cards"
            onClick={() => playSoftWoodTap()}
            className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-[#5EEAD4] border-b-[4px] border-b-[#10B981] bg-[#F0FDFA] px-4 py-2 text-sm font-extrabold whitespace-nowrap text-[#047857] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
          >
            <MessageSquareHeart className="h-4 w-4 shrink-0" />
            <span>12 Thẻ Nói Giúp Con</span>
          </Link>
        </div>
      </section>

      {/* 2. LƯỚI THẺ 3D ĐỒNG BỘ 10/10 ẢNH BÌA 3D & LIÊN KẾT TƯƠNG TÁC COVER <-> MAIN 3D BUTTON */}
      <section
        key={selectedZone}
        aria-label="Danh sách các trạm hoạt động"
        className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:gap-8"
      >
        {visibleActivities.map((activity, idx) => {
          const isLaunching = launchingCardId === activity.id;
          const isCoverPressed = pressedCoverCardId === activity.id;
          const isParentInfoOpen = openInfoCardId === activity.id;
          const reduceMotionEnabled =
            typeof window !== "undefined" &&
            (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
              getSensoryPreferences().reducedMotion);

          return (
            <article
              key={activity.id}
              style={
                {
                  animationDelay: `${idx * 100}ms`,
                  "--card-glow": activity.theme.cardGlow,
                  "--card-glow-hover": activity.theme.cardGlowHover,
                  "--card-halo": activity.theme.cardHalo,
                } as CSSProperties
              }
              className={`toy-card-3d animate-card-stagger group flex flex-col justify-between overflow-hidden ${activity.theme.cardBorderClass} ${
                isLaunching
                  ? reduceMotionEnabled
                    ? activity.theme.cardLaunchingRingClass
                    : `toy-card-launching ${activity.theme.cardLaunchingRingClass}`
                  : ""
              }`}
            >
              <h2 className="sr-only">{activity.title}</h2>

              <div>
                {/* TẦNG 1: ẢNH BÌA 3D 16:9 TRÀN VIỀN + PILL GÓC TRÁI + NÚT ⓘ GÓC PHẢI */}
                <ActivityCoverBanner
                  title={activity.title}
                  href={activity.href}
                  kidStageBadge={activity.kidStageBadge}
                  emoji={activity.emoji}
                  coverImageSrc={activity.coverImageSrc}
                  fallbackGradientClass={activity.theme.fallbackCoverGradient}
                  badgeBorderClass={activity.theme.badgeBorderClass}
                  badgeTextColorClass={activity.theme.badgeTextColorClass}
                  badgeRimColor={activity.theme.badgeRimColor}
                  isParentInfoOpen={isParentInfoOpen}
                  onOpenImageNavigate={(e) => triggerStationLaunch(activity, e)}
                  onCoverPressChange={(pressed) =>
                    setPressedCoverCardId(pressed ? activity.id : null)
                  }
                  onToggleParentInfo={() =>
                    setOpenInfoCardId((prev) =>
                      prev === activity.id ? null : activity.id
                    )
                  }
                />

                {/* NGĂN MỞ RỘNG NHẸ "ⓘ GÓC PHỤ HUYNH" */}
                {isParentInfoOpen && (
                  <div
                    role="region"
                    aria-label={`Thông tin dành cho phụ huynh về ${activity.title}`}
                    className="mx-5 mt-4 rounded-2xl border border-sky-200 bg-sky-50/90 p-3.5 text-sm leading-relaxed text-slate-700 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-sky-800 uppercase">
                        <Info className="h-3.5 w-3.5" />
                        Góc phụ huynh & giáo viên
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setOpenInfoCardId(null);
                        }}
                        aria-label="Đóng thông tin phụ huynh"
                        className="rounded-full p-1 text-slate-500 hover:bg-white hover:text-slate-800"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 font-medium text-slate-700">
                      {activity.parentSkillNote}
                    </p>
                  </div>
                )}

                {/* TẦNG 2: LỜI RỦ RÊ NGẮN GỌN CHO BÉ */}
                <div className="px-5 pt-5 pb-2 sm:px-6">
                  <p className="text-base font-semibold leading-relaxed text-slate-700 sm:text-lg">
                    {activity.kidInviteText}
                  </p>
                </div>
              </div>

              {/* TẦNG 3: CẶP NÚT [🔊 ReadAloudButton Độc lập] + [Main Kid3DButton Đồng bộ Ảnh bìa] */}
              <div className="flex items-center gap-3 px-5 pt-3 pb-6 sm:px-6">
                <ReadAloudButton
                  stationTitle={activity.title}
                  inviteText={activity.kidInviteText}
                  borderAccentClass={activity.theme.speakerBorderClass}
                  lipColor={activity.theme.speakerLipColor}
                />

                <Kid3DButton
                  variant={activity.theme.buttonVariant}
                  label={activity.kidButtonLabel}
                  emoji={activity.kidButtonEmoji}
                  href={activity.href}
                  isLaunching={isLaunching}
                  isLinkedPressed={isCoverPressed}
                  ariaLabel={`${activity.kidButtonLabel} — Mở trạm ${activity.title}`}
                  onClick={(e) => triggerStationLaunch(activity, e)}
                  className="flex-1"
                />
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
