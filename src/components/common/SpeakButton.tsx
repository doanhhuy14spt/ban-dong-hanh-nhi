"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { speakVietnamese } from "@/lib/speech/tts";

interface SpeakButtonProps {
  text: string;
  label?: string;
  onFinishedSpeaking?: () => void;
}

/**
 * Nút Loa Đọc Tiếng Việt vùng chạm lớn >= 56px x 56px (min-h-14 min-w-14)
 */
export function SpeakButton({
  text,
  label = "Nghe giọng đọc tiếng Việt",
  onFinishedSpeaking,
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  const handleClick = () => {
    speakVietnamese(text, {
      force: true,
      onStart: () => setSpeaking(true),
      onEnd: () => {
        setSpeaking(false);
        onFinishedSpeaking?.();
      },
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex min-h-14 min-w-14 items-center gap-2.5 rounded-2xl border-2 px-5 py-3 text-lg font-bold transition-colors ${
        speaking
          ? "border-calm-teal bg-[#CCFBF1] text-[#115E59]"
          : "border-kid-primary bg-[#E0F2FE] text-kid-primary hover:bg-[#BAE6FD]/60"
      }`}
    >
      <Volume2 className="h-6 w-6 shrink-0" />
      <span>{speaking ? "Đang đọc cho bé nghe..." : label}</span>
    </button>
  );
}
