import { TrendingUp } from "lucide-react";
import { SCREENING_DOMAINS } from "@/data/screening-questions";
import type { DomainScoreDetail, ScreeningDomainCode } from "@/types";

interface SkillRadarChartProps {
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
  previousDomainScores?: Record<ScreeningDomainCode, DomainScoreDetail>;
  previousDateLabel?: string;
  childNickname?: string;
}

const GRID_LEVELS = [20, 40, 60, 80, 100];

/**
 * Biểu đồ Mạng Nhện (SVG) 5 Trụ cột Phát triển tối ưu riêng cho React 19.3:
 * - Hỗ trợ đối chiếu tiến bộ dọc 2 lớp (Lần sàng lọc trước bằng nét đứt vs Lần mới nhất bằng nét liền xanh ngọc).
 */
export function SkillRadarChart({
  domainScores,
  previousDomainScores,
  previousDateLabel,
  childNickname,
}: SkillRadarChartProps) {
  const size = 440;
  const center = size / 2;
  const maxRadius = 132;
  const labelRadius = 172;
  const axisCount = SCREENING_DOMAINS.length;

  const getPoint = (
    index: number,
    percentage: number,
    radiusBase = maxRadius
  ) => {
    const angle = (Math.PI * 2 * index) / axisCount - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, percentage)) / 100) * radiusBase;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const dataPoints = SCREENING_DOMAINS.map((domainMeta, idx) => {
    const score = domainScores[domainMeta.code];
    const prevScore = previousDomainScores?.[domainMeta.code];
    const strength = score ? score.strengthScore : 0;
    const prevStrength = prevScore ? prevScore.strengthScore : null;
    const delta = prevStrength !== null ? strength - prevStrength : null;
    const raw = score ? score.rawScore : 0;
    const pt = getPoint(idx, strength);
    const prevPt =
      prevStrength !== null ? getPoint(idx, prevStrength) : null;
    const labelPt = getPoint(idx, 100, labelRadius);

    return {
      code: domainMeta.code,
      shortLabel: domainMeta.shortLabel,
      fullLabel: domainMeta.label,
      strength,
      prevStrength,
      delta,
      raw,
      needsFocusedSupport: score?.needsFocusedSupport ?? false,
      x: pt.x,
      y: pt.y,
      prevX: prevPt?.x ?? pt.x,
      prevY: prevPt?.y ?? pt.y,
      labelX: labelPt.x,
      labelY: labelPt.y,
    };
  });

  const polygonPath = dataPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");

  const previousPolygonPath = previousDomainScores
    ? dataPoints
        .map((p) => `${p.prevX.toFixed(1)},${p.prevY.toFixed(1)}`)
        .join(" ")
    : null;

  return (
    <div className="print-card rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-parent-navy sm:text-xl">
            Biểu đồ Mạng Nhện 5 Trụ cột Phát triển{" "}
            {childNickname ? `của ${childNickname}` : ""}
          </h3>
          <p className="text-sm text-[#475569]">
            Độ vững vàng kỹ năng (0% – 100%): vùng mở rộng ra ngoài biểu thị
            điểm mạnh, vùng thu hẹp vào tâm là kỹ năng cần đồng hành bồi dưỡng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F0FDFA] px-3.5 py-1.5 text-xs font-semibold text-[#0F766E]">
            <span className="h-2.5 w-2.5 rounded-full bg-calm-teal" />
            <span>Lần mới nhất</span>
          </div>
          {previousPolygonPath && (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F1F5F9] px-3.5 py-1.5 text-xs font-semibold text-[#475569]">
              <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#64748B]" />
              <span>
                Lần trước {previousDateLabel ? `(${previousDateLabel})` : ""}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-7">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label="Biểu đồ mạng nhện 5 trụ cột kỹ năng phát triển của trẻ"
            className="h-auto w-full max-w-[420px] select-none"
          >
            <title>Biểu đồ Mạng Nhện 5 trụ cột kỹ năng</title>

            {GRID_LEVELS.map((level) => {
              const ringPoints = SCREENING_DOMAINS.map((_, idx) => {
                const p = getPoint(idx, level);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              }).join(" ");
              return (
                <g key={level}>
                  <polygon
                    points={ringPoints}
                    fill={level === 100 ? "#F8FAFC" : "none"}
                    stroke={level === 100 ? "#CBD5E1" : "#E2E8F0"}
                    strokeWidth={level === 100 ? 1.6 : 1}
                  />
                  <text
                    x={center + 6}
                    y={center - (level / 100) * maxRadius + 11}
                    fontSize="10"
                    fill="#64748B"
                  >
                    {level}%
                  </text>
                </g>
              );
            })}

            {SCREENING_DOMAINS.map((d, idx) => {
              const outer = getPoint(idx, 100);
              return (
                <line
                  key={d.code}
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Lớp đa giác nét đứt của lần sàng lọc trước để so sánh tiến bộ dọc */}
            {previousPolygonPath && (
              <polygon
                points={previousPolygonPath}
                fill="rgba(100, 116, 139, 0.10)"
                stroke="#64748B"
                strokeWidth="2.2"
                strokeDasharray="6 4"
                strokeLinejoin="round"
              />
            )}

            {/* Đa giác dữ liệu độ vững vàng lần mới nhất */}
            <polygon
              points={polygonPath}
              fill="rgba(13, 148, 136, 0.22)"
              stroke="#0D9488"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {dataPoints.map((pt, idx) => {
              const textAnchor =
                idx === 0
                  ? "middle"
                  : pt.labelX > center + 15
                    ? "start"
                    : pt.labelX < center - 15
                      ? "end"
                      : "middle";

              return (
                <g key={pt.code}>
                  {previousPolygonPath && (
                    <circle
                      cx={pt.prevX}
                      cy={pt.prevY}
                      r={4}
                      fill="#64748B"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={6}
                    fill={pt.needsFocusedSupport ? "#F59E0B" : "#0D9488"}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                  />
                  <text
                    x={pt.labelX}
                    y={pt.labelY - 5}
                    textAnchor={textAnchor}
                    fontSize="12.5"
                    fontWeight="700"
                    fill="#1E293B"
                  >
                    {pt.shortLabel}
                  </text>
                  <text
                    x={pt.labelX}
                    y={pt.labelY + 13}
                    textAnchor={textAnchor}
                    fontSize="11.5"
                    fontWeight="600"
                    fill={pt.needsFocusedSupport ? "#B45309" : "#0F766E"}
                  >
                    Vững vàng: {pt.strength}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-3 lg:col-span-5">
          {dataPoints.map((item) => (
            <div
              key={item.code}
              className={`rounded-2xl border p-3.5 ${
                item.needsFocusedSupport
                  ? "border-[#FCD34D] bg-[#FFFBEB]"
                  : "border-[#E2E8F0] bg-[#F8FAFC]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-ink">
                  {item.fullLabel}
                </span>
                <div className="flex items-center gap-1.5">
                  {item.delta !== null && item.delta > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#CCFBF1] px-2 py-0.5 text-xs font-bold text-[#0F766E]">
                      <TrendingUp className="h-3 w-3" />
                      <span>+{item.delta}% tiến bộ</span>
                    </span>
                  )}
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                      item.needsFocusedSupport
                        ? "bg-[#FEF3C7] text-[#92400E]"
                        : "bg-[#CCFBF1] text-[#115E59]"
                    }`}
                  >
                    {item.strength}% vững vàng
                  </span>
                </div>
              </div>

              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    item.needsFocusedSupport ? "bg-star-amber" : "bg-calm-teal"
                  }`}
                  style={{ width: `${item.strength}%` }}
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between text-xs text-[#64748B]">
                <span>
                  Mức cần hỗ trợ: {item.raw}/15
                  {item.prevStrength !== null
                    ? ` • Lần trước: ${item.prevStrength}%`
                    : ""}
                </span>
                {item.needsFocusedSupport && (
                  <span className="font-semibold text-[#B45309]">
                    Ưu tiên bồi dưỡng
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
