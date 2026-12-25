import { getSensoryPreferences } from "@/lib/storage";

export interface SpeakOptions {
  force?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
const cloudAudioCache = new Map<string, string>();
let activeHtmlAudio: HTMLAudioElement | null = null;
let cloudTtsUnavailableSession = false;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    refreshVoices();
  });
}

/**
 * Chỉ chấp nhận giọng đọc bản địa thực sự là Tiếng Việt (`vi` / `vi-VN`).
 * CHẶN TUYỆT ĐỐI lỗi trình duyệt tự lấy giọng Tiếng Anh (`en-US`) để đọc văn bản Tiếng Việt!
 */
export function pickNativeVietnameseVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const localVi = voices.find(
    (v) =>
      (v.lang.toLowerCase().startsWith("vi") ||
        v.name.toLowerCase().includes("vietnam") ||
        v.name.toLowerCase().includes("hoaimy") ||
        v.name.toLowerCase().includes("namminh") ||
        v.name.toLowerCase().includes("an")) &&
      v.lang.toLowerCase().startsWith("vi") &&
      v.localService
  );
  if (localVi) return localVi;

  const anyVi = voices.find((v) => v.lang.toLowerCase().startsWith("vi"));
  return anyVi ?? null;
}

/**
 * Dừng ngay mọi giọng đọc đang phát (cả Web Speech lẫn Audio AI đám mây).
 */
export function stopVietnameseSpeech(): void {
  if (typeof window !== "undefined") {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Bỏ qua lỗi trình duyệt
      }
    }
    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.pause();
        activeHtmlAudio.currentTime = 0;
      } catch {
        // Bỏ qua
      }
      activeHtmlAudio = null;
    }
  }
}

async function playViaCloudVietnameseTts(
  cleanText: string,
  playbackRate: number,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> {
  if (cloudTtsUnavailableSession || typeof window === "undefined") {
    return false;
  }

  try {
    let dataUri = cloudAudioCache.get(cleanText);

    if (!dataUri) {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleanText }),
      });
      if (!res.ok) {
        return false;
      }
      const payload = (await res.json()) as {
        available?: boolean;
        audioDataUri?: string;
      };
      if (!payload.available || !payload.audioDataUri) {
        cloudTtsUnavailableSession = true;
        return false;
      }
      dataUri = payload.audioDataUri;
      if (cloudAudioCache.size >= 50) {
        const firstKey = cloudAudioCache.keys().next().value;
        if (firstKey) cloudAudioCache.delete(firstKey);
      }
      cloudAudioCache.set(cleanText, dataUri);
    }

    stopVietnameseSpeech();
    const audio = new Audio(dataUri);
    audio.playbackRate = playbackRate;
    activeHtmlAudio = audio;

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
      onEnd?.();
    };

    audio.onplay = () => onStart?.();
    audio.onended = finishOnce;
    audio.onerror = finishOnce;

    await audio.play();
    return true;
  } catch {
    return false;
  }
}

/**
 * Bộ Phát Giọng Đọc Tiếng Việt Kép 2 Tầng:
 * - Tầng 1: Giọng đọc Tiếng Việt bản địa (`vi-VN`) trên máy nếu có sẵn (phản hồi tức thì 0ms).
 * - Tầng 2: Tự động dùng Giọng Đọc AI Tiếng Việt từ máy chủ (`/api/ai/tts`) khi máy người dùng
 *   chưa cài gói giọng Tiếng Việt (tuyệt đối không để giọng Tiếng Anh đọc méo chữ Việt!).
 */
export function speakVietnamese(text: string, options: SpeakOptions = {}): void {
  const { force = false, onStart, onEnd } = options;

  if (typeof window === "undefined") {
    onEnd?.();
    return;
  }

  const prefs = getSensoryPreferences();
  if (!force && !prefs.autoRead) {
    onEnd?.();
    return;
  }

  const cleanText = text.trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  const targetRate = prefs.speechRateMode === "slow" ? 0.82 : 0.92;
  const nativeViVoice = pickNativeVietnameseVoice();

  // Nếu thiết bị có sẵn giọng Tiếng Việt bản địa -> Phát tức thì qua Web Speech API
  if (nativeViVoice && "speechSynthesis" in window) {
    try {
      stopVietnameseSpeech();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "vi-VN";
      utterance.voice = nativeViVoice;
      utterance.rate = targetRate;
      utterance.pitch = 1.05;

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        onEnd?.();
      };

      const estimatedMs = Math.max(2500, cleanText.length * 98);
      const safetyTimer = window.setTimeout(finishOnce, estimatedMs);

      utterance.onstart = () => onStart?.();
      utterance.onend = () => {
        window.clearTimeout(safetyTimer);
        finishOnce();
      };
      utterance.onerror = () => {
        window.clearTimeout(safetyTimer);
        finishOnce();
      };

      window.speechSynthesis.speak(utterance);
      return;
    } catch {
      // Chuyển tiếp xuống Tầng 2 (Cloud AI TTS) nếu gặp sự cố
    }
  }

  // Tầng 2: Thiết bị thiếu gói giọng Tiếng Việt -> Gọi giọng đọc AI Tiếng Việt ấm áp từ máy chủ
  const cloudRate = prefs.speechRateMode === "slow" ? 0.92 : 1.0;
  void playViaCloudVietnameseTts(cleanText, cloudRate, onStart, onEnd).then(
    (played) => {
      if (!played) {
        onEnd?.();
      }
    }
  );
}
