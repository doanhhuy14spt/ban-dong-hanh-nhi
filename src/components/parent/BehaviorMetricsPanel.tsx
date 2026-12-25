import Link from "next/link";
import {
  Activity,
  AlertCircle,
  Clock,
  Cloud,
  Repeat2,
  SmilePlus,
  Stars,
} from "lucide-react";
import { computeBehaviorOverviewMetrics } from "@/lib/scoring/game-metrics";
import type { ChildProfile, GameSession, GameType } from "@/types";

interface BehaviorMetricsPanelProps {
  child: ChildProfile;
  sessions: GameSession[];
}

const GAME_TYPE_LABELS: Record<GameType, string> = {
  emotion_detective: "Thám Tử Cảm Xúc",
  social_story: "Câu Chuyện Của Mình",
  rule_switch: "Vũ Điệu Đổi Luật Vui Vẻ",
  routine_train: "Đoàn Tàu Thói Quen Vui Vẻ",
  chat_ball: "Trạm Chuyền Bóng Trò Chuyện",
  meaning_prism: "Lăng Kính Hiểu Ý Bạn Bè",
  wind_chime: "Dàn Nhạc Chuông Gió Tinh Tú",
};

export function BehaviorMetricsPanel({
  child,
  sessions,
}: BehaviorMetricsPanelProps) {
  const metrics = computeBehaviorOverviewMetrics(child, sessions);

  return (
    <section className="space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-parent-navy sm:text-xl">
            <Activity className="h-5 w-5 text-calm-teal" />
            <span>
              4 Chỉ Số Đối Chiếu Hành Vi Thực Tế Trong Trò Chơi của{" "}
              {child.nickname}
            </span>
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            Hệ thống ghi nhận tự nhiên qua các lượt tương tác trong Khu Vườn
            Tinh Tú để đối chiếu khách quan với bảng hỏi quan sát của cha mẹ.
          </p>
        </div>

        <Link
          href="/kids"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-xl bg-kid-primary px-4 py-2 text-xs font-bold text-white hover:bg-[#0369A1] sm:self-center"
        >
          <Stars className="h-4 w-4" />
          <span>Cho bé chơi thêm để cập nhật chỉ số</span>
        </Link>
      </div>

      {/* 4 thẻ chỉ số Re, Fs, Tr, Cb */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-kid-primary">
            <SmilePlus className="h-4 w-4" />
            <span>Nhận diện cảm xúc (Re)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-ink">
            {metrics.emotionRecognitionRate !== null
              ? `${metrics.emotionRecognitionRate}%`
              : "Chưa chơi"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Tỷ lệ chọn phù hợp ngay ở lần chạm đầu tiên trong Thám Tử Cảm Xúc.
          </p>
        </div>

        <div className="rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4338CA]">
            <Repeat2 className="h-4 w-4" />
            <span>Thích nghi đổi luật (Fs)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-ink">
            {metrics.ruleSwitchAdaptationRate !== null
              ? `${metrics.ruleSwitchAdaptationRate}%`
              : "Chưa chơi"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Tỷ lệ đúng ở 3 lượt đầu ngay sau khi chuyển từ Màu sắc sang Hình
            dạng.
          </p>
        </div>

        <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
            <Clock className="h-4 w-4" />
            <span>Thời gian suy nghĩ (Tr)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-ink">
            {metrics.averageThinkingTimeSec !== null
              ? `${metrics.averageThinkingTimeSec} giây`
              : "Chưa đo"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Tính từ lúc giọng đọc tiếng Việt kết thúc đến khi bé chạm chọn.
          </p>
        </div>

        <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
            <Cloud className="h-4 w-4" />
            <span>Tần suất tự điều hòa (Cb)</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#115E59]">
            {metrics.selfRegulationCount} lần
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Tín hiệu tích cực khi bé chủ động mở Góc Bình Yên để hít thở thư
            giãn.
          </p>
        </div>
      </div>

      {/* Ghi chú chuyên môn khi tỷ lệ nhầm theo luật cũ > 50% */}
      {metrics.needsVisualTransitionCue && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          <p className="text-sm leading-relaxed text-slate-ink">
            <strong className="text-[#92400E]">
              Gợi ý hỗ trợ chuyển tiếp hoạt động:
            </strong>{" "}
            Trong trò chơi đổi luật, tỷ lệ bé vẫn chọn theo quy tắc cũ ở 3 lượt
            đầu vượt trên 50%. Khi sinh hoạt ở nhà và ở lớp, bố mẹ và thầy cô
            nên báo trước bằng hình ảnh hoặc đếm ngược nhẹ nhàng 3 – 5 phút
            trước khi chuyển hoạt động cho bé.
          </p>
        </div>
      )}

      {/* Lịch sử phiên chơi gần đây */}
      {sessions.length > 0 && (
        <div className="border-t border-[#F1F5F9] pt-4">
          <h4 className="text-sm font-bold text-slate-ink">
            Nhật ký phiên chơi gần đây ({sessions.length} phiên)
          </h4>
          <div className="mt-2.5 divide-y divide-[#F1F5F9]">
            {sessions.slice(0, 5).map((sess) => (
              <div
                key={sess.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-parent-navy">
                    {GAME_TYPE_LABELS[sess.gameType]}
                  </span>
                  <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 text-xs font-bold text-[#0F766E]">
                    Độ chính xác: {sess.accuracyRate}%
                  </span>
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#92400E]">
                    +{sess.starsEarned} Sao
                  </span>
                </div>
                <span className="text-xs text-[#64748B]">
                  {new Date(sess.playedAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
