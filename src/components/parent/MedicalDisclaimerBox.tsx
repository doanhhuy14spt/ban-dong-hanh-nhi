import { ShieldAlert } from "lucide-react";

/**
 * Tuyên bố Đạo đức và Miễn trừ Trách nhiệm Y khoa (Bắt buộc hiển thị theo Mở đầu Mục 3 - MASTER BLUEPRINT)
 */
export function MedicalDisclaimerBox() {
  return (
    <aside
      aria-label="Tuyên bố đạo đức và miễn trừ trách nhiệm y khoa"
      className="rounded-2xl border-2 border-[#BFDBFE] bg-[#EFF6FF] p-5 text-slate-ink shadow-2xs"
    >
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-parent-navy text-white">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="space-y-1.5 text-sm leading-relaxed sm:text-base">
          <p className="font-bold text-parent-navy">
            Lưu ý chuyên môn quan trọng (Miễn trừ trách nhiệm y khoa)
          </p>
          <p className="text-[#1E293B]">
            Ứng dụng <strong>Bạn Đồng Hành Nhí AI</strong> là công cụ hỗ trợ sàng
            lọc sơ bộ định hướng và giáo dục kỹ năng xã hội – cảm xúc dành cho gia
            đình và nhà trường. Kết quả trên ứng dụng{" "}
            <strong>không phải là chẩn đoán y khoa</strong> và không thay thế cho
            việc thăm khám lâm sàng trực tiếp của Bác sĩ Chuyên khoa Tâm thần Nhi,
            Bác sĩ Nhi khoa Phát triển hoặc Chuyên gia Tâm lý Lâm sàng.
          </p>
        </div>
      </div>
    </aside>
  );
}
