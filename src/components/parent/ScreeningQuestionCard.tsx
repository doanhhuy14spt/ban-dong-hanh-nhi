"use client";

import { Lightbulb } from "lucide-react";
import { FREQUENCY_OPTIONS } from "@/data/screening-questions";
import type { AnswerScore, ScreeningQuestion } from "@/types";

interface ScreeningQuestionCardProps {
  question: ScreeningQuestion;
  selectedScore: AnswerScore | undefined;
  isHighlighted?: boolean;
  onSelect: (questionId: number, score: AnswerScore) => void;
}

export function ScreeningQuestionCard({
  question,
  selectedScore,
  isHighlighted = false,
  onSelect,
}: ScreeningQuestionCardProps) {
  const isAnswered = typeof selectedScore === "number";

  return (
    <article
      id={`screening-question-${question.id}`}
      className={`scroll-mt-24 rounded-3xl border-2 bg-white p-6 shadow-2xs transition-all ${
        isHighlighted
          ? "border-[#F59E0B] ring-4 ring-[#FEF3C7]"
          : isAnswered
            ? "border-[#BFDBFE] hover:border-[#93C5FD]"
            : "border-[#E2E8F0] hover:border-[#CBD5E1]"
      }`}
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-parent-navy text-base font-bold text-white">
          {question.displayOrder}
        </span>
        <div className="space-y-2">
          <h3 className="text-lg font-bold text-parent-navy sm:text-xl">
            {question.title}
          </h3>
          <p className="text-base leading-relaxed text-slate-ink sm:text-lg">
            {question.questionText}
          </p>
        </div>
      </div>

      {/* Hộp Ví dụ đời thường gần gũi */}
      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#FEF3C7] bg-[#FFFDF9] p-4">
        <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-star-amber" />
        <p className="text-sm leading-relaxed text-[#475569] sm:text-base">
          <strong className="font-semibold text-slate-ink">
            Ví dụ đời thường:{" "}
          </strong>
          {question.dailyExample}
        </p>
      </div>

      {/* 4 Mức độ Tần suất Quan sát Phi phán xét */}
      <div
        role="radiogroup"
        aria-label={`Mức độ quan sát cho câu ${question.displayOrder}: ${question.title}`}
        className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {FREQUENCY_OPTIONS.map((option) => {
          const isChosen = selectedScore === option.score;
          return (
            <button
              key={option.score}
              type="button"
              role="radio"
              aria-checked={isChosen}
              onClick={() => onSelect(question.id, option.score)}
              className={`flex min-h-20 flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition-all ${
                isChosen
                  ? "border-parent-navy bg-[#EFF6FF] shadow-xs ring-1 ring-parent-navy"
                  : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#94A3B8] hover:bg-white"
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-base font-bold text-slate-ink">
                  {option.label}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    isChosen
                      ? "bg-parent-navy text-white"
                      : "bg-[#E2E8F0] text-[#475569]"
                  }`}
                >
                  {option.score} điểm
                </span>
              </div>
              <span className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </article>
  );
}
