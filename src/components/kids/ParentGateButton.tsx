"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, KeyRound, Lock, ShieldCheck, X } from "lucide-react";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";
import { stopVietnameseSpeech } from "@/lib/speech/tts";
import { getParentSettings, loadDemoState } from "@/lib/storage";

const HOLD_DURATION_MS = 2000;

const ADULT_CHALLENGES = [
  { questionLabel: "16 + 27 = ?", answer: 43 },
  { questionLabel: "8 × 7 = ?", answer: 56 },
  { questionLabel: "24 + 19 = ?", answer: 43 },
  { questionLabel: "9 × 6 = ?", answer: 54 },
  { questionLabel: "35 + 28 = ?", answer: 63 },
];

export interface ParentGateButtonProps {
  href?: string;
  label?: string;
}

/**
 * Nút "Góc Phụ Huynh" kết hợp Nhấn Giữ 2.0 Giây + Xác thực Mã PIN 4 Số / Phép Tính:
 * - Ở Chế độ Dùng thử mặc định (PIN = 1234, chưa đăng nhập tài khoản riêng): nhấn giữ đủ 2 giây là mở ngay để tiện trải nghiệm / Demo.
 * - Khi Phụ huynh đã đăng nhập tài khoản hoặc đã đặt Mã PIN riêng khác 1234: sau khi giữ 2 giây sẽ hiện hộp xác nhận Mã PIN 4 số (hoặc giải phép tính) giúp bảo vệ khu vực người lớn.
 */
export function ParentGateButton({
  href = "/parent/dashboard",
  label = "Góc Phụ Huynh",
}: ParentGateButtonProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);

  const [showPinModal, setShowPinModal] = useState(false);
  const [verifyMode, setVerifyMode] = useState<"pin" | "math">("pin");
  const [pinInput, setPinInput] = useState("");
  const [gentleNotice, setGentleNotice] = useState<string | null>(null);
  const [challengeIdx, setChallengeIdx] = useState(0);

  const holdStartRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const unlockedRef = useRef<boolean>(false);
  const keyboardHoldingRef = useRef<boolean>(false);

  const currentChallenge = useMemo(
    () => ADULT_CHALLENGES[challengeIdx % ADULT_CHALLENGES.length],
    [challengeIdx]
  );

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

  const handleCompleteHold = () => {
    stopVietnameseSpeech();
    playSoftWoodTap();

    const state = loadDemoState();
    const savedPin = state.parentSettings.pinCode || "1234";
    const hasAccountOrCustomPin =
      Boolean(state.cloudOwnerId || state.localAccount) || savedPin !== "1234";

    if (!hasAccountOrCustomPin) {
      unlockedRef.current = true;
      router.push(href);
      return;
    }

    setPinInput("");
    setGentleNotice(null);
    setVerifyMode("pin");
    setChallengeIdx(Math.floor(Math.random() * ADULT_CHALLENGES.length));
    setShowPinModal(true);
  };

  const startHold = () => {
    if (unlockedRef.current || showPinModal) return;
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
        holdStartRef.current = null;
        setIsHolding(false);
        setProgress(0);
        handleCompleteHold();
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

  const handleVerifyAdult = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    const savedPin = getParentSettings().pinCode || "1234";

    const passed =
      verifyMode === "pin"
        ? trimmed === savedPin
        : Number.parseInt(trimmed, 10) === currentChallenge.answer;

    if (passed) {
      unlockedRef.current = true;
      setShowPinModal(false);
      router.push(href);
      return;
    }

    setGentleNotice(
      "Mã mở khóa chưa khớp. Mời bố mẹ thử lại hoặc chuyển sang giải phép tính nhanh nhé!"
    );
    setPinInput("");
  };

  const circleCircumference = 2 * Math.PI * 8;
  const strokeDashoffset =
    circleCircumference - (progress / 100) * circleCircumference;

  return (
    <>
      <div className="relative inline-flex items-center">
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
          {isHolding && (
            <span
              aria-hidden="true"
              style={{ width: `${progress}%` }}
              className="pointer-events-none absolute inset-y-0 left-0 bg-sky-100/85"
            />
          )}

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

      {showPinModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cổng Khóa Phụ Huynh"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-[#CBD5E1] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF6FF] text-parent-navy">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-ink">
                    Cổng Khóa Phụ Huynh
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Nhập Mã PIN 4 số của gia đình hoặc giải phép tính
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                aria-label="Đóng hộp thoại"
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setVerifyMode("pin");
                  setPinInput("");
                  setGentleNotice(null);
                }}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                  verifyMode === "pin"
                    ? "border-parent-navy bg-parent-navy text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]"
                }`}
              >
                <KeyRound className="h-4 w-4" />
                <span>Mã PIN 4 số</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setVerifyMode("math");
                  setPinInput("");
                  setGentleNotice(null);
                }}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                  verifyMode === "math"
                    ? "border-parent-navy bg-parent-navy text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]"
                }`}
              >
                <Calculator className="h-4 w-4" />
                <span>Quên PIN? Giải tính</span>
              </button>
            </div>

            {gentleNotice && (
              <div className="mt-3 rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3 text-xs font-semibold text-[#92400E]">
                {gentleNotice}
              </div>
            )}

            <form onSubmit={handleVerifyAdult} className="mt-4 space-y-4">
              {verifyMode === "math" ? (
                <div className="rounded-2xl bg-[#F8FAFC] p-3.5 text-center">
                  <p className="text-xs text-[#475569]">
                    Kết quả của phép tính sau là bao nhiêu?
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-parent-navy">
                    {currentChallenge.questionLabel}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F8FAFC] p-3 text-center text-xs text-[#475569]">
                  Nhập Mã PIN 4 chữ số bạn đã đặt khi Đăng ký / Hồ sơ Bé
                </div>
              )}

              <input
                type="text"
                inputMode="numeric"
                autoFocus
                required
                maxLength={verifyMode === "pin" ? 4 : 3}
                value={pinInput}
                onChange={(e) =>
                  setPinInput(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder={
                  verifyMode === "pin" ? "Nhập 4 chữ số..." : "Nhập kết quả..."
                }
                className="h-13 w-full rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 text-center text-xl font-extrabold tracking-widest text-parent-navy focus:border-parent-navy focus:outline-none"
              />

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="min-h-12 flex-1 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
                >
                  Quay lại chơi
                </button>
                <button
                  type="submit"
                  className="min-h-12 flex-1 rounded-2xl bg-parent-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
                >
                  Mở khóa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
