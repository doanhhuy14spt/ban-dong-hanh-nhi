"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Laptop,
  LogIn,
  MailCheck,
  RefreshCw,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { grantParentPinUnlockSession } from "@/lib/auth/parent-pin-gate";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  resendSignupConfirmationEmail,
  saveLocalFallbackAccount,
  seedSampleMinhAnProfile,
  signUpParentCloud,
  translateSupabaseAuthError,
} from "@/lib/storage";

interface AuthHealthPayload {
  envConfigured?: boolean;
  supabaseReachable?: boolean;
  errorCode?: string | null;
  supabaseHost?: string | null;
  statusMessage?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [configured, setConfigured] = useState(true);
  const [cloudReachable, setCloudReachable] = useState(true);
  const [cloudHealthNote, setCloudHealthNote] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"parent" | "educator">("parent");
  const [pinCode, setPinCode] = useState("1234");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showLocalFallbackBtn, setShowLocalFallbackBtn] = useState(false);

  // Trạng thái màn hình chờ xác nhận Email sau khi đăng ký thành công
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(
    null
  );
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendFeedback, setResendFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    const hasKeys = isSupabaseConfigured();
    setConfigured(hasKeys);
    if (!hasKeys) {
      setShowLocalFallbackBtn(true);
    }

    fetch("/api/health/auth", { cache: "no-store" })
      .then((r) => r.json() as Promise<AuthHealthPayload>)
      .then((health) => {
        if (!health.envConfigured || !health.supabaseReachable) {
          setCloudReachable(false);
          setShowLocalFallbackBtn(true);
          if (health.statusMessage) {
            setCloudHealthNote(health.statusMessage);
          }
        } else {
          setConfigured(true);
          setCloudReachable(true);
          setCloudHealthNote(null);
        }
      })
      .catch(() => {
        // Không báo lỗi giả nếu yêu cầu kiểm tra nền tạm thời bị ngắt
      });
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleContinueWithLocalProfile = () => {
    if (!/^\d{4}$/.test(pinCode)) {
      setErrorMsg("Mã khóa 4 số (Cổng Phụ huynh) phải gồm đúng 4 chữ số (0–9).");
      return;
    }
    saveLocalFallbackAccount({
      email: (pendingConfirmEmail ?? email).trim() || "phuhuynh@local.app",
      fullName: fullName.trim() || "Phụ huynh Đồng hành",
      role,
      pinCode,
    });
    grantParentPinUnlockSession();
    router.push("/parent/dashboard");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResendFeedback(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanFullName = fullName.trim();

    if (!cleanFullName) {
      setErrorMsg("Mời bạn nhập Họ tên Phụ huynh hoặc Giáo viên.");
      return;
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Mời bạn nhập địa chỉ Email hợp lệ.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Mật khẩu cần có tối thiểu 6 ký tự.");
      return;
    }

    if (!/^\d{4}$/.test(pinCode)) {
      setErrorMsg("Mã khóa 4 số (Cổng Phụ huynh) phải gồm đúng 4 chữ số (0–9).");
      return;
    }

    setLoading(true);

    try {
      const res = await signUpParentCloud({
        email: cleanEmail,
        password,
        fullName: cleanFullName,
        role,
        pinCode,
      });

      if (!res.ok) {
        setErrorMsg(res.error ?? "Đăng ký chưa thành công, mời bạn thử lại.");
        if (res.canUseLocalFallback) {
          setShowLocalFallbackBtn(true);
        }
        return;
      }

      if (res.needsEmailConfirm) {
        setPendingConfirmEmail(cleanEmail);
        setResendCooldown(60);
        return;
      }

      grantParentPinUnlockSession();
      router.push("/parent/dashboard");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Failed to fetch";
      setErrorMsg(translateSupabaseAuthError(raw));
      setShowLocalFallbackBtn(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingConfirmEmail || resendingEmail || resendCooldown > 0) return;

    setResendingEmail(true);
    setResendFeedback(null);
    const res = await resendSignupConfirmationEmail(pendingConfirmEmail);
    setResendingEmail(false);

    if (res.ok) {
      setResendCooldown(60);
      setResendFeedback({
        ok: true,
        text:
          res.message ??
          `Đã gửi lại Email xác nhận tới ${pendingConfirmEmail}.`,
      });
    } else {
      setResendFeedback({
        ok: false,
        text:
          res.error ??
          "Chưa thể gửi lại Email lúc này, mời bạn thử lại sau ít phút.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-parent-bg px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-lg space-y-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Về Trang chủ</span>
        </Link>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-xs sm:p-8">
          {pendingConfirmEmail ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#CCFBF1] text-[#0F766E]">
                  <MailCheck className="h-7 w-7" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#F0FDFA] px-3 py-0.5 text-xs font-bold text-[#0F766E]">
                    Đã tạo tài khoản Đám mây
                  </span>
                  <h1 className="mt-1 text-2xl font-bold text-parent-navy">
                    Kiểm tra Email để xác nhận
                  </h1>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] p-4 text-sm leading-relaxed text-[#115E59]">
                <p>
                  Hệ thống đã gửi một thư xác nhận tài khoản tới địa chỉ:
                </p>
                <p className="rounded-xl bg-white px-3.5 py-2 text-base font-bold text-parent-navy shadow-2xs">
                  {pendingConfirmEmail}
                </p>
                <p>
                  Mời bạn mở hộp thư đến (hoặc kiểm tra mục{" "}
                  <strong>Thư rác / Spam / Quảng cáo</strong>) và bấm vào nút{" "}
                  <strong>Xác nhận Email (Confirm your mail)</strong> để kích
                  hoạt đồng bộ Đám mây nhé!
                </p>
              </div>

              {resendFeedback && (
                <div
                  className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm font-semibold ${
                    resendFeedback.ok
                      ? "border-[#5EEAD4] bg-[#F0FDFA] text-[#115E59]"
                      : "border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]"
                  }`}
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{resendFeedback.text}</span>
                </div>
              )}

              <div className="space-y-3 pt-1">
                <Link
                  href={`/login?email=${encodeURIComponent(pendingConfirmEmail)}`}
                  className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-parent-navy px-5 py-3 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
                >
                  <LogIn className="h-5 w-5" />
                  <span>Đã xác nhận Email xong? Đăng nhập ngay</span>
                </Link>

                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={resendingEmail || resendCooldown > 0}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-slate-ink transition-colors hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${resendingEmail ? "animate-spin" : ""}`}
                  />
                  <span>
                    {resendingEmail
                      ? "Đang gửi lại Email xác nhận..."
                      : resendCooldown > 0
                        ? `Gửi lại Email xác nhận (sau ${resendCooldown}s)`
                        : "Chưa nhận được thư? Gửi lại Email xác nhận"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleContinueWithLocalProfile}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-calm-teal px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#0F766E] sm:text-sm"
                >
                  <Laptop className="h-4 w-4 shrink-0" />
                  <span>
                    Vào sử dụng ngay trên thiết bị này trong lúc chờ xác nhận
                  </span>
                </button>
              </div>

              <div className="border-t border-[#E2E8F0] pt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setPendingConfirmEmail(null);
                    setResendFeedback(null);
                  }}
                  className="cursor-pointer text-sm font-bold text-kid-primary hover:underline"
                >
                  ← Nhập lại địa chỉ Email khác
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-calm-teal text-white">
                  <UserPlus className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-parent-navy">
                    Đăng Ký Tài Khoản Đồng Hành
                  </h1>
                  <p className="text-sm text-[#475569]">
                    Bảo mật riêng biệt cho từng gia đình và giáo viên đồng hành
                  </p>
                </div>
              </div>

              {(!configured || !cloudReachable) && !errorMsg && (
                <div className="mt-5 space-y-3 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-sm leading-relaxed text-slate-ink">
                  <div className="flex items-start gap-2.5">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-kid-primary" />
                    <p className="text-[#475569]">
                      {cloudHealthNote ??
                        "Đám mây Supabase hiện chưa cấu hình hoặc đang tạm nghỉ. Bạn có thể điền Họ tên, Vai trò, Mã khóa 4 số ở dưới rồi bấm nút lưu trực tiếp trên thiết bị này!"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueWithLocalProfile}
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-calm-teal px-4 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-[#0F766E] sm:text-sm"
                  >
                    <Laptop className="h-4 w-4 shrink-0" />
                    <span>
                      Tiếp tục với Hồ sơ Lưu trên thiết bị này (Tự đồng bộ khi Đám mây mở lại)
                    </span>
                  </button>
                </div>
              )}

              {errorMsg && (
                <div className="mt-5 space-y-3 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4 text-sm font-semibold text-[#92400E]">
                  <p>{errorMsg}</p>
                  {showLocalFallbackBtn && (
                    <button
                      type="button"
                      onClick={handleContinueWithLocalProfile}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-calm-teal px-4 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-[#0F766E] sm:text-sm"
                    >
                      <Laptop className="h-4 w-4 shrink-0" />
                      <span>
                        Tiếp tục với Hồ sơ Lưu trên thiết bị này (Tự đồng bộ khi Đám mây mở lại)
                      </span>
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-sm font-bold text-slate-ink"
                  >
                    Họ tên Phụ huynh hoặc Giáo viên *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Hạnh"
                    className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-sm font-bold text-slate-ink"
                  >
                    Địa chỉ Thư điện tử (Email) *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="phuhuynh@example.com"
                    className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-bold text-slate-ink"
                  >
                    Mật khẩu bảo mật (tối thiểu 6 ký tự) *
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu..."
                      className="h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] pr-12 pl-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                      }
                      className="absolute inset-y-0 right-2 inline-flex cursor-pointer items-center justify-center rounded-xl px-2.5 text-slate-500 hover:text-parent-navy"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <span className="block text-sm font-bold text-slate-ink">
                      Vai trò sử dụng
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole("parent")}
                        className={`min-h-11 cursor-pointer rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                          role === "parent"
                            ? "border-parent-navy bg-parent-navy text-white"
                            : "border-[#CBD5E1] bg-[#F8FAFC] text-slate-ink"
                        }`}
                      >
                        Phụ huynh
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("educator")}
                        className={`min-h-11 cursor-pointer rounded-xl border-2 px-3 py-2 text-xs font-bold ${
                          role === "educator"
                            ? "border-parent-navy bg-parent-navy text-white"
                            : "border-[#CBD5E1] bg-[#F8FAFC] text-slate-ink"
                        }`}
                      >
                        Giáo viên
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-pin"
                      className="block text-sm font-bold text-slate-ink"
                    >
                      Mã khóa 4 số (Cổng Phụ huynh) *
                    </label>
                    <input
                      id="reg-pin"
                      type="text"
                      inputMode="numeric"
                      required
                      minLength={4}
                      maxLength={4}
                      pattern="\d{4}"
                      value={pinCode}
                      onChange={(e) =>
                        setPinCode(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      placeholder="4 chữ số (0–9)"
                      className="mt-1.5 h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-3 text-center text-base font-bold tracking-widest text-parent-navy focus:border-parent-navy focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <UserPlus className="h-5 w-5" />
                  <span>
                    {loading
                      ? "Đang tạo tài khoản & gửi Email xác nhận..."
                      : "Tạo Tài Khoản Đám Mây"}
                  </span>
                </button>
              </form>

              <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-5 text-sm">
                <span className="text-[#475569]">Đã có tài khoản?</span>
                <Link
                  href="/login"
                  className="font-bold text-kid-primary hover:underline"
                >
                  Đăng nhập ngay →
                </Link>
              </div>
            </>
          )}
        </div>

        <div className="rounded-3xl border-2 border-star-amber bg-[#FFFBEB] p-6 text-center">
          <p className="text-sm font-semibold text-[#78350F]">
            Muốn trải nghiệm ngay không cần tạo tài khoản?
          </p>
          <button
            type="button"
            onClick={() => {
              seedSampleMinhAnProfile();
              grantParentPinUnlockSession();
              router.push("/parent/dashboard");
            }}
            className="mt-3 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl bg-calm-teal px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Vào thẳng Chế độ Dùng thử (Hồ sơ Bé Minh An)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
