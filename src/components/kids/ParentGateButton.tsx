"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { ParentPinModal } from "@/components/ParentPinModal";
import { lockParentPinSession } from "@/lib/auth/parent-pin-gate";
import { stopVietnameseSpeech } from "@/lib/speech/tts";

export interface ParentGateButtonProps {
  href?: string;
  label?: string;
}

/**
 * Nút "🔒 Góc Phụ Huynh" trên thanh Header của `/kids`:
 * - Đã gỡ bỏ hoàn toàn cơ chế bấm giữ 2 giây và thông báo nổi đè lên các nút bên cạnh.
 * - Bấm/chạm 1 lần duy nhất để mở ngay hộp thoại nhập Mã PIN 4 số (`ParentPinModal`).
 */
export function ParentGateButton({
  href = "/parent/dashboard",
  label = "Góc Phụ Huynh",
}: ParentGateButtonProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Ngay khi vào không gian Khu Vườn của Bé (/kids), tự động xóa cờ mở khóa phiên để khóa chặt Cổng Phụ Huynh
  useEffect(() => {
    lockParentPinSession();
  }, []);

  const handleOpenPinModal = () => {
    stopVietnameseSpeech();
    setIsModalOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenPinModal}
        aria-label="Mở Cổng Khóa Phụ Huynh (nhập Mã PIN 4 số)"
        title="Mở Góc Phụ Huynh (yêu cầu Mã khóa 4 số)"
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-slate-600 select-none transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
      >
        <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
        <span className="whitespace-nowrap">{label}</span>
      </button>

      <ParentPinModal
        isOpen={isModalOpen}
        closeButtonLabel="Quay lại chơi"
        onClose={() => setIsModalOpen(false)}
        onUnlocked={() => {
          setIsModalOpen(false);
          router.push(href);
        }}
      />
    </>
  );
}
