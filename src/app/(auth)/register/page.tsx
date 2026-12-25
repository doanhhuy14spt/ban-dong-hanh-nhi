"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  seedSampleMinhAnProfile,
  signUpParentCloud,
} from "@/lib/storage";

export default function RegisterPage() {
  const router = useRouter();
  const [configured, setConfigured] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"parent" | "educator">("parent");
  const [pinCode, setPinCode] = useState("1234");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const res = await signUpParentCloud({
      email,
      password,
      fullName,
      role,
      pinCode,
    });
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Đăng ký chưa thành công, mời bạn thử lại.");
      return;
    }

    if (res.needsEmailConfirm) {
      setSuccessMsg(
        "Đăng ký thành công! Mời bạn mở hộp thư email để bấm xác nhận tài khoản rồi đăng nhập nhé."
      );
      return;
    }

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

          {!configured && (
            <div className="mt-5 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-sm leading-relaxed text-slate-ink">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-kid-primary" />
                <p className="text-[#475569]">
                  Để kích hoạt đăng ký đám mây, bạn hãy chạy 2 tệp{" "}
                  <code>supabase/schema.sql</code> và{" "}
                  <code>supabase/seed.sql</code> trên Supabase rồi dán URL + Anon
                  Key vào <code>.env.local</code> nhé!
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-5 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4 text-sm font-semibold text-[#92400E]">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] p-4 text-sm font-semibold text-[#115E59]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-calm-teal" />
              <span>{successMsg}</span>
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
              <input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
              />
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
                    className={`min-h-11 rounded-xl border-2 px-3 py-2 text-xs font-bold ${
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
                    className={`min-h-11 rounded-xl border-2 px-3 py-2 text-xs font-bold ${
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
                  Mã khóa 4 số (Cổng Phụ huynh)
                </label>
                <input
                  id="reg-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) =>
                    setPinCode(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  className="mt-1.5 h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-3 text-center text-base font-bold tracking-widest text-parent-navy focus:border-parent-navy focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !configured}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserPlus className="h-5 w-5" />
              <span>{loading ? "Đang tạo tài khoản..." : "Tạo Tài Khoản Đám Mây"}</span>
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
        </div>

        <div className="rounded-3xl border-2 border-star-amber bg-[#FFFBEB] p-5 text-center">
          <button
            type="button"
            onClick={() => {
              seedSampleMinhAnProfile();
              router.push("/parent/dashboard");
            }}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-calm-teal px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E]"
          >
            <Sparkles className="h-4 w-4" />
            <span>Trải nghiệm Mẫu Ngay không cần đăng ký</span>
          </button>
        </div>
      </div>
    </div>
  );
}
