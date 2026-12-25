"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calculator, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { getParentSettings } from "@/lib/storage";

interface MathChallenge {
  questionLabel: string;
  answer: number;
}

const ADULT_CHALLENGES: MathChallenge[] = [
  { questionLabel: "16 + 27 = ?", answer: 43 },
  { questionLabel: "8 × 7 = ?", answer: 56 },
  { questionLabel: "24 + 19 = ?", answer: 43 },
  { questionLabel: "9 × 6 = ?", answer: 54 },
  { questionLabel: "35 + 28 = ?", answer: 63 },
];

const ADULT_DESTINATIONS = [
  { href: "/parent/dashboard", label: "Tổng quan & Báo cáo" },
  { href: "/parent/screening", label: "Bài Sàng lọc 25 câu" },
  { href: "/parent/ai-coach", label: "Cố vấn AI 24/7" },
  { href: "/", label: "Về Trang chủ" },
];

export function ParentGateButton() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"math" | "pin">("math");
  const [targetHref, setTargetHref] = useState<string>("/parent/dashboard");
  const [inputValue, setInputValue] = useState("");
  const [gentleNotice, setGentleNotice] = useState<string | null>(null);
  const [challengeIndex, setChallengeIndex] = useState(0);

  const currentChallenge = useMemo(
    () => ADULT_CHALLENGES[challengeIndex % ADULT_CHALLENGES.length],
    [challengeIndex]
  );

  useEffect(() => {
    if (isOpen) {
      setInputValue("");
      setGentleNotice(null);
      setChallengeIndex(Math.floor(Math.random() * ADULT_CHALLENGES.length));
    }
  }, [isOpen]);

  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();

    if (mode === "math") {
      const parsed = Number.parseInt(trimmed, 10);
      if (parsed === currentChallenge.answer) {
        setIsOpen(false);
        router.push(targetHref);
        return;
      }
    } else {
      const savedPin = getParentSettings().pinCode || "1234";
      if (trimmed === savedPin) {
        setIsOpen(false);
        router.push(targetHref);
        return;
      }
    }

    // Nguyên tắc ASD-Friendly: Nếu nhập chưa đúng, ứng dụng êm ái đưa trẻ quay lại màn hình chơi mà không báo lỗi gay gắt
    setGentleNotice(
      "Khu vực này dành riêng cho bố mẹ và thầy cô. Mình quay lại Khu Vườn Tinh Tú chơi tiếp nhé!"
    );
    window.setTimeout(() => {
      setIsOpen(false);
      setGentleNotice(null);
      setInputValue("");
    }, 1400);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-200/90 bg-slate-100/85 px-3.5 py-1.5 text-xs font-bold text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-700"
        title="Góc Phụ Huynh (Trang chủ, Sàng lọc & Báo cáo)"
      >
        <Lock className="h-3.5 w-3.5 shrink-0" />
        <span>Góc Phụ Huynh</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-gate-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border-2 border-[#CBD5E1] bg-kid-card p-6 shadow-xl sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0E7FF] text-parent-navy">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2
                  id="parent-gate-title"
                  className="text-xl font-bold text-slate-ink"
                >
                  Cổng Khóa Phụ Huynh
                </h2>
                <p className="text-sm text-[#475569]">
                  Xác thực nhẹ nhàng dành cho người lớn
                </p>
              </div>
            </div>

            {gentleNotice ? (
              <div className="mt-5 rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4 text-center text-base font-medium leading-relaxed text-[#115E59]">
                {gentleNotice}
              </div>
            ) : (
              <>
                <div className="mt-4">
                  <p className="mb-2 text-xs font-bold text-slate-500">
                    Chọn trang dành cho người lớn sau khi mở khóa:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {ADULT_DESTINATIONS.map((dest) => (
                      <button
                        key={dest.href}
                        type="button"
                        onClick={() => setTargetHref(dest.href)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                          targetHref === dest.href
                            ? "border-sky-300 bg-sky-50 text-sky-900"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {dest.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("math");
                      setInputValue("");
                    }}
                    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      mode === "math"
                        ? "border-parent-navy bg-parent-navy text-white"
                        : "border-[#CBD5E1] bg-white text-[#475569]"
                    }`}
                  >
                    <Calculator className="h-4 w-4" />
                    <span>Giải phép tính</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("pin");
                      setInputValue("");
                    }}
                    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      mode === "pin"
                        ? "border-parent-navy bg-parent-navy text-white"
                        : "border-[#CBD5E1] bg-white text-[#475569]"
                    }`}
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>Mã khóa 4 số</span>
                  </button>
                </div>

                <form onSubmit={handleVerify} className="mt-5 space-y-4">
                  {mode === "math" ? (
                    <div className="rounded-2xl bg-[#F8FAFC] p-4 text-center">
                      <p className="text-sm text-[#475569]">
                        Mời phụ huynh nhập kết quả phép tính sau:
                      </p>
                      <p className="mt-1 text-2xl font-bold tracking-wide text-parent-navy">
                        {currentChallenge.questionLabel}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-[#F8FAFC] p-4 text-center">
                      <p className="text-sm text-[#475569]">
                        Nhập mã khóa 4 chữ số của phụ huynh
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">
                        (Mã mặc định ở Chế độ Dùng thử: 1234)
                      </p>
                    </div>
                  )}

                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    maxLength={mode === "pin" ? 4 : 3}
                    value={inputValue}
                    onChange={(e) =>
                      setInputValue(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder={
                      mode === "math" ? "Nhập đáp án số..." : "Nhập 4 chữ số..."
                    }
                    className="h-14 w-full rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 text-center text-xl font-bold text-slate-ink focus:border-parent-navy focus:outline-none"
                  />

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="min-h-14 flex-1 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-3 text-base font-semibold text-slate-ink hover:bg-[#F1F5F9]"
                    >
                      Quay lại chơi
                    </button>
                    <button
                      type="submit"
                      className="min-h-14 flex-1 rounded-2xl bg-parent-navy px-4 py-3 text-base font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      Mở khóa
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
