"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { InteractiveMagnifier } from "@/components/kids/InteractiveMagnifier";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import {
  EMOTION_STORIES,
  type AgeMode,
  type ClueHotspot,
  type EmotionChoice,
  type WarmActionChoice,
} from "@/data/emotionStories";
import { useKidVoiceover } from "@/hooks/useKidVoiceover";
import {
  playCelebration,
  playClueFound,
  playGentleNudge,
} from "@/lib/speech/kidSfx";
import {
  STORAGE_CHANGE_EVENT,
  createUuid,
  ensureActiveChildForPlay,
  getSensoryPreferences,
  saveGameSessionAndEvents,
  updateSensoryPreferences,
} from "@/lib/storage";
import type { ChildProfile, InteractionEvent } from "@/types";

type ComicBeat = "investigate" | "choose_emotion" | "warm_action" | "after_celebrate";

export function EmotionDetectiveStage() {
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoReadEnabled, setAutoReadEnabled] = useState<boolean>(true);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [beat, setBeat] = useState<ComicBeat>("investigate");

  const [foundHotspotIds, setFoundHotspotIds] = useState<string[]>([]);
  const [activeClueText, setActiveClueText] = useState<string | null>(null);
  const [triedEmotionIds, setTriedEmotionIds] = useState<string[]>([]);
  const [wobbleChoiceId, setWobbleChoiceId] = useState<string | null>(null);
  const [triedActionIds, setTriedActionIds] = useState<string[]>([]);
  const [mascotText, setMascotText] = useState<string>("");
  const [completedAll, setCompletedAll] = useState(false);

  const { isSpeaking, speak, stop } = useKidVoiceover();

  const sessionStartRef = useRef<number>(Date.now());
  const promptReadyTimeRef = useRef<number>(Date.now());
  const calmBaselineRef = useRef<number>(0);
  const eventsRef = useRef<InteractionEvent[]>([]);
  const firstAttemptCorrectRef = useRef<number>(0);

  useEffect(() => {
    const syncPrefs = () => {
      setAutoReadEnabled(getSensoryPreferences().autoRead);
    };
    const active = ensureActiveChildForPlay();
    setChild(active);
    setAgeMode(active.ageGroup === "5-6" ? "preschool" : "primary");
    syncPrefs();
    sessionStartRef.current = Date.now();
    calmBaselineRef.current = active.calmCornerVisits;
    window.addEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
    return () => window.removeEventListener(STORAGE_CHANGE_EVENT, syncPrefs);
  }, []);

  const handleToggleAutoReadHud = () => {
    const next = updateSensoryPreferences({ autoRead: !autoReadEnabled });
    setAutoReadEnabled(next.autoRead);
    if (!next.autoRead) {
      stop();
    }
  };

  const currentScene = EMOTION_STORIES[sceneIndex];

  // Khi vào mỗi tình huống mới -> Cún tự động dẫn chuyện mở màn
  useEffect(() => {
    if (!currentScene || completedAll) return;
    setBeat("investigate");
    setFoundHotspotIds([]);
    setActiveClueText(null);
    setTriedEmotionIds([]);
    setTriedActionIds([]);
    setWobbleChoiceId(null);
    setMascotText(currentScene.voiceover.introText);

    promptReadyTimeRef.current = Date.now();
    speak(currentScene.voiceover.introText, {
      pitch: 1.08,
      onEnd: () => {
        promptReadyTimeRef.current = Date.now();
      },
    });
  }, [currentScene, completedAll, speak]);

  const visibleEmotionChoices = useMemo(() => {
    if (!currentScene) return [];
    return ageMode === "preschool"
      ? currentScene.emotionChoices.filter((c) => c.showInPreschool)
      : currentScene.emotionChoices;
  }, [currentScene, ageMode]);

  const visibleWarmActions = useMemo(() => {
    if (!currentScene) return [];
    if (ageMode === "preschool") {
      return currentScene.warmActions.slice(0, 2);
    }
    return currentScene.warmActions;
  }, [currentScene, ageMode]);

  const requiredCluesForUnlock = ageMode === "preschool" ? 1 : 2;

  const triggerWobble = (id: string) => {
    setWobbleChoiceId(id);
    window.setTimeout(() => {
      setWobbleChoiceId((prev) => (prev === id ? null : prev));
    }, 400);
  };

  const handleHotspotFound = (hotspot: ClueHotspot) => {
    if (!currentScene || beat !== "investigate") return;
    const already = foundHotspotIds.includes(hotspot.id);
    const updated = already
      ? foundHotspotIds
      : [...foundHotspotIds, hotspot.id];

    if (!already) {
      playClueFound();
      setFoundHotspotIds(updated);
    }

    setActiveClueText(hotspot.clueText);
    setMascotText(`Tuyệt quá! ${hotspot.clueText}`);

    const unlockedCount = updated.length;
    const willUnlockChoices = unlockedCount >= requiredCluesForUnlock;

    speak(hotspot.clueText, {
      force: true,
      pitch: 1.08,
      onEnd: () => {
        if (willUnlockChoices) {
          promptReadyTimeRef.current = Date.now();
        }
      },
    });

    if (willUnlockChoices) {
      window.setTimeout(() => {
        setBeat((prev) => (prev === "investigate" ? "choose_emotion" : prev));
      }, 550);
    }
  };

  const handleSelectEmotion = (choice: EmotionChoice) => {
    if (!child || !currentScene || beat !== "choose_emotion") return;

    const responseTimeMs = Math.max(
      250,
      Date.now() - promptReadyTimeRef.current
    );
    const isFirstTry = triedEmotionIds.length === 0;

    eventsRef.current.push({
      id: createUuid(),
      sessionId: "pending",
      childId: child.id,
      stepIndex: sceneIndex,
      eventType: "emotion_detective_comic",
      responseTimeMs,
      isAppropriate: choice.isCorrect,
      isFirstAttempt: isFirstTry,
      metadata: {
        sceneId: currentScene.id,
        choiceId: choice.id,
        ageMode,
      },
    });

    if (choice.isCorrect) {
      if (isFirstTry) {
        firstAttemptCorrectRef.current += 1;
      }
      playClueFound();
      const praise = `Chính xác rồi! Bạn ấy đang cảm thấy ${choice.label}. Bây giờ bé chọn một món quà sẻ chia ấm áp tặng bạn nhé!`;
      setMascotText(praise);
      setBeat("warm_action");
      speak(praise, { force: true, pitch: 1.08 });
    } else {
      playGentleNudge();
      triggerWobble(choice.id);
      if (!triedEmotionIds.includes(choice.id)) {
        setTriedEmotionIds((prev) => [...prev, choice.id]);
      }
      const hint =
        choice.gentleHint ??
        "Mình cùng quan sát lại ánh mắt và khuôn miệng của bạn ấy thêm một chút nhé!";
      setMascotText(hint);
      speak(hint, {
        force: true,
        pitch: 1.06,
        onEnd: () => {
          promptReadyTimeRef.current = Date.now();
        },
      });
    }
  };

  const handleSelectWarmAction = (action: WarmActionChoice) => {
    if (!currentScene || beat !== "warm_action") return;

    if (action.isWarm) {
      playCelebration();
      setBeat("after_celebrate");
      setMascotText(currentScene.voiceover.characterThankYou);
      speak(currentScene.voiceover.characterThankYou, {
        force: true,
        pitch: currentScene.voiceover.characterPitch ?? 1.05,
      });
    } else {
      playGentleNudge();
      triggerWobble(action.id);
      if (!triedActionIds.includes(action.id)) {
        setTriedActionIds((prev) => [...prev, action.id]);
      }
      const hint =
        action.gentleHint ??
        "Mình chọn một hành động nhẹ nhàng và ấm áp hơn cho bạn nhé!";
      setMascotText(hint);
      speak(hint, { force: true, pitch: 1.06 });
    }
  };

  const handleNextScene = () => {
    stop();
    if (sceneIndex + 1 < EMOTION_STORIES.length) {
      setSceneIndex((prev) => prev + 1);
      return;
    }

    // Hoàn thành trọn vẹn 5 tình huống -> Lưu phiên chơi & cộng +5 Sao Ánh Sáng vào localStorage
    if (child) {
      const latestChild = ensureActiveChildForPlay();
      const sessionId = createUuid();
      const finalizedEvents = eventsRef.current.map((e) => ({
        ...e,
        sessionId,
      }));
      const avgMs =
        finalizedEvents.length > 0
          ? finalizedEvents.reduce((s, e) => s + e.responseTimeMs, 0) /
            finalizedEvents.length
          : 2500;
      const accuracyRate = Math.round(
        (firstAttemptCorrectRef.current / EMOTION_STORIES.length) * 100
      );

      saveGameSessionAndEvents(
        {
          id: sessionId,
          childId: child.id,
          gameType: "emotion_detective",
          durationSeconds: Math.max(
            15,
            Math.round((Date.now() - sessionStartRef.current) / 1000)
          ),
          accuracyRate,
          calmCornerVisits: Math.max(
            0,
            latestChild.calmCornerVisits - calmBaselineRef.current
          ),
          starsEarned: 3,
          summaryMetrics: {
            activityKey: "emotion_detective",
            firstAttemptCorrectCount: firstAttemptCorrectRef.current,
            totalQuestions: EMOTION_STORIES.length,
            averageResponseTimeSec: Number((avgMs / 1000).toFixed(1)),
          },
          playedAt: new Date().toISOString(),
        },
        finalizedEvents
      );
      setChild(ensureActiveChildForPlay());
    }

    playCelebration();
    setCompletedAll(true);
    speak(
      "Hoan hô Thám Tử Tinh Mắt nhí! Con đã hoàn thành cả 5 câu chuyện cảm xúc và nhận được 3 Ngôi Sao Ánh Sáng cùng Huy hiệu Thám Tử Tinh Mắt!",
      { force: true, pitch: 1.08 }
    );
  };

  const handleReplay = () => {
    stop();
    eventsRef.current = [];
    firstAttemptCorrectRef.current = 0;
    sessionStartRef.current = Date.now();
    setSceneIndex(0);
    setCompletedAll(false);
  };

  if (!child || !currentScene) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center text-lg font-bold text-slate-600">
        Đang mở Sân khấu Thám Tử Cảm Xúc cho bé...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ====================================================================
          1. TOP HUD: NÚT VỀ /KIDS + THANH 5 DẤU CHÂN/NGÔI SAO + GẠT ĐỘ TUỔI
         ==================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-sky-200 bg-white/90 p-3.5 shadow-xs backdrop-blur-sm">
        <Link
          href="/kids"
          onClick={() => stop()}
          className="inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 border-sky-200 border-b-4 border-b-sky-300 bg-sky-50 px-4 py-2 text-base font-extrabold text-sky-900 transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Về Khu Vườn</span>
        </Link>

        {/* Thanh tiến trình 5 dấu chân / ngôi sao phát sáng */}
        <div
          aria-label="Tiến trình 5 tình huống Thám Tử Cảm Xúc"
          className="flex items-center gap-2"
        >
          {EMOTION_STORIES.map((st, idx) => {
            const isDone = completedAll || idx < sceneIndex || (idx === sceneIndex && beat === "after_celebrate");
            const isCurrent = !completedAll && idx === sceneIndex;
            return (
              <div
                key={st.id}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-base font-extrabold transition-all ${
                  isDone
                    ? "border-amber-400 bg-amber-100 text-amber-600 shadow-2xs"
                    : isCurrent
                      ? "scale-110 border-sky-400 bg-sky-100 text-sky-800 ring-4 ring-sky-200/70"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {isDone ? "⭐" : "🐾"}
              </div>
            );
          })}
        </div>

        {/* Nút bật/tắt tự động đọc 🔊 & gạt nhanh 2 chế độ tuổi */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAutoReadHud}
            aria-pressed={autoReadEnabled}
            title={
              autoReadEnabled
                ? "Tự động đọc đang Bật — Chạm để Tắt"
                : "Tự động đọc đang Tắt — Chạm để Bật"
            }
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
              autoReadEnabled
                ? "border-amber-300 bg-amber-50 text-amber-900 shadow-2xs"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {autoReadEnabled ? (
              <Volume2 className="h-4 w-4 text-amber-600" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" />
            )}
            <span>{autoReadEnabled ? "Tự đọc" : "Tắt đọc"}</span>
          </button>

          <div
            role="group"
            aria-label="Chọn chế độ độ tuổi"
            className="inline-flex rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-1"
          >
            <button
              type="button"
              onClick={() => setAgeMode("preschool")}
              className={`min-h-10 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                ageMode === "preschool"
                  ? "bg-white text-sky-900 shadow-2xs ring-1 ring-sky-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Mầm non (3–5t)
            </button>
            <button
              type="button"
              onClick={() => setAgeMode("primary")}
              className={`min-h-10 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                ageMode === "primary"
                  ? "bg-white text-sky-900 shadow-2xs ring-1 ring-sky-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Tiểu học (6–10t)
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          MÀN HÌNH CHÚC MỪNG HOÀN THÀNH CẢ 5 TÌNH HUỐNG
         ==================================================================== */}
      {completedAll ? (
        <section className="animate-hero-spring space-y-6 rounded-[32px] border-4 border-amber-300 bg-gradient-to-b from-[#FFFBEB] via-white to-[#F0FDFA] p-8 text-center shadow-md">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-amber-100 text-amber-500 shadow-sm">
            <Award className="h-14 w-14" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100 px-4 py-1 text-sm font-extrabold text-amber-900">
            <Star className="h-4 w-4 fill-amber-500 text-amber-600" />
            <span>Huy hiệu Thám Tử Tinh Mắt • +3 Ngôi Sao Ánh Sáng</span>
          </div>

          <h1 className="text-3xl font-black text-slate-800">
            Hoan hô {child.nickname}! Con đã giải mã trọn vẹn 5 câu chuyện!
          </h1>
          <p className="mx-auto max-w-xl text-lg font-medium leading-relaxed text-slate-600">
            Con đã biết dùng Kính lúp quan sát ánh mắt, khuôn miệng bạn bè và
            chọn những món quà sẻ chia thật ấm áp. Hiện tại con đang có{" "}
            <strong className="text-amber-700">{child.lightStars} Sao vàng</strong>!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Kid3DButton
              variant="mint"
              label="Ghé Vườn Sao tưới hoa"
              emoji="🌱"
              href="/kids/star-garden"
            />
            <Kid3DButton
              variant="sky"
              label="Chơi thêm lượt nữa"
              icon={<RotateCcw className="h-5 w-5" />}
              onClick={handleReplay}
            />
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {/* ==================================================================
              2. KHUNG TRANH COMIC 16:9 + KÍNH LÚP 3D TƯƠNG TÁC
             ================================================================== */}
          <InteractiveMagnifier
            scene={currentScene}
            ageMode={ageMode}
            isAfterPhase={beat === "after_celebrate"}
            foundHotspotIds={foundHotspotIds}
            activeClueText={activeClueText}
            onHotspotFound={handleHotspotFound}
          />

          {/* ==================================================================
              3. KHUNG MASCOT CHÚ CÚN DẪN CHUYỆN & BONG BÓNG THOẠI + NÚT LOA 3D
             ================================================================== */}
          <div className="flex flex-col items-center gap-4 rounded-[28px] border-2 border-sky-200 border-b-[6px] border-b-sky-300 bg-white p-4 shadow-xs sm:flex-row sm:p-5">
            <div
              className={`relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-sky-100 bg-sky-50 ${
                isSpeaking ? "animate-bounce-soft" : ""
              }`}
            >
              <img
                src="/images/kids/mascot-hero.png"
                alt="Chú Cún Thám Tử dẫn chuyện"
                className="h-full w-full rounded-2xl object-cover"
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-sky-100 px-3 py-0.5 text-xs font-extrabold text-sky-800">
                  {beat === "after_celebrate"
                    ? "💬 Lời cảm ơn của bạn nhỏ"
                    : "🐾 Chú Cún Thám Tử gợi ý"}
                </span>
                {beat === "investigate" && (
                  <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-800">
                    Manh mối: {foundHotspotIds.length}/{requiredCluesForUnlock}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-lg font-bold leading-relaxed text-slate-800 sm:text-xl">
                “{mascotText}”
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                speak(mascotText, {
                  userInitiated: true,
                  pitch:
                    beat === "after_celebrate"
                      ? currentScene.voiceover.characterPitch ?? 1.05
                      : 1.08,
                })
              }
              aria-label="Nghe lại lời dẫn"
              className={`inline-flex min-h-[52px] shrink-0 cursor-pointer items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-base font-extrabold transition-all active:translate-y-1 ${
                isSpeaking
                  ? "border-amber-400 bg-amber-100 text-amber-900 shadow-[0_4px_0_#D97706]"
                  : "border-amber-300 bg-amber-50 text-amber-800 shadow-[0_4px_0_#F59E0B] hover:-translate-y-0.5"
              }`}
            >
              <Volume2 className="h-5 w-5" />
              <span>Nghe lại</span>
            </button>
          </div>

          {/* ==================================================================
              4. CƠ CHẾ 3 NHỊP TƯƠNG TÁC KHÔNG PHẠT LỖI
             ================================================================== */}
          {beat === "investigate" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-dashed border-sky-300 bg-sky-50/75 p-4">
              <p className="text-base font-bold text-sky-900">
                {ageMode === "preschool"
                  ? "👉 Bé hãy chạm vào vòng tròn phát sáng trên mặt bạn ấy nhé!"
                  : `👉 Bé kéo Kính lúp soi ${requiredCluesForUnlock} vòng tròn sáng (Ánh mắt & Miệng) để mở khóa câu hỏi!`}
              </p>
              <button
                type="button"
                onClick={() => setBeat("choose_emotion")}
                className="min-h-11 cursor-pointer rounded-2xl border border-sky-300 bg-white px-4 py-2 text-sm font-extrabold text-sky-700 hover:bg-sky-100"
              >
                Mở thẻ cảm xúc ngay →
              </button>
            </div>
          )}

          {beat === "choose_emotion" && (
            <section
              aria-label="Chọn cảm xúc của nhân vật"
              className="animate-card-stagger space-y-4 rounded-[28px] border-2 border-sky-200 bg-white p-5 shadow-xs sm:p-6"
            >
              <h2 className="text-xl font-black text-slate-800">
                Theo con, bạn ấy đang cảm thấy thế nào?
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleEmotionChoices.map((choice) => {
                  const wasTried = triedEmotionIds.includes(choice.id);
                  const isWobbling = wobbleChoiceId === choice.id;

                  return (
                    <div
                      key={choice.id}
                      style={
                        {
                          "--card-lip": "#0284C7",
                        } as CSSProperties
                      }
                      className={`flex items-center gap-3 rounded-[24px] border-2 p-3 transition-all ${
                        isWobbling ? "animate-gentle-wobble" : ""
                      } ${
                        wasTried
                          ? "border-slate-200 bg-slate-50 opacity-55"
                          : "border-sky-200 border-b-[6px] border-b-sky-300 bg-gradient-to-b from-white to-sky-50/70 hover:-translate-y-1"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={wasTried}
                        onClick={() => handleSelectEmotion(choice)}
                        className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 text-left focus-visible:outline-none"
                      >
                        <span
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-2xs"
                          role="img"
                          aria-hidden="true"
                        >
                          {choice.emoji}
                        </span>
                        <span className="text-lg font-extrabold text-slate-800">
                          {choice.label}
                        </span>
                      </button>

                      {/* Nút loa nhỏ trên từng thẻ cảm xúc */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speak(choice.label, { userInitiated: true, pitch: 1.08 });
                        }}
                        aria-label={`Nghe đọc cảm xúc ${choice.label}`}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {beat === "warm_action" && (
            <section
              aria-label="Chọn món quà sẻ chia ấm áp"
              className="animate-card-stagger space-y-4 rounded-[28px] border-2 border-teal-200 bg-gradient-to-b from-white to-teal-50/50 p-5 shadow-xs sm:p-6"
            >
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Đã đoán đúng: {currentScene.targetEmotion}
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-800">
                Con chọn món quà sẻ chia nào để tặng bạn nhé?
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleWarmActions.map((action) => {
                  const wasTried = triedActionIds.includes(action.id);
                  const isWobbling = wobbleChoiceId === action.id;

                  return (
                    <div
                      key={action.id}
                      className={`flex items-center gap-3 rounded-[24px] border-2 p-3 transition-all ${
                        isWobbling ? "animate-gentle-wobble" : ""
                      } ${
                        wasTried
                          ? "border-slate-200 bg-slate-50 opacity-55"
                          : "border-teal-200 border-b-[6px] border-b-teal-400 bg-white hover:-translate-y-1"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={wasTried}
                        onClick={() => handleSelectWarmAction(action)}
                        className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <span
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-3xl"
                          role="img"
                          aria-hidden="true"
                        >
                          {action.emoji}
                        </span>
                        <span className="text-base font-extrabold leading-snug text-slate-800">
                          {action.label}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speak(action.label, { userInitiated: true, pitch: 1.08 });
                        }}
                        aria-label={`Nghe đọc hành động ${action.label}`}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {beat === "after_celebrate" && (
            <div className="animate-card-stagger flex flex-col items-center justify-between gap-4 rounded-[28px] border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-5 shadow-xs sm:flex-row">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
                  💖
                </span>
                <div>
                  <p className="text-lg font-black text-emerald-900">
                    Tuyệt vời quá {child.nickname}! Bạn nhỏ vui lên rồi kìa!
                  </p>
                  <p className="text-sm font-semibold text-emerald-700">
                    Nhấn nút bên cạnh để sang tình huống tiếp theo nhé.
                  </p>
                </div>
              </div>

              <Kid3DButton
                variant="emerald"
                label={
                  sceneIndex + 1 < EMOTION_STORIES.length
                    ? "Tình huống tiếp theo!"
                    : "Nhận +3 Sao Ánh Sáng!"
                }
                icon={
                  sceneIndex + 1 < EMOTION_STORIES.length ? (
                    <ArrowRight className="h-5 w-5" />
                  ) : (
                    <Sparkles className="h-5 w-5" />
                  )
                }
                onClick={handleNextScene}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
