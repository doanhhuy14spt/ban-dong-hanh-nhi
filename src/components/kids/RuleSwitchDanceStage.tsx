"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles, Star, Volume2 } from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import type { AgeMode } from "@/data/ballPassStories";
import {
  useKidVoiceover,
  useSyncedAutoVoice,
} from "@/hooks/useKidVoiceover";
import {
  playCelebration,
  playClueFound,
  playGentleNudge,
  playPrismReveal,
  playSuperstarFanfare,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";
import type { ChildProfile, InteractionEvent } from "@/types";

interface SortTrial {
  stepIndex: number; // 0..7
  stage: "color" | "shape";
  itemLabel: string;
  itemImg: string;
  itemEmoji: string;
  colorKey: "blue" | "amber";
  shapeKey: "star" | "nature";
}

interface GazeTrial {
  stepIndex: number; // 8..10
  targetCorner: "top_left" | "top_right" | "bottom_left" | "bottom_right";
  gazeArrow: string;
  gazeHint: string;
}

const SORT_TRIALS: SortTrial[] = [
  // Chặng 1: Phân loại theo MÀU SẮC (0..3)
  {
    stepIndex: 0,
    stage: "color",
    itemLabel: "Ngôi sao Xanh",
    itemImg: "/images/stories/dance/item-star-blue.png",
    itemEmoji: "⭐",
    colorKey: "blue",
    shapeKey: "star",
  },
  {
    stepIndex: 1,
    stage: "color",
    itemLabel: "Chiếc lá Xanh",
    itemImg: "/images/stories/dance/item-leaf-blue.png",
    itemEmoji: "🍃",
    colorKey: "blue",
    shapeKey: "nature",
  },
  {
    stepIndex: 2,
    stage: "color",
    itemLabel: "Quả táo Vàng",
    itemImg: "/images/stories/dance/item-apple-gold.png",
    itemEmoji: "🍏",
    colorKey: "amber",
    shapeKey: "nature",
  },
  {
    stepIndex: 3,
    stage: "color",
    itemLabel: "Ngôi sao Vàng",
    itemImg: "/images/stories/dance/item-star-gold.png",
    itemEmoji: "🌟",
    colorKey: "amber",
    shapeKey: "star",
  },
  // Chặng 2: Đổi sang luật HÌNH DẠNG (4..7)
  {
    stepIndex: 4,
    stage: "shape",
    itemLabel: "Ngôi sao Vàng",
    itemImg: "/images/stories/dance/item-star-gold.png",
    itemEmoji: "🌟",
    colorKey: "amber",
    shapeKey: "star",
  },
  {
    stepIndex: 5,
    stage: "shape",
    itemLabel: "Chiếc lá Xanh",
    itemImg: "/images/stories/dance/item-leaf-blue.png",
    itemEmoji: "🍃",
    colorKey: "blue",
    shapeKey: "nature",
  },
  {
    stepIndex: 6,
    stage: "shape",
    itemLabel: "Ngôi sao Xanh",
    itemImg: "/images/stories/dance/item-star-blue.png",
    itemEmoji: "⭐",
    colorKey: "blue",
    shapeKey: "star",
  },
  {
    stepIndex: 7,
    stage: "shape",
    itemLabel: "Quả táo Vàng",
    itemImg: "/images/stories/dance/item-apple-gold.png",
    itemEmoji: "🍏",
    colorKey: "amber",
    shapeKey: "nature",
  },
];

const GAZE_TOYS: Array<{
  corner: GazeTrial["targetCorner"];
  label: string;
  imgSrc: string;
  emoji: string;
  posClass: string;
}> = [
  {
    corner: "top_left",
    label: "Chú Khủng Long Nhỏ",
    imgSrc: "/images/stories/dance/toy-dino.png",
    emoji: "🦕",
    posClass: "left-[12%] top-[16%]",
  },
  {
    corner: "top_right",
    label: "Đoàn Tàu Gỗ",
    imgSrc: "/images/stories/dance/toy-train.png",
    emoji: "🚂",
    posClass: "right-[12%] top-[16%]",
  },
  {
    corner: "bottom_left",
    label: "Quả Bóng Ngôi Sao",
    imgSrc: "/images/stories/dance/toy-ball.png",
    emoji: "⚽",
    posClass: "left-[10%] bottom-[12%]",
  },
  {
    corner: "bottom_right",
    label: "Bạn Mèo Bông",
    imgSrc: "/images/stories/dance/toy-cat.png",
    emoji: "🐱",
    posClass: "right-[10%] bottom-[12%]",
  },
];

const GAZE_TRIALS: GazeTrial[] = [
  {
    stepIndex: 8,
    targetCorner: "top_right",
    gazeArrow: "↗️",
    gazeHint: "Đôi mắt Bạn Thỏ đang nghiêng hướng lên góc trên bên phải!",
  },
  {
    stepIndex: 9,
    targetCorner: "bottom_left",
    gazeArrow: "↙️",
    gazeHint: "Đôi mắt Bạn Thỏ đang chăm chú nhìn xuống góc dưới bên trái kìa!",
  },
  {
    stepIndex: 10,
    targetCorner: "top_left",
    gazeArrow: "↖️",
    gazeHint: "Ánh mắt Bạn Thỏ hướng thẳng về góc trên bên trái đấy!",
  },
];

const RULE_SWITCH_ANNOUNCEMENT =
  "Tách tách! DJ Gấu đổi luật rồi nhé! Mình không xếp theo màu nữa, mình xếp theo HÌNH DẠNG nào!";

export function RuleSwitchDanceStage() {
  const TOTAL_STEPS = 11;
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [child, setChild] = useState<ChildProfile | null>(null);

  const [stepIndex, setStepIndex] = useState(0);
  const [showSwitchBanner, setShowSwitchBanner] = useState(false);
  const [showRabbitIntro, setShowRabbitIntro] = useState(false);
  const [firstTryFailed, setFirstTryFailed] = useState(false);
  const [stepSolved, setStepSolved] = useState(false);
  const [wobbleTarget, setWobbleTarget] = useState<string | null>(null);
  const [mascotText, setMascotText] = useState(
    "Chào bé! Cùng DJ Gấu xếp đồ vật vào đúng giỏ theo MÀU SẮC nhé!"
  );
  const [completed, setCompleted] = useState(false);

  const sessionStartRef = useRef<number>(Date.now());
  const readyTimeRef = useRef<number>(Date.now());
  const calmBaselineRef = useRef<number>(0);
  const eventsRef = useRef<InteractionEvent[]>([]);
  const totalFirstTryCorrectRef = useRef<number>(0);
  const postSwitchFirstTryCorrectRef = useRef<number>(0);
  const postSwitchOldRuleErrorsRef = useRef<number>(0);
  const jointAttentionCorrectRef = useRef<number>(0);

  const { isSpeaking, speak, stop } = useKidVoiceover();

  useEffect(() => {
    const active = ensureActiveChildForPlay();
    setChild(active);
    sessionStartRef.current = Date.now();
    calmBaselineRef.current = active.calmCornerVisits;
    readyTimeRef.current = Date.now();
    if (autoVoice) {
      speak("Chào bé! Cùng DJ Gấu xếp đồ vật vào đúng giỏ theo MÀU SẮC nhé!", {
        pitch: 1.08,
        rate: 0.94,
      });
    }
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentSortTrial = stepIndex < 8 ? SORT_TRIALS[stepIndex] : null;
  const currentGazeTrial =
    stepIndex >= 8 ? GAZE_TRIALS[stepIndex - 8] ?? null : null;

  const triggerWobble = (key: string) => {
    setWobbleTarget(key);
    window.setTimeout(() => setWobbleTarget(null), 400);
  };

  const handleSortPick = (bin: "left" | "right") => {
    if (!currentSortTrial || stepSolved || showSwitchBanner) return;

    const responseMs = Math.max(250, Date.now() - readyTimeRef.current);
    const isColorStage = currentSortTrial.stage === "color";

    // Left = Xanh (color) hoặc Ngôi sao (shape)
    // Right = Vàng (color) hoặc Cây/Quả (shape)
    const isCorrect = isColorStage
      ? (bin === "left" && currentSortTrial.colorKey === "blue") ||
        (bin === "right" && currentSortTrial.colorKey === "amber")
      : (bin === "left" && currentSortTrial.shapeKey === "star") ||
        (bin === "right" && currentSortTrial.shapeKey === "nature");

    const isOldColorRulePick =
      !isColorStage &&
      ((bin === "left" && currentSortTrial.colorKey === "blue") ||
        (bin === "right" && currentSortTrial.colorKey === "amber"));

    eventsRef.current.push({
      id: createUuid(),
      sessionId: "",
      childId: child?.id ?? "",
      stepIndex,
      eventType: isColorStage ? "rule_color" : "rule_shape",
      isAppropriate: isCorrect,
      isFirstAttempt: !firstTryFailed,
      isPostSwitchTrial: !isColorStage,
      isPostSwitchError: isOldColorRulePick && !isCorrect,
      responseTimeMs: responseMs,
      metadata: {
        item: currentSortTrial.itemLabel,
        bin,
        isOldRuleError: isOldColorRulePick && !isCorrect,
      },
    });

    if (isCorrect) {
      playClueFound();
      setStepSolved(true);
      if (!firstTryFailed) {
        totalFirstTryCorrectRef.current += 1;
        if (stepIndex >= 4 && stepIndex <= 6) {
          postSwitchFirstTryCorrectRef.current += 1;
        }
      }
      const praise = isColorStage
        ? `Hoan hô! ${currentSortTrial.itemLabel} đã vào đúng giỏ màu!`
        : `Tuyệt vời! ${currentSortTrial.itemLabel} đã vào đúng hộp hình dạng!`;
      setMascotText(praise);
      if (autoVoice) {
        speak(praise, { pitch: 1.1, rate: 0.94, force: true });
      }
    } else {
      playGentleNudge();
      triggerWobble(bin);
      if (!firstTryFailed && !isColorStage && isOldColorRulePick) {
        postSwitchOldRuleErrorsRef.current += 1;
      }
      setFirstTryFailed(true);
      const hint = isColorStage
        ? `Nhìn kỹ màu của ${currentSortTrial.itemLabel} một chút rồi chọn lại nhé!`
        : "Nhớ nhé: mình đã đổi sang luật HÌNH DẠNG rồi! Tìm hộp có hình giống vậy nè!";
      setMascotText(hint);
      if (autoVoice) {
        speak(hint, { pitch: 1.06, rate: 0.94, force: true });
      }
    }
  };

  const handleGazePick = (corner: GazeTrial["targetCorner"]) => {
    if (!currentGazeTrial || stepSolved || showRabbitIntro) return;

    const responseMs = Math.max(250, Date.now() - readyTimeRef.current);
    const isCorrect = corner === currentGazeTrial.targetCorner;

    eventsRef.current.push({
      id: createUuid(),
      sessionId: "",
      childId: child?.id ?? "",
      stepIndex,
      eventType: "joint_attention_gaze",
      isAppropriate: isCorrect,
      isFirstAttempt: !firstTryFailed,
      responseTimeMs: responseMs,
      metadata: { targetCorner: currentGazeTrial.targetCorner, picked: corner },
    });

    if (isCorrect) {
      playCelebration();
      setStepSolved(true);
      if (!firstTryFailed) {
        totalFirstTryCorrectRef.current += 1;
        jointAttentionCorrectRef.current += 1;
      }
      const toy = GAZE_TOYS.find((t) => t.corner === corner);
      const praise = `Chính xác! Bạn Thỏ đang muốn chơi cùng ${toy?.label ?? "món đồ chơi"} đó!`;
      setMascotText(praise);
      if (autoVoice) {
        speak(praise, { pitch: 1.1, rate: 0.94, force: true });
      }
    } else {
      playGentleNudge();
      triggerWobble(corner);
      setFirstTryFailed(true);
      setMascotText(currentGazeTrial.gazeHint);
      if (autoVoice) {
        speak(currentGazeTrial.gazeHint, { pitch: 1.06, rate: 0.94, force: true });
      }
    }
  };

  const handleNextStep = () => {
    const nextIdx = stepIndex + 1;
    setStepSolved(false);
    setFirstTryFailed(false);

    if (nextIdx === 4) {
      setStepIndex(4);
      setShowSwitchBanner(true);
      playPrismReveal();
      setMascotText(RULE_SWITCH_ANNOUNCEMENT);
      if (autoVoice) {
        speak(RULE_SWITCH_ANNOUNCEMENT, { pitch: 1.12, rate: 0.92, force: true });
      }
      return;
    }

    if (nextIdx === 8) {
      setStepIndex(8);
      setShowRabbitIntro(true);
      playPrismReveal();
      const intro =
        "Giờ thì cùng nhìn theo ánh mắt của Bạn Thỏ Trắng để tìm món đồ chơi bạn ấy thích nhé!";
      setMascotText(intro);
      if (autoVoice) {
        speak(intro, { pitch: 1.1, rate: 0.92, force: true });
      }
      return;
    }

    if (nextIdx < TOTAL_STEPS) {
      setStepIndex(nextIdx);
      readyTimeRef.current = Date.now();
      return;
    }

    // Hoàn thành cả 11 lượt!
    playSuperstarFanfare();
    if (child) {
      const latestChild = ensureActiveChildForPlay();
      const sessionId = createUuid();
      const finalizedEvents = eventsRef.current.map((e) => ({ ...e, sessionId }));
      const accuracyRate = Math.round(
        (totalFirstTryCorrectRef.current / TOTAL_STEPS) * 100
      );

      saveGameSessionAndEvents(
        {
          id: sessionId,
          childId: child.id,
          gameType: "rule_switch",
          playedAt: new Date().toISOString(),
          durationSeconds: Math.max(
            20,
            Math.round((Date.now() - sessionStartRef.current) / 1000)
          ),
          accuracyRate,
          calmCornerVisits: Math.max(
            0,
            latestChild.calmCornerVisits - calmBaselineRef.current
          ),
          starsEarned: 3,
          summaryMetrics: {
            activityKey: "rule_switch",
            firstAttemptCorrectCount: totalFirstTryCorrectRef.current,
            totalQuestions: TOTAL_STEPS,
            postSwitchCorrectCount: postSwitchFirstTryCorrectRef.current,
            postSwitchTotalCount: 3,
            postSwitchOldRuleErrorRate: Math.round(
              (postSwitchOldRuleErrorsRef.current / 3) * 100
            ),
            jointAttentionCorrectCount: jointAttentionCorrectRef.current,
          },
        },
        finalizedEvents
      );
    }
    setCompleted(true);
  };

  if (completed) {
    return (
      <StationShell
        title="Vũ Điệu Đổi Luật Vui Vẻ"
        subtitle="Chặng 6 • Hoàn thành xuất sắc"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="mx-auto max-w-2xl rounded-[32px] border-2 border-violet-300 border-b-[8px] bg-gradient-to-b from-violet-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
          <img
            src="/images/stories/dance/bunny-gifts.png"
            alt="Bạn Thỏ Trắng chúc mừng"
            className="mx-auto h-28 w-auto object-contain animate-bounce-soft"
          />
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-4 py-1 text-sm font-extrabold text-violet-800">
            <Sparkles className="h-4 w-4" /> Hoàn thành 11 điệu nhảy linh hoạt!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Vũ Công Linh Hoạt! 🎉
          </h2>
          <p className="mt-2 text-base font-semibold text-slate-600">
            Bé đã đổi luật thật nhanh cùng DJ Gấu và đọc hiểu ánh mắt Bạn Thỏ Trắng siêu chuẩn!
          </p>

          <div className="my-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-amber-200 bg-white p-4">
              <div className="flex items-center justify-center gap-1.5 text-xl font-extrabold text-amber-600">
                <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                +3 Ngôi Sao Ánh Sáng
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Đã cất vào Khay Sao Khu Vườn
              </p>
            </div>
            <div className="rounded-2xl border-2 border-violet-200 bg-white p-4">
              <div className="text-lg font-extrabold text-violet-700">
                🏅 Huy hiệu Vũ Công Linh Hoạt
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 6 • Vũ Điệu Đổi Luật
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="lavender"
              label="Nhảy lại từ đầu!"
              emoji="🐻"
              onClick={() => {
                eventsRef.current = [];
                totalFirstTryCorrectRef.current = 0;
                postSwitchFirstTryCorrectRef.current = 0;
                postSwitchOldRuleErrorsRef.current = 0;
                jointAttentionCorrectRef.current = 0;
                setStepIndex(0);
                setCompleted(false);
                readyTimeRef.current = Date.now();
              }}
            />
            <Kid3DButton
              variant="amber"
              label="Về Khu Vườn Tinh Tú!"
              emoji="🌟"
              href="/kids"
            />
          </div>
        </section>
      </StationShell>
    );
  }

  return (
    <StationShell
      title="Vũ Điệu Đổi Luật Vui Vẻ"
      subtitle={`Chặng 6 • Lượt ${stepIndex + 1}/${TOTAL_STEPS}`}
      ageMode={ageMode}
      onAgeModeChange={setAgeMode}
      autoVoice={autoVoice}
      onAutoVoiceToggle={() => {
        stop();
        toggleAutoVoice();
      }}
    >
      {/* Thanh tiến trình 11 bước */}
      <div className="flex items-center justify-between gap-2 rounded-[22px] border-2 border-white bg-white/90 px-4 py-2.5 shadow-sm">
        <span className="text-xs font-extrabold text-violet-800 sm:text-sm">
          {stepIndex < 4
            ? "🎨 Luật 1: Xếp theo MÀU SẮC"
            : stepIndex < 8
              ? "⭐ Luật 2: Đổi sang HÌNH DẠNG!"
              : "🐰 Luật 3: Nhìn theo ánh mắt Thỏ Trắng"}
        </span>
        <div className="flex items-center gap-1">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 w-2.5 rounded-full transition-all sm:h-3 sm:w-3 ${
                idx < stepIndex
                  ? "bg-amber-400"
                  : idx === stepIndex
                    ? "bg-violet-600 scale-125"
                    : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* BANNER ĐỔI LUẬT DJ GẤU */}
      {showSwitchBanner && (
        <div className="rounded-[28px] border-2 border-amber-300 border-b-[7px] bg-gradient-to-r from-amber-50 via-violet-50 to-pink-50 p-6 text-center shadow-lg">
          <div className="text-4xl">🐻🎧✨</div>
          <h2 className="mt-2 text-2xl font-extrabold text-violet-900">
            CẨN THẬN! ĐỔI LUẬT RỒI NHA!
          </h2>
          <p className="mt-1 text-base font-bold text-slate-700">
            Từ bây giờ mình KHÔNG xếp theo màu nữa — mình xếp theo{" "}
            <strong className="text-violet-700">HÌNH DẠNG (Ngôi Sao / Cây Quả)</strong>!
          </p>
          <div className="mt-4 flex justify-center">
            <Kid3DButton
              variant="lavender"
              label="Sẵn sàng nhảy theo luật mới!"
              emoji="💃"
              onClick={() => {
                setShowSwitchBanner(false);
                readyTimeRef.current = Date.now();
              }}
            />
          </div>
        </div>
      )}

      {/* BANNER GIỚI THIỆU THỎ TRẮNG */}
      {showRabbitIntro && (
        <div className="rounded-[28px] border-2 border-pink-200 border-b-[7px] bg-gradient-to-r from-pink-50 via-white to-violet-50 p-6 text-center shadow-lg">
          <img
            src="/images/stories/dance/bunny-gifts.png"
            alt="Bạn Thỏ Trắng"
            className="mx-auto h-28 w-auto object-contain"
          />
          <h2 className="mt-2 text-2xl font-extrabold text-violet-900">
            Trò chơi mới: Nhìn theo ánh mắt Bạn Thỏ!
          </h2>
          <p className="mt-1 text-base font-bold text-slate-700">
            Xem mũi tên ánh mắt của Bạn Thỏ đang hướng về góc nào để chọn đúng món đồ chơi nhé!
          </p>
          <div className="mt-4 flex justify-center">
            <Kid3DButton
              variant="lavender"
              label="Cùng chơi với Bạn Thỏ!"
              emoji="🐰"
              onClick={() => {
                setShowRabbitIntro(false);
                readyTimeRef.current = Date.now();
              }}
            />
          </div>
        </div>
      )}

      {/* SÂN KHẤU PHÂN LOẠI CÙNG DJ GẤU (LƯỢT 0..7) */}
      {!showSwitchBanner && !showRabbitIntro && currentSortTrial && (
        <div className="space-y-4">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[30px] border-4 border-white shadow-lg sm:aspect-[16/9]">
            <img
              src="/images/stories/dance/stage-dj-bear.jpg"
              alt="Sân khấu DJ Gấu Đổi Luật"
              className="h-full w-full object-cover select-none"
              draggable={false}
            />

            {/* Vật phẩm 3D nổi giữa sàn nhảy */}
            <div className="absolute inset-x-0 bottom-[8%] z-20 flex flex-col items-center justify-end gap-3 px-4">
              <div
                draggable={!stepSolved}
                onDragStart={(e) => e.dataTransfer.setData("text/plain", "item")}
                className="flex flex-col items-center rounded-[26px] border-2 border-white bg-white/90 px-6 py-3 shadow-xl backdrop-blur-sm animate-bounce-soft"
              >
                <img
                  src={currentSortTrial.itemImg}
                  alt={currentSortTrial.itemLabel}
                  className="h-20 w-20 object-contain sm:h-24 sm:w-24"
                />
                <span className="mt-1 text-sm font-extrabold text-slate-800 sm:text-base">
                  {currentSortTrial.itemLabel}
                </span>
              </div>
            </div>
          </div>

          {/* 2 Giỏ / Hộp 3D bên dưới sân khấu */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              disabled={stepSolved}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSortPick("left");
              }}
              onClick={() => handleSortPick("left")}
              className={`flex flex-col items-center rounded-[26px] border-2 border-b-[7px] bg-white p-4 transition-all hover:-translate-y-1 active:translate-y-[3px] ${
                wobbleTarget === "left" ? "animate-gentle-wobble" : ""
              } border-sky-300`}
            >
              <img
                src={
                  currentSortTrial.stage === "color"
                    ? "/images/stories/dance/basket-blue.png"
                    : "/images/stories/dance/crate-star.png"
                }
                alt="Giỏ bên trái"
                className="h-20 w-auto object-contain sm:h-24"
              />
              <span className="mt-2 text-sm font-extrabold text-sky-900 sm:text-base">
                {currentSortTrial.stage === "color"
                  ? "Giỏ Màu Xanh"
                  : "Hộp Ngôi Sao"}
              </span>
            </button>

            <button
              type="button"
              disabled={stepSolved}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSortPick("right");
              }}
              onClick={() => handleSortPick("right")}
              className={`flex flex-col items-center rounded-[26px] border-2 border-b-[7px] bg-white p-4 transition-all hover:-translate-y-1 active:translate-y-[3px] ${
                wobbleTarget === "right" ? "animate-gentle-wobble" : ""
              } border-amber-300`}
            >
              <img
                src={
                  currentSortTrial.stage === "color"
                    ? "/images/stories/dance/basket-gold.png"
                    : "/images/stories/dance/crate-apple.png"
                }
                alt="Giỏ bên phải"
                className="h-20 w-auto object-contain sm:h-24"
              />
              <span className="mt-2 text-sm font-extrabold text-amber-900 sm:text-base">
                {currentSortTrial.stage === "color"
                  ? "Giỏ Màu Vàng"
                  : "Hộp Cây & Quả"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* SÂN KHẤU PHÒNG CHƠI 4 BỤC & THỎ TRẮNG (LƯỢT 8..10) */}
      {!showSwitchBanner && !showRabbitIntro && currentGazeTrial && (
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[30px] border-4 border-white shadow-lg sm:aspect-[16/9]">
          <img
            src="/images/stories/dance/stage-sort-room.jpg"
            alt="Phòng chơi 4 bục phân loại"
            className="h-full w-full object-cover select-none"
            draggable={false}
          />

          {/* Bạn Thỏ Trắng & Mũi tên ánh mắt ở chính giữa */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <span className="mb-1 rounded-full border-2 border-violet-300 bg-white/95 px-3 py-1 text-2xl shadow-md">
              {currentGazeTrial.gazeArrow}
            </span>
            <img
              src="/images/stories/dance/bunny-gifts.png"
              alt="Bạn Thỏ Trắng"
              className="h-24 w-auto object-contain drop-shadow-md sm:h-32"
            />
          </div>

          {/* 4 món đồ chơi trên 4 bục góc */}
          {GAZE_TOYS.map((toy) => {
            const isWobbling = wobbleTarget === toy.corner;
            const isRightSolved =
              stepSolved && currentGazeTrial.targetCorner === toy.corner;
            return (
              <button
                key={toy.corner}
                type="button"
                disabled={stepSolved}
                onClick={() => handleGazePick(toy.corner)}
                className={`absolute z-30 flex flex-col items-center rounded-2xl border-2 p-2 transition-all hover:scale-105 active:scale-95 ${
                  toy.posClass
                } ${isWobbling ? "animate-gentle-wobble" : ""} ${
                  isRightSolved
                    ? "border-amber-400 bg-amber-50/95 shadow-xl scale-110"
                    : "border-white/90 bg-white/85 shadow-md"
                }`}
              >
                <img
                  src={toy.imgSrc}
                  alt={toy.label}
                  className="h-14 w-14 object-contain sm:h-20 sm:w-20"
                />
                <span className="mt-0.5 text-[10px] font-extrabold text-slate-800 sm:text-xs">
                  {toy.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Khung Mascot & Nút Qua Lượt */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-[24px] border-2 border-violet-200 bg-white p-4 shadow-sm sm:flex-row">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-2xl ${
              isSpeaking ? "animate-bounce-soft" : ""
            }`}
          >
            🐻
          </div>
          <p className="text-sm font-bold text-slate-800 sm:text-base">
            {mascotText}
          </p>
          <button
            type="button"
            onClick={() => speak(mascotText, { pitch: 1.08, userInitiated: true })}
            aria-label="Nghe lại hướng dẫn"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-800"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        {stepSolved && (
          <Kid3DButton
            variant="lavender"
            label={
              stepIndex + 1 < TOTAL_STEPS
                ? "Lượt tiếp theo!"
                : "Nhận Huy Hiệu!"
            }
            emoji="➡️"
            onClick={handleNextStep}
          />
        )}
      </div>
    </StationShell>
  );
}
