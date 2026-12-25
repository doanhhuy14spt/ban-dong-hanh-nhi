import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

export type TouchButtonVariant =
  | "kidPrimary"
  | "calmTeal"
  | "parentNavy"
  | "warmOutline"
  | "amberStar"
  | "subtle";

export interface TouchButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TouchButtonVariant;
  icon?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

const VARIANT_STYLES: Record<TouchButtonVariant, string> = {
  kidPrimary:
    "bg-kid-primary text-white shadow-sm hover:bg-[#0369A1] focus-visible:ring-kid-primary",
  calmTeal:
    "bg-calm-teal text-white shadow-sm hover:bg-[#0F766E] focus-visible:ring-calm-teal",
  parentNavy:
    "bg-parent-navy text-white shadow-sm hover:bg-[#1E40AF] focus-visible:ring-parent-navy",
  warmOutline:
    "bg-kid-card text-slate-ink border-2 border-[#CBD5E1] hover:border-kid-primary hover:bg-[#F0F9FF] focus-visible:ring-kid-primary",
  amberStar:
    "bg-[#FEF3C7] text-[#92400E] border-2 border-star-amber hover:bg-[#FDE68A] focus-visible:ring-star-amber",
  subtle:
    "bg-white/90 text-slate-ink border border-[#E2E8F0] hover:bg-[#F1F5F9] focus-visible:ring-slate-400",
};

/**
 * Chuẩn React 19.3: Truyền ref trực tiếp như prop thông thường (không dùng forwardRef cũ).
 * Đảm bảo kích thước vùng chạm tối thiểu 56px x 56px (min-h-14 min-w-14) và bo góc lớn.
 */
export function TouchButton({
  variant = "kidPrimary",
  icon,
  className = "",
  children,
  ref,
  type = "button",
  ...rest
}: TouchButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex min-h-14 min-w-14 items-center justify-center gap-3 rounded-2xl px-6 py-3.5 text-lg font-semibold leading-relaxed transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_STYLES[variant]} ${className}`}
      {...rest}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
}
