"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  HeartHandshake,
  Home,
  Printer,
  RefreshCw,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { BehaviorMetricsPanel } from "@/components/parent/BehaviorMetricsPanel";
import { MedicalDisclaimerBox } from "@/components/parent/MedicalDisclaimerBox";
import { SkillRadarChart } from "@/components/parent/SkillRadarChart";
import { SupportTierBadge } from "@/components/parent/SupportTierBadge";
import { TeacherShareButton } from "@/components/parent/TeacherShareCardModal";
import {
  FREQUENCY_OPTIONS,
  SCREENING_DOMAINS,
  SCREENING_QUESTIONS,
} from "@/data/screening-questions";
import { computeBehaviorOverviewMetrics } from "@/lib/scoring/game-metrics";
import {
  STORAGE_CHANGE_EVENT,
  createUuid,
  getAiReportByAssessmentId,
  getAssessmentById,
  getHomePracticeDays,
  listAssessmentsByChild,
  listChildren,
  listGameSessionsByChild,
  saveAiReportRecord,
  toggleHomePracticeToday,
} from "@/lib/storage";
import type {
  AiReportRecord,
  ChildProfile,
  GameSession,
  ParentInsightReportData,
  ScreeningAssessment,
} from "@/types";

interface ReportDetailClientProps {
  assessmentId: string;
}

export function ReportDetailClient({ assessmentId }: ReportDetailClientProps) {
  const [mounted, setMounted] = useState(false);
  const [assessment, setAssessment] = useState<ScreeningAssessment | null>(
    null
  );
  const [previousAssessment, setPreviousAssessment] =
    useState<ScreeningAssessment | null>(null);
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [aiReport, setAiReport] = useState<AiReportRecord | null>(null);
  const [practiceCounts, setPracticeCounts] = useState<Record<number, string[]>>(
    {}
  );
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiStatusNote, setAiStatusNote] = useState<string | null>(null);

  useEffect(() => {
    const syncReportData = () => {
      const found = getAssessmentById(assessmentId);
      setAssessment(found);
      if (found) {
        const matchedChild =
          listChildren().find((c) => c.id === found.childId) ?? null;
        setChild(matchedChild);
        setSessions(listGameSessionsByChild(found.childId));
        setAiReport(getAiReportByAssessmentId(found.id));

        const allChildAssessments = listAssessmentsByChild(found.childId);
        const currentIdx = allChildAssessments.findIndex(
          (a) => a.id === found.id
        );
        if (currentIdx >= 0 && currentIdx + 1 < allChildAssessments.length) {
          setPreviousAssessment(allChildAssessments[currentIdx + 1]);
        } else {
          setPreviousAssessment(null);
        }

        const initialLogs: Record<number, string[]> = {};
        for (let i = 0; i < 5; i++) {
          initialLogs[i] = getHomePracticeDays(found.id, i);
        }
        setPracticeCounts(initialLogs);
      }
      setMounted(true);
    };

    syncReportData();
    window.addEventListener(STORAGE_CHANGE_EVENT, syncReportData);
    return () =>
      window.removeEventListener(STORAGE_CHANGE_EVENT, syncReportData);
  }, [assessmentId]);

  const handleGenerateAiReport = async () => {
    if (!assessment || generatingAi) return;
    setGeneratingAi(true);
    setAiStatusNote(null);

    const behaviorMetrics = computeBehaviorOverviewMetrics(child, sessions);

    try {
      const res = await fetch("/api/ai/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: child?.nickname ?? "Bé Yêu",
          ageGroup: child?.ageGroup ?? "7-8",
          specialInterests: child?.specialInterests ?? ["dinosaur"],
          sensoryFlags: child?.sensoryFlags ?? {
            auditory: false,
            tactile: false,
            visual: false,
            foodTexture: false,
            crowdedSpaces: false,
          },
          totalScore: assessment.totalScore,
          supportTier: assessment.supportTier,
          domainScores: assessment.domainScores,
          behaviorMetrics,
        }),
      });

      const payload = (await res.json()) as {
        report: ParentInsightReportData;
        source: "gemini" | "offline_fallback";
        modelVersion: string;
      };

      if (payload.report) {
        const record: AiReportRecord = {
          id: aiReport?.id ?? createUuid(),
          childId: assessment.childId,
          assessmentId: assessment.id,
          reportJson: payload.report,
          modelVersion: payload.modelVersion,
          source: payload.source,
          createdAt: new Date().toISOString(),
        };
        const saved = saveAiReportRecord(record);
        setAiReport(saved);
        setAiStatusNote(
          payload.source === "gemini"
            ? "✨ Đã lập Báo cáo phân tích đa chiều trực tiếp từ Chuyên gia Trí tuệ Nhân tạo và lưu đồng bộ thành công!"
            : "Đã tạo Báo cáo tư vấn dự phòng chuẩn hóa (chế độ ngoại tuyến)."
        );
      }
    } catch {
      setAiStatusNote(
        "Kết nối mạng đang bận, mời bạn bấm thử lại sau vài giây nhé."
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  if (!mounted) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-base text-[#475569]">
        Đang tải báo cáo chi tiết...
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="space-y-6">
        <MedicalDisclaimerBox />
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-parent-navy">
            Không tìm thấy bản báo cáo sàng lọc này
          </h1>
          <p className="mt-2 text-base text-[#475569]">
            Báo cáo có thể thuộc về một trình duyệt khác hoặc chưa được khởi tạo.
          </p>
          <Link
            href="/parent/dashboard"
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-parent-navy px-6 py-3 text-sm font-bold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay về Bảng Tổng Quan</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thanh công cụ điều hướng và In báo cáo A4 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/parent/dashboard"
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-bold text-slate-ink hover:bg-[#F1F5F9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay về Tổng quan</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          {child && (
            <TeacherShareButton
              child={child}
              latestAssessment={assessment}
              sessions={sessions}
            />
          )}

          <button
            type="button"
            disabled={generatingAi}
            onClick={handleGenerateAiReport}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-calm-teal px-5 py-2.5 text-sm font-bold text-white shadow-2xs transition-colors hover:bg-[#0F766E] disabled:cursor-wait disabled:opacity-65"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {generatingAi
                ? "Chuyên gia Trí tuệ Nhân tạo đang phân tích..."
                : aiReport
                  ? "Phân tích lại bằng Trí tuệ Nhân tạo"
                  : "Tạo Báo Cáo Phân Tích Chuyên Sâu"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-parent-navy px-5 py-2.5 text-sm font-bold text-white shadow-2xs hover:bg-[#1E40AF]"
          >
            <Printer className="h-4 w-4" />
            <span>In / Lưu Bản Báo Cáo</span>
          </button>
        </div>
      </div>

      <div className="main-report-content space-y-6">

      {/* Tiêu đề trang Báo cáo */}
      <section className="print-card rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8">
        <span className="text-xs font-bold uppercase tracking-wider text-calm-teal">
          Báo cáo Sàng lọc Định hướng & Tư vấn Hỗ trợ Phát triển (5 – 10 tuổi)
        </span>
        <h1 className="mt-1 text-2xl font-bold text-parent-navy sm:text-3xl">
          Hồ sơ: {child ? child.nickname : "Bé Yêu"}{" "}
          {child ? `(${child.ageGroup} tuổi)` : ""}
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Thời điểm hoàn thành sàng lọc:{" "}
          {new Date(assessment.completedAt).toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </section>

      {/* Tuyên bố Đạo đức & Miễn trừ Y khoa Bắt buộc */}
      <MedicalDisclaimerBox />

      {/* Khung Phân tầng Định hướng + Biểu đồ Radar 5 trục + 4 Chỉ số hành vi */}
      <SupportTierBadge
        tier={assessment.supportTier}
        totalScore={assessment.totalScore}
        domainScores={assessment.domainScores}
      />

      <SkillRadarChart
        domainScores={assessment.domainScores}
        previousDomainScores={previousAssessment?.domainScores}
        previousDateLabel={
          previousAssessment
            ? new Date(previousAssessment.completedAt).toLocaleDateString(
                "vi-VN"
              )
            : undefined
        }
        childNickname={child?.nickname}
      />

      {child && <BehaviorMetricsPanel child={child} sessions={sessions} />}

      {/* KHU VỰC TÁC NHÂN AI SỐ 2: BÁO CÁO PHÂN TÍCH ĐA CHIỀU TỪ GEMINI AI */}
      {!aiReport ? (
        <section className="no-print rounded-3xl border-2 border-[#99F6E4] bg-gradient-to-br from-[#F0FDFA] to-[#EFF6FF] p-7 shadow-xs">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-parent-navy text-white shadow-xs">
                <Bot className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-parent-navy">
                  Tạo Báo Cáo Phân Tích AI Chuyên Sâu & 5 Bài Tập Tại Nhà
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
                  Chuyên gia Trí tuệ Nhân tạo sẽ đối chiếu kết quả 25 câu hỏi
                  của cha mẹ với 4 chỉ số hành vi thực tế trong trò chơi của{" "}
                  {child?.nickname ?? "bé"}, chỉ ra điểm mạnh và thiết kế riêng{" "}
                  <strong>5 trò chơi tương tác tại nhà không dùng màn hình</strong>{" "}
                  (15 phút/ngày) theo đúng sở thích của con.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={generatingAi}
              onClick={handleGenerateAiReport}
              className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-parent-navy px-7 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#1E40AF] disabled:cursor-wait disabled:opacity-70"
            >
              <Sparkles className="h-5 w-5" />
              <span>
                {generatingAi
                  ? "Đang tổng hợp phân tích đa chiều..."
                  : "Tạo Báo Cáo Phân Tích AI Chuyên Sâu"}
              </span>
            </button>
          </div>
        </section>
      ) : (
        <section className="print-card space-y-6 rounded-3xl border-2 border-[#93C5FD] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-parent-navy text-white">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-parent-navy sm:text-2xl">
                  Báo Cáo Tư Vấn Đa Chiều & Kế Hoạch Đồng Hành Tại Nhà
                </h2>
                <p className="text-xs font-medium text-[#475569]">
                  Nguồn tổng hợp:{" "}
                  <strong>
                    {aiReport.source === "gemini"
                      ? "Chuyên gia Trí tuệ Nhân tạo Trực tuyến"
                      : "Bộ Tổng hợp Chuyên môn Ngoại tuyến"}
                  </strong>{" "}
                  • Cập nhật lúc:{" "}
                  {new Date(aiReport.createdAt).toLocaleDateString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={generatingAi}
              onClick={handleGenerateAiReport}
              className="no-print inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-parent-navy hover:bg-[#EFF6FF] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${generatingAi ? "animate-spin" : ""}`}
              />
              <span>
                {generatingAi ? "Đang cập nhật..." : "Cập nhật phân tích mới"}
              </span>
            </button>
          </div>

          {aiStatusNote && (
            <div className="no-print rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] px-4 py-3 text-sm font-semibold text-[#115E59]">
              {aiStatusNote}
            </div>
          )}

          {/* 1. Tóm tắt tổng thể */}
          <div className="rounded-2xl bg-[#F8FAFC] p-5">
            <h3 className="text-base font-bold text-parent-navy">
              1. Tổng quan Bức tranh Phát triển của {child?.nickname ?? "Trẻ"}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-ink">
              {aiReport.reportJson.overallSummary}
            </p>
          </div>

          {/* 2. Điểm mạnh nổi bật */}
          <div className="rounded-2xl border border-[#99F6E4] bg-[#F0FDFA] p-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#115E59]">
              <HeartHandshake className="h-5 w-5 text-calm-teal" />
              <span>2. Điểm mạnh & Tiềm năng Tích cực của Bé</span>
            </h3>
            <ul className="mt-3 space-y-2">
              {aiReport.reportJson.childStrengths.map((str, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-base leading-relaxed text-slate-ink"
                >
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-calm-teal" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Đối chiếu Đa chiều (Cha mẹ vs Hành vi Trò chơi) */}
          <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-[#0369A1]">
              <Compass className="h-5 w-5 text-kid-primary" />
              <span>
                3. Đối chiếu Đa chiều: Quan sát Gia đình & Biểu hiện Trong Trò
                chơi
              </span>
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-ink">
              {aiReport.reportJson.crossAnalysisInsight}
            </p>
          </div>

          {/* 4. Lĩnh vực cần đồng hành hỗ trợ */}
          {aiReport.reportJson.areasForSupport.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-parent-navy">
                4. Các Lĩnh vực Cần Ưu tiên Đồng hành & Gợi ý Ứng xử Hàng ngày
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {aiReport.reportJson.areasForSupport.map((area, idx) => (
                  <div
                    key={idx}
                    className="print-avoid-break rounded-2xl border border-[#FDE68A] bg-[#FFFDF9] p-4"
                  >
                    <p className="text-base font-bold text-[#92400E]">
                      {area.domainName}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                      <strong>Ghi nhận:</strong> {area.observation}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-ink">
                      <strong className="text-calm-teal">
                        Mẹo đồng hành thực tế:
                      </strong>{" "}
                      {area.practicalTip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Năm hoạt động tương tác thực tế tại nhà (không dùng màn hình) */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-bold text-parent-navy">
              <Home className="h-5 w-5 text-calm-teal" />
              <span>
                5. Năm Hoạt động Thực hành Tại Nhà Không Dùng Màn Hình (15 phút
                mỗi ngày)
              </span>
            </h3>
            <div className="space-y-3.5">
              {aiReport.reportJson.homeActivities.map((act, idx) => {
                const daysDone = practiceCounts[idx] ?? [];
                const todayKey = new Date().toISOString().slice(0, 10);
                const doneToday = daysDone.includes(todayKey);

                return (
                  <div
                    key={idx}
                    className="print-avoid-break rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-parent-navy">
                        Bài tập {idx + 1}: {act.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-bold text-[#92400E]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{act.durationMinutes} phút/ngày</span>
                        </span>
                        <span className="rounded-full bg-[#E0F2FE] px-3 py-0.5 text-xs font-bold text-[#0369A1]">
                          {act.targetSkill}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-ink sm:text-base">
                      {act.howToPlay}
                    </p>

                    {/* Nhật ký đồng hành gia đình đánh dấu các buổi thực hành cùng con */}
                    <div className="no-print mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                      <span className="text-xs font-semibold text-[#475569]">
                        Nhật ký đồng hành:{" "}
                        <strong className="text-calm-teal">
                          Đã thực hành {daysDone.length} buổi
                        </strong>
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          const updatedDays = toggleHomePracticeToday(
                            assessment.id,
                            idx
                          );
                          setPracticeCounts((prev) => ({
                            ...prev,
                            [idx]: updatedDays,
                          }));
                        }}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                          doneToday
                            ? "bg-calm-teal text-white"
                            : "border border-[#CBD5E1] bg-white text-parent-navy hover:bg-[#EFF6FF]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>
                          {doneToday
                            ? "Đã thực hành cùng con hôm nay ✓"
                            : "Đánh dấu đã thực hành hôm nay"}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. Hướng dẫn phối hợp chuyên môn */}
          <div className="print-avoid-break rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-5">
            <h3 className="flex items-center gap-2 text-base font-bold text-parent-navy">
              <Stethoscope className="h-5 w-5" />
              <span>6. Hướng dẫn Phối hợp Giáo viên & Thăm khám Chuyên khoa</span>
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-ink">
              {aiReport.reportJson.professionalGuidance}
            </p>
          </div>
        </section>
      )}

      {/* Bảng tổng hợp chi tiết 25 câu trả lời theo 5 nhóm */}
      <section className="print-card space-y-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8">
        <h2 className="text-xl font-bold text-parent-navy">
          Phụ lục: Chi tiết Quan sát 25 Câu hỏi theo 5 Nhóm Kỹ năng
        </h2>

        {SCREENING_DOMAINS.map((domain) => {
          const domainDetail = assessment.domainScores[domain.code];
          const qs = SCREENING_QUESTIONS.filter(
            (q) => q.domain === domain.code
          );

          return (
            <div
              key={domain.code}
              className="print-avoid-break rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <h3 className="text-base font-bold text-parent-navy sm:text-lg">
                  Nhóm {domain.stepNumber}: {domain.label}
                </h3>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-ink shadow-2xs">
                  Điểm cần hỗ trợ: {domainDetail.rawScore}/15 • Độ vững vàng:{" "}
                  {domainDetail.strengthScore}%
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[#E2E8F0]">
                {qs.map((q) => {
                  const ans = assessment.answers[q.id] ?? 0;
                  const freqMeta = FREQUENCY_OPTIONS.find(
                    (f) => f.score === ans
                  );
                  return (
                    <li
                      key={q.id}
                      className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                    >
                      <span className="text-sm text-slate-ink">
                        <strong>
                          Câu {q.displayOrder} ({q.title}):
                        </strong>{" "}
                        {q.questionText}
                      </span>
                      <span className="shrink-0 self-start rounded-xl bg-white px-3 py-1 text-xs font-bold text-parent-navy shadow-2xs sm:self-center">
                        {freqMeta?.label ?? `${ans} điểm`} ({ans}đ)
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>
      </div>
    </div>
  );
}
