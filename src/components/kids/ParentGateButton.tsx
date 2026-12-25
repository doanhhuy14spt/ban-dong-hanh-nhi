"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";

const HOLD_DURATION_MS = 2000;

export interface ParentGateButtonProps {
  href?: string;
  label?: string;
}

/**
 * Nút "Góc Phụ Huynh" kèm Cơ chế Nhấn & Giữ 2.0 Giây (2-Second Hold Parent Gate):
 * - Thiết kế phẳng nhẹ, màu trung tính dịu ở góc trên cùng để không cạnh tranh thị giác với nút đồ chơi 3D của bé.
 * - Chạm nhanh 1 lần: KHÔNG chuyển trang ngay mà hiện lời nhắc nhẹ "Giữ 2 giây để mở Góc Phụ Huynh 🔒" (tự ẩn sau 2.5s).
 * - Nhấn giữ liên tục đủ 2.0 giây (hỗ trợ cả chuột, cảm ứng Pointer Events và bàn phím Enter/Space):
 *   vòng tròn + thanh tiến trình chạy mượt 0% -> 100% rồi điều hướng sang Cổng Phụ Huynh (Sàng lọc / Báo cáo).
 */
export function ParentGateButton({
  href = "/parent/dashboard",
  label = "Góc Phụ Huynh",
}: ParentGateButtonProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(0); // 0..100
  const [isHolding, setIsHolding] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);

  const holdStartRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const unlockedRef = useRef<boolean>(false);
  const keyboardHoldingRef = useRef<boolean>(false);

  const stopAnimationLoop = () => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAnimationLoop();
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
    };
  }, []);

  const triggerShortTapHint = () => {
    setShowTapHint(true);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setShowTapHint(false);
    }, 2500);
  };

  const startHold = () => {
    if (unlockedRef.current) return;
    stopAnimationLoop();
    setShowTapHint(false);
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      if (holdStartRef.current === null) return;
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed >= HOLD_DURATION_MS) {
        unlockedRef.current = true;
        holdStartRef.current = null;
        setIsHolding(false);
        setProgress(100);
        playSoftWoodTap();
        router.push(href);
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(step);
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  };

  const cancelOrReleaseHold = (shouldShowHintIfShort: boolean) => {
    if (unlockedRef.current) return;
    const wasHolding = holdStartRef.current !== null;
    const elapsed =
      holdStartRef.current !== null
        ? performance.now() - holdStartRef.current
        : 0;

    stopAnimationLoop();
    holdStartRef.current = null;
    keyboardHoldingRef.current = false;
    setIsHolding(false);
    setProgress(0);

    if (wasHolding && shouldShowHintIfShort && elapsed < HOLD_DURATION_MS) {
      triggerShortTapHint();
    }
  };

  // Chu vi vòng tròn tiến trình SVG (r = 8 => C ≈ 50.26)
  const circleCircumference = 2 * Math.PI * 8;
  const strokeDashoffset =
    circleCircumference - (progress / 100) * circleCircumference;

  return (
    <div className="relative inline-flex items-center">
      {/* Lời nhắc nhẹ nhàng tự ẩn sau 2.5 giây khi bé hoặc phụ huynh chỉ chạm nhanh */}
      {showTapHint && (
        <div
          role="status"
          className="pointer-events-none absolute top-full right-0 z-40 mt-2 whitespace-nowrap rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-bold text-slate-600 shadow-md backdrop-blur-xs sm:top-auto sm:right-full sm:mt-0 sm:mr-2.5"
        >
          Giữ 2 giây để mở Góc Phụ Huynh 🔒
        </div>
      )}

      <button
        type="button"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          startHold();
        }}
        onPointerUp={() => cancelOrReleaseHold(true)}
        onPointerLeave={() => cancelOrReleaseHold(false)}
        onPointerCancel={() => cancelOrReleaseHold(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (!keyboardHoldingRef.current) {
              keyboardHoldingRef.current = true;
              startHold();
            }
          }
        }}
        onKeyUp={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            cancelOrReleaseHold(true);
          }
        }}
        onBlur={() => cancelOrReleaseHold(false)}
        aria-label="Góc Phụ Huynh — Nhấn và giữ 2 giây để mở trang Sàng lọc và Báo cáo"
        title="Nhấn và giữ 2 giây để mở Góc Phụ Huynh"
        className={`relative inline-flex min-h-9 cursor-pointer items-center gap-2 overflow-hidden rounded-full border px-3.5 py-1.5 text-xs font-semibold select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-1 sm:text-sm ${
          isHolding
            ? "border-slate-300 bg-white text-slate-800"
            : "border-slate-200/80 bg-white/75 text-slate-600 hover:border-slate-300 hover:bg-white/95"
        }`}
      >
        {/* Lớp thanh nền tiến trình mảnh chạy mượt từ trái sang phải (0% -> 100%) */}
        {isHolding && (
          <span
            aria-hidden="true"
            style={{ width: `${progress}%` }}
            className="pointer-events-none absolute inset-y-0 left-0 bg-sky-100/85"
          />
        )}

        {/* Vòng tròn tiến trình SVG bao quanh biểu tượng ổ khóa */}
        <span className="relative z-10 flex h-5 w-5 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="absolute inset-0 h-5 w-5 -rotate-90"
          >
            <circle
              cx="10"
              cy="10"
              r="8"
              fill="none"
              stroke={isHolding ? "#E2E8F0" : "transparent"}
              strokeWidth="2"
            />
            {isHolding && (
              <circle
                cx="10"
                cy="10"
                r="8"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={circleCircumference}
                strokeDashoffset={strokeDashoffset}
              />
            )}
          </svg>
          <Lock className="h-3 w-3 shrink-0 text-slate-500" />
        </span>

        <span className="relative z-10 whitespace-nowrap">
          {isHolding ? "Đang mở khóa..." : label}
        </span>
      </button>
    </div>
  );
}
