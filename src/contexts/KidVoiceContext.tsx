"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { Volume2 } from "lucide-react";
import {
  getGlobalIsSpeaking,
  installGlobalAudioUnlock,
  KID_VOICE_STATE_EVENT,
  KID_VOICE_TOAST_EVENT,
  speakVietnamese,
  stopVietnameseSpeech,
  type SpeakOptions,
} from "@/lib/speech/tts";
import {
  getSensoryPreferences,
  STORAGE_CHANGE_EVENT,
  updateSensoryPreferences,
} from "@/lib/storage";
import type { SensoryPreferences, SpeechRateMode } from "@/types";

export interface KidVoiceContextValue {
  isSpeaking: boolean;
  autoRead: boolean;
  speechRateMode: SpeechRateMode;
  soundEffectsEnabled: boolean;
  reducedMotion: boolean;
  speak: (text: string, options?: SpeakOptions) => void;
  stop: () => void;
  toggleAutoRead: () => boolean;
  toggleSpeechRate: () => SpeechRateMode;
  toggleSoundEffects: () => boolean;
  toggleReducedMotion: () => boolean;
}

const KidVoiceContext = createContext<KidVoiceContextValue | null>(null);

/**
 * Bộ Điều Phối Giọng Đọc Tiếng Việt Trung Tâm Toàn Ứng Dụng:
 * - Tự động ngắt mọi giọng đọc đang phát ngay khi chuyển trang / chuyển chặng (`pathname` thay đổi).
 * - Đồng bộ tức thì cài đặt Giác quan (`Tự đọc: Bật/Tắt`, `Đọc vừa/Đọc chậm`, `Âm êm/Tắt âm`) giữa Header và cả 10 chặng.
 * - Hiển thị thông báo nhỏ dịu mắt khi tự động mở âm lại hoặc khi máy ngoại tuyến thiếu gói giọng Tiếng Việt.
 */
export function KidVoiceProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [prefs, setPrefs] = useState<SensoryPreferences>({
    autoRead: true,
    reducedMotion: false,
    calmChimeEnabled: false,
    soundEffectsEnabled: true,
    voiceGuidedBreathing: true,
    speechRateMode: "normal",
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Tự động hủy giọng đọc và request TTS cũ mỗi khi chuyển route / chuyển chặng
  useEffect(() => {
    if (prevPathRef.current !== null && prevPathRef.current !== pathname) {
      stopVietnameseSpeech();
    }
    prevPathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    installGlobalAudioUnlock();

    const syncPrefs = () => {
      const loaded = getSensoryPreferences();
      setPrefs(loaded);
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle(
          "reduce-motion",
          loaded.reducedMotion
        );
      }
    };

    const onSpeakState = (ev: Event) => {
      const detail = (ev as CustomEvent<boolean>).detail;
      setIsSpeaking(Boolean(detail));
    };

    const onVoiceToast = (ev: Event) => {
      const msg = (ev as CustomEvent<string>).detail;
      if (!msg) return;
      setToastMsg(msg);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastTimerRef.current = window.setTimeout(() => {
        setToastMsg(null);
      }, 3200);
    };

    syncPrefs();
    setIsSpeaking(getGlobalIsSpeaking());

    window.addEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
    window.addEventListener(KID_VOICE_STATE_EVENT, onSpeakState);
    window.addEventListener(KID_VOICE_TOAST_EVENT, onVoiceToast);

    return () => {
      window.removeEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
      window.removeEventListener(KID_VOICE_STATE_EVENT, onSpeakState);
      window.removeEventListener(KID_VOICE_TOAST_EVENT, onVoiceToast);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const speak = useCallback((text: string, options?: SpeakOptions) => {
    speakVietnamese(text, options);
  }, []);

  const stop = useCallback(() => {
    stopVietnameseSpeech();
  }, []);

  const toggleAutoRead = useCallback(() => {
    const current = getSensoryPreferences();
    const next = updateSensoryPreferences({ autoRead: !current.autoRead });
    setPrefs(next);
    if (!next.autoRead) {
      stopVietnameseSpeech();
    }
    return next.autoRead;
  }, []);

  const toggleSpeechRate = useCallback(() => {
    const current = getSensoryPreferences();
    const nextMode: SpeechRateMode =
      current.speechRateMode === "slow" ? "normal" : "slow";
    const next = updateSensoryPreferences({ speechRateMode: nextMode });
    setPrefs(next);
    return nextMode;
  }, []);

  const toggleSoundEffects = useCallback(() => {
    const current = getSensoryPreferences();
    const nextVal = !current.soundEffectsEnabled;
    const next = updateSensoryPreferences({ soundEffectsEnabled: nextVal });
    setPrefs(next);
    if (!nextVal) {
      stopVietnameseSpeech();
    }
    return nextVal;
  }, []);

  const toggleReducedMotion = useCallback(() => {
    const current = getSensoryPreferences();
    const nextVal = !current.reducedMotion;
    const next = updateSensoryPreferences({ reducedMotion: nextVal });
    setPrefs(next);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("reduce-motion", nextVal);
    }
    return nextVal;
  }, []);

  const value = useMemo<KidVoiceContextValue>(
    () => ({
      isSpeaking,
      autoRead: prefs.autoRead,
      speechRateMode: prefs.speechRateMode,
      soundEffectsEnabled: prefs.soundEffectsEnabled,
      reducedMotion: prefs.reducedMotion,
      speak,
      stop,
      toggleAutoRead,
      toggleSpeechRate,
      toggleSoundEffects,
      toggleReducedMotion,
    }),
    [
      isSpeaking,
      prefs.autoRead,
      prefs.speechRateMode,
      prefs.soundEffectsEnabled,
      prefs.reducedMotion,
      speak,
      stop,
      toggleAutoRead,
      toggleSpeechRate,
      toggleSoundEffects,
      toggleReducedMotion,
    ]
  );

  return (
    <KidVoiceContext.Provider value={value}>
      {children}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-teal-200 bg-white/95 px-4 py-2 text-xs font-extrabold text-teal-900 shadow-lg backdrop-blur-md sm:text-sm">
            <Volume2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{toastMsg}</span>
          </div>
        </div>
      )}
    </KidVoiceContext.Provider>
  );
}

export function useKidVoiceContext(): KidVoiceContextValue | null {
  return useContext(KidVoiceContext);
}
