"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { setBackingBeatDucking } from "@/lib/instrumentSynth";
import {
  CALM_AUDIO_PAUSE_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";
import {
  getSensoryPreferences,
  STORAGE_CHANGE_EVENT,
} from "@/lib/storage";

export type MusicVoicePersona = "conductor_puppy" | "whisper_girl";

interface SpeakLineOptions {
  enabled?: boolean;
  userInitiated?: boolean;
  force?: boolean;
  onEnd?: () => void;
}

export function useMusicStationVoice() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [currentWords, setCurrentWords] = useState<string[]>([]);
  const [activePersona, setActivePersona] =
    useState<MusicVoicePersona>("conductor_puppy");

  const karaokeTimerRef = useRef<number | null>(null);
  const duckRestoreTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const clearKaraokeTimer = useCallback(() => {
    if (karaokeTimerRef.current !== null) {
      window.clearInterval(karaokeTimerRef.current);
      karaokeTimerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    clearKaraokeTimer();
    stopVietnameseSpeech();
    if (mountedRef.current) {
      setIsSpeaking(false);
      setActiveWordIndex(-1);
    }
    setBackingBeatDucking(false);
  }, [clearKaraokeTimer]);

  useEffect(() => {
    mountedRef.current = true;
    const handleStorage = () => {
      const prefs = getSensoryPreferences();
      if (!prefs.autoRead) {
        stop();
      }
    };
    const handleCalmPause = () => {
      stop();
    };
    window.addEventListener(STORAGE_CHANGE_EVENT, handleStorage);
    window.addEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);
    return () => {
      mountedRef.current = false;
      window.removeEventListener(STORAGE_CHANGE_EVENT, handleStorage);
      window.removeEventListener(CALM_AUDIO_PAUSE_EVENT, handleCalmPause);
      stop();
      if (duckRestoreTimerRef.current !== null) {
        window.clearTimeout(duckRestoreTimerRef.current);
      }
    };
  }, [stop]);

  const startKaraokeFallback = useCallback(
    (words: string[], rate: number) => {
      clearKaraokeTimer();
      if (words.length === 0) return;
      let idx = 0;
      setActiveWordIndex(0);
      const msPerWord = Math.max(180, Math.round(275 / rate));
      karaokeTimerRef.current = window.setInterval(() => {
        idx += 1;
        if (!mountedRef.current || idx >= words.length) {
          clearKaraokeTimer();
          return;
        }
        setActiveWordIndex(idx);
      }, msPerWord);
    },
    [clearKaraokeTimer]
  );

  const speakLine = useCallback(
    (
      _lineId: string,
      text: string,
      persona: MusicVoicePersona = "conductor_puppy",
      options?: SpeakLineOptions
    ) => {
      const prefs = getSensoryPreferences();
      const words = text.trim().split(/\s+/).filter(Boolean);
      setCurrentWords(words);
      setActivePersona(persona);

      const isManual = Boolean(options?.userInitiated);

      if (
        options?.enabled === false ||
        (!isManual && !options?.force && !prefs.autoRead) ||
        (!isManual && !prefs.soundEffectsEnabled)
      ) {
        options?.onEnd?.();
        return;
      }

      stop();

      const baseRate = persona === "whisper_girl" ? 0.86 : 0.94;
      const rate =
        prefs.speechRateMode === "slow" ? baseRate - 0.08 : baseRate;
      const pitch = persona === "whisper_girl" ? 1.16 : 1.1;
      const volume = persona === "whisper_girl" ? 0.85 : 1.0;

      setIsSpeaking(true);
      setBackingBeatDucking(true);

      speakVietnamese(text, {
        userInitiated: isManual,
        force: true,
        rate,
        pitch,
        volume,
        onStart: () => {
          if (!mountedRef.current) return;
          setIsSpeaking(true);
          setBackingBeatDucking(true);
          startKaraokeFallback(words, rate);
        },
        onBoundaryWord: (wIdx) => {
          if (!mountedRef.current) return;
          clearKaraokeTimer();
          setActiveWordIndex(Math.min(words.length - 1, Math.max(0, wIdx)));
        },
        onEnd: () => {
          clearKaraokeTimer();
          if (mountedRef.current) {
            setIsSpeaking(false);
            setActiveWordIndex(-1);
          }
          if (duckRestoreTimerRef.current !== null) {
            window.clearTimeout(duckRestoreTimerRef.current);
          }
          duckRestoreTimerRef.current = window.setTimeout(() => {
            setBackingBeatDucking(false);
          }, 260);
          options?.onEnd?.();
        },
      });
    },
    [clearKaraokeTimer, startKaraokeFallback, stop]
  );

  return {
    isSpeaking,
    activeWordIndex,
    currentWords,
    activePersona,
    speakLine,
    stop,
  };
}
