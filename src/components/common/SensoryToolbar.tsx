"use client";

import { useEffect, useState } from "react";
import {
  Gauge,
  Music,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import { playGentleSuccessNote } from "@/lib/speech/sound-effects";
import {
  KID_VOICE_STATE_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";
import {
  STORAGE_CHANGE_EVENT,
  getSensoryPreferences,
  updateSensoryPreferences,
} from "@/lib/storage";
import type { SensoryPreferences } from "@/types";

const VOICE_TEST_GREETING =
  "Xin chào! Giọng đọc Khu Vườn Tinh Tú đã sẵn sàng đồng hành cùng con rồi nhé!";

export function SensoryToolbar() {
  const [prefs, setPrefs] = useState<SensoryPreferences>({
    autoRead: true,
    reducedMotion: false,
    calmChimeEnabled: false,
    soundEffectsEnabled: true,
    voiceGuidedBreathing: true,
    speechRateMode: "normal",
  });
  const [mounted, setMounted] = useState(false);
  const [testingVoice, setTestingVoice] = useState(false);

  useEffect(() => {
    const sync = () => {
      const loaded = getSensoryPreferences();
      setPrefs(loaded);
      document.documentElement.classList.toggle(
        "reduce-motion",
        loaded.reducedMotion
      );
    };

    const onVoiceState = (ev: Event) => {
      const active = Boolean((ev as CustomEvent<boolean>).detail);
      if (!active) {
        setTestingVoice(false);
      }
    };

    sync();
    setMounted(true);
    window.addEventListener(STORAGE_CHANGE_EVENT, sync);
    window.addEventListener(KID_VOICE_STATE_EVENT, onVoiceState);
    return () => {
      window.removeEventListener(STORAGE_CHANGE_EVENT, sync);
      window.removeEventListener(KID_VOICE_STATE_EVENT, onVoiceState);
    };
  }, []);

  const handleToggleAutoRead = () => {
    const next = updateSensoryPreferences({ autoRead: !prefs.autoRead });
    setPrefs(next);
    if (!next.autoRead) {
      stopVietnameseSpeech();
    }
  };

  const handleToggleSpeechRate = () => {
    const nextMode = prefs.speechRateMode === "slow" ? "normal" : "slow";
    const next = updateSensoryPreferences({ speechRateMode: nextMode });
    setPrefs(next);
  };

  const handleToggleSoundEffects = () => {
    const nextVal = !prefs.soundEffectsEnabled;
    const next = updateSensoryPreferences({ soundEffectsEnabled: nextVal });
    setPrefs(next);
    if (nextVal) {
      playGentleSuccessNote();
    } else {
      stopVietnameseSpeech();
    }
  };

  const handleToggleReducedMotion = () => {
    const next = updateSensoryPreferences({
      reducedMotion: !prefs.reducedMotion,
    });
    setPrefs(next);
    document.documentElement.classList.toggle(
      "reduce-motion",
      next.reducedMotion
    );
  };

  const handleTestVietnameseVoice = () => {
    if (testingVoice) {
      stopVietnameseSpeech();
      setTestingVoice(false);
      return;
    }

    setTestingVoice(true);
    speakVietnamese(VOICE_TEST_GREETING, {
      userInitiated: true,
      onStart: () => setTestingVoice(true),
      onEnd: () => setTestingVoice(false),
    });
  };

  if (!mounted) {
    return (
      <div className="flex flex-wrap items-center gap-2.5" aria-hidden="true">
        <div className="h-10 w-28 rounded-full bg-white/70" />
        <div className="h-10 w-28 rounded-full bg-white/70" />
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label="Thanh điều chỉnh giác quan và giọng đọc tiếng Việt cho bé"
    >
      <button
        type="button"
        onClick={handleToggleAutoRead}
        aria-pressed={prefs.autoRead}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
          prefs.autoRead
            ? "border-sky-300 bg-sky-50/90 text-sky-800"
            : "border-slate-200 bg-white/80 text-slate-500"
        }`}
      >
        {prefs.autoRead ? (
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-kid-primary" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
        <span>{prefs.autoRead ? "Tự đọc: Bật" : "Tự đọc: Tắt"}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleSpeechRate}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:border-sky-300"
        title="Đổi tốc độ đọc giọng tiếng Việt"
      >
        <Gauge className="h-3.5 w-3.5 shrink-0 text-kid-primary" />
        <span>
          {prefs.speechRateMode === "slow" ? "Đọc chậm" : "Đọc vừa"}
        </span>
      </button>

      <button
        type="button"
        onClick={handleTestVietnameseVoice}
        aria-pressed={testingVoice}
        title="Kiểm tra loa và nghe thử giọng đọc Tiếng Việt"
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
          testingVoice
            ? "border-amber-400 bg-amber-100 text-amber-950 shadow-2xs"
            : "border-teal-200 bg-teal-50/85 text-teal-800 hover:bg-teal-100/85"
        }`}
      >
        {testingVoice ? (
          <span
            aria-hidden="true"
            className="flex h-3.5 items-center justify-center gap-0.5"
          >
            <span className="animate-sound-bar-1 h-2.5 w-0.5 rounded-full bg-amber-700" />
            <span className="animate-sound-bar-2 h-3.5 w-0.5 rounded-full bg-amber-900" />
            <span className="animate-sound-bar-3 h-2 w-0.5 rounded-full bg-amber-700" />
          </span>
        ) : (
          <Play className="h-3.5 w-3.5 shrink-0 fill-teal-700 text-teal-700" />
        )}
        <span>{testingVoice ? "Đang thử loa..." : "Thử giọng"}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleSoundEffects}
        aria-pressed={prefs.soundEffectsEnabled}
        title={
          prefs.soundEffectsEnabled
            ? "Bấm để tắt toàn bộ âm thanh"
            : "Đang tắt âm — chạm để bật tiếng trở lại"
        }
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
          prefs.soundEffectsEnabled
            ? "border-amber-200 bg-amber-50/90 text-amber-800"
            : "border-amber-300 bg-amber-100/80 text-amber-900"
        }`}
      >
        {prefs.soundEffectsEnabled ? (
          <Music className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0 text-amber-700" />
        )}
        <span>{prefs.soundEffectsEnabled ? "Âm êm" : "Tắt âm"}</span>
      </button>

      <button
        type="button"
        onClick={handleToggleReducedMotion}
        aria-pressed={prefs.reducedMotion}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
          prefs.reducedMotion
            ? "border-teal-300 bg-teal-50 text-teal-800"
            : "border-slate-200 bg-white/80 text-slate-500"
        }`}
      >
        {prefs.reducedMotion ? (
          <Wind className="h-3.5 w-3.5 shrink-0 text-calm-teal" />
        ) : (
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
        <span>{prefs.reducedMotion ? "Dịu tĩnh" : "Chuyển động êm"}</span>
      </button>
    </div>
  );
}
