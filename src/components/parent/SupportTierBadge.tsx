import { AlertCircle, CheckCircle2, Compass, Stethoscope } from "lucide-react";
import { SUPPORT_TIER_METADATA } from "@/lib/scoring/screening-scorer";
import type { DomainScoreDetail, ScreeningDomainCode, SupportTier } from "@/types";

interface SupportTierBadgeProps {
  tier: SupportTier;
  totalScore: number;
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
}

const TIER_STYLES: Record<
  SupportTier,
  {
    wrapper: string;
    pill: string;
    scoreBox: string;
  }
> = {
  emerald: {
    wrapper: "border-[#5EEAD4] bg-[#F0FDFA]",
    pill: "bg-[#CCFBF1] text-[#115E59] border border-[#5EEAD4]",
    scoreBox: "bg-calm-teal text-white",
  },
  amber: {
    wrapper: "border-[#FCD34D] bg-[#FFFBEB]",
    pill: "bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]",
    scoreBox: "bg-[#D97706] text-white",
  },
  deep_blue: {
    wrapper: "border-[#93C5FD] bg-[#EFF6FF]",
    pill: "bg-[#DBEAFE] text-parent-navy border border-[#60A5FA]",
    scoreBox: "bg-parent-navy text-white",
  },
};

export function SupportTierBadge({
  tier,
  totalScore,
  domainScores,
}: SupportTierBadgeProps) {
  const info = SUPPORT_TIER_METADATA[tier];
  const style = TIER_STYLES[tier];

  const highSupportDomains = Object.values(domainScores).filter(
    (d) => d.needsFocusedSupport
  );

  return (
    <div className={`rounded-3xl border-2 p-6 shadow-xs ${style.wrapper}`}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-bold ${style.pill}`}
          >
            {tier === "emerald" && <CheckCircle2 className="h-4 w-4" />}
            {tier === "amber" && <Compass className="h-4 w-4" />}
            {tier === "deep_blue" && <Stethoscope className="h-4 w-4" />}
            <span>{info.badgeTitle}</span>
          </span>
          <h3 className="text-xl font-bold text-slate-ink sm:text-2xl">
            {info.headline}
          </h3>
        </div>

        <div
          className={`flex shrink-0 flex-col items-center justify-center rounded-2xl px-5 py-3 text-center shadow-xs ${style.scoreBox}`}
        >
          <span className="text-xs font-medium uppercase tracking-wider opacity-90">
            Tổng điểm sàng lọc (S)
          </span>
          <span className="text-2xl font-bold sm:text-3xl">
            {totalScore} <span className="text-base font-normal opacity-85">/ 75</span>
          </span>
        </div>
      </div>

      <p className="mt-4 text-base leading-relaxed text-slate-ink">
        {info.guidance}
      </p>

      {highSupportDomains.length > 0 && (
        <div className="mt-4 rounded-2xl border border-[#F59E0B] bg-white/90 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
            <div className="text-sm leading-relaxed text-slate-ink sm:text-base">
              <p className="font-bold text-[#92400E]">
                Lưu ý chuyên biệt theo từng trụ cột (Điểm thô Dk ≥ 10/15):
              </p>
              <p className="mt-1">
                Trẻ đang cần sự thấu hiểu và hỗ trợ ưu tiên ở lĩnh vực:{" "}
                <strong>
                  {highSupportDomains
                    .map((d) => `${d.label} (${d.rawScore}/15 điểm)`)
                    .join("; ")}
                </strong>
                .
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
