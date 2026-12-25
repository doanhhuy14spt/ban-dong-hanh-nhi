"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { setBackingBeatDucking } from "@/lib/instrumentSynth";
import {
  getSensoryPreferences,
  STORAGE_CHANGE_EVENT,
} from "@/lib/storage";

export type MusicVoicePersona = "conductor_puppy" | "whisper_girl";

interface SpeakLineOptions {
  enabled?: boolean;
  onEnd?: () => void;
}

export function useMusicStationVoice() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [currentWords, setCurrentWords] = useState<string[]>([]);
  const [activePersona, setActivePersona] =
    useState<MusicVoicePersona>("conductor_puppy");

  const audioRef = useRef<HTMLAudioElement | null>(null);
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
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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
    window.addEventListener(STORAGE_CHANGE_EVENT, handleStorage);
    return () => {
      mountedRef.current = false;
      window.removeEventListener(STORAGE_CHANGE_EVENT, handleStorage);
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
      lineId: string,
      text: string,
      persona: MusicVoicePersona = "conductor_puppy",
      options?: SpeakLineOptions
    ) => {
      const prefs = getSensoryPreferences();
      const words = text.trim().split(/\s+/).filter(Boolean);
      setCurrentWords(words);
      setActivePersona(persona);

      if (options?.enabled === false || !prefs.autoRead) {
        options?.onEnd?.();
        return;
      }

      stop();

      const baseRate = persona === "whisper_girl" ? 0.86 : 0.94;
      const rate =
        prefs.speechRateMode === "slow" ? baseRate - 0.08 : baseRate;
      const pitch = persona === "whisper_girl" ? 1.16 : 1.1;
      const volume = persona === "whisper_girl" ? 0.85 : 1.0;

      const finishSpeech = () => {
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
        }, 300);
        options?.onEnd?.();
      };

      const speakWithWebSpeech = () => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          finishSpeech();
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "vi-VN";
        utter.rate = rate;
        utter.pitch = pitch;
        utter.volume = volume;

        const voices = window.speechSynthesis.getVoices();
        const viVoice = voices.find((v) =>
          v.lang.toLowerCase().includes("vi")
        );
        if (viVoice) utter.voice = viVoice;

        setIsSpeaking(true);
        setBackingBeatDucking(true);
        startKaraokeFallback(words, rate);

        utter.onboundary = (ev) => {
          if (ev.name !== "word") return;
          const spoken = text.slice(0, ev.charIndex + 1).trim();
          const wIdx = Math.max(0, spoken.split(/\s+/).length - 1);
          if (mountedRef.current) {
            clearKaraokeTimer();
            setActiveWordIndex(Math.min(words.length - 1, wIdx));
          }
        };
        utter.onend = finishSpeech;
        utter.onerror = finishSpeech;
        window.speechSynthesis.speak(utter);
      };

      // Ưu tiên file MP3 tĩnh tại /audio/music/${lineId}.mp3 nếu có, không thì fallback Web Speech API
      if (typeof window !== "undefined" && lineId) {
        const audio = new Audio(`/audio/music/${lineId}.mp3`);
        audio.volume = volume;
        audioRef.current = audio;
        let fellBack = false;

        audio.onplay = () => {
          if (!mountedRef.current) return;
          setIsSpeaking(true);
          setBackingBeatDucking(true);
          startKaraokeFallback(words, rate);
        };
        audio.onended = finishSpeech;
        audio.onerror = () => {
          if (fellBack) return;
          fellBack = true;
          audioRef.current = null;
          speakWithWebSpeech();
        };
        audio.play().catch(() => {
          if (fellBack) return;
          fellBack = true;
          audioRef.current = null;
          speakWithWebSpeech();
        });
      } else {
        speakWithWebSpeech();
      }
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
