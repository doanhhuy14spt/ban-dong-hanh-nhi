"use client";

import { useEffect, useState } from "react";
import {
  GraduationCap,
  HeartHandshake,
  Printer,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { computeBehaviorOverviewMetrics } from "@/lib/scoring/game-metrics";
import type {
  ChildProfile,
  GameSession,
  ScreeningAssessment,
} from "@/types";

interface TeacherShareCardModalProps {
  child: ChildProfile;
  latestAssessment?: ScreeningAssessment | null;
  sessions?: GameSession[];
}

/**
 * Phiếu Thông Tin Thấu Hiểu & Đồng Hành Cùng Bé Gửi Giáo Viên Chủ Nhiệm (1 trang A4 thuần Việt):
 * - Nguyên tắc đạo đức & phi kỳ thị: ẨN 100% điểm số sàng lọc và mọi thuật ngữ bệnh lý.
 * - Chỉ truyền tải Điểm mạnh, Sở thích khích lệ, Lưu ý giác quan ở lớp và 3 cách phối hợp hiệu quả.
 */
export function TeacherShareButton({
  child,
  latestAssessment,
  sessions = [],
}: TeacherShareCardModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      document.body.classList.remove("printing-teacher-sheet");
    }
    return () => {
      document.body.classList.remove("printing-teacher-sheet");
    };
  }, [isOpen]);

  const interests = SPECIAL_INTEREST_OPTIONS.filter((opt) =>
    child.specialInterests.includes(opt.id)
  );
  const interestNames =
    interests.map((i) => `${i.emoji} ${i.label}`).join(", ") ||
    "Khám phá thiên nhiên & sách tranh";

  const metrics = computeBehaviorOverviewMetrics(child, sessions);

  // Trích xuất điểm mạnh không mang tính điểm số bệnh lý
  const strengthBullets: string[] = [];
  if (latestAssessment) {
    const sortedStrengths = Object.values(latestAssessment.domainScores).sort(
      (a, b) => b.strengthScore - a.strengthScore
    );
    for (const dom of sortedStrengths.slice(0, 2)) {
      strengthBullets.push(
        `Con tiếp thu và hợp tác rất tích cực trong các hoạt động thuộc nhóm "${dom.label}" khi được hướng dẫn trực quan, ấm áp.`
      );
    }
  }
  strengthBullets.push(
    `Con đặc biệt hào hứng và tập trung lâu khi bài học hoặc lời khen gắn với chủ đề yêu thích: ${interestNames}.`
  );
  if (metrics.selfRegulationCount > 0) {
    strengthBullets.push(
      "Con đã bước đầu biết nhận diện cảm giác của cơ thể và chủ động hít thở thư giãn ở góc bình yên khi được tạo không gian an toàn."
    );
  }

  // Lưu ý giác quan & nhịp độ chuyển tiếp ở lớp
  const classroomSensoryNotes: string[] = [];
  if (child.sensoryFlags.auditory) {
    classroomSensoryNotes.push(
      "Âm thanh lớn đột ngột (tiếng trống trường sát cửa, loa phóng thanh hoặc giờ chuyển tiết quá ồn) dễ làm hai tai con căng thẳng."
    );
  }
  if (child.sensoryFlags.crowdedSpaces) {
    classroomSensoryNotes.push(
      "Ở các hoạt động tập thể đông đúc ngoài sân, con có thể nhanh mệt hơn và cần một khoảng nghỉ ngắn ở góc thoáng."
    );
  }
  if (child.sensoryFlags.tactile) {
    classroomSensoryNotes.push(
      "Con hơi nhạy cảm với va chạm bất ngờ hoặc chất liệu quần áo mới."
    );
  }
  if (child.sensoryFlags.visual) {
    classroomSensoryNotes.push(
      "Con dễ chịu và tập trung tốt hơn ở vị trí bàn học có ánh sáng dịu, tránh chói trực tiếp."
    );
  }
  if (metrics.needsVisualTransitionCue) {
    classroomSensoryNotes.push(
      "Khi chuyển đổi đột ngột từ hoạt động này sang hoạt động khác, con cần thêm vài phút để làm quen với quy tắc mới."
    );
  }
  if (classroomSensoryNotes.length === 0) {
    classroomSensoryNotes.push(
      "Con cảm thấy an tâm nhất khi lớp học duy trì nhịp sinh hoạt đều đặn, lời dặn dò ngắn gọn và rõ từng bước."
    );
  }

  const handlePrintTeacherSheet = () => {
    document.body.classList.add("printing-teacher-sheet");
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove("printing-teacher-sheet");
      }, 400);
    }, 100);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="no-print inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-calm-teal bg-[#F0FDFA] px-4 py-2 text-sm font-bold text-[#0F766E] shadow-2xs transition-colors hover:bg-[#CCFBF1]"
      >
        <GraduationCap className="h-4 w-4" />
        <span>Phiếu Thấu Hiểu Bé Gửi Cô Giáo (Ẩn điểm số)</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="teacher-sheet-title"
          className="teacher-sheet-modal-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/45 p-4 backdrop-blur-xs sm:p-6"
        >
          <div className="teacher-sheet-printable relative my-auto w-full max-w-3xl rounded-3xl border-2 border-[#99F6E4] bg-white p-6 shadow-2xl sm:p-8">
            {/* Thanh nút điều khiển (ẩn khi in) */}
            <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <span className="rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-bold text-[#115E59]">
                🔒 Chế độ Phi kỳ thị: Đã ẩn toàn bộ điểm sàng lọc nhạy cảm
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrintTeacherSheet}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-parent-navy px-4 py-2 text-sm font-bold text-white hover:bg-[#1E40AF]"
                >
                  <Printer className="h-4 w-4" />
                  <span>In / Lưu Phiếu Gửi Thầy Cô (1 trang A4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
                >
                  <X className="h-4 w-4" />
                  <span>Đóng</span>
                </button>
              </div>
            </div>

            {/* Nội dung Phiếu 1 trang A4 ấm áp gửi Giáo viên */}
            <div className="space-y-5 text-slate-ink">
              <div className="border-b-2 border-[#BAE6FD] pb-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-calm-teal">
                  Cầu Nối Phối Hợp Gia Đình & Nhà Trường
                </p>
                <h2
                  id="teacher-sheet-title"
                  className="mt-1 text-2xl font-bold text-parent-navy"
                >
                  Phiếu Thấu Hiểu & Đồng Hành Cùng {child.nickname}
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Nhóm độ tuổi: {child.ageGroup} tuổi (Năm sinh:{" "}
                  {child.birthYear}) • Ngày lập phiếu:{" "}
                  {new Date().toLocaleDateString("vi-VN")}
                </p>
              </div>

              <p className="rounded-2xl bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#334155]">
                <strong>Kính gửi Thầy / Cô giáo,</strong> gia đình gửi phiếu tóm
                tắt ngắn gọn này với mong muốn chia sẻ một số sở thích, điểm
                mạnh và thói quen cảm nhận giác quan của{" "}
                <strong>{child.nickname}</strong>, giúp Thầy Cô thuận tiện khích
                lệ con hòa nhập vui vẻ cùng tập thể lớp.
              </p>

              {/* Mục 1: Điểm mạnh & Sở thích tạo động lực */}
              <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#115E59]">
                  <Sparkles className="h-5 w-5 text-calm-teal" />
                  <span>1. Điểm Mạnh & Sở Thích Tạo Hứng Thú Học Tập</span>
                </h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                  {strengthBullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              {/* Mục 2: Lưu ý giác quan trong lớp */}
              <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#92400E]">
                  <Volume2 className="h-5 w-5 text-star-amber" />
                  <span>2. Đặc Điểm Giác Quan & Nhịp Chuyển Tiếp Cần Lưu Tâm</span>
                </h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                  {classroomSensoryNotes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                  {child.sensoryFlags.notes && (
                    <li>
                      <strong>Chia sẻ thêm từ gia đình:</strong>{" "}
                      {child.sensoryFlags.notes}
                    </li>
                  )}
                </ul>
              </div>

              {/* Mục 3: 3 Gợi ý phối hợp nhẹ nhàng ở lớp */}
              <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4">
                <h3 className="flex items-center gap-2 text-base font-bold text-[#0369A1]">
                  <HeartHandshake className="h-5 w-5 text-kid-primary" />
                  <span>3. Ba Gợi Ý Hỗ Trợ Nhỏ Giúp Con Hợp Tác Tốt Nhất Ở Lớp</span>
                </h3>
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
                  <li>
                    <strong>Báo trước nhẹ nhàng 3 – 5 phút khi đổi hoạt động:</strong>{" "}
                    Nhắc ngắn gọn hoặc chỉ lên thời khóa biểu hình ảnh trên bảng
                    để con chuẩn bị tâm thế cất đồ dùng và chuyển tiết êm ái.
                  </li>
                  <li>
                    <strong>Cho phép góc nghỉ bình yên ngắn khi quá tải:</strong>{" "}
                    Khi lớp quá ồn và con giơ tay xin phép (hoặc đưa thẻ giao
                    tiếp), mong Thầy Cô cho con ngồi hít thở sâu ở góc thư viện
                    lớp khoảng 3 – 5 phút rồi quay lại bài học.
                  </li>
                  <li>
                    <strong>Lời hướng dẫn tường minh, khích lệ cụ thể:</strong>{" "}
                    Sử dụng câu đơn ngắn gọn, nghĩa rõ ràng (tránh nói ẩn ý dễ
                    gây bối rối) và gợi ý một bạn hiền hòa ngồi cạnh rủ con cùng
                    nhập cuộc giờ ra chơi.
                  </li>
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-6 pt-3 text-center text-sm text-[#475569]">
                <div>
                  <p className="font-bold text-slate-ink">Gia đình học sinh</p>
                  <p className="mt-8 text-xs italic">(Ký tên & Số điện thoại liên hệ)</p>
                </div>
                <div>
                  <p className="font-bold text-slate-ink">Giáo viên đồng hành</p>
                  <p className="mt-8 text-xs italic">(Ghi chú phối hợp tại lớp)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
