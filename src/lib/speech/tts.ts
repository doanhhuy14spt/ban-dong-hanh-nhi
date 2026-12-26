import {
  getSensoryPreferences,
  updateSensoryPreferences,
} from "@/lib/storage";
import { cleanVietnameseTextForSpeech } from "@/lib/vietnameseSpeechCleaner";

export const CALM_AUDIO_PAUSE_EVENT = "asd-calm-audio-pause";
export const KID_VOICE_STATE_EVENT = "asd-kid-voice-state";
export const KID_VOICE_TOAST_EVENT = "asd-kid-voice-toast";

export interface SpeakOptions {
  /**
   * Bé hoặc phụ huynh chủ động bấm trực tiếp vào nút Loa / Đọc to / Thử giọng / Nghe thần chú:
   * - Luôn đọc kể cả khi đang để `Tự đọc: Tắt`.
   * - Nếu đang `Tắt âm` toàn cục, tự động bật âm trở lại và hiện thông báo nhẹ.
   */
  userInitiated?: boolean;
  /** Cờ tương thích cho các lời gọi bắt buộc (vẫn tôn trọng trạng thái Tắt âm toàn cục nếu không có userInitiated) */
  force?: boolean;
  /** Chế độ Góc Bình Yên: phát chậm êm dịu ở tốc độ 0.84 */
  calmMode?: boolean;
  /** Đường dẫn MP3 tĩnh thu sẵn trong public/audio/... (nếu chặng chỉ định file có thật) */
  staticAudioUrl?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onBoundaryWord?: (wordIndex: number) => void;
  onEnd?: () => void;
}

interface WindowWithActiveUtterance extends Window {
  __activeUtterance?: SpeechSynthesisUtterance | null;
  webkitAudioContext?: typeof AudioContext;
}

// 1x1 mẫu WAV im lặng cực ngắn (44 byte) để mở khóa HTMLAudioElement trên iOS/iPad Safari ở lần chạm đầu tiên
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesReadyResolved = false;

// Một đối tượng HTMLAudioElement dùng chung duy nhất trên toàn ứng dụng (Zero Overlap)
let sharedAudioElement: HTMLAudioElement | null = null;
// Bộ nhớ đệm Blob URL ngay trong phiên làm việc: bấm nghe lại lần 2 phát tức thì 0ms, không gọi mạng lại
const sessionBlobCache = new Map<string, string>();
const MAX_BLOB_CACHE_SIZE = 85;

let activeFetchAbort: AbortController | null = null;
let pendingSpeakTimerId: number | null = null;
let safetyEndTimerId: number | null = null;
let activeSessionToken = 0;
let globalIsSpeaking = false;
let audioUnlocked = false;
let lastOfflineToastAt = 0;

export { cleanVietnameseTextForSpeech as cleanSpeechText };

function emitGlobalSpeaking(speaking: boolean): void {
  globalIsSpeaking = speaking;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<boolean>(KID_VOICE_STATE_EVENT, { detail: speaking })
    );
  }
}

export function emitVoiceToast(message: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<string>(KID_VOICE_TOAST_EVENT, { detail: message })
    );
  }
}

export function getGlobalIsSpeaking(): boolean {
  return globalIsSpeaking;
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = "auto";
  }
  return sharedAudioElement;
}

function rememberBlobUrl(key: string, objectUrl: string): void {
  if (sessionBlobCache.size >= MAX_BLOB_CACHE_SIZE) {
    const oldestKey = sessionBlobCache.keys().next().value;
    if (oldestKey) {
      const oldUrl = sessionBlobCache.get(oldestKey);
      if (oldUrl) {
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {
          // Bỏ qua
        }
      }
      sessionBlobCache.delete(oldestKey);
    }
  }
  sessionBlobCache.set(key, objectUrl);
}

/**
 * Mở khóa tự động HTML5 Audio & Web Audio trên iPad/iPhone Safari và Chrome ngay ở tương tác đầu tiên.
 */
export function installGlobalAudioUnlock(): void {
  if (typeof window === "undefined" || audioUnlocked) return;

  const unlockOnce = () => {
    if (audioUnlocked) return;
    audioUnlocked = true;

    try {
      const audio = getSharedAudio();
      if (audio && audio.paused && !globalIsSpeaking) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0.01;
        const p = audio.play();
        if (p) {
          p.then(() => {
            if (!globalIsSpeaking) {
              audio.pause();
              audio.currentTime = 0;
              audio.volume = 1;
            }
          }).catch(() => {});
        }
      }
    } catch {
      // Bỏ qua
    }

    try {
      if ("speechSynthesis" in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Bỏ qua
    }

    window.removeEventListener("pointerdown", unlockOnce, true);
    window.removeEventListener("touchstart", unlockOnce, true);
    window.removeEventListener("keydown", unlockOnce, true);
  };

  window.addEventListener("pointerdown", unlockOnce, {
    capture: true,
    passive: true,
  });
  window.addEventListener("touchstart", unlockOnce, {
    capture: true,
    passive: true,
  });
  window.addEventListener("keydown", unlockOnce, {
    capture: true,
    passive: true,
  });
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) {
      cachedVoices = list;
      voicesReadyResolved = true;
    }
  } catch {
    // Bỏ qua
  }
  return cachedVoices;
}

if (typeof window !== "undefined") {
  installGlobalAudioUnlock();
  if ("speechSynthesis" in window) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      refreshVoices();
    });
  }
}

function ensureVoicesLoaded(): Promise<SpeechSynthesisVoice[]> {
  const existing = refreshVoices();
  if (existing.length > 0 || voicesReadyResolved) {
    return Promise.resolve(existing);
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return Promise.resolve([]);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      voicesReadyResolved = true;
      window.speechSynthesis.removeEventListener?.("voiceschanged", finish);
      resolve(refreshVoices());
    };
    window.speechSynthesis.addEventListener?.("voiceschanged", finish);
    window.setTimeout(finish, 240);
  });
}

/**
 * Ưu tiên chọn giọng Tiếng Việt bản địa chất lượng cao (`HoaiMy`, `NamMinh`, `An`, `Linh`, `Google Tiếng Việt`).
 * TUYỆT ĐỐI chỉ nhận `voice.lang` bắt đầu bằng `vi` — không bao giờ nhận giọng `en-US`.
 */
export function pickNativeVietnameseVoice(): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const viVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("vi")
  );
  if (viVoices.length === 0) return null;

  const priorityNames = ["hoaimy", "namminh", "linh", "an", "google"];
  for (const keyword of priorityNames) {
    const matched = viVoices.find((v) =>
      v.name.toLowerCase().includes(keyword)
    );
    if (matched) return matched;
  }

  return viVoices.find((v) => v.localService) ?? viVoices[0] ?? null;
}

function clearVoiceTimers(): void {
  if (typeof window === "undefined") return;
  if (pendingSpeakTimerId !== null) {
    window.clearTimeout(pendingSpeakTimerId);
    pendingSpeakTimerId = null;
  }
  if (safetyEndTimerId !== null) {
    window.clearTimeout(safetyEndTimerId);
    safetyEndTimerId = null;
  }
}

/**
 * Tạm dừng ngay toàn bộ giọng đọc và phát tín hiệu cho tất cả trạm dừng nhạc nền / nhịp đệm (khi mở Góc Bình Yên).
 */
export function emitCalmAudioPause(): void {
  stopVietnameseSpeech();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CALM_AUDIO_PAUSE_EVENT));
  }
}

/**
 * Dừng triệt để mọi âm thanh giọng đọc đang tải hoặc đang phát (Zero Overlap):
 * - Hủy `AbortController` của request `/api/tts` đang tải dở.
 * - Dừng `HTMLAudioElement` dùng chung duy nhất.
 * - Gọi `window.speechSynthesis.cancel()` và giải phóng `window.__activeUtterance`.
 */
export function stopVietnameseSpeech(): void {
  activeSessionToken += 1;
  clearVoiceTimers();

  if (activeFetchAbort) {
    try {
      activeFetchAbort.abort();
    } catch {
      // Bỏ qua
    }
    activeFetchAbort = null;
  }

  if (typeof window !== "undefined") {
    if (sharedAudioElement) {
      try {
        sharedAudioElement.onplay = null;
        sharedAudioElement.onended = null;
        sharedAudioElement.onerror = null;
        sharedAudioElement.ontimeupdate = null;
        sharedAudioElement.pause();
        sharedAudioElement.currentTime = 0;
      } catch {
        // Bỏ qua
      }
    }

    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Bỏ qua
      }
    }
    (window as WindowWithActiveUtterance).__activeUtterance = null;
  }

  if (globalIsSpeaking) {
    emitGlobalSpeaking(false);
  }
}

function attachWordProgressToAudio(
  audio: HTMLAudioElement,
  words: string[],
  sessionToken: number,
  onBoundaryWord?: (wordIndex: number) => void
): void {
  if (!onBoundaryWord || words.length === 0) {
    audio.ontimeupdate = null;
    return;
  }

  // Tính trọng số độ dài ký tự của từng từ để highlight Karaoke mượt sát nhịp đọc thật
  const cumulativeWeights: number[] = [];
  let totalWeight = 0;
  for (const w of words) {
    totalWeight += Math.max(2, w.length);
    cumulativeWeights.push(totalWeight);
  }

  audio.ontimeupdate = () => {
    if (
      sessionToken !== activeSessionToken ||
      !Number.isFinite(audio.duration) ||
      audio.duration <= 0
    ) {
      return;
    }
    const progress = Math.min(0.999, audio.currentTime / audio.duration);
    const targetWeight = progress * totalWeight;
    let foundIdx = words.length - 1;
    for (let i = 0; i < cumulativeWeights.length; i++) {
      if (targetWeight <= cumulativeWeights[i]) {
        foundIdx = i;
        break;
      }
    }
    onBoundaryWord(foundIdx);
  };
}

async function playAudioSourceOnSharedElement(params: {
  srcUrl: string;
  sessionToken: number;
  playbackRate: number;
  volume: number;
  words: string[];
  onStart?: () => void;
  onBoundaryWord?: (wordIndex: number) => void;
  onEnd?: () => void;
}): Promise<boolean> {
  const audio = getSharedAudio();
  if (!audio || params.sessionToken !== activeSessionToken) {
    return false;
  }

  return new Promise<boolean>((resolve) => {
    let settledPlay = false;
    let finishedPlayback = false;

    const finishPlayback = () => {
      if (finishedPlayback) return;
      finishedPlayback = true;
      clearVoiceTimers();
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      audio.ontimeupdate = null;
      if (params.sessionToken === activeSessionToken) {
        emitGlobalSpeaking(false);
        params.onEnd?.();
      }
    };

    try {
      audio.pause();
      audio.src = params.srcUrl;
      const clampedRate = Math.max(0.7, Math.min(1.25, params.playbackRate));
      audio.defaultPlaybackRate = clampedRate;
      audio.playbackRate = clampedRate;
      audio.volume = Math.max(0.1, Math.min(1, params.volume));

      if ("preservesPitch" in audio) {
        (audio as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch =
          true;
      }

      attachWordProgressToAudio(
        audio,
        params.words,
        params.sessionToken,
        params.onBoundaryWord
      );

      audio.onplay = () => {
        if (params.sessionToken !== activeSessionToken) return;
        audio.playbackRate = clampedRate;
        emitGlobalSpeaking(true);
        params.onStart?.();
        params.onBoundaryWord?.(0);
      };

      audio.onended = () => {
        if (!settledPlay) {
          settledPlay = true;
          resolve(true);
        }
        finishPlayback();
      };

      audio.onerror = () => {
        if (!settledPlay) {
          settledPlay = true;
          resolve(false);
          return;
        }
        finishPlayback();
      };

      // Safety timer phòng trường hợp thiết bị di động bị treo sự kiện ended
      const safetyMs = Math.max(6000, params.words.length * 750);
      safetyEndTimerId = window.setTimeout(() => {
        finishPlayback();
      }, safetyMs);

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!settledPlay) {
              settledPlay = true;
              resolve(true);
            }
          })
          .catch(() => {
            clearVoiceTimers();
            audio.onplay = null;
            audio.onended = null;
            audio.onerror = null;
            audio.ontimeupdate = null;
            if (!settledPlay) {
              settledPlay = true;
              resolve(false);
            }
          });
      } else {
        settledPlay = true;
        resolve(true);
      }
    } catch {
      clearVoiceTimers();
      if (!settledPlay) {
        settledPlay = true;
        resolve(false);
      }
    }
  });
}

/**
 * Ưu tiên 2 (Mặc định chính trên Web/Vercel):
 * Tải luồng `audio/mpeg` từ `/api/tts` (lưu Blob URL vào `sessionBlobCache`) và phát qua `HTMLAudioElement` dùng chung.
 */
async function tryPlayViaServerTtsBlob(params: {
  cleanedText: string;
  sessionToken: number;
  playbackRate: number;
  volume: number;
  words: string[];
  onStart?: () => void;
  onBoundaryWord?: (wordIndex: number) => void;
  onEnd?: () => void;
}): Promise<boolean> {
  if (typeof window === "undefined" || params.sessionToken !== activeSessionToken) {
    return false;
  }

  let blobUrl = sessionBlobCache.get(params.cleanedText);

  if (!blobUrl) {
    const controller = new AbortController();
    activeFetchAbort = controller;
    const fetchTimeout = window.setTimeout(() => controller.abort(), 7000);

    try {
      const res = await fetch(
        `/api/tts?text=${encodeURIComponent(params.cleanedText)}&speed=normal`,
        {
          method: "GET",
          signal: controller.signal,
        }
      );

      if (
        !res.ok ||
        params.sessionToken !== activeSessionToken ||
        !(res.headers.get("content-type") ?? "").toLowerCase().includes("audio")
      ) {
        return false;
      }

      const blob = await res.blob();
      if (blob.size < 256 || params.sessionToken !== activeSessionToken) {
        return false;
      }

      blobUrl = URL.createObjectURL(blob);
      rememberBlobUrl(params.cleanedText, blobUrl);
    } catch {
      return false;
    } finally {
      window.clearTimeout(fetchTimeout);
      if (activeFetchAbort === controller) {
        activeFetchAbort = null;
      }
    }
  }

  if (!blobUrl || params.sessionToken !== activeSessionToken) {
    return false;
  }

  return playAudioSourceOnSharedElement({
    srcUrl: blobUrl,
    sessionToken: params.sessionToken,
    playbackRate: params.playbackRate,
    volume: params.volume,
    words: params.words,
    onStart: params.onStart,
    onBoundaryWord: params.onBoundaryWord,
    onEnd: params.onEnd,
  });
}

/**
 * Ưu tiên 3 (Dự phòng khi mất mạng / ngoại tuyến):
 * Dùng `window.speechSynthesis` CHỈ KHI thiết bị có giọng `voice.lang` bắt đầu bằng `vi`.
 * Gắn `window.__activeUtterance` chống Chrome GC và đặt `setTimeout(..., 50)` sau `cancel()`.
 */
async function tryPlayViaNativeViSpeechSynthesis(params: {
  cleanedText: string;
  sessionToken: number;
  rate: number;
  pitch: number;
  volume: number;
  words: string[];
  onStart?: () => void;
  onBoundaryWord?: (wordIndex: number) => void;
  onEnd?: () => void;
}): Promise<boolean> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }

  await ensureVoicesLoaded();
  if (params.sessionToken !== activeSessionToken) {
    return true;
  }

  const viVoice = pickNativeVietnameseVoice();
  if (!viVoice) {
    return false;
  }

  return new Promise<boolean>((resolve) => {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Bỏ qua
    }

    pendingSpeakTimerId = window.setTimeout(() => {
      if (params.sessionToken !== activeSessionToken) {
        resolve(true);
        return;
      }

      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }

        const utterance = new SpeechSynthesisUtterance(params.cleanedText);
        utterance.lang = "vi-VN";
        utterance.voice = viVoice;
        utterance.rate = Math.max(0.65, Math.min(1.25, params.rate));
        utterance.pitch = Math.max(0.8, Math.min(1.3, params.pitch));
        utterance.volume = Math.max(0.1, Math.min(1, params.volume));

        (window as WindowWithActiveUtterance).__activeUtterance = utterance;

        let started = false;
        let finished = false;

        const finishOnce = () => {
          if (finished) return;
          finished = true;
          clearVoiceTimers();
          const win = window as WindowWithActiveUtterance;
          if (win.__activeUtterance === utterance) {
            win.__activeUtterance = null;
          }
          if (params.sessionToken === activeSessionToken) {
            emitGlobalSpeaking(false);
            params.onEnd?.();
          }
        };

        const estimatedMs = Math.max(3500, params.cleanedText.length * 110);
        safetyEndTimerId = window.setTimeout(() => {
          if (!started) {
            resolve(false);
          }
          finishOnce();
        }, estimatedMs);

        utterance.onstart = () => {
          started = true;
          resolve(true);
          if (params.sessionToken === activeSessionToken) {
            emitGlobalSpeaking(true);
            params.onStart?.();
            params.onBoundaryWord?.(0);
          }
        };

        if (params.onBoundaryWord && params.words.length > 0) {
          utterance.onboundary = (ev) => {
            if (
              ev.name !== "word" ||
              params.sessionToken !== activeSessionToken
            ) {
              return;
            }
            const spoken = params.cleanedText
              .slice(0, ev.charIndex + 1)
              .trim();
            const idx = Math.max(0, spoken.split(/\s+/).length - 1);
            params.onBoundaryWord?.(Math.min(params.words.length - 1, idx));
          };
        }

        utterance.onend = () => {
          if (!started) resolve(true);
          finishOnce();
        };

        utterance.onerror = () => {
          clearVoiceTimers();
          const win = window as WindowWithActiveUtterance;
          if (win.__activeUtterance === utterance) {
            win.__activeUtterance = null;
          }
          if (!started) {
            resolve(false);
            return;
          }
          finishOnce();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        resolve(false);
      }
    }, 50);
  });
}

/**
 * Bộ Phát Giọng Đọc Tiếng Việt Trung Tâm (Unified Vietnamese Voice Engine):
 * 1. Làm sạch toàn bộ Emoji & ký hiệu qua `cleanVietnameseTextForSpeech`.
 * 2. Ưu tiên 1: File MP3 thu sẵn nếu chặng truyền `staticAudioUrl` hợp lệ.
 * 3. Ưu tiên 2 (Mặc định chính trên Vercel/Web): `/api/tts` streaming `audio/mpeg` + Blob Cache phiên làm việc.
 * 4. Ưu tiên 3 (Dự phòng ngoại tuyến): `window.speechSynthesis` khóa chặt giọng `vi*` (không bao giờ đọc giọng Tiếng Anh).
 */
export function speakVietnamese(text: string, options: SpeakOptions = {}): void {
  const {
    userInitiated = false,
    force = false,
    calmMode = false,
    staticAudioUrl,
    rate,
    pitch = 1.06,
    volume = 1.0,
    onStart,
    onBoundaryWord,
    onEnd,
  } = options;

  if (typeof window === "undefined") {
    onEnd?.();
    return;
  }

  let prefs = getSensoryPreferences();

  // Nếu bé/phụ huynh chủ động bấm thẳng vào nút Loa trong khi đang bật "Tắt âm" -> Tự động mở âm lại kèm thông báo nhẹ
  if (userInitiated && !prefs.soundEffectsEnabled) {
    prefs = updateSensoryPreferences({ soundEffectsEnabled: true });
    emitVoiceToast("Đã bật âm thanh trở lại để đọc cho bé nghe!");
  }

  // Nếu đang bật "Tắt âm" toàn cục và đây là giọng tự động -> Im lặng tuyệt đối
  if (!prefs.soundEffectsEnabled) {
    onEnd?.();
    return;
  }

  // Nếu đang để "Tự đọc: Tắt" và không phải thao tác bấm nút Loa chủ động -> Không tự đọc
  if (!userInitiated && !force && !prefs.autoRead) {
    onEnd?.();
    return;
  }

  const cleanedText = cleanVietnameseTextForSpeech(text);
  if (!cleanedText) {
    onEnd?.();
    return;
  }

  const words = cleanedText.split(/\s+/).filter(Boolean);

  // Chống chồng tiếng 100%: dừng ngay mọi câu cũ hoặc request đang tải dở
  stopVietnameseSpeech();
  const sessionToken = activeSessionToken;

  // Tốc độ phát chuẩn theo chế độ giác quan của bé
  const defaultCloudPlaybackRate = calmMode
    ? 0.84
    : prefs.speechRateMode === "slow"
      ? 0.86
      : 1.0;

  const cloudPlaybackRate =
    rate !== undefined
      ? rate < 0.85
        ? rate
        : prefs.speechRateMode === "slow"
          ? Math.min(rate, 0.88)
          : Math.min(1.06, rate + 0.05)
      : defaultCloudPlaybackRate;

  const nativeSpeechRate =
    rate ??
    (calmMode ? 0.84 : prefs.speechRateMode === "slow" ? 0.84 : 0.94);

  void (async () => {
    // Ưu tiên 1: File MP3 thu sẵn (nếu có truyền staticAudioUrl)
    if (staticAudioUrl) {
      const playedStatic = await playAudioSourceOnSharedElement({
        srcUrl: staticAudioUrl,
        sessionToken,
        playbackRate: cloudPlaybackRate,
        volume,
        words,
        onStart,
        onBoundaryWord,
        onEnd,
      });
      if (playedStatic || sessionToken !== activeSessionToken) {
        return;
      }
    }

    // Ưu tiên 2: Cloud Vietnamese TTS (/api/tts) + Session Blob Cache
    const playedCloud = await tryPlayViaServerTtsBlob({
      cleanedText,
      sessionToken,
      playbackRate: cloudPlaybackRate,
      volume,
      words,
      onStart,
      onBoundaryWord,
      onEnd,
    });
    if (playedCloud || sessionToken !== activeSessionToken) {
      return;
    }

    // Ưu tiên 3: Native Web Speech API (CHỈ nhận giọng Tiếng Việt vi*)
    const playedNative = await tryPlayViaNativeViSpeechSynthesis({
      cleanedText,
      sessionToken,
      rate: nativeSpeechRate,
      pitch,
      volume,
      words,
      onStart,
      onBoundaryWord,
      onEnd,
    });
    if (playedNative || sessionToken !== activeSessionToken) {
      return;
    }

    // Thiết bị ngoại tuyến và hoàn toàn không có giọng Tiếng Việt -> Hiện thông báo dịu nhẹ, tuyệt đối không đọc tiếng Anh
    const now = Date.now();
    if (now - lastOfflineToastAt > 8000) {
      lastOfflineToastAt = now;
      emitVoiceToast(
        "Thiết bị đang ngoại tuyến và chưa cài gói giọng Tiếng Việt — mời kiểm tra mạng để nghe giọng đọc nhé!"
      );
    }
    if (sessionToken === activeSessionToken) {
      emitGlobalSpeaking(false);
      onEnd?.();
    }
  })();
}
