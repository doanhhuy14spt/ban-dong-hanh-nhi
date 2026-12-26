"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
import { Volume2 } from "lucide-react";
import {
  CALM_AUDIO_PAUSE_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";

// Bộ điều phối toàn cục chống chồng chéo âm thanh giữa nhiều thẻ hoạt động
let currentActiveSpeakerId: string | null = null;
const speakerSubscribers = new Set<(activeId: string | null) => void>();

function notifyActiveSpeaker(nextId: string | null): void {
  currentActiveSpeakerId = nextId;
  for (const listener of speakerSubscribers) {
    listener(nextId);
  }
}

export interface ReadAloudButtonProps {
  stationTitle: string;
  inviteText: string;
  borderAccentClass?: string;
  lipColor?: string;
}

/**
 * Nút Loa Đọc To 3D (`54px x 54px` – Hỗ trợ trẻ 5–6 tuổi chưa đọc thạo chữ):
 * - Sử dụng thống nhất bộ đọc Tiếng Việt 3 tầng (`tts.ts`) để không bao giờ bị câm tiếng trên Chrome Windows.
 * - Tự động hủy giọng cũ khi bấm sang thẻ khác hoặc khi mở Góc Bình Yên.
 */
export function ReadAloudButton({
  stationTitle,
  inviteText,
  borderAccentClass = "border-[#FCD34D]",
  lipColor = "#F59E0B",
}: ReadAloudButtonProps) {
  const instanceId = useId();
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    const handleSync = (activeId: string | null) => {
      setIsSpeaking(activeId === instanceId);
    };
    const handleCalmPause = () => {
      if (currentActiveSpeakerId === instanceId) {
        notifyActiveSpeaker(null);
      }
    };

    speakerSubscribers.add(handleSync);
    window.addEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);

    return () => {
      speakerSubscribers.delete(handleSync);
      window.removeEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);
      if (currentActiveSpeakerId === instanceId) {
        currentActiveSpeakerId = null;
        stopVietnameseSpeech();
      }
    };
  }, [instanceId]);

  const handleToggleSpeak = () => {
    if (typeof window === "undefined") return;

    if (currentActiveSpeakerId === instanceId) {
      stopVietnameseSpeech();
      notifyActiveSpeaker(null);
      return;
    }

    stopVietnameseSpeech();
    notifyActiveSpeaker(instanceId);

    const fullSpeech = `${stationTitle}. ${inviteText}`;

    speakVietnamese(fullSpeech, {
      userInitiated: true,
      rate: 0.92,
      pitch: 1.08,
      onEnd: () => {
        if (currentActiveSpeakerId === instanceId) {
          notifyActiveSpeaker(null);
        }
      },
    });
  };

  return (
    <button
      type="button"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleToggleSpeak();
      }}
      title="Nghe giới thiệu"
      aria-label={
        isSpeaking
          ? `Dừng đọc giới thiệu trạm ${stationTitle}`
          : "Nghe đọc giới thiệu trạm này"
      }
      aria-pressed={isSpeaking}
      style={
        {
          "--speaker-lip": isSpeaking ? "#D97706" : lipColor,
        } as CSSProperties
      }
      className={`relative flex h-[54px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-2xl border-2 select-none transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 focus-visible:ring-offset-2 active:translate-y-[4px] active:duration-75 active:shadow-[0_1px_0_var(--speaker-lip)] ${
        isSpeaking
          ? "border-[#F59E0B] bg-gradient-to-b from-[#FEF08A] to-[#FBBF24] text-[#78350F] shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),0_5px_0_var(--speaker-lip),0_0_0_4px_rgba(251,191,36,0.28)]"
          : `${borderAccentClass} bg-amber-50/90 text-[#B45309] shadow-[inset_0_2px_1px_rgba(255,255,255,0.85),0_5px_0_var(--speaker-lip)] hover:-translate-y-0.5 hover:bg-[#FEF3C7]`
      }`}
    >
      {isSpeaking ? (
        <span
          aria-hidden="true"
          className="flex h-5 items-center justify-center gap-1"
        >
          <span className="animate-sound-bar-1 h-4 w-1 rounded-full bg-[#92400E]" />
          <span className="animate-sound-bar-2 h-5 w-1 rounded-full bg-[#78350F]" />
          <span className="animate-sound-bar-3 h-3.5 w-1 rounded-full bg-[#92400E]" />
        </span>
      ) : (
        <Volume2 className="h-6 w-6" />
      )}
    </button>
  );
}
