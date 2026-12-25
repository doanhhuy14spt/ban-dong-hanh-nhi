"use client";

import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import type { ReactNode } from "react";
import type { AgeMode } from "@/data/ballPassStories";

interface StationShellProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  ageMode: AgeMode;
  onAgeModeChange: (mode: AgeMode) => void;
  autoVoice: boolean;
  onAutoVoiceToggle: () => void;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function StationShell({
  title,
  subtitle,
  backHref = "/kids",
  ageMode,
  onAgeModeChange,
  autoVoice,
  onAutoVoiceToggle,
  rightSlot,
  children,
}: StationShellProps) {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#EAF7FF] via-[#F7FCFF] to-[#FFFDF6] px-3 py-4 sm:px-6 sm:py-6">
      <div className="mx-auto max-w-5xl space-y-4">
        {/* Top HUD */}
        <header className="flex flex-wrap items-center justify-between gap-2.5 rounded-[24px] border-2 border-white bg-white/90 px-3.5 py-2.5 shadow-[0_6px_20px_-6px_rgba(14,116,144,0.14)] backdrop-blur-sm sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5">
            <Link
              href={backHref}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border-2 border-slate-200 border-b-[4px] bg-white px-3 py-1.5 text-sm font-extrabold text-slate-700 transition-transform active:translate-y-[2px]"
            >
              <ArrowLeft className="h-4 w-4 text-teal-600" />
              <span>Khu Vườn</span>
            </Link>

            <div className="hidden sm:block">
              <h1 className="text-base font-extrabold text-slate-800 sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs font-semibold text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Nút gạt 2 chế độ độ tuổi */}
            <div
              role="group"
              aria-label="Chọn độ tuổi"
              className="inline-flex rounded-2xl border-2 border-teal-200 bg-teal-50/70 p-1"
            >
              <button
                type="button"
                onClick={() => onAgeModeChange("preschool")}
                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition-all sm:px-3 sm:text-sm ${
                  ageMode === "preschool"
                    ? "bg-teal-500 text-white shadow-sm"
                    : "text-teal-800 hover:bg-white/70"
                }`}
              >
                Mầm non (3–5t)
              </button>
              <button
                type="button"
                onClick={() => onAgeModeChange("primary")}
                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition-all sm:px-3 sm:text-sm ${
                  ageMode === "primary"
                    ? "bg-teal-500 text-white shadow-sm"
                    : "text-teal-800 hover:bg-white/70"
                }`}
              >
                Tiểu học (6–10t)
              </button>
            </div>

            {/* Bật / tắt tự động đọc */}
            <button
              type="button"
              onClick={onAutoVoiceToggle}
              aria-pressed={autoVoice}
              title={autoVoice ? "Tắt tự động đọc" : "Bật tự động đọc"}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border-2 border-b-[4px] px-3 py-1 text-xs font-extrabold transition-transform active:translate-y-[2px] sm:text-sm ${
                autoVoice
                  ? "border-amber-300 bg-amber-100 text-amber-900"
                  : "border-slate-200 bg-slate-100 text-slate-600"
              }`}
            >
              {autoVoice ? (
                <Volume2 className="h-4 w-4 text-amber-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
              <span className="hidden sm:inline">
                {autoVoice ? "Đang bật giọng đọc" : "Đã tắt giọng đọc"}
              </span>
            </button>

            {rightSlot}
          </div>
        </header>

        {children}
      </div>
    </main>
  );
}
