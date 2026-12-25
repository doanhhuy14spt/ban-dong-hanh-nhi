"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";
import type { AgeGroup } from "@/types";

export type GazeCorner =
  | "top_left"
  | "top_right"
  | "bottom_left"
  | "bottom_right";

interface RabbitGazeStageProps {
  targetCorner: GazeCorner;
  ageGroup: AgeGroup;
  showScaffoldBeam?: boolean;
  disabled?: boolean;
  toys: Array<{
    corner: GazeCorner;
    label: string;
    emoji: string;
  }>;
  onPickCorner: (corner: GazeCorner) => void;
}

const PUPIL_OFFSET: Record<
  GazeCorner,
  { dx: number; dy: number; tiltDeg: number; beamX: number; beamY: number }
> = {
  top_left: { dx: -7, dy: -6, tiltDeg: -7, beamX: 25, beamY: 22 },
  top_right: { dx: 7, dy: -6, tiltDeg: 7, beamX: 215, beamY: 22 },
  bottom_left: { dx: -7, dy: 6, tiltDeg: -5, beamX: 25, beamY: 205 },
  bottom_right: { dx: 7, dy: 6, tiltDeg: 5, beamX: 215, beamY: 205 },
};

/**
 * Rèn luyện Chú ý chung (Joint Attention) chuẩn Tâm lý học Phát triển:
 * Bé quan sát hướng xoay thật của đồng tử mắt và độ nghiêng đầu của Bạn Thỏ (thay vì nhìn ký hiệu mũi tên).
 */
export function RabbitGazeStage({
  targetCorner,
  ageGroup,
  showScaffoldBeam = false,
  disabled = false,
  toys,
  onPickCorner,
}: RabbitGazeStageProps) {
  const [manualBeam, setManualBeam] = useState(false);

  const offset = PUPIL_OFFSET[targetCorner];
  const displayBeam =
    ageGroup === "5-6" || showScaffoldBeam || manualBeam;

  const leftToys = toys.filter(
    (t) => t.corner === "top_left" || t.corner === "bottom_left"
  );
  const rightToys = toys.filter(
    (t) => t.corner === "top_right" || t.corner === "bottom_right"
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setManualBeam((prev) => !prev);
            playSoftWoodTap();
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-[#C7D2FE] bg-white px-4 py-1.5 text-sm font-bold text-[#4338CA] hover:bg-[#EEF2FF]"
        >
          <Eye className="h-4 w-4" />
          <span>
            {displayBeam ? "Đang bật tia gợi ý ánh mắt" : "Xem tia gợi ý hướng nhìn"}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:items-center">
        {/* Cột trái: 2 món đồ chơi bên trái */}
        <div className="space-y-5">
          {leftToys.map((toy) => (
            <button
              key={toy.corner}
              type="button"
              disabled={disabled}
              onClick={() => onPickCorner(toy.corner)}
              className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-[#BAE6FD] bg-white p-5 text-center shadow-2xs transition-all hover:border-kid-primary hover:bg-[#F0F9FF] disabled:opacity-75"
            >
              <span className="text-5xl" role="img" aria-hidden="true">
                {toy.emoji}
              </span>
              <span className="text-lg font-bold text-slate-ink">
                {toy.label}
              </span>
            </button>
          ))}
        </div>

        {/* Trung tâm: Khuôn mặt SVG Bạn Thỏ xoay đồng tử mắt & nghiêng đầu thật */}
        <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-[#C7D2FE] bg-gradient-to-b from-[#EEF2FF] to-[#FFFDF9] p-4 text-center shadow-2xs">
          <svg
            viewBox="0 0 240 230"
            role="img"
            aria-label="Bạn Thỏ Trắng đang xoay đôi mắt nhìn về món đồ chơi yêu thích"
            className="h-52 w-52 select-none"
          >
            {/* Tia nhìn chấm bi dịu mắt (Bắc giàn giáo tâm lý cho bé 5-6 tuổi hoặc khi cần gợi ý) */}
            {displayBeam && (
              <g>
                <line
                  x1="100"
                  y1="126"
                  x2={offset.beamX}
                  y2={offset.beamY}
                  stroke="#0D9488"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  opacity="0.7"
                />
                <line
                  x1="140"
                  y1="126"
                  x2={offset.beamX}
                  y2={offset.beamY}
                  stroke="#0D9488"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                  opacity="0.7"
                />
                <circle
                  cx={offset.beamX}
                  cy={offset.beamY}
                  r="8"
                  fill="#5EEAD4"
                  stroke="#0D9488"
                  strokeWidth="2"
                />
              </g>
            )}

            <g transform={`rotate(${offset.tiltDeg} 120 132)`}>
              {/* Hai tai Thỏ dài mềm mại */}
              <ellipse
                cx="92"
                cy="58"
                rx="17"
                ry="44"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="2.5"
                transform="rotate(-8 92 58)"
              />
              <ellipse
                cx="92"
                cy="60"
                rx="9"
                ry="28"
                fill="#FBCFE8"
                transform="rotate(-8 92 60)"
              />
              <ellipse
                cx="148"
                cy="58"
                rx="17"
                ry="44"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="2.5"
                transform="rotate(8 148 58)"
              />
              <ellipse
                cx="148"
                cy="60"
                rx="9"
                ry="28"
                fill="#FBCFE8"
                transform="rotate(8 148 60)"
              />

              {/* Khuôn mặt Bạn Thỏ */}
              <circle
                cx="120"
                cy="132"
                r="56"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="2.5"
              />

              {/* Đôi má hồng dịu */}
              <ellipse cx="86" cy="148" rx="10" ry="6" fill="#FBCFE8" opacity="0.75" />
              <ellipse cx="154" cy="148" rx="10" ry="6" fill="#FBCFE8" opacity="0.75" />

              {/* Hai tròng trắng mắt lớn rõ nét để bé dễ theo dõi hướng nhìn */}
              <circle
                cx="98"
                cy="126"
                r="15"
                fill="#F8FAFC"
                stroke="#475569"
                strokeWidth="2.5"
              />
              <circle
                cx="142"
                cy="126"
                r="15"
                fill="#F8FAFC"
                stroke="#475569"
                strokeWidth="2.5"
              />

              {/* Đồng tử mắt xoay thật về đúng góc món đồ chơi */}
              <circle
                cx={98 + offset.dx}
                cy={126 + offset.dy}
                r="7.5"
                fill="#1E293B"
              />
              <circle
                cx={98 + offset.dx - 2}
                cy={126 + offset.dy - 2}
                r="2.4"
                fill="#FFFFFF"
              />

              <circle
                cx={142 + offset.dx}
                cy={126 + offset.dy}
                r="7.5"
                fill="#1E293B"
              />
              <circle
                cx={142 + offset.dx - 2}
                cy={126 + offset.dy - 2}
                r="2.4"
                fill="#FFFFFF"
              />

              {/* Mũi hồng nhỏ và nụ cười hiền của Bạn Thỏ */}
              <ellipse cx="120" cy="145" rx="6" ry="4.5" fill="#F472B6" />
              <path
                d="M110 155 Q120 164 130 155"
                fill="none"
                stroke="#1E293B"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          </svg>
          <span className="mt-1 text-base font-bold text-[#4338CA]">
            Nhìn theo đôi mắt của Bạn Thỏ nhé!
          </span>
        </div>

        {/* Cột phải: 2 món đồ chơi bên phải */}
        <div className="space-y-5">
          {rightToys.map((toy) => (
            <button
              key={toy.corner}
              type="button"
              disabled={disabled}
              onClick={() => onPickCorner(toy.corner)}
              className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-[#BAE6FD] bg-white p-5 text-center shadow-2xs transition-all hover:border-kid-primary hover:bg-[#F0F9FF] disabled:opacity-75"
            >
              <span className="text-5xl" role="img" aria-hidden="true">
                {toy.emoji}
              </span>
              <span className="text-lg font-bold text-slate-ink">
                {toy.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
