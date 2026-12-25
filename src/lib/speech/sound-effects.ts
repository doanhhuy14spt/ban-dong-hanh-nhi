import { getSensoryPreferences } from "@/lib/storage";

let sharedAudioCtx: AudioContext | null = null;

function getSafeAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const prefs = getSensoryPreferences();
  if (!prefs.soundEffectsEnabled) return null;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function scheduleWarmNote(
  ctx: AudioContext,
  freqHz: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain = 0.03
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freqHz, now);

  gain.gain.setValueAtTime(0.0005, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/**
 * Âm mộc cầm 2 nốt ngũ cung ấm áp (Đô5 -> Mi5) khi bé chọn được cách ứng xử phù hợp.
 * Tuyệt đối không dùng âm tần cao chói tai.
 */
export function playGentleSuccessNote(): void {
  const ctx = getSafeAudioContext();
  if (!ctx) return;
  scheduleWarmNote(ctx, 523.25, 0, 0.35, 0.028); // C5
  scheduleWarmNote(ctx, 659.25, 0.14, 0.48, 0.032); // E5
}

/**
 * Âm chạm gỗ trầm nhẹ khi mở thẻ gợi ý hoặc kính lúp (không bao giờ là tiếng còi báo sai!).
 */
export function playSoftWoodTap(): void {
  const ctx = getSafeAudioContext();
  if (!ctx) return;
  scheduleWarmNote(ctx, 392.0, 0, 0.18, 0.018); // G4
}

/**
 * Âm giọt sương mai trong trẻo khi bé tưới cây nở hoa trong Khu Vườn Sao Ánh Sáng.
 */
export function playWaterDropSound(): void {
  const ctx = getSafeAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  } catch {
    // Bỏ qua an toàn nếu thiết bị khóa âm thanh
  }
}

/**
 * Giai điệu 3 nốt ngân sao ánh sáng (Đô5 -> Mi5 -> Sol5) khi bé hoàn thành một hoạt động.
 */
export function playStarRewardMelody(): void {
  const ctx = getSafeAudioContext();
  if (!ctx) return;
  scheduleWarmNote(ctx, 523.25, 0, 0.35, 0.028); // C5
  scheduleWarmNote(ctx, 659.25, 0.16, 0.38, 0.03); // E5
  scheduleWarmNote(ctx, 783.99, 0.32, 0.65, 0.034); // G5
}

/**
 * Âm chuông gió tre/đá ngũ cung êm dịu dành riêng cho hoạt động Dàn Nhạc Chuông Gió Tinh Tú.
 * Luôn khóa trần biên độ an toàn <= 0.055 để bảo vệ thính giác nhạy cảm của trẻ.
 */
export function playPentatonicChime(
  freqHz: number,
  volumeRatio = 0.7
): void {
  const ctx = getSafeAudioContext();
  if (!ctx) return;
  const clampedRatio = Math.max(0, Math.min(1, volumeRatio));
  if (clampedRatio <= 0.01) return;

  const safePeakGain = Math.min(0.055, 0.01 + clampedRatio * 0.042);
  // Nốt cơ bản ấm + họa âm bậc hai cực nhẹ tạo âm sắc chuông tre tự nhiên
  scheduleWarmNote(ctx, freqHz, 0, 0.85, safePeakGain);
  scheduleWarmNote(ctx, freqHz * 2, 0.01, 0.38, safePeakGain * 0.18);
}
