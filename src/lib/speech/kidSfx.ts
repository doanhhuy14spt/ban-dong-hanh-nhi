import { getSensoryPreferences } from "@/lib/storage";

let sharedSfxCtx: AudioContext | null = null;

function getSafeSfxContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!getSensoryPreferences().soundEffectsEnabled) return null;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedSfxCtx) {
      sharedSfxCtx = new AudioCtx();
    }
    if (sharedSfxCtx.state === "suspended") {
      void sharedSfxCtx.resume();
    }
    return sharedSfxCtx;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  freqHz: number,
  offsetSec: number,
  durationSec: number,
  peakGain: number,
  type: OscillatorType = "sine"
): void {
  const start = ctx.currentTime + offsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqHz, start);

  // Khóa trần biên độ <= 0.048 để bảo vệ thính giác nhạy cảm của trẻ 3-10 tuổi
  const safePeak = Math.min(0.048, Math.max(0.002, peakGain));
  gain.gain.setValueAtTime(0.0005, start);
  gain.gain.linearRampToValueAtTime(safePeak, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0005, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

/**
 * Tiếng *ting* nhẹ lấp lánh khi bé dùng Kính lúp soi trúng manh mối cảm xúc.
 */
export function playClueFound(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 783.99, 0, 0.28, 0.028, "sine"); // Sol5
  scheduleTone(ctx, 1046.5, 0.09, 0.44, 0.032, "sine"); // Đô6
  scheduleTone(ctx, 1318.51, 0.18, 0.45, 0.02, "triangle"); // Mi6
}

/**
 * Tiếng *bộp* mềm êm tai khi bé chọn thẻ chưa khớp (tuyệt đối không có tiếng còi báo sai!).
 */
export function playGentleNudge(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(250, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } catch {
    // Bỏ qua an toàn nếu trình duyệt chưa cho phép phát âm thanh
  }
}

/**
 * Hợp âm chuông vui ngũ cung khi bé hoàn thành món quà sẻ chia hoặc hoàn tất tình huống.
 */
export function playCelebration(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 523.25, 0, 0.28, 0.028, "sine"); // Đô5
  scheduleTone(ctx, 659.25, 0.12, 0.3, 0.03, "sine"); // Mi5
  scheduleTone(ctx, 783.99, 0.24, 0.36, 0.034, "sine"); // Sol5
  scheduleTone(ctx, 1046.5, 0.38, 0.68, 0.038, "triangle"); // Đô6
}

/**
 * Tiếng sút/lăn bóng nhẹ nhàng, êm tai.
 */
export function playBallKick(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 180, 0, 0.08, 0.04, "sine");
  scheduleTone(ctx, 290, 0.03, 0.1, 0.028, "triangle");
}

/**
 * Tiếng boing mềm khi bóng lăn nhầm vào bụi hoa (không gây giật mình).
 */
export function playBushBoing(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 240, 0, 0.14, 0.03, "sine");
  scheduleTone(ctx, 340, 0.09, 0.18, 0.026, "sine");
}

/**
 * Tiếng chuông nâng tông theo từng lượt chuyền bóng (1 -> 4).
 */
export function playTurnChime(turnIndex: number): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  const notes = [523.25, 587.33, 659.25, 783.99];
  const base = notes[Math.max(0, Math.min(3, turnIndex - 1))] ?? 523.25;
  scheduleTone(ctx, base, 0, 0.2, 0.03, "sine");
  scheduleTone(ctx, base * 1.25, 0.09, 0.26, 0.032, "triangle");
}

/**
 * Nhạc hiệu Bóng Siêu Sao hoàn thành 4 lượt.
 */
export function playSuperstarFanfare(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 523.25, 0, 0.22, 0.028, "sine");
  scheduleTone(ctx, 659.25, 0.1, 0.24, 0.03, "sine");
  scheduleTone(ctx, 783.99, 0.2, 0.26, 0.032, "sine");
  scheduleTone(ctx, 1046.5, 0.32, 0.55, 0.038, "triangle");
  scheduleTone(ctx, 1318.5, 0.48, 0.65, 0.032, "sine");
}

/**
 * Chuỗi nốt đàn hạc pha lê C5 -> E5 -> G5 -> B5 -> C6 cách nhau 45ms kèm shimmer khi bung biến hình.
 */
export function playPrismReveal(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  const harpNotes = [523.25, 659.25, 783.99, 987.77, 1046.5]; // C5, E5, G5, B5, C6
  harpNotes.forEach((freq, i) => {
    scheduleTone(ctx, freq, i * 0.045, 0.34, 0.032, "sine");
    scheduleTone(ctx, freq * 2, i * 0.045 + 0.015, 0.22, 0.012, "triangle");
  });
}

/**
 * Tiếng bong bóng vỡ nhẹ êm tai (Cảnh 4).
 */
export function playBubblePop(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 420, 0, 0.06, 0.028, "sine");
  scheduleTone(ctx, 680, 0.03, 0.08, 0.022, "sine");
}

/**
 * Bộ điều khiển tiếng ngân pha lê liên tục theo vận tốc kéo tay của Lăng Kính.
 */
export interface PrismScanFoleyHandle {
  updateVelocity: (speedNorm: number) => void;
  stop: () => void;
}

export function createPrismScanFoley(): PrismScanFoleyHandle {
  const ctx = getSafeSfxContext();
  if (!ctx) {
    return {
      updateVelocity: () => {},
      stop: () => {},
    };
  }

  let osc: OscillatorNode | null = null;
  let gainNode: GainNode | null = null;
  let stopped = false;

  const ensureStarted = () => {
    if (stopped || osc) return;
    osc = ctx.createOscillator();
    gainNode = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    gainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start();
  };

  return {
    updateVelocity: (speedNorm: number) => {
      if (stopped) return;
      ensureStarted();
      if (!osc || !gainNode) return;
      const clamped = Math.max(0, Math.min(1, speedNorm));
      const targetFreq = 400 + clamped * 320;
      const targetGain = clamped > 0.04 ? 0.008 + clamped * 0.022 : 0.0001;
      const now = ctx.currentTime;
      osc.frequency.setTargetAtTime(targetFreq, now, 0.04);
      gainNode.gain.setTargetAtTime(targetGain, now, 0.05);
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      if (gainNode && osc) {
        const now = ctx.currentTime;
        try {
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(
            Math.max(0.0001, gainNode.gain.value),
            now
          );
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          osc.stop(now + 0.16);
        } catch {
          // Bỏ qua nếu node đã dừng
        }
      }
      osc = null;
      gainNode = null;
    },
  };
}

/**
 * Tiếng khớp nam châm clack ấm kèm nốt chuông tăng dần (C5 -> E5 -> G5 -> C6).
 */
export function playMagnetSnap(wagonIndex: number): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const note = notes[Math.max(0, Math.min(3, wagonIndex))] ?? 523.25;
  scheduleTone(ctx, 160, 0, 0.045, 0.036, "triangle");
  scheduleTone(ctx, note, 0.03, 0.24, 0.032, "sine");
}

/**
 * Tiếng lò xo boing mềm vui nhộn khi lắp ngược thứ tự.
 */
export function playMagnetBounce(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 260, 0, 0.12, 0.028, "sine");
  scheduleTone(ctx, 360, 0.07, 0.16, 0.024, "sine");
}

/**
 * Tiếng còi tàu gỗ đôi ấm áp (ngày) hoặc chuông hộp nhạc dịu nhẹ (ban đêm).
 */
export function playTrainWhistle(isNightMode: boolean): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  if (isNightMode) {
    // Celesta lullaby dịu nhẹ
    scheduleTone(ctx, 659.25, 0, 0.36, 0.026, "sine");
    scheduleTone(ctx, 523.25, 0.22, 0.42, 0.026, "sine");
    scheduleTone(ctx, 783.99, 0.46, 0.6, 0.028, "triangle");
  } else {
    // Còi tàu gỗ đôi ấm áp (Tu-tu!)
    scheduleTone(ctx, 392.0, 0, 0.16, 0.03, "triangle");
    scheduleTone(ctx, 493.88, 0, 0.16, 0.022, "sine");
    scheduleTone(ctx, 392.0, 0.22, 0.28, 0.032, "triangle");
    scheduleTone(ctx, 587.33, 0.22, 0.28, 0.022, "sine");
  }
}

/**
 * Nhịp xình-xịch êm bằng filtered white-noise ngắn đồng bộ trong 1.4s lúc tàu rời ga.
 */
export function playChuggaLoop(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  const sampleRate = ctx.sampleRate;
  const burstCount = 6;

  for (let i = 0; i < burstCount; i++) {
    const startOffset = i * 0.22;
    const len = Math.floor(sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let j = 0; j < len; j++) {
      data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (len * 0.45));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;

    const gain = ctx.createGain();
    const start = ctx.currentTime + startOffset;
    gain.gain.setValueAtTime(0.032, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(start);
  }
}

/**
 * Tiếng pop-chime nhẹ khi bỏ bảo bối giác quan vào Ba lô Điệp viên.
 */
export function playPackToolPop(index: number): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99];
  const note = notes[Math.max(0, Math.min(2, index))] ?? 587.33;
  scheduleTone(ctx, note, 0, 0.16, 0.03, "sine");
  scheduleTone(ctx, note * 1.5, 0.06, 0.2, 0.02, "triangle");
}

/**
 * Tiếng nhịp tim bình yên khi xoa dịu bạn Khủng Long ở Góc Yên Tĩnh.
 */
export function playCalmHeartbeat(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 392.0, 0, 0.26, 0.026, "sine");
  scheduleTone(ctx, 493.88, 0.14, 0.34, 0.026, "sine");
}

/**
 * Mô phỏng êm dịu âm thanh sự kiện với bộ lọc BiquadFilterNode (lowpass 650Hz) khi bật Chụp tai.
 */
export function playEventPreviewSound(
  kind:
    | "haircut"
    | "dentist"
    | "picnic"
    | "guests"
    | "exam"
    | "hometown"
    | "custom",
  earmuffsOn: boolean
): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = earmuffsOn ? 650 : 3200;
  filter.connect(ctx.destination);

  const playFiltered = (
    freq: number,
    delaySec: number,
    durSec: number,
    vol: number,
    type: OscillatorType = "sine"
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delaySec;
    const end = start + durSec;
    const safeVol = Math.min(0.038, earmuffsOn ? vol * 0.55 : vol);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(safeVol, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(start);
    osc.stop(end + 0.02);
  };

  switch (kind) {
    case "haircut":
      // Tiếng kéo lách tách nhẹ 3 nhịp
      playFiltered(1450, 0, 0.08, 0.024, "triangle");
      playFiltered(1620, 0.22, 0.08, 0.024, "triangle");
      playFiltered(1450, 0.44, 0.09, 0.024, "triangle");
      break;
    case "dentist":
      // Tiếng chuông khám nhẹ ấm
      playFiltered(880, 0, 0.28, 0.026, "sine");
      playFiltered(1046.5, 0.24, 0.35, 0.026, "sine");
      break;
    case "picnic":
      // Tiếng còi xe buýt bíp-bíp hiền
      playFiltered(440, 0, 0.16, 0.03, "triangle");
      playFiltered(554.37, 0.22, 0.2, 0.03, "triangle");
      break;
    case "guests":
      // Tiếng chuông cửa đinh-đong
      playFiltered(783.99, 0, 0.28, 0.03, "sine");
      playFiltered(659.25, 0.24, 0.4, 0.028, "sine");
      break;
    case "exam":
      // Tiếng đồng hồ tích-tắc êm
      playFiltered(980, 0, 0.06, 0.022, "sine");
      playFiltered(780, 0.35, 0.06, 0.022, "sine");
      playFiltered(980, 0.7, 0.06, 0.022, "sine");
      break;
    default:
      // Chuông đồng quê / sự kiện mới dịu nhẹ
      playFiltered(523.25, 0, 0.3, 0.026, "sine");
      playFiltered(659.25, 0.18, 0.36, 0.026, "sine");
      break;
  }
}

/**
 * Tiếng lật thẻ giấy mềm cho Bộ Thẻ Bài AAC.
 */
export function playCardFlipSoft(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 340, 0, 0.06, 0.022, "triangle");
  scheduleTone(ctx, 520, 0.03, 0.08, 0.02, "sine");
}

/**
 * Tiếng chuông ấm 432Hz/528Hz mở đầu nhẹ nhàng khi phóng lớn Thẻ Cảm Nhận.
 */
export function playWarmCalmBell(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 432, 0, 0.45, 0.024, "sine");
  scheduleTone(ctx, 528, 0.08, 0.55, 0.022, "sine");
}

/**
 * Tiếng nam châm pha lê Snap-Harmony (quãng 5 đúng C5 -> G5) khi ghép Câu Đôi.
 */
export function playComboFusionChord(): void {
  const ctx = getSafeSfxContext();
  if (!ctx) return;
  scheduleTone(ctx, 523.25, 0, 0.25, 0.028, "sine"); // C5
  scheduleTone(ctx, 783.99, 0.09, 0.38, 0.03, "sine"); // G5
  scheduleTone(ctx, 1046.5, 0.18, 0.45, 0.026, "triangle"); // C6
}
