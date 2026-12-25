"use client";

import type { CSSProperties } from "react";
import type { PrismAmbientKind } from "@/data/prismStories";

export interface StardustParticle {
  id: number;
  xPercent: number;
  yPercent: number;
  color: string;
  size: number;
}

export interface SleepBubbleItem {
  id: string;
  xPercent: number;
  yPercent: number;
  sizePx: number;
  popped: boolean;
}

interface PrismOpticsOverlayProps {
  ambientKind: PrismAmbientKind;
  isRevealed: boolean;
  isShockwaving: boolean;
  lensX: number;
  lensY: number;
  scanProgress: number; // 0..1
  isDragging: boolean;
  particles: StardustParticle[];
  sleepBubbles: SleepBubbleItem[];
  showLens: boolean;
}

const PETAL_VECTORS = [
  { left: "22%", top: "24%", dx: "-56px", dy: "-42px", delay: "0ms" },
  { left: "34%", top: "18%", dx: "-22px", dy: "-64px", delay: "60ms" },
  { left: "48%", top: "28%", dx: "18px", dy: "-58px", delay: "120ms" },
  { left: "62%", top: "20%", dx: "54px", dy: "-40px", delay: "90ms" },
  { left: "72%", top: "32%", dx: "66px", dy: "22px", delay: "150ms" },
  { left: "28%", top: "48%", dx: "-64px", dy: "36px", delay: "110ms" },
  { left: "42%", top: "54%", dx: "-28px", dy: "58px", delay: "180ms" },
  { left: "58%", top: "50%", dx: "36px", dy: "62px", delay: "40ms" },
  { left: "68%", top: "44%", dx: "58px", dy: "44px", delay: "200ms" },
  { left: "50%", top: "36%", dx: "8px", dy: "72px", delay: "140ms" },
];

const RAIN_STREAKS = [
  { left: "56%", top: "10%", delay: "0ms" },
  { left: "62%", top: "24%", delay: "180ms" },
  { left: "68%", top: "8%", delay: "360ms" },
  { left: "74%", top: "28%", delay: "520ms" },
  { left: "80%", top: "14%", delay: "240ms" },
  { left: "86%", top: "22%", delay: "680ms" },
  { left: "92%", top: "12%", delay: "420ms" },
  { left: "60%", top: "48%", delay: "600ms" },
  { left: "72%", top: "52%", delay: "120ms" },
  { left: "84%", top: "46%", delay: "300ms" },
];

export function PrismOpticsOverlay({
  ambientKind,
  isRevealed,
  isShockwaving,
  lensX,
  lensY,
  scanProgress,
  isDragging,
  particles,
  sleepBubbles,
  showLens,
}: PrismOpticsOverlayProps) {
  const ringCircumference = 2 * Math.PI * 56;
  const strokeDashoffset = ringCircumference * (1 - Math.min(1, scanProgress));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Cảnh 2 (Hoa mùa xuân): Tia nắng ấm góc trên phải + 10 cánh hoa đào khi bung */}
      {ambientKind === "flower" && isRevealed && (
        <>
          <div
            className="absolute -right-12 -top-12 h-72 w-72 rounded-full opacity-40 blur-2xl"
            style={{
              background:
                "linear-gradient(225deg, rgba(253,224,71,0.85), rgba(251,191,36,0.25), transparent 70%)",
              mixBlendMode: "screen",
            }}
          />
          {PETAL_VECTORS.map((petal, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className="animate-prism-petal absolute text-lg sm:text-xl"
              style={
                {
                  left: petal.left,
                  top: petal.top,
                  animationDelay: petal.delay,
                  "--petal-dx": petal.dx,
                  "--petal-dy": petal.dy,
                } as CSSProperties
              }
            >
              🌸
            </span>
          ))}
        </>
      )}

      {/* Cảnh 3 (Mưa rào): Lớp hạt mưa chéo dịu ở nửa phải khung hình */}
      {ambientKind === "rain" && (
        <div className="absolute inset-0">
          {RAIN_STREAKS.map((drop, idx) => (
            <div
              key={idx}
              className="animate-prism-rain absolute h-8 w-[2px] rounded-full bg-sky-200/80"
              style={{
                left: drop.left,
                top: drop.top,
                animationDelay: drop.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Cảnh 4 (Chân ngủ quên): 3 bong bóng ngủ trong suốt bay từ mũi giày & vỡ pop khi quét */}
      {ambientKind === "foot" && !isRevealed && (
        <>
          {sleepBubbles.map((bubble) =>
            bubble.popped ? null : (
              <div
                key={bubble.id}
                className="animate-prism-bubble absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/85 bg-sky-100/35 shadow-[inset_0_2px_6px_rgba(255,255,255,0.85)] backdrop-blur-[1px]"
                style={{
                  left: `${bubble.xPercent}%`,
                  top: `${bubble.yPercent}%`,
                  width: `${bubble.sizePx}px`,
                  height: `${bubble.sizePx}px`,
                }}
              >
                <div className="ml-1.5 mt-1 h-2 w-2 rounded-full bg-white/80" />
              </div>
            )
          )}
        </>
      )}

      {/* Hồ 20 hạt bụi sao pastel (GPU composited) */}
      {particles.map((p) => (
        <span
          key={p.id}
          aria-hidden="true"
          className="animate-prism-stardust absolute rounded-full"
          style={{
            left: `${p.xPercent}%`,
            top: `${p.yPercent}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 8px ${p.color}`,
          }}
        />
      ))}

      {/* Shockwave Ring khi bung 100% */}
      {isShockwaving && (
        <div
          className="animate-prism-shockwave absolute h-48 w-48 rounded-full border-[6px] border-white/90"
          style={{
            left: `${lensX}%`,
            top: `${lensY}%`,
            boxShadow:
              "0 0 36px rgba(167,139,250,0.85), inset 0 0 24px rgba(244,114,182,0.75)",
          }}
        />
      )}

      {/* Chiếc Lăng Kính Cầu Vồng 3D */}
      {showLens && (
        <div
          className={`absolute z-30 ${
            isDragging
              ? "-translate-x-1/2 -translate-y-1/2 scale-105"
              : "animate-prism-float"
          }`}
          style={{
            left: `${lensX}%`,
            top: `${lensY}%`,
            willChange: "transform, left, top",
          }}
        >
          {/* Vành khúc xạ conic-gradient quay chậm 6s */}
          <div
            className="relative flex h-[126px] w-[126px] items-center justify-center rounded-full p-[5px] sm:h-[146px] sm:w-[146px]"
            style={{
              boxShadow:
                "0 0 24px rgba(167,139,250,0.55), 0 10px 25px rgba(15,23,42,0.22)",
            }}
          >
            <div
              className="animate-prism-spin absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, #ff9aa2, #ffdac1, #e2f0cb, #b5ead7, #c7ceea, #ff9aa2)",
              }}
            />

            {/* Vòng tiến trình quét 0% -> 100% */}
            <svg
              className="absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 120 120"
            >
              <circle
                cx="60"
                cy="60"
                r="56"
                fill="none"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="4"
              />
              <circle
                cx="60"
                cy="60"
                r="56"
                fill="none"
                stroke="#FBBF24"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: "stroke-dashoffset 80ms linear" }}
              />
            </svg>

            {/* Mặt kính trong suốt với phản quang chéo nhẹ */}
            <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white/85 bg-white/5 shadow-[inset_0_4px_14px_rgba(255,255,255,0.65)]">
              <div
                className="absolute -left-6 -top-6 h-16 w-32 -rotate-45 opacity-45"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0.85), transparent)",
                }}
              />
            </div>
          </div>

          {/* Tay cầm đồ chơi 3D */}
          <div className="mx-auto -mt-1 h-8 w-5 rounded-b-full border-2 border-violet-300 bg-gradient-to-b from-violet-400 to-purple-600 shadow-md" />
        </div>
      )}
    </div>
  );
}
