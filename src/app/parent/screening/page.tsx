"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  UserRoundPlus,
} from "lucide-react";
import { MedicalDisclaimerBox } from "@/components/parent/MedicalDisclaimerBox";
import { ScreeningQuestionCard } from "@/components/parent/ScreeningQuestionCard";
import {
  SCREENING_DOMAINS,
  SCREENING_QUESTIONS,
} from "@/data/screening-questions";
import { calculateScreeningAssessment } from "@/lib/scoring/screening-scorer";
import {
  STORAGE_CHANGE_EVENT,
  createUuid,
  getActiveChild,
  getScreeningDraft,
  saveScreeningAssessment,
  saveScreeningDraft,
  seedSampleMinhAnProfile,
} from "@/lib/storage";
import type { AnswerScore, ChildProfile } from "@/types";

function isValidAnswerScore(value: unknown): value is AnswerScore {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

export default function ScreeningWizardPage() {
  const router = useRouter();
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1); // 1 .. 5
  const [answers, setAnswers] = useState<Record<number, AnswerScore>>({});
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null
  );
  const [highlightedQuestionId, setHighlightedQuestionId] = useState<
    number | null
  >(null);
  const [stepTransitionNote, setStepTransitionNote] = useState<string | null>(
    null
  );

  const loadedChildIdRef = useRef<string | null>(null);
  const stepHeaderRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sync = () => {
      const child = getActiveChild();
      setActiveChild(child);

      if (!child) {
        loadedChildIdRef.current = null;
        return;
      }

      // Chỉ nạp lại bản nháp khi vào trang lần đầu hoặc khi Phụ huynh chuyển sang hồ sơ bé khác,
      // tránh việc đồng bộ nền bắn sự kiện STORAGE_CHANGE_EVENT ghi đè mất câu trả lời đang chọn.
      if (loadedChildIdRef.current !== child.id) {
        loadedChildIdRef.current = child.id;
        setAnswers(getScreeningDraft(child.id));
        setCurrentStep(1);
        setValidationMessage(null);
        setHighlightedQuestionId(null);
        setStepTransitionNote(null);
      }
    };

    sync();
    setMounted(true);
    window.addEventListener(STORAGE_CHANGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, sync);
  }, []);

  const currentDomain = useMemo(
    () =>
      SCREENING_DOMAINS.find((d) => d.stepNumber === currentStep) ??
      SCREENING_DOMAINS[0],
    [currentStep]
  );

  const stepQuestions = useMemo(
    () => SCREENING_QUESTIONS.filter((q) => q.domain === currentDomain.code),
    [currentDomain.code]
  );

  const answeredCount = useMemo(
    () =>
      SCREENING_QUESTIONS.filter((q) => isValidAnswerScore(answers[q.id]))
        .length,
    [answers]
  );

  const stepAnsweredCount = useMemo(
    () =>
      stepQuestions.filter((q) => isValidAnswerScore(answers[q.id])).length,
    [stepQuestions, answers]
  );

  const scrollToStepTop = useCallback(() => {
    window.requestAnimationFrame(() => {
      if (stepHeaderRef.current) {
        stepHeaderRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }, []);

  const scrollToQuestionCard = useCallback((questionId: number) => {
    window.setTimeout(() => {
      const el = document.getElementById(`screening-question-${questionId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);
  }, []);

  const goToStep = useCallback(
    (targetStep: number, note?: string | null) => {
      const clampedStep = Math.min(5, Math.max(1, targetStep));
      setValidationMessage(null);
      setHighlightedQuestionId(null);
      setStepTransitionNote(note ?? null);
      setCurrentStep(clampedStep);
      scrollToStepTop();
    },
    [scrollToStepTop]
  );

  const handleSelectAnswer = (questionId: number, score: AnswerScore) => {
    setAnswers((prev) => {
      const nextAnswers: Record<number, AnswerScore> = {
        ...prev,
        [questionId]: score,
      };
      if (activeChild) {
        saveScreeningDraft(activeChild.id, nextAnswers);
      }
      return nextAnswers;
    });

    setValidationMessage(null);
    setStepTransitionNote(null);
    if (highlightedQuestionId === questionId) {
      setHighlightedQuestionId(null);
    }
  };

  const handleNextStep = () => {
    const nextStep = Math.min(5, currentStep + 1);
    const missingInCurrentStep = stepQuestions.length - stepAnsweredCount;

    const note =
      missingInCurrentStep > 0
        ? `Đã chuyển sang Bước ${nextStep} / 5. Bước ${currentStep} còn ${missingInCurrentStep} câu chưa chọn — bạn có thể quay lại bổ sung bất cứ lúc nào trước khi hoàn thành.`
        : null;

    goToStep(nextStep, note);
  };

  const handlePrevStep = () => {
    if (currentStep <= 1) return;
    goToStep(currentStep - 1, null);
  };

  const handleJumpToFirstUnanswered = () => {
    const firstMissingQuestion = SCREENING_QUESTIONS.find(
      (q) => !isValidAnswerScore(answers[q.id])
    );
    if (!firstMissingQuestion) return;

    const targetDomain = SCREENING_DOMAINS.find(
      (d) => d.code === firstMissingQuestion.domain
    );
    if (targetDomain && targetDomain.stepNumber !== currentStep) {
      setCurrentStep(targetDomain.stepNumber);
    }

    setStepTransitionNote(null);
    setHighlightedQuestionId(firstMissingQuestion.id);
    setValidationMessage(
      `Mời bạn chọn mức độ quan sát cho Câu ${firstMissingQuestion.displayOrder}: "${firstMissingQuestion.title}".`
    );
    scrollToQuestionCard(firstMissingQuestion.id);
  };

  const handleCompleteScreening = () => {
    if (!activeChild) return;

    const firstMissingQuestion = SCREENING_QUESTIONS.find(
      (q) => !isValidAnswerScore(answers[q.id])
    );
    if (firstMissingQuestion) {
      const targetDomain = SCREENING_DOMAINS.find(
        (d) => d.code === firstMissingQuestion.domain
      );
      if (targetDomain) {
        setCurrentStep(targetDomain.stepNumber);
      }
      setStepTransitionNote(null);
      setHighlightedQuestionId(firstMissingQuestion.id);
      setValidationMessage(
        `Bạn còn Câu ${firstMissingQuestion.displayOrder} ("${firstMissingQuestion.title}") chưa chọn mức độ quan sát. Hệ thống đã đưa bạn tới câu này để hoàn tất biểu đồ chính xác nhất nhé.`
      );
      scrollToQuestionCard(firstMissingQuestion.id);
      return;
    }

    const assessment = calculateScreeningAssessment({
      id: createUuid(),
      childId: activeChild.id,
      answers,
    });

    saveScreeningAssessment(assessment);
    router.push(`/parent/reports/${assessment.id}`);
  };

  const handleLoadSample = () => {
    const { assessment } = seedSampleMinhAnProfile();
    router.push(`/parent/reports/${assessment.id}`);
  };

  if (!mounted) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-base text-[#475569]">
        Đang chuẩn bị Bộ sàng lọc 25 câu hỏi...
      </div>
    );
  }

  if (!activeChild) {
    return (
      <div className="space-y-6">
        <MedicalDisclaimerBox />
        <div className="rounded-3xl border-2 border-[#CBD5E1] bg-white p-8 text-center shadow-2xs">
          <h1 className="text-2xl font-bold text-parent-navy">
            Mời bạn tạo Hồ sơ của Bé trước khi làm Bài Sàng lọc
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-[#475569]">
            Để kết quả sàng lọc 25 câu hỏi và Biểu đồ Radar 5 trục được gắn đúng
            với độ tuổi và sở thích của trẻ, bạn hãy tạo hồ sơ cho bé hoặc nạp hồ
            sơ mẫu minh họa nhé.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/parent/child-profile"
              className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-parent-navy px-6 py-3 text-base font-bold text-white hover:bg-[#1E40AF]"
            >
              <UserRoundPlus className="h-5 w-5" />
              <span>Tạo Hồ sơ của Bé</span>
            </Link>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl border-2 border-star-amber bg-[#FEF3C7] px-6 py-3 text-base font-bold text-[#92400E] hover:bg-[#FDE68A]"
            >
              <Sparkles className="h-5 w-5" />
              <span>Xem ngay Kết quả Mẫu (Bé Minh An – 7 tuổi)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const remainingTotal = SCREENING_QUESTIONS.length - answeredCount;

  return (
    <div className="space-y-6">
      {/* Tuyên bố Đạo đức & Miễn trừ Trách nhiệm Y khoa Bắt buộc */}
      <MedicalDisclaimerBox />

      {/* Thanh tiến độ 5 Bước Sàng lọc Trực quan */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-calm-teal">
              Hồ sơ đang thực hiện: {activeChild.nickname} ({activeChild.ageGroup}{" "}
              tuổi)
            </span>
            <h1 className="mt-1 text-2xl font-bold text-parent-navy sm:text-3xl">
              Bài Sàng Lọc Định Hướng ASD (25 Câu Hỏi)
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Dựa trên quan sát thực tế sinh hoạt của trẻ ở nhà và ở lớp trong 6
              tháng gần nhất.
            </p>
          </div>

          <div className="rounded-2xl bg-[#F0FDFA] px-4 py-2.5 text-right">
            <span className="block text-xs font-semibold text-[#0F766E]">
              Tiến độ hoàn thành
            </span>
            <span className="text-xl font-bold text-[#115E59]">
              {answeredCount} / 25 câu
            </span>
          </div>
        </div>

        {/* 5 nút chuyển bước */}
        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
          {SCREENING_DOMAINS.map((domain) => {
            const qs = SCREENING_QUESTIONS.filter(
              (q) => q.domain === domain.code
            );
            const doneInDomain = qs.filter((q) =>
              isValidAnswerScore(answers[q.id])
            ).length;
            const isCurrent = domain.stepNumber === currentStep;
            const isComplete = doneInDomain === qs.length;

            return (
              <button
                key={domain.code}
                type="button"
                onClick={() => goToStep(domain.stepNumber, null)}
                className={`flex cursor-pointer flex-col items-start rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] ${
                  isCurrent
                    ? "border-parent-navy bg-[#EFF6FF] shadow-2xs"
                    : isComplete
                      ? "border-[#5EEAD4] bg-[#F0FDFA]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white"
                }`}
              >
                <div className="flex w-full items-center justify-between text-xs font-bold">
                  <span
                    className={
                      isCurrent ? "text-parent-navy" : "text-[#475569]"
                    }
                  >
                    Bước {domain.stepNumber}/5
                  </span>
                  <span
                    className={
                      isComplete ? "text-calm-teal" : "text-[#64748B]"
                    }
                  >
                    {doneInDomain}/5
                  </span>
                </div>
                <span className="mt-1 line-clamp-1 text-sm font-semibold text-slate-ink">
                  {domain.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tiêu đề Nhóm kỹ năng hiện tại */}
      <section
        ref={stepHeaderRef}
        className="scroll-mt-6 rounded-3xl border-2 border-[#BFDBFE] bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-[#DBEAFE] px-3.5 py-1 text-xs font-bold text-parent-navy">
            Nhóm {currentDomain.stepNumber} / 5
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              stepAnsweredCount === stepQuestions.length
                ? "bg-[#CCFBF1] text-[#115E59]"
                : "bg-[#F1F5F9] text-[#475569]"
            }`}
          >
            Đã chọn {stepAnsweredCount} / {stepQuestions.length} câu ở bước này
          </span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-parent-navy sm:text-2xl">
          {currentDomain.label}
        </h2>
        <p className="mt-1 text-base text-[#475569]">
          {currentDomain.description}
        </p>

        {stepTransitionNote && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3 text-sm font-medium text-[#0C4A6E]">
            <span>{stepTransitionNote}</span>
            {remainingTotal > 0 && (
              <button
                type="button"
                onClick={handleJumpToFirstUnanswered}
                className="cursor-pointer rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-parent-navy shadow-2xs ring-1 ring-[#BAE6FD] hover:bg-[#E0F2FE]"
              >
                Đến câu chưa chọn
              </button>
            )}
          </div>
        )}
      </section>

      {validationMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4 text-base font-semibold text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
          <span>{validationMessage}</span>
        </div>
      )}

      {/* Danh sách 5 câu hỏi của bước hiện tại (gắn key theo bước để render rõ ràng) */}
      <div key={`step-questions-${currentStep}`} className="space-y-5">
        {stepQuestions.map((question) => (
          <ScreeningQuestionCard
            key={question.id}
            question={question}
            selectedScore={answers[question.id]}
            isHighlighted={highlightedQuestionId === question.id}
            onSelect={handleSelectAnswer}
          />
        ))}
      </div>

      {/* Thanh điều hướng Bước trước / Bước tiếp / Hoàn thành */}
      <div className="relative z-20 space-y-3 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-2xs">
        {validationMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-[#F59E0B] bg-[#FFFBEB] px-4 py-3 text-sm font-semibold text-[#92400E]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>{validationMessage}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-3 text-xs font-semibold text-[#475569] sm:text-sm">
          <span>
            Bước {currentStep} / 5:{" "}
            <strong className="text-parent-navy">
              {stepAnsweredCount} / {stepQuestions.length} câu đã chọn
            </strong>{" "}
            • Toàn bài:{" "}
            <strong className="text-[#0F766E]">{answeredCount} / 25 câu</strong>
          </span>

          {remainingTotal > 0 && (
            <button
              type="button"
              onClick={handleJumpToFirstUnanswered}
              className="cursor-pointer text-xs font-bold text-parent-navy underline decoration-[#93C5FD] underline-offset-4 hover:text-[#1E40AF]"
            >
              Còn {remainingTotal} câu chưa chọn • Tới ngay
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={currentStep <= 1}
            className="inline-flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl border-2 border-[#CBD5E1] bg-white px-6 py-3 text-base font-bold text-slate-ink transition-all hover:bg-[#F1F5F9] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Bước trước</span>
          </button>

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl bg-parent-navy px-7 py-3 text-base font-bold text-white shadow-xs transition-all hover:bg-[#1E40AF] active:translate-y-0.5 active:scale-[0.98]"
            >
              <span>Sang Bước {currentStep + 1} / 5</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCompleteScreening}
              className="inline-flex min-h-14 cursor-pointer items-center gap-2.5 rounded-2xl bg-calm-teal px-8 py-3.5 text-lg font-bold text-white shadow-sm transition-all hover:bg-[#0F766E] active:translate-y-0.5 active:scale-[0.98]"
            >
              <CheckCircle2 className="h-6 w-6" />
              <span>Hoàn thành & Xem Biểu đồ Radar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
