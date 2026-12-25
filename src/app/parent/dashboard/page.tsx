"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  Cloud,
  FileText,
  MessageCircleHeart,
  Sparkles,
  Star,
  Stars,
  UserRoundPen,
  UserRoundPlus,
} from "lucide-react";
import { BehaviorMetricsPanel } from "@/components/parent/BehaviorMetricsPanel";
import { MedicalDisclaimerBox } from "@/components/parent/MedicalDisclaimerBox";
import { SkillRadarChart } from "@/components/parent/SkillRadarChart";
import { SupportTierBadge } from "@/components/parent/SupportTierBadge";
import { TeacherShareButton } from "@/components/parent/TeacherShareCardModal";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import {
  STORAGE_CHANGE_EVENT,
  getActiveChild,
  listAssessmentsByChild,
  listGameSessionsByChild,
  seedSampleMinhAnProfile,
} from "@/lib/storage";
import type {
  ChildProfile,
  EmotionThermometerLevel,
  GameSession,
  ScreeningAssessment,
} from "@/types";

const EMOTION_LABELS: Record<EmotionThermometerLevel, string> = {
  very_happy: "😊 Đang rất vui",
  peaceful: "😌 Bình yên",
  slightly_tired: "😪 Hơi mệt",
  noise_overloaded: "🙉 Hơi quá tải tiếng ồn",
  need_rest: "🛋️ Muốn nghỉ ngơi",
};

export default function ParentDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [assessments, setAssessments] = useState<ScreeningAssessment[]>([]);
  const [sessions, setSessions] = useState<GameSession[]>([]);

  const syncData = () => {
    const child = getActiveChild();
    setActiveChild(child);
    if (child) {
      setAssessments(listAssessmentsByChild(child.id));
      setSessions(listGameSessionsByChild(child.id));
    } else {
      setAssessments([]);
      setSessions([]);
    }
  };

  useEffect(() => {
    syncData();
    setMounted(true);
    window.addEventListener(STORAGE_CHANGE_EVENT, syncData);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, syncData);
  }, []);

  const handleLoadSampleMinhAn = () => {
    seedSampleMinhAnProfile();
    syncData();
  };

  if (!mounted) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-base text-[#475569]">
        Đang tải bảng tổng quan của Phụ huynh...
      </div>
    );
  }

  const latestAssessment = assessments[0] ?? null;
  const previousAssessment = assessments[1] ?? null;

  return (
    <div className="space-y-8">
      {!activeChild ? (
        <section className="rounded-3xl border-2 border-[#BFDBFE] bg-white p-8 text-center shadow-xs sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EFF6FF] text-parent-navy">
            <Sparkles className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-parent-navy sm:text-3xl">
            Chào mừng bạn đến với Cổng Phụ Huynh & Giáo Viên
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-[#475569]">
            Bạn có thể bấm 1 nút bên dưới để xem ngay kết quả minh họa{" "}
            <strong>“Bé Minh An – 7 tuổi – Yêu thích Khủng long”</strong> với đầy
            đủ Biểu đồ Radar 5 trục và 4 chỉ số hành vi trò chơi, hoặc tự tạo hồ
            sơ riêng cho con.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleLoadSampleMinhAn}
              className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl border-2 border-star-amber bg-[#FEF3C7] px-6 py-3.5 text-base font-bold text-[#92400E] shadow-2xs transition-colors hover:bg-[#FDE68A]"
            >
              <Sparkles className="h-5 w-5" />
              <span>Xem ngay Hồ sơ mẫu: Bé Minh An (7 tuổi)</span>
            </button>

            <Link
              href="/parent/child-profile"
              className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3.5 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#1E40AF]"
            >
              <UserRoundPlus className="h-5 w-5" />
              <span>Tạo Hồ sơ mới cho Bé</span>
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* Thẻ tóm tắt Hồ sơ Cá nhân hóa của Bé */}
          <section className="main-report-content rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-7">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-bold text-parent-navy sm:text-3xl">
                    {activeChild.nickname}
                  </h1>
                  <span className="rounded-full bg-[#EFF6FF] px-3.5 py-1 text-sm font-bold text-parent-navy">
                    Nhóm {activeChild.ageGroup} tuổi (Sinh năm{" "}
                    {activeChild.birthYear})
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-sm font-semibold text-[#475569]">
                    Sở thích đặc biệt:
                  </span>
                  {SPECIAL_INTEREST_OPTIONS.filter((opt) =>
                    activeChild.specialInterests.includes(opt.id)
                  ).map((opt) => (
                    <span
                      key={opt.id}
                      className="inline-flex items-center gap-1 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-0.5 text-xs font-bold text-kid-primary"
                    >
                      <span>{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </span>
                  ))}
                </div>

                {activeChild.sensoryFlags.notes && (
                  <p className="pt-1 text-sm leading-relaxed text-[#475569]">
                    <strong>Ghi chú đồng hành:</strong>{" "}
                    {activeChild.sensoryFlags.notes}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3">
                  <Star className="h-6 w-6 fill-star-amber text-star-amber" />
                  <div>
                    <span className="block text-xs font-semibold text-[#92400E]">
                      Sao Ánh Sáng
                    </span>
                    <span className="text-lg font-bold text-[#78350F]">
                      {activeChild.lightStars} sao
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] px-4 py-3">
                  <Cloud className="h-6 w-6 text-calm-teal" />
                  <div>
                    <span className="block text-xs font-semibold text-[#0F766E]">
                      Tự điều hòa (Cb)
                    </span>
                    <span className="text-lg font-bold text-[#115E59]">
                      {activeChild.calmCornerVisits} lần mở Góc Bình Yên
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {activeChild.lastEmotionLevel && (
              <div className="mt-4 rounded-2xl bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#475569]">
                Cảm nhận gần nhất bé chọn trên Nhiệt kế Cảm xúc:{" "}
                <strong className="text-slate-ink">
                  {EMOTION_LABELS[activeChild.lastEmotionLevel]}
                </strong>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#F1F5F9] pt-5">
              <Link
                href="/parent/screening"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-parent-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E40AF]"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>
                  {latestAssessment
                    ? "Thực hiện lần sàng lọc mới"
                    : "Bắt đầu Bài Sàng lọc 25 câu"}
                </span>
              </Link>

              <Link
                href="/parent/child-profile"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
              >
                <UserRoundPen className="h-4 w-4" />
                <span>Cập nhật Hồ sơ Bé</span>
              </Link>

              <Link
                href="/kids"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-kid-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0369A1]"
              >
                <Stars className="h-4 w-4" />
                <span>Mở Khu Vườn Tinh Tú cho Bé chơi</span>
              </Link>

              <Link
                href="/parent/ai-coach"
                className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-calm-teal bg-[#F0FDFA] px-4 py-2 text-sm font-bold text-[#0F766E] hover:bg-[#CCFBF1]"
              >
                <MessageCircleHeart className="h-4 w-4" />
                <span>Cố vấn Tình huống 24/7 (AI)</span>
              </Link>

              <TeacherShareButton
                child={activeChild}
                latestAssessment={latestAssessment}
                sessions={sessions}
              />

              <button
                type="button"
                onClick={handleLoadSampleMinhAn}
                className="ml-auto inline-flex min-h-12 items-center gap-2 rounded-2xl border border-star-amber bg-[#FEF3C7]/70 px-4 py-2 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Khôi phục Hồ sơ mẫu Bé Minh An</span>
              </button>
            </div>
          </section>

          {/* Bảng 4 Chỉ số Đối chiếu Hành vi Thực tế từ Trò chơi */}
          <div className="main-report-content">
            <BehaviorMetricsPanel child={activeChild} sessions={sessions} />
          </div>

          {/* Kết quả Sàng lọc & Biểu đồ Mạng Nhện 5 trục */}
          {latestAssessment ? (
            <div className="main-report-content space-y-6">
              <SupportTierBadge
                tier={latestAssessment.supportTier}
                totalScore={latestAssessment.totalScore}
                domainScores={latestAssessment.domainScores}
              />

              <SkillRadarChart
                domainScores={latestAssessment.domainScores}
                previousDomainScores={previousAssessment?.domainScores}
                previousDateLabel={
                  previousAssessment
                    ? new Date(
                        previousAssessment.completedAt
                      ).toLocaleDateString("vi-VN")
                    : undefined
                }
                childNickname={activeChild.nickname}
              />

              <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-parent-navy">
                    Lịch sử Báo cáo Sàng lọc của {activeChild.nickname}
                  </h3>
                  <Link
                    href={`/parent/reports/${latestAssessment.id}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-parent-navy px-4 py-2 text-sm font-bold text-white hover:bg-[#1E40AF]"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Xem chi tiết & In Báo cáo gần nhất</span>
                  </Link>
                </div>

                <div className="mt-4 divide-y divide-[#E2E8F0]">
                  {assessments.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <span className="text-sm font-bold text-slate-ink">
                          Ngày thực hiện:{" "}
                          {new Date(item.completedAt).toLocaleDateString(
                            "vi-VN",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                        <span className="ml-3 text-sm text-[#475569]">
                          Tổng điểm: <strong>{item.totalScore}/75</strong>
                        </span>
                      </div>
                      <Link
                        href={`/parent/reports/${item.id}`}
                        className="text-sm font-bold text-kid-primary hover:underline"
                      >
                        Mở báo cáo chi tiết →
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <section className="rounded-3xl border-2 border-dashed border-[#CBD5E1] bg-white p-8 text-center">
              <h2 className="text-xl font-bold text-parent-navy">
                {activeChild.nickname} chưa có bài sàng lọc 25 câu nào
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-base text-[#475569]">
                Mời bạn dành khoảng 5 phút thực hiện Bài sàng lọc 25 câu hỏi chia
                5 bước nhẹ nhàng để xem ngay Biểu đồ Radar 5 trục của bé.
              </p>
              <Link
                href="/parent/screening"
                className="mt-5 inline-flex min-h-14 items-center gap-2 rounded-2xl bg-parent-navy px-7 py-3.5 text-base font-bold text-white hover:bg-[#1E40AF]"
              >
                <ClipboardCheck className="h-5 w-5" />
                <span>Bắt đầu Bài Sàng lọc 25 câu ngay</span>
              </Link>
            </section>
          )}
        </>
      )}

      <div className="main-report-content">
        <MedicalDisclaimerBox />
      </div>
    </div>
  );
}
