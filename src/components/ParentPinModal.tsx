"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Delete,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Timer,
  X,
} from "lucide-react";
import {
  grantParentPinUnlockSession,
  resolveParentPinContext,
  resetParentPinWithAccountPassword,
  saveNewParentPinEverywhere,
  type ParentPinContextInfo,
} from "@/lib/auth/parent-pin-gate";
import { playSoftWoodTap } from "@/lib/speech/sound-effects";

type ModalFlow = "verify" | "setup_initial" | "change_pin" | "forgot_reset";

export interface ParentPinModalProps {
  isOpen: boolean;
  initialFlow?: "auto" | "change_pin";
  closeButtonLabel?: string;
  onClose: () => void;
  onUnlocked: (updatedPin?: string) => void;
}

const KEYPAD_ROWS: Array<Array<string>> = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["CLEAR", "0", "BACK"],
];

/**
 * Hộp thoại Nhập & Quản lý Mã PIN 4 Số Cổng Phụ Huynh (`ParentPinModal`):
 * - 4 ô hiển thị mã PIN ẩn (`• • • •`), hỗ trợ gõ bàn phím cứng (`0–9`, `Backspace`, `Esc`) + Bàn phím số cảm ứng iPad.
 * - Tự động xác thực ngay khi nhập đủ số thứ 4; lắc nhẹ & xóa trắng nếu sai; khóa tạm 30s nếu sai 5 lần liên tiếp.
 * - Hỗ trợ Thiết lập PIN lần đầu cho tài khoản cũ, Đổi Mã PIN mới và Quên Mã PIN (xác thực lại mật khẩu Supabase).
 */
export function ParentPinModal({
  isOpen,
  initialFlow = "auto",
  closeButtonLabel = "Quay lại",
  onClose,
  onUnlocked,
}: ParentPinModalProps) {
  const [loadingCtx, setLoadingCtx] = useState(true);
  const [pinCtx, setPinCtx] = useState<ParentPinContextInfo>({
    mode: "demo",
    expectedPin: "1234",
    needsInitialPinSetup: false,
    accountEmail: "",
    accountFullName: "Phụ huynh Đồng hành",
  });
  const [flow, setFlow] = useState<ModalFlow>("verify");

  const [digits, setDigits] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);
  const [savingPin, setSavingPin] = useState(false);

  // State cho luồng "Quên mã khóa 4 số?"
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetNewPin, setResetNewPin] = useState("");
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetLoading, setResetLoading] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const verifyingRef = useRef(false);

  // Khởi tạo ngữ cảnh PIN từ Supabase / Local Profile / Demo mỗi khi mở Modal
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    setLoadingCtx(true);
    setDigits("");
    setErrorMsg(null);
    setIsShaking(false);
    setResetPassword("");
    setResetNewPin("");
    setResetError(null);
    verifyingRef.current = false;

    void resolveParentPinContext().then((ctx) => {
      if (cancelled) return;
      setPinCtx(ctx);
      setResetEmail(ctx.accountEmail);

      if (initialFlow === "change_pin") {
        setFlow("change_pin");
      } else if (ctx.needsInitialPinSetup) {
        setFlow("setup_initial");
      } else {
        setFlow("verify");
      }
      setLoadingCtx(false);

      window.setTimeout(() => {
        dialogRef.current?.focus();
      }, 40);
    });

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialFlow]);

  // Đồng hồ đếm ngược 30 giây khi nhập sai 5 lần liên tiếp
  useEffect(() => {
    if (!isOpen || lockoutSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setLockoutSeconds((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          setErrorMsg(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isOpen, lockoutSeconds]);

  const triggerWrongPinShake = useCallback((nextFailCount: number) => {
    setIsShaking(true);
    window.setTimeout(() => {
      setIsShaking(false);
    }, 380);

    window.setTimeout(() => {
      setDigits("");
      verifyingRef.current = false;
    }, 170);

    if (nextFailCount >= 5) {
      setLockoutSeconds(30);
      setErrorMsg(
        "Đã nhập sai 5 lần liên tiếp. Tạm khóa bàn phím 30 giây để tránh bé bấm nhầm."
      );
    } else {
      setErrorMsg(
        "Mã khóa 4 số chưa đúng, mời bố mẹ hoặc thầy cô nhập lại nhé."
      );
    }
  }, []);

  // Tự động xác thực ngay khi nhập đủ chữ số thứ 4 ở chế độ Verify
  useEffect(() => {
    if (
      !isOpen ||
      loadingCtx ||
      flow !== "verify" ||
      digits.length !== 4 ||
      lockoutSeconds > 0 ||
      verifyingRef.current
    ) {
      return;
    }

    verifyingRef.current = true;
    const checkTimer = window.setTimeout(() => {
      if (digits === pinCtx.expectedPin) {
        playSoftWoodTap();
        setFailedAttempts(0);
        setErrorMsg(null);
        grantParentPinUnlockSession();
        verifyingRef.current = false;
        onUnlocked();
      } else {
        const nextFail = failedAttempts + 1;
        setFailedAttempts(nextFail);
        triggerWrongPinShake(nextFail);
      }
    }, 110);

    return () => window.clearTimeout(checkTimer);
  }, [
    digits,
    failedAttempts,
    flow,
    isOpen,
    loadingCtx,
    lockoutSeconds,
    onUnlocked,
    pinCtx.expectedPin,
    triggerWrongPinShake,
  ]);

  const handlePressDigit = useCallback(
    (digit: string) => {
      if (loadingCtx || lockoutSeconds > 0 || savingPin || verifyingRef.current) {
        return;
      }
      setErrorMsg(null);
      setDigits((prev) => (prev.length < 4 ? `${prev}${digit}` : prev));
    },
    [loadingCtx, lockoutSeconds, savingPin]
  );

  const handleBackspace = useCallback(() => {
    if (loadingCtx || lockoutSeconds > 0 || savingPin || verifyingRef.current) {
      return;
    }
    setErrorMsg(null);
    setDigits((prev) => prev.slice(0, -1));
  }, [loadingCtx, lockoutSeconds, savingPin]);

  const handleClearAll = useCallback(() => {
    if (loadingCtx || lockoutSeconds > 0 || savingPin || verifyingRef.current) {
      return;
    }
    setErrorMsg(null);
    setDigits("");
  }, [loadingCtx, lockoutSeconds, savingPin]);

  // Hỗ trợ gõ trực tiếp bằng bàn phím cứng (0–9, Backspace, Esc để đóng)
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (flow === "forgot_reset") {
        return;
      }

      const activeTag = (document.activeElement?.tagName ?? "").toLowerCase();
      if (activeTag === "input" || activeTag === "textarea") {
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handlePressDigit(e.key);
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        handleBackspace();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flow, handleBackspace, handlePressDigit, isOpen, onClose]);

  const handleSaveSetupOrChangePin = async () => {
    if (digits.length !== 4 || savingPin) return;
    setSavingPin(true);
    setErrorMsg(null);

    const res = await saveNewParentPinEverywhere(digits);
    setSavingPin(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Không thể lưu Mã PIN mới, mời bạn thử lại.");
      return;
    }

    playSoftWoodTap();
    grantParentPinUnlockSession();
    onUnlocked(digits);
  };

  const handleForgotPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetLoading) return;
    setResetError(null);

    if (!/^\d{4}$/.test(resetNewPin)) {
      setResetError("Mã khóa 4 số mới phải gồm đúng 4 chữ số (0–9).");
      return;
    }

    setResetLoading(true);
    const res = await resetParentPinWithAccountPassword({
      email: resetEmail,
      password: resetPassword,
      newPin: resetNewPin,
      isLocalAccount: pinCtx.mode === "local_account",
    });
    setResetLoading(false);

    if (!res.ok) {
      setResetError(
        res.error ?? "Xác thực tài khoản chưa thành công, mời bạn kiểm tra lại."
      );
      return;
    }

    playSoftWoodTap();
    onUnlocked(resetNewPin);
  };

  if (!isOpen) return null;

  const isAuthenticatedAccount =
    pinCtx.mode === "cloud_account" || pinCtx.mode === "local_account";
  const showDemoDefaultHint =
    !isAuthenticatedAccount &&
    flow === "verify" &&
    pinCtx.expectedPin === "1234";

  const headerTitle =
    flow === "setup_initial"
      ? "Thiết lập Mã PIN 4 số mới"
      : flow === "change_pin"
        ? "Đổi Mã khóa 4 số"
        : flow === "forgot_reset"
          ? "Đặt lại Mã khóa 4 số"
          : "Cổng Khóa Phụ Huynh";

  const headerSubtitle =
    flow === "setup_initial"
      ? "Thiết lập Mã PIN 4 số mới cho Cổng Phụ huynh để bảo vệ khu vực người lớn"
      : flow === "change_pin"
        ? "Nhập 4 chữ số mới để đồng bộ cho Cổng Phụ huynh"
        : flow === "forgot_reset"
          ? "Xác nhận lại tài khoản để tạo Mã PIN 4 số mới"
          : "Nhập Mã khóa 4 số của Phụ huynh hoặc Giáo viên để tiếp tục";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="parent-pin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md rounded-3xl border-2 border-[#CBD5E1] bg-white p-6 shadow-2xl focus:outline-none sm:p-7"
      >
        {/* Tiêu đề & Nút đóng */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] text-parent-navy">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="parent-pin-modal-title"
                className="text-xl font-bold text-parent-navy"
              >
                {headerTitle}
              </h2>
              <p className="mt-0.5 text-xs leading-snug text-[#475569] sm:text-sm">
                {headerSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại Mã PIN"
            className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loadingCtx ? (
          <div className="py-10 text-center text-sm font-semibold text-[#475569]">
            Đang kiểm tra thông tin bảo mật Cổng Phụ huynh...
          </div>
        ) : flow === "forgot_reset" ? (
          /* Luồng Quên Mã PIN -> Nhập mật khẩu đăng nhập để đặt lại */
          <form onSubmit={handleForgotPinSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="pin-reset-email"
                className="block text-xs font-bold text-slate-ink sm:text-sm"
              >
                Email tài khoản đang đăng nhập
              </label>
              <input
                id="pin-reset-email"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="mt-1 h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-sm font-medium text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>

            {pinCtx.mode === "cloud_account" && (
              <div>
                <label
                  htmlFor="pin-reset-password"
                  className="block text-xs font-bold text-slate-ink sm:text-sm"
                >
                  Mật khẩu đăng nhập tài khoản *
                </label>
                <div className="relative mt-1">
                  <input
                    id="pin-reset-password"
                    type={showResetPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoFocus
                    value={resetPassword}
                    onChange={(e) => setResetPassword(e.target.value)}
                    placeholder="Nhập mật khẩu tài khoản..."
                    className="h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] pr-11 pl-3.5 text-sm text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((v) => !v)}
                    aria-label={
                      showResetPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                    }
                    className="absolute inset-y-0 right-2 inline-flex items-center px-2 text-slate-500 hover:text-parent-navy"
                  >
                    {showResetPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="pin-reset-new"
                className="block text-xs font-bold text-slate-ink sm:text-sm"
              >
                Mã khóa 4 số mới (0–9) *
              </label>
              <input
                id="pin-reset-new"
                type="text"
                inputMode="numeric"
                required
                minLength={4}
                maxLength={4}
                pattern="\d{4}"
                value={resetNewPin}
                onChange={(e) =>
                  setResetNewPin(e.target.value.replace(/[^0-9]/g, ""))
                }
                placeholder="Ví dụ: 2580"
                className="mt-1 h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-center text-lg font-extrabold tracking-[0.35em] text-parent-navy focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>

            {resetError && (
              <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3 text-xs font-semibold text-[#92400E]">
                {resetError}
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setResetError(null);
                  setFlow("verify");
                }}
                className="min-h-11 flex-1 rounded-xl border-2 border-[#CBD5E1] bg-white px-3 py-2 text-sm font-bold text-slate-ink hover:bg-[#F8FAFC]"
              >
                Quay lại bàn phím PIN
              </button>
              <button
                type="submit"
                disabled={resetLoading}
                className="min-h-11 flex-1 rounded-xl bg-parent-navy px-3 py-2 text-sm font-bold text-white hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {resetLoading ? "Đang xác thực..." : "Lưu PIN mới & Mở"}
              </button>
            </div>
          </form>
        ) : (
          /* Luồng Bàn Phím Số 4 Ô Ẩn (`• • • •`) */
          <div className="mt-5 space-y-4">
            {/* Chỉ hiển thị gợi ý 1234 duy nhất khi đang ở Chế độ Dùng thử (chưa đăng nhập tài khoản) */}
            {showDemoDefaultHint && (
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2 text-center text-xs font-bold text-[#0369A1]">
                Đang ở Chế độ Dùng thử — Mã mặc định: 1234
              </div>
            )}

            {/* 4 Ô Hiển Thị Mã PIN Ẩn (• • • •) */}
            <div
              aria-label={`Đã nhập ${digits.length} trên 4 chữ số`}
              className={`flex items-center justify-center gap-3.5 py-1 ${
                isShaking ? "animate-pin-shake" : ""
              }`}
            >
              {[0, 1, 2, 3].map((slotIdx) => {
                const isFilled = slotIdx < digits.length;
                const isActiveSlot =
                  slotIdx === digits.length && lockoutSeconds === 0;
                const showPlainInSetup =
                  flow === "setup_initial" || flow === "change_pin";

                return (
                  <div
                    key={slotIdx}
                    className={`flex h-15 w-14 items-center justify-center rounded-2xl border-2 text-2xl font-black transition-all select-none ${
                      lockoutSeconds > 0
                        ? "border-slate-200 bg-slate-100 text-slate-400"
                        : isFilled
                          ? "border-parent-navy bg-[#EFF6FF] text-parent-navy shadow-2xs"
                          : isActiveSlot
                            ? "border-kid-primary bg-white ring-3 ring-sky-100"
                            : "border-[#CBD5E1] bg-[#F8FAFC] text-slate-300"
                    }`}
                  >
                    {isFilled ? (
                      showPlainInSetup ? (
                        <span>{digits[slotIdx]}</span>
                      ) : (
                        <span className="h-3.5 w-3.5 rounded-full bg-parent-navy" />
                      )
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Thông báo lỗi hoặc Đồng hồ đếm ngược 30 giây */}
            {lockoutSeconds > 0 ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-2.5 text-center text-xs font-bold text-[#92400E] sm:text-sm">
                <Timer className="h-4 w-4 shrink-0" />
                <span>
                  Tạm khóa bàn phím — Mời thử lại sau{" "}
                  <strong>{lockoutSeconds} giây</strong>
                </span>
              </div>
            ) : errorMsg ? (
              <div
                role="alert"
                className="rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-3.5 py-2.5 text-center text-xs font-bold text-[#92400E] sm:text-sm"
              >
                {errorMsg}
              </div>
            ) : null}

            {/* Bàn phím số cảm ứng tích hợp sẵn cho iPad / Điện thoại / Máy tính */}
            <div
              role="group"
              aria-label="Bàn phím số nhập Mã PIN"
              className="grid grid-cols-3 gap-2.5 select-none"
            >
              {KEYPAD_ROWS.flat().map((key) => {
                const disabled =
                  lockoutSeconds > 0 || savingPin || loadingCtx;

                if (key === "CLEAR") {
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled || digits.length === 0}
                      onClick={handleClearAll}
                      className="flex min-h-13 cursor-pointer items-center justify-center gap-1 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Nhập lại</span>
                    </button>
                  );
                }

                if (key === "BACK") {
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={disabled || digits.length === 0}
                      onClick={handleBackspace}
                      aria-label="Xóa chữ số cuối"
                      className="flex min-h-13 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Delete className="h-4 w-4" />
                      <span>Xóa</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled}
                    onClick={() => handlePressDigit(key)}
                    className="flex min-h-13 cursor-pointer items-center justify-center rounded-2xl border-2 border-[#E2E8F0] border-b-[4px] bg-white text-xl font-extrabold text-slate-ink transition-all hover:border-sky-300 hover:bg-[#F8FAFC] active:translate-y-[2px] active:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {key}
                  </button>
                );
              })}
            </div>

            {/* Nút xác nhận cho chế độ Thiết lập PIN mới hoặc Đổi PIN */}
            {(flow === "setup_initial" || flow === "change_pin") && (
              <button
                type="button"
                disabled={digits.length !== 4 || savingPin}
                onClick={handleSaveSetupOrChangePin}
                className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-parent-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {savingPin
                    ? "Đang đồng bộ Mã PIN..."
                    : flow === "setup_initial"
                      ? "Lưu Mã PIN 4 số & Mở Cổng Phụ huynh"
                      : "Lưu Mã khóa 4 số mới"}
                </span>
              </button>
            )}

            {/* Thanh chân hộp thoại: Quên mã khóa 4 số? (cho tài khoản đã đăng nhập) + Nút đóng */}
            <div className="flex items-center justify-between gap-3 border-t border-[#F1F5F9] pt-3">
              {isAuthenticatedAccount && flow === "verify" ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setFlow("forgot_reset");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-kid-primary hover:underline"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Quên mã khóa 4 số?</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Lock className="h-3 w-3" />
                  <span>Tự khóa sau 15 phút</span>
                </span>
              )}

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                {closeButtonLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
