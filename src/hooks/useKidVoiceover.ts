"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useKidVoiceContext } from "@/contexts/KidVoiceContext";
import {
  CALM_AUDIO_PAUSE_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";
import {
  STORAGE_CHANGE_EVENT,
  getSensoryPreferences,
  updateSensoryPreferences,
} from "@/lib/storage";

export interface VoiceoverSpeakOptions {
  pitch?: number;
  rate?: number;
  /** Người dùng/bé chủ động bấm trực tiếp vào nút Loa / Nghe lời dẫn / Nghe thần chú */
  userInitiated?: boolean;
  force?: boolean;
  calmMode?: boolean;
  staticAudioUrl?: string;
  onEnd?: () => void;
}

/**
 * Hook đồng bộ 2 chiều trạng thái "Tự đọc: Bật / Tắt" giữa Header SensoryToolbar
 * và thanh điều khiển StationShell của từng chặng trò chơi.
 */
export function useSyncedAutoVoice(): [boolean, () => void] {
  const ctx = useKidVoiceContext();
  const [fallbackAutoVoice, setFallbackAutoVoice] = useState<boolean>(true);

  useEffect(() => {
    if (ctx) return;
    const sync = () => {
      setFallbackAutoVoice(getSensoryPreferences().autoRead);
    };
    sync();
    window.addEventListener(STORAGE_CHANGE_EVENT, sync);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, sync);
  }, [ctx]);

  const toggleFallback = useCallback(() => {
    if (ctx) {
      ctx.toggleAutoRead();
      return;
    }
    const current = getSensoryPreferences().autoRead;
    const next = updateSensoryPreferences({ autoRead: !current });
    setFallbackAutoVoice(next.autoRead);
    if (!next.autoRead) {
      stopVietnameseSpeech();
    }
  }, [ctx]);

  return [ctx ? ctx.autoRead : fallbackAutoVoice, toggleFallback];
}

/**
 * Hook lồng tiếng dùng chung cho cả 10 chặng trong `/kids`:
 * Kết nối trực tiếp vào Unified Vietnamese Voice Engine (`KidVoiceContext` & `tts.ts`).
 */
export function useKidVoiceover() {
  const ctx = useKidVoiceContext();
  const [localSpeaking, setLocalSpeaking] = useState(false);
  const mountedRef = useRef(true);

  const stop = useCallback(() => {
    stopVietnameseSpeech();
    if (mountedRef.current) {
      setLocalSpeaking(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    const handleCalmPause = () => {
      if (mountedRef.current) {
        setLocalSpeaking(false);
      }
    };
    window.addEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);
    return () => {
      mountedRef.current = false;
      window.removeEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);
      stopVietnameseSpeech();
    };
  }, []);

  const speak = useCallback(
    (text: string, options: VoiceoverSpeakOptions = {}) => {
      if (typeof window === "undefined") {
        options.onEnd?.();
        return;
      }

      const cleanInput = text.trim();
      if (!cleanInput) {
        options.onEnd?.();
        return;
      }

      const prefs = getSensoryPreferences();
      const isManualTap = Boolean(options.userInitiated);

      if (!isManualTap && !prefs.soundEffectsEnabled) {
        options.onEnd?.();
        return;
      }

      if (!isManualTap && !prefs.autoRead) {
        options.onEnd?.();
        return;
      }

      setLocalSpeaking(true);
      speakVietnamese(cleanInput, {
        userInitiated: isManualTap,
        force: true,
        calmMode: options.calmMode,
        staticAudioUrl: options.staticAudioUrl,
        rate: options.rate,
        pitch: options.pitch ?? 1.08,
        onStart: () => {
          if (mountedRef.current) setLocalSpeaking(true);
        },
        onEnd: () => {
          if (mountedRef.current) setLocalSpeaking(false);
          options.onEnd?.();
        },
      });
    },
    []
  );

  return {
    isSpeaking: localSpeaking || Boolean(ctx?.isSpeaking),
    speak,
    stop,
  };
}
