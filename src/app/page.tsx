"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Brain,
  Cloud,
  Compass,
  HeartHandshake,
  LogIn,
  MessageCircleHeart,
  ShieldCheck,
  Sparkles,
  Stars,
  Users,
} from "lucide-react";
import { MedicalDisclaimerBox } from "@/components/parent/MedicalDisclaimerBox";
import { grantParentPinUnlockSession } from "@/lib/auth/parent-pin-gate";
import { seedSampleMinhAnProfile } from "@/lib/storage";

const FEATURED_STATION_COVERS = [
  {
    title: "Thám Tử Cảm Xúc",
    badge: "Chặng 1 • Tinh mắt",
    invite: "Cầm kính lúp soi ánh mắt, nụ cười của bạn nhé!",
    href: "/kids/emotion-detective",
    coverSrc: "/illustrations/covers/tham-tu-cam-xuc.jpg",
    borderClass: "border-2 border-[#7DD3FC] border-b-[6px] border-b-[#38BDF8]",
  },
  {
    title: "Trạm Chuyền Bóng Trò Chuyện",
    badge: "Chặng 2 • Kết bạn",
    invite: "Lăn quả bóng sắc màu qua lại kể chuyện cùng bạn!",
    href: "/kids/chat-ball-station",
    coverSrc: "/illustrations/covers/tram-chuyen-bong.jpg",
    borderClass: "border-2 border-[#5EEAD4] border-b-[6px] border-b-[#2DD4BF]",
  },
  {
    title: "Lăng Kính Hiểu Ý Bạn Bè",
    badge: "Chặng 3 • Thấu hiểu",
    invite: "Mở lăng kính khám phá bí mật sau câu nói thú vị!",
    href: "/kids/meaning-prism",
    coverSrc: "/illustrations/covers/lang-kinh-hieu-y.jpg",
    borderClass: "border-2 border-[#DDD6FE] border-b-[6px] border-b-[#A78BFA]",
  },
  {
    title: "Câu Chuyện Của Mình",
    badge: "Chặng 4 • Sáng tạo",
    invite: "Cùng Khủng Long Xanh xem và sáng tác truyện 4 cảnh!",
    href: "/kids/social-stories",
    coverSrc: "/illustrations/covers/cau-chuyen-cua-minh.jpg",
    borderClass: "border-2 border-[#93C5FD] border-b-[6px] border-b-[#34D399]",
  },
];

const FIVE_PILLARS = [
  {
    icon: MessageCircleHeart,
    title: "Giao tiếp xã hội ngữ dụng",
    desc: "Trò chuyện qua lại hai chiều, hiểu ngữ cảnh và câu nói đùa nhẹ nhàng.",
  },
  {
    icon: Users,
    title: "Tương tác xã hội & Kết bạn",
    desc: "Bắt chuyện, chia sẻ đồ chơi và luân phiên chờ đến lượt cùng bạn bè.",
  },
  {
    icon: HeartHandshake,
    title: "Cảm xúc & Thuyết tâm trí",
    desc: "Đọc biểu cảm nét mặt và thấu hiểu suy nghĩ, cảm nhận của người khác.",
  },
  {
    icon: Compass,
    title: "Linh hoạt nhận thức",
    desc: "Thích nghi êm ái khi đổi luật chơi, thay đổi lịch trình và sở thích riêng.",
  },
  {
    icon: Brain,
    title: "Xử lý & Điều hòa giác quan",
    desc: "Nhận biết ngưỡng nhạy cảm âm thanh, ánh sáng, xúc giác và không gian đông người.",
  },
];

export default function HomePage() {
  const router = useRouter();

  const handleQuickDemoMinhAn = () => {
    seedSampleMinhAnProfile();
    grantParentPinUnlockSession();
    router.push("/parent/dashboard");
  };

  return (
    <div className="kid-sunny-backdrop min-h-screen">
      <header className="sticky top-0 z-30 border-b-2 border-[#BAE6FD]/80 bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#7DD3FC] border-b-4 border-b-[#0284C7] bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white shadow-xs">
              <Stars className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-xl font-black tracking-tight text-parent-navy">
                Bạn Đồng Hành Nhí AI
              </span>
              <span className="block text-xs font-semibold text-[#475569]">
                Không gian của Bé: Khu Vườn Tinh Tú • Dành cho trẻ 5 – 10 tuổi
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/kids"
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-[#5EEAD4] border-b-4 border-b-[#14B8A6] bg-[#F0FDFA] px-4 py-2 text-sm font-extrabold text-[#0F766E] transition-transform hover:-translate-y-0.5"
            >
              <Cloud className="h-4 w-4" />
              <span>Vào Khu Vườn Tinh Tú</span>
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-[#CBD5E1] border-b-4 bg-white px-4 py-2 text-sm font-extrabold text-parent-navy transition-colors hover:bg-[#F8FAFC]"
            >
              <LogIn className="h-4 w-4" />
              <span>Đăng nhập / Đăng ký</span>
            </Link>
            <Link
              href="/parent/dashboard"
              className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-b-4 border-b-[#172554] bg-parent-navy px-4 py-2 text-sm font-extrabold text-white transition-transform hover:-translate-y-0.5"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Cổng Phụ huynh</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        {/* Khu vực Hero 3D tươi sáng */}
        <section className="toy-hero-3d animate-hero-spring relative grid grid-cols-1 items-center gap-8 overflow-hidden border-2 border-[#BAE6FD] bg-gradient-to-br from-[#FFFFFF] via-[#F5FBFF] to-[#FFFDF5] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#99F6E4] bg-[#F0FDFA] px-4 py-1.5 text-sm font-extrabold text-[#0F766E]">
              <Sparkles className="h-4 w-4" />
              <span>Giao diện 3D dịu giác quan • Giọng đọc Tiếng Việt • Lưu trữ Kép</span>
            </span>

            <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-ink sm:text-4xl">
              Người bạn đồng hành ấm áp cùng con khôn lớn mỗi ngày
            </h1>

            <p className="text-lg font-medium leading-relaxed text-[#475569]">
              Kết hợp <strong>Bộ sàng lọc định hướng 25 câu hỏi</strong> chuẩn lứa
              tuổi học đường (5 – 10 tuổi), <strong>4 Trợ lý AI chuyên sâu</strong>{" "}
              cùng <strong>Khu Vườn Tinh Tú</strong> — 8 hoạt động trò chơi tâm lý
              học phát triển có giọng đọc tiếng Việt ấm áp cho trẻ.
            </p>

            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:flex-wrap">
              <Link
                href="/kids"
                style={
                  {
                    "--btn-base": "#0369A1",
                    "--btn-glow": "rgba(56, 189, 248, 0.36)",
                  } as CSSProperties
                }
                className="toy-btn-3d inline-flex min-h-14 items-center justify-center gap-3 bg-gradient-to-b from-[#38BDF8] to-[#0284C7] px-6 py-3.5 text-lg font-extrabold text-white"
              >
                <Stars className="h-5 w-5" />
                <span>Mở Khu Vườn Tinh Tú của Bé</span>
              </Link>

              <button
                type="button"
                onClick={handleQuickDemoMinhAn}
                style={
                  {
                    "--btn-base": "#172554",
                    "--btn-glow": "rgba(30, 58, 138, 0.28)",
                  } as CSSProperties
                }
                className="toy-btn-3d inline-flex min-h-14 cursor-pointer items-center justify-center gap-3 bg-parent-navy px-6 py-3.5 text-lg font-extrabold text-white"
              >
                <span>Trải nghiệm Hồ sơ Mẫu (Không cần tài khoản)</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="space-y-4 rounded-[26px] border-2 border-[#BAE6FD] border-b-[6px] bg-[#F0F9FF]/85 p-6 lg:col-span-5">
            <img
              src="/illustrations/world-icons.svg"
              alt="Minh họa Đám mây Bình Yên, Ngôi sao Ánh Sáng và Bạn Khủng Long"
              className="animate-cloud-float mx-auto h-24 w-auto"
            />
            <div className="space-y-3">
              <div className="rounded-2xl border border-[#CBD5E1] bg-white p-4 shadow-2xs">
                <p className="text-sm font-extrabold text-parent-navy">
                  1. Cổng Phụ huynh, Báo cáo Đa chiều & Cố vấn AI 24/7
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  Sàng lọc 25 câu hỏi, Biểu đồ Kỹ năng 5 trục, Cố vấn gỡ rối tình
                  huống thực tế 24/7 và Lưu trữ Đám mây bảo mật riêng tư.
                </p>
              </div>
              <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4 shadow-2xs">
                <p className="text-sm font-extrabold text-[#0F766E]">
                  2. Khu Vườn Tinh Tú (8 Hoạt động Tâm lý + Hành Trang AI)
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                  Chia làm 3 góc dịu giác quan: Thám Tử Cảm Xúc, Chuyền Bóng Trò
                  Chuyện, Lăng Kính Hiểu Ý, Đoàn Tàu Thói Quen, Chuông Gió Ngũ
                  Cung, Hành Trang Sự Kiện Mới và 12 Thẻ Nói Giúp Con.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Giới thiệu nhanh 4 Trạm Cảm Xúc & Kết Bạn nổi bật của Bé */}
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3.5 py-1 text-xs font-extrabold text-[#0369A1]">
                🌟 Trạm vui học tương tác nổi bật
              </span>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-ink sm:text-3xl">
                Khám Phá Các Trạm Kỹ Năng Trong Khu Vườn Tinh Tú
              </h2>
            </div>
            <Link
              href="/kids"
              className="inline-flex items-center gap-1.5 text-base font-extrabold text-kid-primary hover:underline"
            >
              <span>Xem trọn bộ 3 góc khám phá</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_STATION_COVERS.map((station, idx) => (
              <Link
                key={station.href}
                href={station.href}
                style={{ animationDelay: `${idx * 95}ms` }}
                className={`toy-card-3d animate-card-stagger group overflow-hidden ${station.borderClass}`}
              >
                <div className="aspect-video w-full overflow-hidden bg-[#E8F6FF]">
                  <img
                    src={station.coverSrc}
                    alt={station.title}
                    className="toy-card-cover-img h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <span className="inline-block rounded-full bg-[#F0F9FF] px-3 py-0.5 text-xs font-extrabold text-kid-primary">
                    {station.badge}
                  </span>
                  <h3 className="sr-only">{station.title}</h3>
                  <p className="mt-2 text-sm font-semibold leading-snug text-slate-700">
                    {station.invite}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="text-center">
            <h2 className="text-2xl font-black text-parent-navy sm:text-3xl">
              5 Trụ Cột Phát Triển Cốt Lõi Lứa Tuổi 5 – 10 Tuổi
            </h2>
            <p className="mx-auto mt-2 max-w-3xl text-base font-medium text-[#475569]">
              Tham chiếu khung khoa học quốc tế CAST, ASSQ và AQ-Child được Việt
              hóa tự nhiên, gần gũi với bối cảnh gia đình và lớp học Việt Nam.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col rounded-[24px] border-2 border-[#E2E8F0] border-b-[5px] border-b-[#CBD5E1] bg-white p-5 shadow-2xs"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E0F2FE] text-kid-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <MedicalDisclaimerBox />
      </main>
    </div>
  );
}
