"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  Info,
  Laptop,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { grantParentPinUnlockSession } from "@/lib/auth/parent-pin-gate";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  getParentSettings,
  resendSignupConfirmationEmail,
  saveLocalFallbackAccount,
  seedSampleMinhAnProfile,
  signInParentCloud,
  translateSupabaseAuthError,
} from "@/lib/storage";

interface AuthHealthPayload {
  envConfigured?: boolean;
  supabaseReachable?: boolean;
  statusMessage?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [configured, setConfigured] = useState(true);
  const [cloudReachable, setCloudReachable] = useState(true);
  const [cloudHealthNote, setCloudHealthNote] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Thông tin Hồ sơ Lưu trên thiết bị khi sử dụng chế độ dự phòng ngoại tuyến
  const [localFullName, setLocalFullName] = useState("");
  const [localRole, setLocalRole] = useState<"parent" | "educator">("parent");
  const [localPinCode, setLocalPinCode] = useState("1234");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [showLocalFallbackBtn, setShowLocalFallbackBtn] = useState(false);
  const [showResendConfirmBtn, setShowResendConfirmBtn] = useState(false);
  const [resendingConfirm, setResendingConfirm] = useState(false);

  useEffect(() => {
    const existingSettings = getParentSettings();
    if (
      existingSettings.fullName &&
      existingSettings.fullName !== "Phụ huynh Đồng hành"
    ) {
      setLocalFullName(existingSettings.fullName);
    }
    setLocalRole(existingSettings.role ?? "parent");
    setLocalPinCode(existingSettings.pinCode || "1234");

    const hasClientKeys = isSupabaseConfigured();
    setConfigured(hasClientKeys);
    if (!hasClientKeys) {
      setShowLocalFallbackBtn(true);
    }

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const errParam = params.get("error");
      const confirmedParam = params.get("confirmed");
      const emailParam = params.get("email");
      if (emailParam) {
        setEmail(emailParam.trim());
      }
      if (errParam) {
        setErrorMsg(translateSupabaseAuthError(errParam));
      } else if (confirmedParam) {
        setInfoMsg(
          "Xác nhận Email hoàn tất! Mời bạn nhập Email và Mật khẩu bên dưới để bắt đầu sử dụng."
        );
      }
    }

    // Kiểm tra ngầm trạng thái kết nối thực tế từ Server tới Supabase Auth (/api/health/auth)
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
        // Bỏ qua nếu kiểm tra nền bị ngắt
      });
  }, []);

  const handleContinueWithLocalProfile = () => {
    if (!/^\d{4}$/.test(localPinCode)) {
      setErrorMsg("Mã khóa 4 số Cổng Phụ huynh phải gồm đúng 4 chữ số (0–9).");
      return;
    }
    const derivedName =
      localFullName.trim() ||
      (email.includes("@") ? email.split("@")[0] : "") ||
      "Phụ huynh Đồng hành";

    saveLocalFallbackAccount({
      email: email.trim() || "phuhuynh@local.app",
      fullName: derivedName,
      role: localRole,
      pinCode: localPinCode,
    });
    grantParentPinUnlockSession();
    router.push("/parent/dashboard");
  };

  const handleResendFromLogin = async () => {
    if (!email.trim() || resendingConfirm) return;
    setResendingConfirm(true);
    const res = await resendSignupConfirmationEmail(email);
    setResendingConfirm(false);
    if (res.ok) {
      setErrorMsg(null);
      setShowResendConfirmBtn(false);
      setInfoMsg(
        res.message ??
          `Đã gửi lại Email xác nhận tới ${email.trim()}. Mời bạn kiểm tra hộp thư đến hoặc mục Spam nhé!`
      );
    } else if (res.error) {
      setErrorMsg(res.error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setShowResendConfirmBtn(false);
    setLoading(true);

    try {
      const res = await signInParentCloud({ email, password });
      if (!res.ok) {
        const errText =
          res.error ?? "Email hoặc mật khẩu chưa chính xác. Mời bạn kiểm tra lại.";
        setErrorMsg(errText);
        if (errText.toLowerCase().includes("xác nhận email")) {
          setShowResendConfirmBtn(true);
        }
        if (res.canUseLocalFallback) {
          setShowLocalFallbackBtn(true);
        }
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

  const handleDemoQuickStart = () => {
    seedSampleMinhAnProfile();
    grantParentPinUnlockSession();
    router.push("/parent/dashboard");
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
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-parent-navy text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-parent-navy">
                Đăng Nhập Phụ Huynh & Giáo Viên
              </h1>
              <p className="text-sm text-[#475569]">
                Đồng bộ an toàn hồ sơ của bé trên Đám mây & Thiết bị
              </p>
            </div>
          </div>

          {(!configured || !cloudReachable) && !errorMsg && (
            <div className="mt-5 space-y-3 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-sm leading-relaxed text-slate-ink">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-kid-primary" />
                <div>
                  <p className="font-bold text-parent-navy">
                    Thông báo trạng thái Đám mây Supabase:
                  </p>
                  <p className="mt-1 text-[#475569]">
                    {cloudHealthNote ??
                      "Đám mây Supabase hiện chưa cấu hình hoặc đang tạm nghỉ. Bạn có thể tiếp tục lưu hồ sơ trực tiếp trên thiết bị này ngay bên dưới!"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleContinueWithLocalProfile}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-calm-teal px-4 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-[#0F766E] sm:text-sm"
              >
                <Laptop className="h-4 w-4 shrink-0" />
                <span>
                  Tiếp tục với Hồ sơ Lưu trên thiết bị này (Tự đồng bộ khi Đám mây mở lại)
                </span>
              </button>
            </div>
          )}

          {infoMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] p-4 text-sm font-semibold text-[#115E59]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-calm-teal" />
              <span>{infoMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mt-5 space-y-3.5 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4 text-sm font-semibold text-[#92400E]">
              <p>{errorMsg}</p>

              {showResendConfirmBtn && email.trim() && (
                <button
                  type="button"
                  onClick={handleResendFromLogin}
                  disabled={resendingConfirm}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-parent-navy bg-white px-4 py-2 text-xs font-bold text-parent-navy hover:bg-[#EFF6FF] disabled:opacity-55 sm:text-sm"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${resendingConfirm ? "animate-spin" : ""}`}
                  />
                  <span>
                    {resendingConfirm
                      ? "Đang gửi lại Email xác nhận..."
                      : `Gửi lại Email xác nhận tới ${email.trim()}`}
                  </span>
                </button>
              )}

              {showLocalFallbackBtn && (
                <div className="space-y-3 rounded-xl border border-[#FDE68A] bg-white/90 p-3.5 text-slate-ink">
                  <p className="text-xs font-bold text-parent-navy">
                    Tùy chọn Hồ sơ Lưu trên thiết bị này (đầy đủ tính năng Cổng Phụ huynh):
                  </p>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={localFullName}
                      onChange={(e) => setLocalFullName(e.target.value)}
                      placeholder="Họ tên của bạn"
                      aria-label="Họ tên Phụ huynh hoặc Giáo viên"
                      className="h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-medium text-slate-ink focus:border-parent-navy focus:outline-none sm:col-span-1"
                    />
                    <select
                      value={localRole}
                      onChange={(e) =>
                        setLocalRole(
                          e.target.value === "educator" ? "educator" : "parent"
                        )
                      }
                      aria-label="Vai trò sử dụng"
                      className="h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 text-xs font-bold text-parent-navy focus:border-parent-navy focus:outline-none"
                    >
                      <option value="parent">Vai trò: Phụ huynh</option>
                      <option value="educator">Vai trò: Giáo viên</option>
                    </select>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={localPinCode}
                      onChange={(e) =>
                        setLocalPinCode(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      placeholder="PIN 4 số"
                      aria-label="Mã khóa 4 số Cổng Phụ huynh"
                      className="h-10 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-center text-xs font-bold tracking-widest text-parent-navy focus:border-parent-navy focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleContinueWithLocalProfile}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-calm-teal px-4 py-2.5 text-xs font-bold text-white shadow-2xs hover:bg-[#0F766E] sm:text-sm"
                  >
                    <Laptop className="h-4 w-4 shrink-0" />
                    <span>
                      Tiếp tục với Hồ sơ Lưu trên thiết bị này (Tự đồng bộ khi Đám mây mở lại)
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-bold text-slate-ink"
              >
                Địa chỉ Thư điện tử (Email)
              </label>
              <input
                id="login-email"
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
                htmlFor="login-password"
                className="block text-sm font-bold text-slate-ink"
              >
                Mật khẩu
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                  className="h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] pr-12 pl-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute inset-y-0 right-2 inline-flex items-center justify-center rounded-xl px-2.5 text-slate-500 hover:text-parent-navy"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogIn className="h-5 w-5" />
              <span>
                {loading ? "Đang kết nối Đám mây..." : "Đăng nhập Đám mây"}
              </span>
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-[#E2E8F0] pt-5 text-sm">
            <span className="text-[#475569]">Chưa có tài khoản?</span>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 font-bold text-kid-primary hover:underline"
            >
              <Cloud className="h-4 w-4" />
              <span>Đăng ký tài khoản Phụ huynh mới →</span>
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border-2 border-star-amber bg-[#FFFBEB] p-6 text-center">
          <p className="text-sm font-semibold text-[#78350F]">
            Muốn trải nghiệm ngay không cần tạo tài khoản?
          </p>
          <button
            type="button"
            onClick={handleDemoQuickStart}
            className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-calm-teal px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Vào thẳng Chế độ Dùng thử (Hồ sơ Bé Minh An)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
