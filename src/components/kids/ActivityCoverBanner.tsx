"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { Info } from "lucide-react";

interface ActivityCoverBannerProps {
  title: string;
  href: string;
  kidStageBadge: string;
  emoji: string;
  coverImageSrc?: string;
  fallbackGradientClass: string;
  badgeBorderClass: string;
  badgeTextColorClass: string;
  badgeRimColor: string;
  isParentInfoOpen: boolean;
  onOpenImageNavigate: (e: MouseEvent<HTMLAnchorElement>) => void;
  onCoverPressChange?: (pressed: boolean) => void;
  onToggleParentInfo: () => void;
}

/**
 * Tầng 1 của Card Hoạt Động:
 * - Khi có `coverImageSrc`: Hiển thị ảnh bìa 3D sắc nét tràn viền 16:9 (`aspect-video w-full object-cover`),
 *   ẩn hoàn toàn khung cầu vồng fallback để giữ trọn vẹn chữ nghệ thuật 3D trong ảnh.
 * - Góc trên trái (`top-3 left-3`): Pill 3D nhỏ gọn `bg-white/90 backdrop-blur-sm` kèm viền màu chủ đạo.
 * - Góc trên phải (`top-3 right-3`): Nút tròn `ⓘ` tách sự kiện độc lập (`preventDefault` + `stopPropagation`).
 */
export function ActivityCoverBanner({
  title,
  href,
  kidStageBadge,
  emoji,
  coverImageSrc,
  fallbackGradientClass,
  badgeBorderClass,
  badgeTextColorClass,
  badgeRimColor,
  isParentInfoOpen,
  onOpenImageNavigate,
  onCoverPressChange,
  onToggleParentInfo,
}: ActivityCoverBannerProps) {
  const [imageError, setImageError] = useState(false);
  const showPhotoCover = Boolean(coverImageSrc) && !imageError;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-t-[25px] bg-[#EAF7FF]">
      {/* Liên kết trực quan: Bé bấm trực tiếp vào Ảnh bìa 3D sẽ dẫn thẳng vào trạm giống như bấm Main 3D Button */}
      <Link
        href={href}
        onClick={onOpenImageNavigate}
        onPointerDown={() => onCoverPressChange?.(true)}
        onPointerUp={() => onCoverPressChange?.(false)}
        onPointerLeave={() => onCoverPressChange?.(false)}
        onPointerCancel={() => onCoverPressChange?.(false)}
        aria-label={`Mở trạm ${title}`}
        className="block h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-300"
      >
        {showPhotoCover && coverImageSrc ? (
          <>
            <img
              src={coverImageSrc}
              alt={`Ảnh bìa 3D trạm ${title}`}
              loading="eager"
              decoding="async"
              onError={() => setImageError(true)}
              className="toy-card-cover-img h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03] select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-2.5 bg-gradient-to-b from-white/35 to-transparent"
            />
          </>
        ) : (
          /* Fallback UI dự phòng chỉ kích hoạt nếu tệp ảnh bị thiếu hoặc lỗi tải */
          <div
            className={`toy-card-cover-img relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-5 text-center transition-transform duration-300 group-hover:scale-[1.03] ${fallbackGradientClass}`}
          >
            <div className="relative z-10 flex h-18 w-24 items-center justify-center rounded-3xl border-2 border-white bg-white/92 text-4xl shadow-sm">
              <span role="img" aria-hidden="true">
                {emoji}
              </span>
            </div>
            <p className="relative z-10 mt-2.5 rounded-full border-2 border-white bg-white/95 px-4 py-1 text-base font-black tracking-tight text-slate-800 shadow-2xs sm:text-lg">
              {title}
            </p>
          </div>
        )}
      </Link>

      {/* Góc trên trái (top-3 left-3): Pill 3D nhỏ gọn bg-white/90 backdrop-blur-sm kèm viền màu chủ đạo */}
      <span
        style={{ "--badge-rim": badgeRimColor } as CSSProperties}
        className={`toy-pill-badge pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center rounded-full border-2 bg-white/90 px-3 py-1 text-xs font-extrabold tracking-tight shadow-2xs backdrop-blur-sm ${badgeBorderClass} ${badgeTextColorClass}`}
      >
        {kidStageBadge}
      </span>

      {/* Góc trên phải (top-3 right-3): Nút tròn ⓘ tách biệt hoàn toàn sự kiện khỏi vùng bấm Ảnh bìa */}
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggleParentInfo();
        }}
        aria-expanded={isParentInfoOpen}
        aria-label={`Góc phụ huynh: Xem mục tiêu kỹ năng của trạm ${title}`}
        title="Góc phụ huynh: Xem mục tiêu kỹ năng chuyên môn"
        className={`absolute top-3 right-3 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border shadow-xs backdrop-blur-sm transition-all ${
          isParentInfoOpen
            ? "border-sky-400 bg-sky-600 text-white"
            : "border-white/90 bg-white/88 text-slate-600 hover:bg-white hover:text-slate-900"
        }`}
      >
        <Info className="h-4 w-4" />
      </button>
    </div>
  );
}
