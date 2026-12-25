"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Gamepad2,
  Heart,
  Info,
  Link2,
  Maximize2,
  Sparkles,
  Star,
  Volume2,
  X,
} from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import {
  AAC_CARDS_DATA,
  AAC_CATEGORY_TABS,
  AAC_ROLEPLAY_SCENARIOS,
  type AacCardDef,
} from "@/data/aacCardsData";
import type { AgeMode } from "@/data/ballPassStories";
import {
  playCelebration,
  playCardFlipSoft,
  playComboFusionChord,
  playGentleNudge,
  playSuperstarFanfare,
  playWarmCalmBell,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";
import type { CommunicationCardCategory } from "@/types";

type AacMode = "DECK" | "COMBO" | "ROLEPLAY";
type ChildVoiceGender = "boy" | "girl";

const FUSION_STARS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${20 + ((i * 9) % 60)}%`,
  top: `${15 + ((i * 13) % 70)}%`,
  delay: `${(i * 45) % 450}ms`,
}));

export function AacDeckStage() {
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, setAutoVoice] = useState(true);
  const [mode, setMode] = useState<AacMode>("DECK");
  const [voiceGender, setVoiceGender] = useState<ChildVoiceGender>("boy");
  const [selectedCat, setSelectedCat] = useState<
    CommunicationCardCategory | "all"
  >("all");
  const [openTipId, setOpenTipId] = useState<string | null>(null);

  // Fullscreen Hologram Show-Card & Karaoke
  const [spotlightCard, setSpotlightCard] = useState<AacCardDef | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [karaokeWordIdx, setKaraokeWordIdx] = useState(-1);
  const [karaokeEchoPrompt, setKaraokeEchoPrompt] = useState(false);
  const [karaokeCelebrated, setKaraokeCelebrated] = useState(false);

  // 2-Card Combo Builder
  const [comboSlot1, setComboSlot1] = useState<AacCardDef | null>(
    AAC_CARDS_DATA[1]
  );
  const [comboSlot2, setComboSlot2] = useState<AacCardDef | null>(
    AAC_CARDS_DATA[6]
  );
  const [isFusing, setIsFusing] = useState(false);

  // Roleplay Mini-Game (4 lượt)
  const [rpIndex, setRpIndex] = useState(0);
  const [rpSolved, setRpSolved] = useState(false);
  const [rpWobbleId, setRpWobbleId] = useState<string | null>(null);
  const [rpFeedback, setRpFeedback] = useState("");
  const [rpCompleted, setRpCompleted] = useState(false);
  const [rpWrongCount, setRpWrongCount] = useState(0);
  const [savedStars, setSavedStars] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const karaokeTimerRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const stopSpeech = useCallback(() => {
    if (karaokeTimerRef.current !== null) {
      window.clearInterval(karaokeTimerRef.current);
      karaokeTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setKaraokeWordIdx(-1);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const cardId = params.get("card");
      if (cardId) {
        const matched = AAC_CARDS_DATA.find((c) => c.id === cardId);
        if (matched) {
          setSelectedCat(matched.category);
          setSpotlightCard(matched);
        }
      }
    }
    return () => {
      clearTimers();
      stopSpeech();
    };
  }, [clearTimers, stopSpeech]);

  const speakPhrase = useCallback(
    (
      text: string,
      options?: {
        audioId?: string;
        slowKaraoke?: boolean;
        onDone?: () => void;
      }
    ) => {
      stopSpeech();
      const slow = Boolean(options?.slowKaraoke);
      const rate = slow ? 0.76 : 0.95;
      const pitch = voiceGender === "girl" ? 1.22 : 1.12;
      const words = text.trim().split(/\s+/).filter(Boolean);

      const finish = () => {
        if (karaokeTimerRef.current !== null) {
          window.clearInterval(karaokeTimerRef.current);
          karaokeTimerRef.current = null;
        }
        setIsSpeaking(false);
        setKaraokeWordIdx(-1);
        if (slow) {
          setKaraokeEchoPrompt(true);
        }
        options?.onDone?.();
      };

      const runWebSpeech = () => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) {
          finish();
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "vi-VN";
        utter.rate = rate;
        utter.pitch = pitch;

        const voices = window.speechSynthesis.getVoices();
        const viVoice = voices.find((v) =>
          v.lang.toLowerCase().includes("vi")
        );
        if (viVoice) utter.voice = viVoice;

        setIsSpeaking(true);
        if (slow && words.length > 0) {
          let idx = 0;
          setKaraokeWordIdx(0);
          karaokeTimerRef.current = window.setInterval(() => {
            idx += 1;
            if (idx >= words.length) {
              if (karaokeTimerRef.current !== null) {
                window.clearInterval(karaokeTimerRef.current);
                karaokeTimerRef.current = null;
              }
              return;
            }
            setKaraokeWordIdx(idx);
          }, 390);
        }

        utter.onend = finish;
        utter.onerror = finish;
        window.speechSynthesis.speak(utter);
      };

      if (typeof window !== "undefined" && options?.audioId && !slow) {
        const audio = new Audio(
          `/audio/aac/${options.audioId}-${voiceGender}.mp3`
        );
        audioRef.current = audio;
        let fellBack = false;
        audio.onplay = () => setIsSpeaking(true);
        audio.onended = finish;
        audio.onerror = () => {
          if (fellBack) return;
          fellBack = true;
          audioRef.current = null;
          runWebSpeech();
        };
        audio.play().catch(() => {
          if (fellBack) return;
          fellBack = true;
          audioRef.current = null;
          runWebSpeech();
        });
      } else {
        runWebSpeech();
      }
    },
    [stopSpeech, voiceGender]
  );

  const filteredCards = useMemo(() => {
    if (selectedCat === "all") return AAC_CARDS_DATA;
    return AAC_CARDS_DATA.filter((c) => c.category === selectedCat);
  }, [selectedCat]);

  const handleTapCard = (card: AacCardDef, openLarge = false) => {
    playCardFlipSoft();
    if (openLarge) {
      playWarmCalmBell();
      setKaraokeEchoPrompt(false);
      setKaraokeCelebrated(false);
      setSpotlightCard(card);
    }
    if (autoVoice || !openLarge) {
      speakPhrase(card.spokenPhrase, { audioId: card.id });
    }
  };

  // Ghép câu đôi Magnetic Fusion
  const combinedSentence = useMemo(() => {
    if (!comboSlot1 || !comboSlot2) return "";
    return `${comboSlot1.combineClause}, ${comboSlot2.combineClause}`;
  }, [comboSlot1, comboSlot2]);

  const handleTriggerComboFusion = () => {
    if (!combinedSentence) return;
    setIsFusing(true);
    playComboFusionChord();
    const id = window.setTimeout(() => setIsFusing(false), 750);
    timersRef.current.push(id);
    speakPhrase(combinedSentence);
  };

  // Roleplay Mini-Game
  const currentScenario =
    AAC_ROLEPLAY_SCENARIOS[rpIndex] ?? AAC_ROLEPLAY_SCENARIOS[0];

  const handleRoleplayPick = (card: AacCardDef) => {
    if (rpSolved) return;
    if (currentScenario.acceptedCardIds.includes(card.id)) {
      playCelebration();
      setRpSolved(true);
      const praise = `Chính xác! "${card.spokenPhrase}"`;
      setRpFeedback(praise);
      speakPhrase(card.spokenPhrase, { audioId: card.id });
    } else {
      playGentleNudge();
      setRpWrongCount((w) => w + 1);
      setRpWobbleId(card.id);
      const id = window.setTimeout(() => setRpWobbleId(null), 400);
      timersRef.current.push(id);
      setRpFeedback(currentScenario.gentleHint);
      if (autoVoice) {
        speakPhrase(currentScenario.gentleHint);
      }
    }
  };

  const handleNextRoleplay = () => {
    setRpSolved(false);
    setRpFeedback("");
    if (rpIndex + 1 < AAC_ROLEPLAY_SCENARIOS.length) {
      const next = rpIndex + 1;
      setRpIndex(next);
      if (autoVoice) {
        speakPhrase(AAC_ROLEPLAY_SCENARIOS[next].prompt);
      }
    } else {
      playSuperstarFanfare();
      if (!savedStars) {
        setSavedStars(true);
        try {
          const child = ensureActiveChildForPlay();
          saveGameSessionAndEvents(
            {
              id: createUuid(),
              childId: child.id,
              gameType: "social_story",
              playedAt: new Date().toISOString(),
              durationSeconds: 90,
              accuracyRate: Math.max(
                70,
                Math.round(((12 - Math.min(4, rpWrongCount)) / 12) * 100)
              ),
              calmCornerVisits: 0,
              starsEarned: 3,
              summaryMetrics: {
                activityKey: "social_story",
                firstAttemptCorrectCount: Math.max(1, 4 - rpWrongCount),
                totalQuestions: 4,
              },
            },
            []
          );
        } catch {
          // Bỏ qua lỗi localStorage
        }
      }
      setRpCompleted(true);
    }
  };

  const quickCalmCards = useMemo(
    () =>
      AAC_CARDS_DATA.filter((c) =>
        ["card-01-loud", "card-05-quiet", "card-07-water"].includes(c.id)
      ),
    []
  );

  return (
    <StationShell
      title="Bảng 12 Thẻ Nói Giúp Con"
      subtitle="Bộ Thẻ Bài Tín Hiệu Tinh Tú 3D"
      ageMode={ageMode}
      onAgeModeChange={setAgeMode}
      autoVoice={autoVoice}
      onAutoVoiceToggle={() => {
        stopSpeech();
        setAutoVoice((v) => !v);
      }}
      rightSlot={
        <div className="inline-flex rounded-2xl border-2 border-sky-200 bg-sky-50 p-0.5">
          <button
            type="button"
            onClick={() => setVoiceGender("boy")}
            className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${
              voiceGender === "boy"
                ? "bg-sky-500 text-white"
                : "text-sky-800"
            }`}
          >
            👦 Bé Trai
          </button>
          <button
            type="button"
            onClick={() => setVoiceGender("girl")}
            className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${
              voiceGender === "girl"
                ? "bg-pink-500 text-white"
                : "text-pink-800"
            }`}
          >
            👧 Bé Gái
          </button>
        </div>
      }
    >
      {/* Banner + Thanh Cứu Trợ Nhanh (Quick Calm Bar) */}
      <section className="overflow-hidden rounded-[28px] border-2 border-emerald-200 border-b-[6px] bg-white/95 shadow-md">
        <div className="grid grid-cols-1 items-center gap-4 p-4 md:grid-cols-12">
          <div className="overflow-hidden rounded-2xl md:col-span-5">
            <img
              src="/images/stories/aac/aac-hub-banner.jpg"
              alt="Bảng 12 Thẻ Nói Giúp Con"
              className="aspect-video w-full object-cover select-none"
              draggable={false}
            />
          </div>
          <div className="space-y-3 md:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-800">
                💬 Cứu Trợ Nhanh 1 Chạm
              </span>
              <h2 className="mt-1 text-lg font-extrabold text-slate-800 sm:text-xl">
                Chạm thẻ để thẻ nói giúp con ngay lúc cần nhé!
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {quickCalmCards.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleTapCard(c, true)}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-emerald-300 border-b-[4px] bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-950 transition-transform active:translate-y-[2px] sm:text-sm"
                >
                  <span>{c.fallbackEmoji}</span>
                  <span>{c.title}</span>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                </button>
              ))}
            </div>

            {/* Thanh chuyển 3 chế độ */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMode("DECK")}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
                  mode === "DECK"
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                🃏 Bộ 12 Thẻ Bài
              </button>
              <button
                type="button"
                onClick={() => setMode("COMBO")}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
                  mode === "COMBO"
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                <Link2 className="h-4 w-4" /> Ghép Câu Đôi
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("ROLEPLAY");
                  setRpIndex(0);
                  setRpSolved(false);
                  setRpCompleted(false);
                  setRpWrongCount(0);
                  setRpFeedback("");
                  if (autoVoice) {
                    speakPhrase(AAC_ROLEPLAY_SCENARIOS[0].prompt);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
                  mode === "ROLEPLAY"
                    ? "border-violet-500 bg-violet-500 text-white"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                <Gamepad2 className="h-4 w-4" /> Tập Phản Xạ (4 lượt)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* CHẾ ĐỘ 1: BỘ 12 THẺ BÀI TÍN HIỆU TINH TÚ 3D                           */}
      {/* ====================================================================== */}
      {mode === "DECK" && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {AAC_CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCat(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
                  selectedCat === tab.id
                    ? "border-teal-500 bg-teal-500 text-white shadow-sm"
                    : "border-white bg-white/90 text-slate-700 hover:bg-teal-50"
                }`}
              >
                <span>{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCards.map((card) => {
              const showTip = openTipId === card.id;
              return (
                <div
                  key={card.id}
                  style={{ userSelect: "none", WebkitUserSelect: "none" }}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-[26px] border-2 border-b-[6px] bg-white p-3.5 shadow-sm transition-all hover:-translate-y-1.5 active:translate-y-[3px] ${card.accentBorder}`}
                >
                  {/* Tranh 3D lớn chiếm nửa trên thẻ — chạm thẳng để đọc */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleTapCard(card, false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleTapCard(card, false);
                      }
                    }}
                    className={`relative cursor-pointer overflow-hidden rounded-2xl ${card.accentBg}`}
                  >
                    <img
                      src={card.imageSrc}
                      alt={card.title}
                      draggable={false}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenTipId(showTip ? null : card.id);
                      }}
                      aria-label="Thông tin dành cho phụ huynh"
                      className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-slate-600 shadow backdrop-blur-sm hover:bg-white"
                    >
                      <Info className="h-4 w-4" />
                    </button>
                  </div>

                  {showTip && (
                    <p className="mt-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                      💡 {card.parentTip}
                    </p>
                  )}

                  <div className="mt-3 space-y-2">
                    <h3 className="text-base font-extrabold text-slate-800">
                      {card.title}
                    </h3>
                    <p className="text-sm font-bold leading-snug text-slate-600">
                      “{card.spokenPhrase}”
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleTapCard(card, false)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-emerald-400 border-b-[4px] bg-emerald-500 px-3 py-2 text-xs font-extrabold text-white active:translate-y-[2px] sm:text-sm"
                      >
                        <Volume2 className="h-4 w-4" /> Đọc to
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTapCard(card, true)}
                        className="inline-flex items-center gap-1 rounded-2xl border-2 border-sky-200 border-b-[4px] bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-800 active:translate-y-[2px] sm:text-sm"
                      >
                        <Maximize2 className="h-4 w-4" /> Phóng lớn
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ====================================================================== */}
      {/* CHẾ ĐỘ 2: BÀN GHÉP TÍN HIỆU ĐÔI (2-CARD COMBO BUILDER)                */}
      {/* ====================================================================== */}
      {mode === "COMBO" && (
        <section className="space-y-4 rounded-[28px] border-2 border-amber-200 border-b-[7px] bg-white/95 p-5 shadow-md">
          <div className="text-center">
            <h2 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
              🔗 Ghép Câu Đôi: Cảm Nhận + Lời Nhờ / Kết Bạn
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Chọn 1 thẻ bên trái và 1 thẻ bên phải để hợp thể thành câu nói hoàn chỉnh!
            </p>
          </div>

          {/* Khay Hợp Thể ở giữa */}
          <div className="relative overflow-hidden rounded-[26px] border-2 border-amber-300 bg-gradient-to-r from-sky-50 via-amber-50 to-emerald-50 p-4 text-center">
            {isFusing &&
              FUSION_STARS.map((s) => (
                <span
                  key={s.id}
                  style={{ left: s.left, top: s.top, animationDelay: s.delay }}
                  className="animate-comic-heart pointer-events-none absolute text-lg"
                >
                  ✨
                </span>
              ))}

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <div className="flex items-center gap-2 rounded-2xl border-2 border-sky-200 bg-white px-3 py-2">
                {comboSlot1 && (
                  <>
                    <img
                      src={comboSlot1.imageSrc}
                      alt={comboSlot1.title}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <span className="text-xs font-extrabold text-sky-900 sm:text-sm">
                      {comboSlot1.title}
                    </span>
                  </>
                )}
              </div>

              <span className="text-2xl font-extrabold text-amber-500">+</span>

              <div className="flex items-center gap-2 rounded-2xl border-2 border-emerald-200 bg-white px-3 py-2">
                {comboSlot2 && (
                  <>
                    <img
                      src={comboSlot2.imageSrc}
                      alt={comboSlot2.title}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <span className="text-xs font-extrabold text-emerald-900 sm:text-sm">
                      {comboSlot2.title}
                    </span>
                  </>
                )}
              </div>
            </div>

            <p className="mt-3 text-base font-extrabold text-slate-800 sm:text-lg">
              “{combinedSentence}”
            </p>

            <div className="mt-3 flex justify-center">
              <Kid3DButton
                variant="amber"
                label="Hợp Thể & Đọc Câu Đôi!"
                emoji="✨"
                onClick={handleTriggerComboFusion}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-sky-800">
                1. Chọn Cảm nhận của con:
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {AAC_CARDS_DATA.filter((c) => c.category === "feelings").map(
                  (c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setComboSlot1(c)}
                      className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left ${
                        comboSlot1?.id === c.id
                          ? "border-sky-500 bg-sky-50"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <img
                        src={c.imageSrc}
                        alt={c.title}
                        className="h-10 w-10 rounded-xl object-cover"
                      />
                      <span className="text-xs font-extrabold text-slate-800">
                        {c.title}
                      </span>
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-emerald-800">
                2. Chọn Lời nhờ hoặc Kết bạn:
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {AAC_CARDS_DATA.filter((c) => c.category !== "feelings").map(
                  (c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setComboSlot2(c)}
                      className={`flex items-center gap-2 rounded-2xl border-2 p-2 text-left ${
                        comboSlot2?.id === c.id
                          ? "border-emerald-500 bg-emerald-50"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <img
                        src={c.imageSrc}
                        alt={c.title}
                        className="h-10 w-10 rounded-xl object-cover"
                      />
                      <span className="text-xs font-extrabold text-slate-800">
                        {c.title}
                      </span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================== */}
      {/* CHẾ ĐỘ 3: MINI-GAME 4 TÌNH HUỐNG "THỬ TÀI RÚT THẺ TINH TÚ"           */}
      {/* ====================================================================== */}
      {mode === "ROLEPLAY" && (
        <section className="space-y-4">
          {rpCompleted ? (
            <div className="mx-auto max-w-2xl rounded-[32px] border-2 border-violet-300 border-b-[8px] bg-gradient-to-b from-violet-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-4 py-1 text-sm font-extrabold text-violet-800">
                <Sparkles className="h-4 w-4" /> Hoàn thành 4 tình huống giao tiếp!
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
                Chúc mừng Sứ Giả Tiếng Lòng! 🎉
              </h2>
              <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-amber-200 bg-white p-4">
                  <div className="flex items-center justify-center gap-1.5 text-xl font-extrabold text-amber-600">
                    <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                    +3 Ngôi Sao Ánh Sáng
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-violet-200 bg-white p-4 text-lg font-extrabold text-violet-700">
                  🏅 Huy hiệu Sứ Giả Tiếng Lòng
                </div>
              </div>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Kid3DButton
                  variant="lavender"
                  label="Chơi lại 4 tình huống!"
                  emoji="🎮"
                  onClick={() => {
                    setRpIndex(0);
                    setRpSolved(false);
                    setRpCompleted(false);
                    setRpWrongCount(0);
                    setSavedStars(false);
                  }}
                />
                <Kid3DButton
                  variant="amber"
                  label="Về Khu Vườn Tinh Tú!"
                  emoji="🌟"
                  href="/kids"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-[28px] border-2 border-violet-200 border-b-[7px] bg-white/95 p-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-800">
                  Tình huống {currentScenario.order}/4 • {currentScenario.location}
                </span>
                <span className="text-2xl">{currentScenario.emoji}</span>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-violet-50 p-4">
                <p className="flex-1 text-base font-extrabold text-slate-800">
                  {currentScenario.prompt}
                </p>
                <button
                  type="button"
                  onClick={() => speakPhrase(currentScenario.prompt)}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>

              {rpFeedback && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <p className="text-sm font-extrabold text-amber-950">
                    🐶 {rpFeedback}
                  </p>
                  {rpSolved && (
                    <Kid3DButton
                      variant="lavender"
                      label={
                        rpIndex + 1 < AAC_ROLEPLAY_SCENARIOS.length
                          ? "Tình huống tiếp!"
                          : "Nhận Huy Hiệu!"
                      }
                      emoji="➡️"
                      onClick={handleNextRoleplay}
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {AAC_CARDS_DATA.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    disabled={rpSolved}
                    onClick={() => handleRoleplayPick(card)}
                    className={`flex flex-col items-center rounded-2xl border-2 border-b-[5px] bg-white p-2.5 text-center transition-all hover:-translate-y-0.5 ${
                      rpWobbleId === card.id ? "animate-gentle-wobble" : ""
                    } ${
                      rpSolved &&
                      currentScenario.acceptedCardIds.includes(card.id)
                        ? "border-emerald-400 bg-emerald-50"
                        : "border-slate-200"
                    }`}
                  >
                    <img
                      src={card.imageSrc}
                      alt={card.title}
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                    />
                    <span className="mt-1.5 text-xs font-extrabold text-slate-800">
                      {card.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ====================================================================== */}
      {/* FULLSCREEN HOLOGRAM SHOW-CARD + SENSORY CALM AURA + KARAOKE            */}
      {/* ====================================================================== */}
      {spotlightCard && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md ${
            spotlightCard.isCalmAura
              ? "bg-sky-950/65"
              : "bg-slate-900/55"
          }`}
        >
          <div className="relative w-full max-w-xl rounded-[34px] border-4 border-white bg-gradient-to-b from-white via-sky-50/40 to-amber-50/40 p-6 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setSpotlightCard(null);
              }}
              aria-label="Đóng thẻ phóng lớn"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Sensory Calm Aura Breathing Rings */}
            {spotlightCard.isCalmAura && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-[30px]">
                <div className="h-64 w-64 rounded-full border-4 border-sky-300/40 animate-ping" />
              </div>
            )}

            <div className="relative z-10 mx-auto max-w-xs overflow-hidden rounded-[24px] border-2 border-white shadow-lg">
              <img
                src={spotlightCard.imageSrc}
                alt={spotlightCard.title}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <h3 className="relative z-10 mt-4 text-xl font-extrabold text-slate-700">
              {spotlightCard.title}
            </h3>

            {/* Câu nói cỡ lớn kèm Karaoke Highlight */}
            <p className="relative z-10 mt-2 text-2xl font-extrabold leading-relaxed text-slate-900 sm:text-3xl">
              {spotlightCard.spokenPhrase
                .split(/\s+/)
                .filter(Boolean)
                .map((word, idx) => (
                  <span
                    key={idx}
                    className={`inline-block transition-all ${
                      karaokeWordIdx === idx
                        ? "scale-110 rounded-lg bg-amber-300 px-1.5 text-amber-950 shadow-sm"
                        : ""
                    }`}
                  >
                    {word}{" "}
                  </span>
                ))}
            </p>

            <div className="relative z-10 mt-5 flex flex-wrap justify-center gap-3">
              <Kid3DButton
                variant="mint"
                label="Nói giúp con"
                emoji="🔊"
                onClick={() =>
                  speakPhrase(spotlightCard.spokenPhrase, {
                    audioId: spotlightCard.id,
                  })
                }
              />
              <Kid3DButton
                variant="amber"
                label="Tập nói theo (Karaoke)"
                emoji="🐢"
                onClick={() => {
                  setKaraokeEchoPrompt(false);
                  setKaraokeCelebrated(false);
                  speakPhrase(spotlightCard.spokenPhrase, {
                    slowKaraoke: true,
                  });
                }}
              />
            </div>

            {karaokeEchoPrompt && !karaokeCelebrated && (
              <div className="relative z-10 mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3">
                <p className="text-sm font-extrabold text-amber-900">
                  🎤 Đến lượt bé nhẩm nói theo nhé!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playCelebration();
                    setKaraokeCelebrated(true);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-amber-950"
                >
                  <Heart className="h-4 w-4 text-rose-600" /> Con đã nói theo rồi!
                </button>
              </div>
            )}

            {karaokeCelebrated && (
              <p className="relative z-10 mt-3 text-base font-extrabold text-emerald-700">
                🌟 Tuyệt vời! Bé nói rõ ràng và lễ phép lắm! 💛
              </p>
            )}
          </div>
        </div>
      )}
    </StationShell>
  );
}
