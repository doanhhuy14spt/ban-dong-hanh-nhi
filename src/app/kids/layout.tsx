import Link from "next/link";
import { Stars } from "lucide-react";
import { SensoryToolbar } from "@/components/common/SensoryToolbar";
import { CalmCornerWidget } from "@/components/kids/CalmCornerModal";
import { ParentGateButton } from "@/components/kids/ParentGateButton";

export default function KidsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="kid-sunny-backdrop min-h-screen pb-28 text-slate-ink">
      {/* Thanh điều hướng phụ (Parent Utility Bar & Cài đặt Giác quan tinh gọn) */}
      <header className="sticky top-0 z-30 border-b border-sky-200/75 bg-white/85 shadow-[0_4px_16px_-8px_rgba(2,132,199,0.12)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          {/* Tên Khu Vườn Tinh Tú thân thiện với bé */}
          <Link
            href="/kids"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-2xl px-2.5 py-1.5 text-lg font-black tracking-tight text-slate-800 transition-colors hover:bg-sky-50 sm:text-xl"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#FDE68A] border-b-[3px] bg-[#FEF3C7] text-[#D97706]">
              <Stars className="h-5 w-5 fill-[#FBBF24] text-[#D97706]" />
            </span>
            <span>Khu Vườn Tinh Tú</span>
          </Link>

          {/* Góc phải: Thanh gạt giác quan + Nút Góc Phụ Huynh trung tính tách biệt */}
          <div className="flex flex-wrap items-center gap-2">
            <SensoryToolbar />
            <ParentGateButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6">{children}</main>

      {/* Nút Đám Mây Xanh Ngọc Góc Bình Yên luôn hiển thị cố định ở góc dưới bên phải */}
      <CalmCornerWidget />
    </div>
  );
}
