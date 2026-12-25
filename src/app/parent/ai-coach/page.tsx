"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  HeartHandshake,
  Lightbulb,
  MessageCircleHeart,
  Send,
  ShieldAlert,
  Sparkles,
  UserRound,
} from "lucide-react";
import { SpeakButton } from "@/components/common/SpeakButton";
import { MedicalDisclaimerBox } from "@/components/parent/MedicalDisclaimerBox";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import {
  STORAGE_CHANGE_EVENT,
  createUuid,
  getActiveChild,
  listAssessmentsByChild,
  listParentCoachHistoryByChild,
  saveParentCoachHistoryItem,
} from "@/lib/storage";
import type {
  ChildProfile,
  ParentCoachAdvice,
  ParentCoachHistoryItem,
  ScreeningAssessment,
} from "@/types";

const PRESET_PARENT_SITUATIONS: string[] = [
  "Con bịt tai và khóc lớn khi vào nơi đông người như siêu thị hoặc sân trường ồn ào.",
  "Con căng thẳng, không chịu dừng chơi xếp hình để chuyển sang đi tắm hoặc đi học.",
  "Con muốn chơi cùng bạn ở lớp nhưng chưa biết bắt chuyện nên hay kéo tay hoặc lấy đồ chơi của bạn.",
  "Con từ chối thử món ăn mới ở bàn ăn vì nhạy cảm với mùi và kết cấu thức ăn.",
  "Buổi tối con trằn trọc khó vào giấc ngủ và hay hỏi lặp đi lặp lại về lịch ngày mai.",
  "Trong giờ học hoặc khi nói chuyện, con chỉ muốn kể mãi về sở thích riêng của mình.",
];

export default function ParentAiCoachPage() {
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [latestAssessment, setLatestAssessment] =
    useState<ScreeningAssessment | null>(null);
  const [history, setHistory] = useState<ParentCoachHistoryItem[]>([]);
  const [questionInput, setQuestionInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentItem, setCurrentItem] =
    useState<ParentCoachHistoryItem | null>(null);

  useEffect(() => {
    const syncData = () => {
      const child = getActiveChild();
      setActiveChild(child);
      if (child) {
        const assessments = listAssessmentsByChild(child.id);
        setLatestAssessment(assessments[0] ?? null);
        const savedHistory = listParentCoachHistoryByChild(child.id);
        setHistory(savedHistory);
        setCurrentItem((prev) => prev ?? savedHistory[0] ?? null);
      } else {
        setLatestAssessment(null);
        setHistory([]);
      }
    };

    syncData();
    window.addEventListener(STORAGE_CHANGE_EVENT, syncData);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, syncData);
  }, []);

  const handleAskCoach = async (customPrompt?: string) => {
    const finalQuestion = (customPrompt ?? questionInput).trim();
    if (!finalQuestion || isLoading) return;
    if (customPrompt) {
      setQuestionInput(customPrompt);
    }

    setIsLoading(true);
    try {
      const priorityDomains = latestAssessment
        ? Object.values(latestAssessment.domainScores)
            .filter((d) => d.needsFocusedSupport)
            .map((d) => d.label)
        : [];

      const response = await fetch("/api/ai/parent-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: finalQuestion,
          nickname: activeChild?.nickname ?? "Bé Yêu",
          ageGroup: activeChild?.ageGroup ?? "7-8",
          specialInterests: activeChild?.specialInterests ?? ["dinosaur"],
          sensoryFlags: activeChild?.sensoryFlags,
          latestSupportTier: latestAssessment?.supportTier ?? null,
          priorityDomains,
        }),
      });

      const data = (await response.json()) as {
        advice: ParentCoachAdvice;
        source: "gemini" | "offline_fallback";
      };

      const savedRecord: ParentCoachHistoryItem = {
        id: createUuid(),
        childId: activeChild?.id ?? "guest-child",
        questionText: finalQuestion,
        advice: data.advice,
        source: data.source ?? "offline_fallback",
        createdAt: new Date().toISOString(),
      };

      saveParentCoachHistoryItem(savedRecord);
      setCurrentItem(savedRecord);
      if (activeChild) {
        setHistory(listParentCoachHistoryByChild(activeChild.id));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const childInterests = activeChild
    ? SPECIAL_INTEREST_OPTIONS.filter((opt) =>
        activeChild.specialInterests.includes(opt.id)
      )
    : [];

  return (
    <div className="space-y-8">
      {/* Tiêu đề & Huy hiệu Hồ sơ cá nhân hóa của Bé */}
      <section className="rounded-3xl border border-[#CBD5E1] bg-white p-6 shadow-2xs sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3.5 py-1 text-xs font-bold text-parent-navy">
              <MessageCircleHeart className="h-4 w-4" />
              <span>Trợ lý AI Số 3 • Đồng hành Tâm lý & Giáo dục Hòa nhập</span>
            </span>
            <h1 className="text-2xl font-bold text-parent-navy sm:text-3xl">
              Cố Vấn Đồng Hành Tình Huống 24/7
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-[#475569]">
              Chia sẻ bất kỳ tình huống thực tế nào ở nhà hoặc trên lớp. Trợ lý
              AI sẽ phân tích nguyên nhân giác quan – tâm lý, gợi ý 3 bước xử lý
              bình tĩnh ngay tại chỗ và câu thoại mẫu tiếng Việt dịu dàng phù
              hợp riêng với hồ sơ của con.
            </p>
          </div>

          {activeChild ? (
            <div className="shrink-0 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4">
              <div className="flex items-center gap-2.5 text-sm font-bold text-parent-navy">
                <UserRound className="h-4 w-4 text-kid-primary" />
                <span>
                  Đang cá nhân hóa cho: {activeChild.nickname} (
                  {activeChild.ageGroup} tuổi)
                </span>
              </div>
              {childInterests.length > 0 && (
                <p className="mt-1 text-xs font-medium text-[#475569]">
                  Sở thích cầu nối:{" "}
                  {childInterests
                    .map((i) => `${i.emoji} ${i.label}`)
                    .join(", ")}
                </p>
              )}
              {latestAssessment && (
                <p className="mt-1 text-xs font-semibold text-calm-teal">
                  Đã kết nối dữ liệu sàng lọc gần nhất (
                  {latestAssessment.totalScore}/75 điểm)
                </p>
              )}
            </div>
          ) : (
            <Link
              href="/parent/child-profile"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl border border-parent-navy px-4 py-2.5 text-sm font-bold text-parent-navy hover:bg-[#EFF6FF]"
            >
              <span>Tạo hồ sơ của Bé để cá nhân hóa sâu hơn</span>
            </Link>
          )}
        </div>

        {/* 6 Tình huống gợi ý thường gặp */}
        <div className="mt-6 space-y-3">
          <p className="text-sm font-bold text-slate-ink">
            Chạm nhanh tình huống thường gặp hoặc tự nhập câu hỏi của gia đình:
          </p>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {PRESET_PARENT_SITUATIONS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isLoading}
                onClick={() => void handleAskCoach(preset)}
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-left text-sm font-medium leading-snug text-slate-ink transition-colors hover:border-kid-primary hover:bg-[#F0F9FF] disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-kid-primary" />
                <span>{preset}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Ô nhập tình huống tự do bằng tiếng Việt */}
        <div className="mt-5 space-y-3">
          <label
            htmlFor="parent-situation-input"
            className="block text-sm font-bold text-slate-ink"
          >
            Mô tả cụ thể tình huống cha mẹ / thầy cô đang cần gỡ rối:
          </label>
          <textarea
            id="parent-situation-input"
            rows={3}
            value={questionInput}
            onChange={(e) => setQuestionInput(e.target.value)}
            placeholder="Ví dụ: Sáng nay đến cổng trường có tiếng trống khai giảng to, con nắm chặt áo mẹ không chịu bước vào lớp..."
            className="w-full rounded-2xl border border-[#CBD5E1] bg-white p-4 text-base text-slate-ink focus:border-parent-navy focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#64748B]">
              Tư vấn dựa trên phương pháp Hỗ trợ Hành vi Tích cực và Dịu giác
              quan (100% Tiếng Việt).
            </span>

            <button
              type="button"
              disabled={isLoading || !questionInput.trim()}
              onClick={() => void handleAskCoach()}
              className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-parent-navy px-6 py-3 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#1E40AF] disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
              <span>
                {isLoading
                  ? "Chuyên gia AI đang phân tích tình huống..."
                  : "Nhận Hướng Dẫn Đồng Hành Ngay"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Kết quả Tham vấn 4 Phần Trực quan */}
      {currentItem && (
        <section className="space-y-6 rounded-3xl border-2 border-[#BAE6FD] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <span className="inline-block rounded-full bg-[#F0FDFA] px-3 py-1 text-xs font-bold text-[#0F766E]">
                {currentItem.source === "gemini"
                  ? "✨ Phân tích trực tiếp bởi Trợ lý AI Gemini"
                  : "🌿 Chế độ Cố vấn Tâm lý Dự phòng Ngoại tuyến"}
              </span>
              <h2 className="mt-2 text-2xl font-bold text-parent-navy">
                {currentItem.advice.situationTitle}
              </h2>
              <p className="mt-1 text-sm italic text-[#64748B]">
                Tình huống đã hỏi: “{currentItem.questionText}”
              </p>
            </div>

            <SpeakButton
              text={`Câu nói mẫu gợi ý cho cha mẹ: ${currentItem.advice.sampleVietnameseScript}`}
              label="Nghe giọng nói mẫu êm dịu"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Phần 1: Góc nhìn của trẻ */}
            <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-5">
              <div className="flex items-center gap-2 text-base font-bold text-parent-navy">
                <HeartHandshake className="h-5 w-5 text-kid-primary" />
                <span>1. Thấu hiểu góc nhìn & giác quan của con</span>
              </div>
              <p className="mt-3 text-base leading-relaxed text-slate-ink">
                {currentItem.advice.childPerspectiveExplanation}
              </p>
            </div>

            {/* Phần 2: Câu thoại mẫu nguyên văn bằng tiếng Việt */}
            <div className="rounded-2xl border-2 border-calm-teal bg-[#F0FDFA] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-[#115E59]">
                  💬 2. Câu nói mẫu tiếng Việt để nói với con ngay lúc này
                </span>
              </div>
              <blockquote className="mt-3 rounded-xl bg-white p-4 text-lg font-semibold leading-relaxed text-[#0F766E] shadow-2xs">
                “{currentItem.advice.sampleVietnameseScript}”
              </blockquote>
              <p className="mt-2 text-xs text-[#115E59]">
                Gợi ý: Nói chậm rãi, câu ngắn rõ chữ, ngang tầm mắt và không hỏi
                dồn khi con đang quá tải.
              </p>
            </div>
          </div>

          {/* Phần 3: 3 Bước hành động bình tĩnh ngay tại chỗ */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <h3 className="text-base font-bold text-parent-navy">
              3. Ba bước hành động bình tĩnh ngay tại thời điểm đó:
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              {currentItem.advice.immediateActionSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#CBD5E1] bg-white p-4"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-0.5 text-xs font-bold text-parent-navy">
                    <CheckCircle2 className="h-3.5 w-3.5 text-calm-teal" />
                    Bước {idx + 1}
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-ink">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Phần 4: Chiến lược báo trước cho lần sau */}
          <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-5">
            <div className="flex items-center gap-2 text-base font-bold text-[#92400E]">
              <Lightbulb className="h-5 w-5 text-star-amber" />
              <span>
                4. Chiến lược chuẩn bị trực quan cho lần sau (Phòng ngừa quá
                tải)
              </span>
            </div>
            <p className="mt-2 text-base leading-relaxed text-[#78350F]">
              {currentItem.advice.proactivePreventionTip}
            </p>
            <div className="mt-3">
              <Link
                href="/kids/event-prep-buddy"
                className="inline-flex items-center gap-2 text-sm font-bold text-calm-teal underline hover:text-[#0F766E]"
              >
                <span>
                  👉 Mở “Hành Trang Sự Kiện Mới” cho con xem trước 4 bước bằng
                  hình ảnh & giọng đọc
                </span>
              </Link>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-[#F1F5F9] p-4 text-xs leading-relaxed text-[#475569]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-parent-navy" />
            <span>{currentItem.advice.ethicalReminder}</span>
          </div>
        </section>
      )}

      {/* Nhật ký các tình huống đã hỏi cho bé */}
      {history.length > 1 && (
        <section className="space-y-3 rounded-3xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-2 text-base font-bold text-parent-navy">
            <Clock className="h-5 w-5" />
            <span>Lịch sử các tình huống gia đình đã tham vấn gần đây</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {history.map((item) => {
              const isSelected = currentItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentItem(item)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-parent-navy bg-[#EFF6FF]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#BAE6FD]"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-ink">
                    {item.advice.situationTitle}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-[#64748B]">
                    {item.questionText}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <MedicalDisclaimerBox />
    </div>
  );
}
