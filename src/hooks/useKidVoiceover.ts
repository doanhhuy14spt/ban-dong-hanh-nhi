"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  pickNativeVietnameseVoice,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";
import { getSensoryPreferences } from "@/lib/storage";

export interface VoiceoverSpeakOptions {
  pitch?: number;
  rate?: number;
  force?: boolean;
  onEnd?: () => void;
}

/**
 * Hook lồng tiếng chuyên biệt cho Sân khấu Truyện tranh (Web Speech API `vi-VN` + Fallback):
 * - Mặc định `lang = 'vi-VN'`, `rate = 0.92`, `pitch` tùy nhân vật (0.95 – 1.18).
 * - Tự động `cancel()` câu cũ trước khi đọc câu mới, dọn sạch khi unmount và an toàn 100% với SSR.
 */
export function useKidVoiceover() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const safetyTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const clearSafetyTimer = () => {
    if (safetyTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  const stop = useCallback(() => {
    clearSafetyTimer();
    stopVietnameseSpeech();
    if (mountedRef.current) {
      setIsSpeaking(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearSafetyTimer();
      stopVietnameseSpeech();
    };
  }, []);

  const speak = useCallback(
    (text: string, options: VoiceoverSpeakOptions = {}) => {
      if (typeof window === "undefined") {
        options.onEnd?.();
        return;
      }

      const cleanText = text.trim();
      if (!cleanText) {
        options.onEnd?.();
        return;
      }

      const prefs = getSensoryPreferences();
      if (!options.force && !prefs.autoRead) {
        options.onEnd?.();
        return;
      }

      clearSafetyTimer();
      stopVietnameseSpeech();

      const targetRate =
        options.rate ?? (prefs.speechRateMode === "slow" ? 0.84 : 0.92);
      const targetPitch = options.pitch ?? 1.08;

      const nativeVoice = pickNativeVietnameseVoice();
      if (nativeVoice && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(cleanText);
          utterance.lang = "vi-VN";
          utterance.voice = nativeVoice;
          utterance.rate = targetRate;
          utterance.pitch = targetPitch;

          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            clearSafetyTimer();
            if (mountedRef.current) {
              setIsSpeaking(false);
            }
            options.onEnd?.();
          };

          utterance.onstart = () => {
            if (mountedRef.current) setIsSpeaking(true);
          };
          utterance.onend = finish;
          utterance.onerror = finish;

          const safetyMs = Math.max(3000, cleanText.length * 98);
          safetyTimerRef.current = window.setTimeout(finish, safetyMs);

          setIsSpeaking(true);
          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // Chuyển tiếp sang tầng dự phòng tiếng Việt bên dưới
        }
      }

      // Fallback an toàn cho thiết bị chưa cài gói giọng vi-VN bản địa
      setIsSpeaking(true);
      speakVietnamese(cleanText, {
        force: true,
        onStart: () => {
          if (mountedRef.current) setIsSpeaking(true);
        },
        onEnd: () => {
          if (mountedRef.current) setIsSpeaking(false);
          options.onEnd?.();
        },
      });
    },
    []
  );

  return { isSpeaking, speak, stop };
}
