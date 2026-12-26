import { ALL_NOTES_MAP, type InstrumentId } from "@/data/musicAcademyData";
import { getSensoryPreferences } from "@/lib/storage";

export type PianoTimbre = "concert_grand" | "warm_upright" | "toy_celesta";

interface SynthGraph {
  ctx: AudioContext;
  compressor: DynamicsCompressorNode;
  comfortFilter: BiquadFilterNode;
  masterGain: GainNode;
  backingGain: GainNode;
}

let graph: SynthGraph | null = null;
let noiseBuffer: AudioBuffer | null = null;

function ensureSynthGraph(): SynthGraph | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!graph) {
    const ctx = new AudioCtx();
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 4;

    const comfortFilter = ctx.createBiquadFilter();
    comfortFilter.type = "lowpass";
    comfortFilter.frequency.value = 6000;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.85;

    const backingGain = ctx.createGain();
    backingGain.gain.value = 0.45;

    compressor.connect(comfortFilter);
    comfortFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    backingGain.connect(comfortFilter);

    graph = { ctx, compressor, comfortFilter, masterGain, backingGain };
  }

  if (graph.ctx.state === "suspended") {
    graph.ctx.resume().catch(() => {});
  }
  return graph;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.05);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
  }
  noiseBuffer = buf;
  return buf;
}

/**
 * Gạt chế độ Độ Êm Tai: Gió Thì Thầm (lowpass 1800Hz + gain dịu) vs Ngân Vang Tươi Sáng.
 */
export function setMusicComfortMode(whisperMode: boolean): void {
  const g = ensureSynthGraph();
  if (!g) return;
  const now = g.ctx.currentTime;
  g.comfortFilter.frequency.setTargetAtTime(
    whisperMode ? 1800 : 7500,
    now,
    0.08
  );
  g.masterGain.gain.setTargetAtTime(whisperMode ? 0.52 : 0.85, now, 0.08);
}

/**
 * Audio Ducking cho Nhịp Đệm (Backing Beat) khi Cún Nhạc Trưởng đang nói.
 */
export function setBackingBeatDucking(isSpeaking: boolean): void {
  const g = ensureSynthGraph();
  if (!g) return;
  const now = g.ctx.currentTime;
  g.backingGain.gain.setTargetAtTime(isSpeaking ? 0.12 : 0.45, now, 0.08);
}

/**
 * Tổng hợp đa âm 4 nhạc cụ (T'rưng, Piano Mây, Đàn Đá Pha Lê, Kalimba).
 */
export function playInstrumentNote(
  instrument: InstrumentId,
  noteId: string,
  volumeScale = 1,
  pianoTimbre: PianoTimbre = "concert_grand"
): void {
  if (!getSensoryPreferences().soundEffectsEnabled) return;
  const g = ensureSynthGraph();
  const def = ALL_NOTES_MAP[noteId];
  if (!g || !def) return;

  const { ctx, compressor } = g;
  const now = ctx.currentTime;
  const freq = def.freq;

  if (instrument === "trung") {
    // Xung gõ dùi tre ngắn 16ms
    const strike = ctx.createBufferSource();
    strike.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = Math.min(2600, freq * 2.2);
    bp.Q.value = 2.5;
    const strikeGain = ctx.createGain();
    strikeGain.gain.setValueAtTime(0.14 * volumeScale, now);
    strikeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
    strike.connect(bp);
    bp.connect(strikeGain);
    strikeGain.connect(compressor);
    strike.start(now);

    // Cộng hưởng ống nứa rỗng
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq, now);
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(freq * 3, now);

    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.06, now);
    g3.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.24 * volumeScale, now + 0.008);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    osc3.connect(g3);
    g3.connect(noteGain);
    noteGain.connect(compressor);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + 0.92);
    osc2.stop(now + 0.92);
    osc3.stop(now + 0.18);
    return;
  }

  if (instrument === "piano") {
    if (pianoTimbre === "toy_celesta") {
      // Toy Celesta: trong trẻo lấp lánh như đàn đồ chơi pha lê
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const noteGain = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(freq * 2, now);
      g2.gain.setValueAtTime(0.14 * volumeScale, now);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.24 * volumeScale, now + 0.006);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc1.connect(noteGain);
      osc2.connect(g2);
      g2.connect(noteGain);
      noteGain.connect(compressor);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.42);
      osc2.stop(now + 0.5);
      return;
    }

    const isWarm = pianoTimbre === "warm_upright";
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const noteGain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc1.detune.setValueAtTime(isWarm ? -2 : -5, now);

    osc2.type = isWarm ? "triangle" : "sawtooth";
    osc2.frequency.setValueAtTime(freq, now);
    osc2.detune.setValueAtTime(isWarm ? 2 : 5, now);

    lp.type = "lowpass";
    lp.frequency.setValueAtTime(
      Math.min(isWarm ? 2200 : 5200, freq * (isWarm ? 3.5 : 6.5)),
      now
    );
    lp.frequency.exponentialRampToValueAtTime(
      Math.max(380, freq * 1.4),
      now + (isWarm ? 0.8 : 1.3)
    );

    const decay = isWarm ? 1.2 : 1.8;
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.22 * volumeScale, now + 0.01);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(noteGain);
    noteGain.connect(compressor);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + decay + 0.03);
    osc2.stop(now + decay + 0.03);
    return;
  }

  if (instrument === "lithophone") {
    // Đàn Đá Pha Lê: sine cơ bản + bồi âm 2.75x
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    const noteGain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2.75, now);

    g2.gain.setValueAtTime(0.14 * volumeScale, now);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(0.26 * volumeScale, now + 0.006);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc1.connect(noteGain);
    osc2.connect(g2);
    g2.connect(noteGain);
    noteGain.connect(compressor);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.62);
    osc2.stop(now + 0.4);
    return;
  }

  // Kalimba Sao Mai: sine tròn trịa + pluck 10ms đầu
  const osc1 = ctx.createOscillator();
  const pluck = ctx.createOscillator();
  const pluckGain = ctx.createGain();
  const noteGain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);
  pluck.type = "triangle";
  pluck.frequency.setValueAtTime(freq * 2, now);

  pluckGain.gain.setValueAtTime(0.12 * volumeScale, now);
  pluckGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);

  noteGain.gain.setValueAtTime(0.0001, now);
  noteGain.gain.linearRampToValueAtTime(0.25 * volumeScale, now + 0.006);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

  osc1.connect(noteGain);
  pluck.connect(pluckGain);
  pluckGain.connect(noteGain);
  noteGain.connect(compressor);

  osc1.start(now);
  pluck.start(now);
  osc1.stop(now + 1.12);
  pluck.stop(now + 0.035);
}

/**
 * Phách tre / maracas nhẹ nhàng cho Nhịp Đệm Free Play.
 */
export function playBackingTick(isAccent: boolean): void {
  if (!getSensoryPreferences().soundEffectsEnabled) return;
  const g = ensureSynthGraph();
  if (!g) return;
  const { ctx, backingGain } = g;
  const now = ctx.currentTime;

  if (isAccent) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(backingGain);
    osc.start(now);
    osc.stop(now + 0.06);
  } else {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(backingGain);
    src.start(now);
  }
}

/**
 * Hòa âm Đồng Tấu 4 Nhạc Cụ C4-E4-G4-C5-E5-G5-C6 cho cao trào Câu 5.
 */
export function playOrchestraFinaleChord(): void {
  const chord = ["C4", "E4", "G4", "C5", "E5", "G5", "C6"];
  const instruments: InstrumentId[] = [
    "trung",
    "piano",
    "lithophone",
    "kalimba",
  ];
  chord.forEach((noteId, idx) => {
    window.setTimeout(() => {
      const inst = instruments[idx % instruments.length];
      playInstrumentNote(inst, noteId, 0.72);
    }, idx * 75);
  });
}
