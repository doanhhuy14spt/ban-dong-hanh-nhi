"use client";

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import Link from "next/link";

export type Kid3DButtonVariant =
  | "sky"
  | "mint"
  | "coral"
  | "lavender"
  | "emerald"
  | "jade"
  | "sprout"
  | "amber";

interface VariantPalette {
  faceGradientClass: string;
  lipColor: string;
  glowColor: string;
  focusRingClass: string;
}

const VARIANT_PALETTES: Record<Kid3DButtonVariant, VariantPalette> = {
  // Chặng 1 (Thám Tử Cảm Xúc) & Chặng 5 (Đoàn Tàu Thói Quen): Xanh da trời tươi #38BDF8 -> #0284C7 | Đế #0369A1
  sky: {
    faceGradientClass: "bg-gradient-to-b from-[#38BDF8] to-[#0284C7]",
    lipColor: "#0369A1",
    glowColor: "rgba(2, 132, 199, 0.32)",
    focusRingClass: "focus-visible:ring-sky-300",
  },
  // Chặng 2 (Trạm Chuyền Bóng) & Chặng 7 (Hành Trang Sự Kiện Mới): Xanh Ngọc lam #2DD4BF -> #0D9488 | Đế #0F766E
  mint: {
    faceGradientClass: "bg-gradient-to-b from-[#2DD4BF] to-[#0D9488]",
    lipColor: "#0F766E",
    glowColor: "rgba(13, 148, 136, 0.32)",
    focusRingClass: "focus-visible:ring-teal-300",
  },
  // Biến thể Cam san hô 3D
  coral: {
    faceGradientClass: "bg-gradient-to-b from-[#FB923C] to-[#EA580C]",
    lipColor: "#C2410C",
    glowColor: "rgba(234, 88, 12, 0.32)",
    focusRingClass: "focus-visible:ring-orange-300",
  },
  // Chặng 3 (Lăng Kính Hiểu Ý) & Chặng 6 (Vũ Điệu Đổi Luật): Tím Lavender tươi #A78BFA -> #7C3AED | Đế #5B21B6
  lavender: {
    faceGradientClass: "bg-gradient-to-b from-[#A78BFA] to-[#7C3AED]",
    lipColor: "#5B21B6",
    glowColor: "rgba(124, 58, 237, 0.34)",
    focusRingClass: "focus-visible:ring-violet-300",
  },
  // Chặng 4 (Câu Chuyện Của Mình): Emerald #34D399 -> #059669 | Đế #047857
  emerald: {
    faceGradientClass: "bg-gradient-to-b from-[#34D399] to-[#059669]",
    lipColor: "#047857",
    glowColor: "rgba(5, 150, 105, 0.32)",
    focusRingClass: "focus-visible:ring-emerald-300",
  },
  // Chặng 8 (Dàn Nhạc Chuông Gió Tinh Tú): Xanh Ngọc bích dịu #34D399 -> #0D9488 | Đế #115E59
  jade: {
    faceGradientClass: "bg-gradient-to-b from-[#34D399] to-[#0D9488]",
    lipColor: "#115E59",
    glowColor: "rgba(13, 148, 136, 0.32)",
    focusRingClass: "focus-visible:ring-teal-300",
  },
  // Tiện ích (Bảng 12 Thẻ Nói Giúp Con): Xanh Lá mầm tươi #34D399 -> #10B981 | Đế #047857
  sprout: {
    faceGradientClass: "bg-gradient-to-b from-[#34D399] to-[#10B981]",
    lipColor: "#047857",
    glowColor: "rgba(16, 185, 129, 0.32)",
    focusRingClass: "focus-visible:ring-emerald-300",
  },
  // Chặng 9 (Khu Vườn Sao Ánh Sáng): Vàng Nắng ấm chuyển Cam mật ong #FBBF24 -> #D97706 | Đế #B45309
  amber: {
    faceGradientClass: "bg-gradient-to-b from-[#FBBF24] to-[#D97706]",
    lipColor: "#B45309",
    glowColor: "rgba(217, 119, 6, 0.34)",
    focusRingClass: "focus-visible:ring-amber-300",
  },
};

export interface Kid3DButtonProps {
  variant: Kid3DButtonVariant;
  label: string;
  emoji?: string;
  icon?: ReactNode;
  href?: string;
  isLaunching?: boolean;
  isLinkedPressed?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
}

/**
 * Nút bấm đồ chơi 3D vật lý (3-Layer Tactile Look):
 * - Liên kết đồng bộ `group-hover` với Ảnh bìa 3D phía trên: khi bé rê chuột lên Ảnh bìa hoặc Nút,
 *   nút sáng nhẹ và nhấc `-1px` (`group-hover:-translate-y-[1px] group-hover:brightness-105`).
 * - Khi nhấn giữ (`active` hoặc bấm giữ trên Ảnh bìa `isLinkedPressed`), nút lún xuống đế 3D (`translate-y-[4px]`).
 */
export function Kid3DButton({
  variant,
  label,
  emoji,
  icon,
  href,
  isLaunching = false,
  isLinkedPressed = false,
  disabled = false,
  className = "",
  ariaLabel,
  onClick,
}: Kid3DButtonProps) {
  const palette = VARIANT_PALETTES[variant];

  const cssVars = {
    "--btn-lip": palette.lipColor,
    "--btn-glow": palette.glowColor,
  } as CSSProperties;

  const isDepressed = isLaunching || isLinkedPressed;

  const sharedClasses = [
    "group/kidbtn relative inline-flex min-h-[55px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-5 sm:px-6 text-center select-none",
    "whitespace-nowrap font-extrabold text-base sm:text-lg tracking-wide text-white",
    palette.faceGradientClass,
    // Cấu trúc khối 3D 3 lớp: viền bóng mép trên + đế cứng 6px + bóng mềm lan nhẹ
    "shadow-[inset_0_2px_1px_rgba(255,255,255,0.45),0_6px_0_var(--btn-lip),0_10px_18px_-4px_var(--btn-glow)]",
    "transition-all duration-150",
    // Đồng bộ Hover từ cả Card/Ảnh bìa (`group-hover`) và chính nút (`hover`)
    "group-hover:-translate-y-[1px] group-hover:brightness-105 group-hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.52),0_7px_0_var(--btn-lip),0_13px_20px_-4px_var(--btn-glow)]",
    "hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.55),0_7px_0_var(--btn-lip),0_14px_22px_-4px_var(--btn-glow)]",
    // Active / Touch press: lún thật xuống đế 3D (4px–5px) tức thì trong 75ms
    "active:translate-y-[4px] active:duration-75 active:shadow-[inset_0_1px_1px_rgba(255,255,255,0.32),0_2px_0_var(--btn-lip),0_3px_6px_-2px_rgba(15,23,42,0.16)]",
    isDepressed
      ? "!translate-y-[4px] brightness-105 !shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_2px_0_var(--btn-lip)]"
      : "",
    // Trợ năng bàn phím
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2",
    palette.focusRingClass,
    disabled ? "pointer-events-none opacity-60" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {isLaunching && (
        <>
          <span
            aria-hidden="true"
            className="animate-star-burst-left pointer-events-none absolute top-1 left-4 text-base select-none"
          >
            ✨
          </span>
          <span
            aria-hidden="true"
            className="animate-star-burst-right pointer-events-none absolute top-1 right-4 text-base select-none"
          >
            ⭐
          </span>
        </>
      )}

      <span>{label}</span>

      {icon ? (
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center transition-transform duration-200 group-hover:scale-110 group-hover/kidbtn:scale-110 group-hover/kidbtn:-rotate-6"
        >
          {icon}
        </span>
      ) : emoji ? (
        <span
          aria-hidden="true"
          className="inline-block shrink-0 text-xl leading-none transition-transform duration-200 group-hover:scale-110 group-hover/kidbtn:scale-115 group-hover/kidbtn:-rotate-6"
        >
          {emoji}
        </span>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label={ariaLabel}
        style={cssVars}
        className={sharedClasses}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      style={cssVars}
      className={sharedClasses}
    >
      {content}
    </button>
  );
}
