"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Cloud,
  Info,
  LogIn,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  seedSampleMinhAnProfile,
  signInParentCloud,
} from "@/lib/storage";

export default function LoginPage() {
  const router = useRouter();
  const [configured, setConfigured] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    const res = await signInParentCloud({ email, password });
    setLoading(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? "Đăng nhập chưa thành công, mời bạn kiểm tra lại email và mật khẩu.");
      return;
    }
    router.push("/parent/dashboard");
  };

  const handleDemoQuickStart = () => {
    seedSampleMinhAnProfile();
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
                Đồng bộ an toàn hồ sơ của bé trên nền tảng Đám mây bảo mật
              </p>
            </div>
          </div>

          {!configured && (
            <div className="mt-5 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-sm leading-relaxed text-slate-ink">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-kid-primary" />
                <div>
                  <p className="font-bold text-parent-navy">
                    Hướng dẫn kích hoạt Đám mây Supabase:
                  </p>
                  <p className="mt-1 text-[#475569]">
                    Hiện tại tệp <code>.env.local</code> chưa điền khóa{" "}
                    <code>NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
                    <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. Bạn có thể dán 2
                    khóa này sau khi tạo dự án trên <strong>supabase.com</strong>,
                    hoặc bấm nút vàng bên dưới để dùng ngay{" "}
                    <strong>Chế độ Dùng thử</strong>!
                  </p>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-5 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4 text-sm font-semibold text-[#92400E]">
              {errorMsg}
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
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                className="mt-1.5 h-12 w-full rounded-2xl border-2 border-[#CBD5E1] bg-[#F8FAFC] px-4 text-base text-slate-ink focus:border-parent-navy focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !configured}
              className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogIn className="h-5 w-5" />
              <span>{loading ? "Đang đăng nhập..." : "Đăng nhập Đám mây"}</span>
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

        {/* Lối tắt Chế độ Dùng thử Nhanh luôn sẵn sàng */}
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
