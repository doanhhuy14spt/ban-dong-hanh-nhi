"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellOff,
  MessageSquareHeart,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  emitCalmAudioPause,
  speakVietnamese,
  stopVietnameseSpeech,
} from "@/lib/speech/tts";
import {
  getSensoryPreferences,
  recordCalmCornerVisit,
  STORAGE_CHANGE_EVENT,
  updateSensoryPreferences,
} from "@/lib/storage";
import type { EmotionThermometerLevel } from "@/types";

type BreathPhase = "inhale" | "hold" | "exhale";

interface EmotionOption {
  level: EmotionThermometerLevel;
  label: string;
  helper: string;
  imgSrc: string;
  fallbackEmoji: string;
  helpSpeakText?: string;
  aacCardId?: string;
}

const EMOTION_THERMOMETER: EmotionOption[] = [
  {
    level: "very_happy",
    label: "Đang rất vui",
    helper:
      "Tuyệt quá! Mình hít một hơi thật sâu giữ nguồn năng lượng vui vẻ này nhé!",
    imgSrc: "/images/stories/calm/emo-happy.png",
    fallbackEmoji: "😊",
    aacCardId: "card-04-happy",
  },
  {
    level: "peaceful",
    label: "Bình yên",
    helper: "Mặt hồ tâm trí đang gợn sóng xanh ngọc thật nhẹ nhàng và cân bằng.",
    imgSrc: "/images/stories/calm/emo-peaceful.png",
    fallbackEmoji: "😌",
    aacCardId: "card-04-happy",
  },
  {
    level: "slightly_tired",
    label: "Hơi mệt",
    helper: "Không sao đâu, mình cùng hạ dịu ánh sáng và nghỉ một chút nhé.",
    imgSrc: "/images/stories/calm/emo-tired.png",
    fallbackEmoji: "😪",
    helpSpeakText: "Con đang hơi mệt, cho con nghỉ một lát nhé ạ.",
    aacCardId: "card-02-tired",
  },
  {
    level: "noise_overloaded",
    label: "Hơi quá tải tiếng ồn",
    helper: "Đã bật Sương Đêm êm mắt và lọc âm thanh dịu tối đa cho đôi tai bé.",
    imgSrc: "/images/stories/calm/emo-noisy.png",
    fallbackEmoji: "🙉",
    helpSpeakText: "Con đang thấy hơi ồn tai ạ.",
    aacCardId: "card-01-loud",
  },
  {
    level: "need_rest",
    label: "Muốn nghỉ ngơi",
    helper: "Ôm một cái thật êm nào — bé có thể nghỉ bao lâu tùy thích nhé.",
    imgSrc: "/images/stories/calm/emo-rest.png",
    fallbackEmoji: "🛋️",
    helpSpeakText: "Cho con ngồi ở góc yên tĩnh năm phút nhé ạ.",
    aacCardId: "card-05-quiet",
  },
];

const MIST_FIREFLIES = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 11) % 84)}%`,
  top: `${10 + ((i * 17) % 78)}%`,
  delay: `${(i * 320) % 2400}ms`,
}));

function playSanctuaryPhaseChime(
  audioCtxRef: { current: AudioContext | null },
  phase: BreathPhase,
  noiseOverloadMode: boolean
) {
  if (typeof window === "undefined") return;
  if (!getSensoryPreferences().soundEffectsEnabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = noiseOverloadMode ? 700 : 1400;
    filter.connect(ctx.destination);

    const volScale = noiseOverloadMode ? 0.6 : 1.0;

    const scheduleNote = (freq: number, delay: number, dur: number, peak: number) => {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak * volScale, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    };

    if (phase === "inhale") {
      // C5 -> E5 đi lên nhẹ
      scheduleNote(523.25, 0, 1.1, 0.028);
      scheduleNote(659.25, 0.25, 1.3, 0.026);
    } else if (phase === "hold") {
      // Harmonic mỏng dịu
      scheduleNote(659.25, 0, 0.9, 0.016);
    } else {
      // G4 -> C4 đi xuống thư thái
      scheduleNote(392.0, 0, 1.1, 0.026);
      scheduleNote(261.63, 0.28, 1.4, 0.026);
    }
  } catch {
    // An toàn bỏ qua nếu trình duyệt chặn âm thanh
  }
}

export function CalmCornerWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>("inhale");
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycleTick, setCycleTick] = useState(0); // 0..9
  const [selectedEmotion, setSelectedEmotion] =
    useState<EmotionThermometerLevel | null>(null);
  const [chimeEnabled, setChimeEnabled] = useState(false);
  const [voiceGuideEnabled, setVoiceGuideEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [nightMistMode, setNightMistMode] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const syncPrefs = useCallback(() => {
    const prefs = getSensoryPreferences();
    setChimeEnabled(prefs.calmChimeEnabled);
    setVoiceGuideEnabled(prefs.voiceGuidedBreathing);
    setReducedMotion(prefs.reducedMotion);
  }, []);

  useEffect(() => {
    syncPrefs();
    window.addEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
  }, [syncPrefs]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    stopVietnameseSpeech();
  }, []);

  // Phím tắt Esc đóng Góc Bình Yên
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleClose]);

  useEffect(() => {
    if (!isOpen) return;
    syncPrefs();
    setPhase("inhale");
    setSecondsLeft(4);
    setCycleTick(0);

    if (getSensoryPreferences().voiceGuidedBreathing) {
      speakVietnamese("Hít vào thật êm như ngửi bông hoa thơm...", {
        force: true,
        calmMode: true,
      });
    }
  }, [isOpen, syncPrefs]);

  // Chu kỳ hít thở chuẩn 4-2-4 (tổng 10 giây)
  useEffect(() => {
    if (!isOpen) return;

    const isOverload = selectedEmotion === "noise_overloaded";
    let tick = 0;
    const interval = window.setInterval(() => {
      tick = (tick + 1) % 10;
      setCycleTick(tick);

      if (tick < 4) {
        if (tick === 0) {
          if (chimeEnabled) {
            playSanctuaryPhaseChime(audioCtxRef, "inhale", isOverload);
          }
          if (voiceGuideEnabled) {
            speakVietnamese("Hít vào thật êm như ngửi bông hoa thơm...", {
              force: true,
              calmMode: true,
            });
          }
        }
        setPhase("inhale");
        setSecondsLeft(4 - tick);
        } else if (tick < 6) {
        if (tick === 4) {
          if (chimeEnabled) {
            playSanctuaryPhaseChime(audioCtxRef, "hold", isOverload);
          }
          if (voiceGuideEnabled) {
            // Pha giữ hơi dài 2 giây -> dùng câu dẫn ngắn ~1.2 giây để không bị pha Thở ra cắt ngang chữ
            speakVietnamese("Giữ hơi thật êm...", {
              force: true,
              calmMode: true,
            });
          }
        }
        setPhase("hold");
        setSecondsLeft(6 - tick);
      } else {
        if (tick === 6) {
          if (chimeEnabled) {
            playSanctuaryPhaseChime(audioCtxRef, "exhale", isOverload);
          }
          if (voiceGuideEnabled) {
            speakVietnamese("Thở ra thật khẽ như thổi cánh bồ công anh...", {
              force: true,
              calmMode: true,
            });
          }
        }
        setPhase("exhale");
        setSecondsLeft(10 - tick);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isOpen, chimeEnabled, voiceGuideEnabled, selectedEmotion]);

  const handleOpen = () => {
    emitCalmAudioPause();
    setIsOpen(true);
    recordCalmCornerVisit();
  };

  const handleSelectEmotion = (opt: EmotionOption) => {
    setSelectedEmotion(opt.level);
    recordCalmCornerVisit(opt.level);
    if (opt.level === "noise_overloaded") {
      setNightMistMode(true);
    }
    if (voiceGuideEnabled) {
      speakVietnamese(opt.helper, { force: true, calmMode: true });
    }
  };

  const activeEmotionOption = useMemo(
    () =>
      EMOTION_THERMOMETER.find((e) => e.level === selectedEmotion) ?? null,
    [selectedEmotion]
  );

  const aacBridgeHref = activeEmotionOption?.aacCardId
    ? `/kids/communication-cards?card=${activeEmotionOption.aacCardId}`
    : "/kids/communication-cards";

  const phaseTitle =
    phase === "inhale"
      ? "Hít vào thật êm như ngửi bông hoa thơm..."
      : phase === "hold"
        ? "Giữ hơi ấm áp như ôm ánh sao nhỏ..."
        : "Thở ra thật khẽ như thổi cánh bồ công anh...";

  // Tọa độ giọt sương chạy quanh vòng 3-Segment Orbital (40% - 20% - 40%)
  const orbitalAngleDeg = (cycleTick / 10) * 360 - 90;
  const orbitalRad = (orbitalAngleDeg * Math.PI) / 180;
  const dewX = 110 + 92 * Math.cos(orbitalRad);
  const dewY = 110 + 92 * Math.sin(orbitalRad);

  const isTiredAmber = selectedEmotion === "slightly_tired";
  const isDarkMist = nightMistMode || selectedEmotion === "noise_overloaded";

  return (
    <>
      {/* Nút Nổi Đám Mây Ôm Sao 3D Claymorphism */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Mở Góc Bình Yên"
        className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border-2 border-teal-200/80 border-b-[5px] border-b-emerald-800 bg-gradient-to-b from-teal-500 to-emerald-700 px-4 py-2.5 text-sm font-extrabold text-white shadow-[0_10px_25px_rgba(13,148,136,0.35)] transition-transform hover:-translate-y-0.5 active:translate-y-[3px] sm:px-5 sm:text-base ${
          reducedMotion ? "" : "animate-calm-cloud"
        }`}
      >
        <img
          src="/images/stories/calm/prop-cloud-mascot.png"
          alt=""
          className="h-8 w-8 object-contain"
          draggable={false}
        />
        <span>Góc Bình Yên</span>
      </button>

      {/* Không Gian Sương Mù Hạ Độ Chói (Low-Glare Mist Sanctuary) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Góc Bình Yên của bé"
          className={`fixed inset-0 z-50 flex items-center justify-center p-3 backdrop-blur-xl sm:p-6 ${
            isDarkMist
              ? "bg-slate-950/85"
              : isTiredAmber
                ? "bg-amber-950/70"
                : "bg-teal-950/75"
          }`}
        >
          <div
            className={`relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[32px] border-2 p-5 shadow-2xl transition-colors sm:p-7 ${
              isDarkMist
                ? "border-teal-700/60 bg-slate-900/92 text-slate-100"
                : isTiredAmber
                  ? "border-amber-200/80 bg-[#FFF8EB]/95 text-slate-800"
                  : "border-teal-200/80 bg-[#E8F6F3]/95 text-slate-800"
            }`}
          >
            {/* Ảnh nền hồ sương mù dịu mắt */}
            <img
              src="/images/stories/calm/calm-mist-sanctuary-bg.jpg"
              alt=""
              draggable={false}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
                isDarkMist ? "opacity-15" : "opacity-22"
              }`}
            />

            {/* Hạt đom đóm sương mờ trôi chậm (tôn trọng reducedMotion) */}
            {!reducedMotion &&
              MIST_FIREFLIES.map((f) => (
                <span
                  key={f.id}
                  aria-hidden="true"
                  style={{ left: f.left, top: f.top, animationDelay: f.delay }}
                  className="animate-firefly pointer-events-none absolute h-2 w-2 rounded-full bg-teal-200/70"
                />
              ))}

            {/* Chuông gió treo góc trên khi Chuông gió: Bật */}
            {chimeEnabled && (
              <img
                src="/images/stories/calm/prop-windchime.png"
                alt=""
                draggable={false}
                className={`pointer-events-none absolute left-4 top-2 z-20 hidden h-16 w-auto object-contain sm:block ${
                  reducedMotion ? "" : "animate-windchime-sway"
                }`}
              />
            )}

            <div className="relative z-10 space-y-5">
              {/* Thanh công cụ Sương Sớm / Sương Đêm + Giọng dẫn + Chuông gió + Quay lại */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="pl-0 sm:pl-14">
                  <h2 className="text-xl font-extrabold sm:text-2xl">
                    🌿 Góc Bình Yên Của Bé
                  </h2>
                  <p className="text-xs font-semibold opacity-80 sm:text-sm">
                    Nơi mọi âm thanh trở nên dịu êm và an toàn
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNightMistMode((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-2xl border border-teal-400/50 bg-white/20 px-3 py-1.5 text-xs font-extrabold backdrop-blur-sm"
                  >
                    {isDarkMist ? (
                      <>
                        <Moon className="h-3.5 w-3.5" /> Sương Đêm
                      </>
                    ) : (
                      <>
                        <Sun className="h-3.5 w-3.5" /> Sương Sớm
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !voiceGuideEnabled;
                      setVoiceGuideEnabled(next);
                      updateSensoryPreferences({ voiceGuidedBreathing: next });
                      if (!next) stopVietnameseSpeech();
                    }}
                    className="inline-flex items-center gap-1 rounded-2xl border border-teal-400/50 bg-white/20 px-3 py-1.5 text-xs font-extrabold backdrop-blur-sm"
                  >
                    {voiceGuideEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>Giọng dẫn: {voiceGuideEnabled ? "Bật" : "Tắt"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !chimeEnabled;
                      setChimeEnabled(next);
                      updateSensoryPreferences({ calmChimeEnabled: next });
                    }}
                    className="inline-flex items-center gap-1 rounded-2xl border border-teal-400/50 bg-white/20 px-3 py-1.5 text-xs font-extrabold backdrop-blur-sm"
                  >
                    {chimeEnabled ? (
                      <Bell className="h-3.5 w-3.5" />
                    ) : (
                      <BellOff className="h-3.5 w-3.5" />
                    )}
                    <span>Chuông gió: {chimeEnabled ? "Bật" : "Tắt"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1 rounded-2xl border border-teal-400/60 bg-teal-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow"
                  >
                    <X className="h-4 w-4" /> Quay lại chơi
                  </button>
                </div>
              </div>

              {/* Đồng Hồ Đóa Sen Ánh Sao 2.5D Chuẩn Nhịp 4-2-4 */}
              <div className="flex flex-col items-center rounded-[28px] border border-white/40 bg-white/25 p-5 text-center backdrop-blur-md">
                <div className="relative flex h-[220px] w-[220px] items-center justify-center">
                  {/* Vòng cung 3 pha tỷ lệ 40% - 20% - 40% */}
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox="0 0 220 220"
                  >
                    <circle
                      cx="110"
                      cy="110"
                      r="92"
                      fill="none"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="8"
                    />
                    <circle
                      cx={dewX}
                      cy={dewY}
                      r="8"
                      fill="#FDE047"
                      style={{ transition: "cx 900ms linear, cy 900ms linear" }}
                    />
                  </svg>

                  {/* Đóa Sen / Bồ Công Anh biến hình theo 3 pha */}
                  <div
                    style={{
                      transform:
                        phase === "inhale" || phase === "hold"
                          ? "scale(1.16)"
                          : "scale(0.88)",
                      transition: reducedMotion
                        ? "opacity 600ms ease"
                        : "transform 3.6s ease-in-out",
                    }}
                    className="relative flex h-36 w-36 items-center justify-center rounded-full bg-radial from-amber-200/45 via-teal-200/25 to-transparent"
                  >
                    <img
                      src={
                        phase === "exhale"
                          ? "/images/stories/calm/prop-dandelion.png"
                          : "/images/stories/calm/prop-lotus-breath.png"
                      }
                      alt="Đóa sen dẫn thở"
                      draggable={false}
                      className="h-28 w-28 object-contain drop-shadow-md"
                    />
                  </div>
                </div>

                <div className="mt-1 inline-flex items-center gap-2 rounded-full bg-white/75 px-4 py-1 text-sm font-extrabold text-teal-900">
                  <span>{phaseTitle}</span>
                  <span className="rounded-full bg-teal-600 px-2 py-0.5 text-xs text-white">
                    {secondsLeft}s
                  </span>
                </div>
              </div>

              {/* Nhiệt Kế Cảm Xúc 3D */}
              <div className="space-y-3 rounded-[26px] border border-white/40 bg-white/30 p-4 backdrop-blur-md">
                <p className="text-sm font-extrabold sm:text-base">
                  Nhiệt kế Cảm xúc: Lúc này bé đang cảm thấy thế nào?
                </p>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {EMOTION_THERMOMETER.map((opt) => {
                    const isPicked = selectedEmotion === opt.level;
                    return (
                      <button
                        key={opt.level}
                        type="button"
                        onClick={() => handleSelectEmotion(opt)}
                        className={`flex flex-col items-center rounded-2xl border-2 border-b-[5px] p-2.5 text-center transition-all ${
                          isPicked
                            ? "border-teal-500 bg-white text-slate-900 -translate-y-1 shadow-md"
                            : "border-white/70 bg-white/75 text-slate-800 hover:bg-white"
                        }`}
                      >
                        <img
                          src={opt.imgSrc}
                          alt={opt.label}
                          draggable={false}
                          className="h-14 w-14 object-contain"
                        />
                        <span className="mt-1 text-xs font-extrabold leading-tight">
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeEmotionOption && (
                  <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-white/60 bg-white/85 p-3.5 text-slate-800 sm:flex-row">
                    <div className="flex items-center gap-3">
                      {activeEmotionOption.level === "need_rest" && (
                        <img
                          src="/images/stories/calm/emo-hug.png"
                          alt=""
                          className="h-12 w-12 shrink-0 object-contain"
                        />
                      )}
                      <p className="text-sm font-bold">
                        {activeEmotionOption.helper}
                      </p>
                    </div>

                    {activeEmotionOption.helpSpeakText && (
                      <button
                        type="button"
                        onClick={() =>
                          speakVietnamese(
                            activeEmotionOption.helpSpeakText ?? "",
                            { userInitiated: true, calmMode: true }
                          )
                        }
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border-2 border-emerald-400 border-b-[4px] bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-white active:translate-y-[2px]"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Nói giúp con</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="flex justify-center pt-1">
                  <Link
                    href={aacBridgeHref}
                    onClick={handleClose}
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-sky-300 border-b-[4px] bg-white px-5 py-2.5 text-sm font-extrabold text-sky-900 shadow-sm hover:bg-sky-50 active:translate-y-[2px]"
                  >
                    <MessageSquareHeart className="h-4 w-4 text-sky-600" />
                    <span>Mở Thẻ Nói Giúp Con</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
