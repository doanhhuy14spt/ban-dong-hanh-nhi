"use client";

import { useState } from "react";
import { InteractiveFacePortrait } from "@/components/kids/InteractiveFacePortrait";
import type { IllustrationSceneKey } from "@/types";

interface StoryIllustrationProps {
  sceneKey: IllustrationSceneKey;
  caption?: string;
  autoHighlightFaceCue?: boolean;
}

const FACE_EXPRESSION_KEYS = new Set<IllustrationSceneKey>([
  "ice_cream_drop",
  "nervous_speech",
  "happy_painting",
  "loud_drum",
  "broken_crayon",
  "friendly_joke",
  "team_project",
]);

const WATERCOLOR_SCENE_MAP: Record<
  string,
  {
    imageSrc: string;
    vietnameseBadge: string;
    fallbackEmoji: string;
    bgClass: string;
  }
> = {
  school_yard: {
    imageSrc: "/illustrations/scenes/san-truong.jpg",
    vietnameseBadge: "Sân trường Tiểu học Việt Nam giờ ra chơi",
    fallbackEmoji: "🏫🌳",
    bgClass: "from-[#E0F2FE] to-[#F0FDFA] border-[#BAE6FD]",
  },
  classroom: {
    imageSrc: "/illustrations/scenes/lop-hoc.jpg",
    vietnameseBadge: "Lớp học Thân thương & Góc Thư viện Xanh",
    fallbackEmoji: "📚🪴",
    bgClass: "from-[#F0F9FF] to-[#FFFDF9] border-[#BAE6FD]",
  },
  canteen: {
    imageSrc: "/illustrations/scenes/nha-an.jpg",
    vietnameseBadge: "Nhà ăn Bán trú Ngăn nắp & Thân thiện",
    fallbackEmoji: "🍱👣",
    bgClass: "from-[#FEF3C7] to-[#FFFDF9] border-[#FDE68A]",
  },
  home_living: {
    imageSrc: "/illustrations/scenes/gia-dinh.jpg",
    vietnameseBadge: "Góc ấm Gia đình Việt Nam Yêu thương",
    fallbackEmoji: "🏡💛",
    bgClass: "from-[#FFFDF9] to-[#F0FDFA] border-[#99F6E4]",
  },
  park: {
    imageSrc: "/illustrations/scenes/cong-vien.jpg",
    vietnameseBadge: "Công viên Ven hồ Xanh mát Bình yên",
    fallbackEmoji: "🌳🦢",
    bgClass: "from-[#CCFBF1] to-[#F0F9FF] border-[#99F6E4]",
  },
  bear_guide: {
    imageSrc: "/illustrations/scenes/vuon-tinh-tu.jpg",
    vietnameseBadge: "Khu Vườn Tinh Tú Diệu Kỳ",
    fallbackEmoji: "🐻🌟",
    bgClass: "from-[#FEF3C7] to-[#F0F9FF] border-[#FDE68A]",
  },
  rabbit_gaze: {
    imageSrc: "/illustrations/scenes/vuon-tinh-tu.jpg",
    vietnameseBadge: "Khu Vườn Tinh Tú Diệu Kỳ",
    fallbackEmoji: "🐰🌟",
    bgClass: "from-[#E0E7FF] to-[#FFFDF9] border-[#C7D2FE]",
  },
};

/**
 * Thành phần Tranh Minh Họa Dịu Giác Quan 100% Thuần Việt:
 * - Tự động hiển thị Chân dung Học sinh Việt Nam kèm Kính lúp Thám tử cho các thẻ cảm xúc.
 * - Hiển thị Tranh màu nước bối cảnh trường học / gia đình Việt Nam cho các câu chuyện xã hội.
 */
export function StoryIllustration({
  sceneKey,
  caption,
  autoHighlightFaceCue = false,
}: StoryIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (FACE_EXPRESSION_KEYS.has(sceneKey)) {
    return (
      <InteractiveFacePortrait
        expressionKey={sceneKey}
        emotionHint={caption ?? "Quan sát ánh mắt, lông mày và khóe miệng của bạn."}
        autoHighlightCue={autoHighlightFaceCue}
      />
    );
  }

  const sceneCfg =
    WATERCOLOR_SCENE_MAP[sceneKey] ?? WATERCOLOR_SCENE_MAP.school_yard;

  return (
    <figure
      className={`overflow-hidden rounded-3xl border-2 bg-gradient-to-br ${sceneCfg.bgClass} p-4 shadow-2xs sm:p-5`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/80">
        {!imgFailed ? (
          <img
            src={sceneCfg.imageSrc}
            alt={sceneCfg.vietnameseBadge}
            onError={() => setImgFailed(true)}
            className="mx-auto max-h-72 w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-48 items-center justify-center text-6xl">
            {sceneCfg.fallbackEmoji}
          </div>
        )}

        <span className="absolute top-3 left-3 rounded-2xl bg-white/92 px-3.5 py-1.5 text-sm font-bold text-slate-ink shadow-xs backdrop-blur-xs">
          🎨 {sceneCfg.vietnameseBadge}
        </span>
      </div>

      {caption && (
        <figcaption className="mt-3.5 rounded-2xl bg-white/85 px-4 py-2.5 text-center text-base font-medium leading-relaxed text-slate-ink">
          💡 Gợi ý quan sát cho bé: <strong>{caption}</strong>
        </figcaption>
      )}
    </figure>
  );
}
