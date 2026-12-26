"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import {
  KID_VOICE_STATE_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";

interface SpeakButtonProps {
  text: string;
  label?: string;
  onFinishedSpeaking?: () => void;
}

/**
 * Nút Loa Đọc Tiếng Việt vùng chạm lớn >= 56px x 56px (min-h-14 min-w-14):
 * Luôn phát tiếng khi bé/phụ huynh chủ động bấm (`userInitiated: true`) kể cả khi đang tắt Tự đọc.
 */
export function SpeakButton({
  text,
  label = "Nghe giọng đọc tiếng Việt",
  onFinishedSpeaking,
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const onGlobalState = (ev: Event) => {
      const active = Boolean((ev as CustomEvent<boolean>).detail);
      if (!active) {
        setSpeaking(false);
      }
    };
    window.addEventListener(KID_VOICE_STATE_EVENT, onGlobalState);
    return () =>
      window.removeEventListener(KID_VOICE_STATE_EVENT, onGlobalState);
  }, []);

  const handleClick = () => {
    if (speaking) {
      stopVietnameseSpeech();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    speakVietnamese(text, {
      userInitiated: true,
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
      aria-pressed={speaking}
      className={`inline-flex min-h-14 min-w-14 cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-5 py-3 text-lg font-bold transition-colors ${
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
