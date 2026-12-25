import { Star } from "lucide-react";

interface VisualScheduleBarProps {
  totalSteps: number;
  currentStepIndex: number; // 0-based
  label?: string;
}

/**
 * Thanh Lịch Trình Trực Quan bằng Ngôi Sao Ánh Sáng (Hạng mục 5.2 & 7.4 - MASTER BLUEPRINT):
 * Báo rõ số bước của hoạt động để trẻ luôn cảm thấy an tâm, biết trước tiến trình mà không gây áp lực thời gian.
 */
export function VisualScheduleBar({
  totalSteps,
  currentStepIndex,
  label = "Hành trình khám phá",
}: VisualScheduleBarProps) {
  return (
    <div
      aria-label={`${label}: bước ${Math.min(totalSteps, currentStepIndex + 1)} trên ${totalSteps}`}
      className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-[#BAE6FD] bg-white/95 px-5 py-3.5 shadow-2xs"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-base font-bold text-slate-ink sm:text-lg">
          {label}:
        </span>
        <span className="rounded-full bg-[#E0F2FE] px-3 py-0.5 text-sm font-bold text-kid-primary">
          Bước {Math.min(totalSteps, currentStepIndex + 1)} / {totalSteps}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div
              key={idx}
              className={`flex h-10 w-10 items-center justify-center rounded-2xl border-2 transition-colors ${
                isCompleted
                  ? "border-star-amber bg-[#FEF3C7] text-star-amber"
                  : isCurrent
                    ? "border-kid-primary bg-[#E0F2FE] text-kid-primary ring-2 ring-[#BAE6FD]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]"
              }`}
              title={`Bước ${idx + 1}`}
            >
              <Star
                className={`h-5 w-5 ${
                  isCompleted ? "fill-star-amber text-star-amber" : ""
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
