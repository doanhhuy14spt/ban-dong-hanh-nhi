"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Eye,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import {
  PrismOpticsOverlay,
  type SleepBubbleItem,
  type StardustParticle,
} from "@/components/kids/PrismOpticsOverlay";
import type { AgeMode } from "@/data/ballPassStories";
import {
  isVideoAsset,
  PRISM_STORIES,
  type PrismAmbientKind,
  type PrismChoice,
} from "@/data/prismStories";
import {
  useKidVoiceover,
  useSyncedAutoVoice,
} from "@/hooks/useKidVoiceover";
import { CALM_AUDIO_PAUSE_EVENT } from "@/lib/speech/tts";
import {
  createPrismScanFoley,
  playBubblePop,
  playCelebration,
  playGentleNudge,
  playPrismReveal,
  type PrismScanFoleyHandle,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";

type PrismBeat =
  | "LITERAL_INTRO"
  | "PRISM_SCAN"
  | "FULL_REVEAL"
  | "MEANING_PICK"
  | "CELEBRATE";

const STARDUST_COLORS = [
  "#FF9AA2",
  "#FFDAC1",
  "#E2F0CB",
  "#B5EAD7",
  "#C7CEEA",
  "#FDE047",
];

function createInitialSleepBubbles(): SleepBubbleItem[] {
  return [
    { id: "sb-1", xPercent: 45, yPercent: 60, sizePx: 26, popped: false },
    { id: "sb-2", xPercent: 50, yPercent: 52, sizePx: 20, popped: false },
    { id: "sb-3", xPercent: 47, yPercent: 44, sizePx: 15, popped: false },
  ];
}

interface SceneMediaProps {
  src: string;
  alt: string;
  kind: PrismAmbientKind;
  layer: "literal" | "real";
  className?: string;
}

function SceneMedia({
  src,
  alt,
  kind,
  layer,
  className = "",
}: SceneMediaProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <PrismFallbackArtwork kind={kind} layer={layer} alt={alt} />;
  }

  if (isVideoAsset(src)) {
    return (
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover select-none ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover select-none ${className}`}
      draggable={false}
    />
  );
}

function PrismFallbackArtwork({
  kind,
  layer,
  alt,
}: {
  kind: PrismAmbientKind;
  layer: "literal" | "real";
  alt: string;
}) {
  if (kind === "foot" && layer === "literal") {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-100 p-6 text-center"
      >
        <div className="relative flex flex-col items-center rounded-[28px] border-2 border-white bg-white/85 px-8 py-5 shadow-md">
          <span className="text-5xl sm:text-6xl">👟🛏️💤</span>
          <p className="mt-2 text-sm font-extrabold text-violet-700 sm:text-base">
            Chiếc giày đang đắp chăn ngủ khò khò!
          </p>
        </div>
      </div>
    );
  }

  if (kind === "foot" && layer === "real") {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-amber-100 via-sky-50 to-emerald-100 p-6 text-center"
      >
        <div className="relative flex flex-col items-center rounded-[28px] border-2 border-white bg-white/90 px-8 py-5 shadow-md">
          <span className="text-5xl sm:text-6xl">👦🏸😄</span>
          <p className="mt-2 text-sm font-extrabold text-emerald-700 sm:text-base">
            Bạn Tuấn cười hiền nhặt quả cầu lên đá tiếp!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-violet-100 via-pink-50 to-sky-100 p-6 text-center"
    >
      <span className="text-5xl sm:text-6xl">
        {layer === "literal" ? "🔮✨" : "🌈💡"}
      </span>
      <p className="mt-2 max-w-md text-sm font-extrabold text-slate-700 sm:text-base">
        {alt}
      </p>
    </div>
  );
}

export function MeaningPrismStage() {
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [beat, setBeat] = useState<PrismBeat>("LITERAL_INTRO");

  // Lens & VFX state
  const [lensPos, setLensPos] = useState({ x: 78, y: 62 });
  const [isDragging, setIsDragging] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [isShockwaving, setIsShockwaving] = useState(false);
  const [isBouncingReveal, setIsBouncingReveal] = useState(false);
  const [peekLiteral, setPeekLiteral] = useState(false);
  const [particles, setParticles] = useState<StardustParticle[]>([]);
  const [sleepBubbles, setSleepBubbles] = useState<SleepBubbleItem[]>(
    createInitialSleepBubbles
  );

  // Choices & scoring
  const [mascotText, setMascotText] = useState("");
  const [wobbleChoiceId, setWobbleChoiceId] = useState<string | null>(null);
  const [selectedCorrectId, setSelectedCorrectId] = useState<string | null>(
    null
  );
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [triedCurrent, setTriedCurrent] = useState(false);
  const [savedStars, setSavedStars] = useState(false);

  // 2.5D Tilt spring state (stiffness: 180, damping: 24, max ±3.5deg)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const targetTiltRef = useRef({ rx: 0, ry: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, vx: 0, vy: 0 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const foleyRef = useRef<PrismScanFoleyHandle | null>(null);
  const lastMoveRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const particleIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const { isSpeaking, speak, stop } = useKidVoiceover();
  const currentScene = PRISM_STORIES[sceneIndex] ?? PRISM_STORIES[0];

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Preload ảnh/video cảnh kế tiếp + dừng Foley khi mở Góc Bình Yên
  useEffect(() => {
    const onCalmPause = () => {
      foleyRef.current?.stop();
      foleyRef.current = null;
    };
    window.addEventListener(CALM_AUDIO_PAUSE_EVENT, onCalmPause);
    return () => window.removeEventListener(CALM_AUDIO_PAUSE_EVENT, onCalmPause);
  }, []);

  useEffect(() => {
    const nextScene = PRISM_STORIES[sceneIndex + 1];
    if (!nextScene || typeof window === "undefined") return;
    [nextScene.literalImage, nextScene.realImage].forEach((src) => {
      if (src && !isVideoAsset(src)) {
        const img = new window.Image();
        img.src = src;
      }
    });
  }, [sceneIndex]);

  // 2.5D Spring loop (stiffness: 180, damping: 24)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;

      const stiffness = 180;
      const damping = 24;
      const cur = currentTiltRef.current;
      const tgt = targetTiltRef.current;

      const ax = (tgt.rx - cur.rx) * stiffness - cur.vx * damping;
      const ay = (tgt.ry - cur.ry) * stiffness - cur.vy * damping;

      cur.vx += ax * dt;
      cur.vy += ay * dt;
      cur.rx += cur.vx * dt;
      cur.ry += cur.vy * dt;

      if (
        Math.abs(cur.vx) > 0.01 ||
        Math.abs(cur.vy) > 0.01 ||
        Math.abs(tgt.rx - cur.rx) > 0.01 ||
        Math.abs(tgt.ry - cur.ry) > 0.01
      ) {
        setTilt({
          rx: Number(cur.rx.toFixed(3)),
          ry: Number(cur.ry.toFixed(3)),
        });
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Khởi tạo mỗi cảnh mới
  useEffect(() => {
    clearAllTimers();
    foleyRef.current?.stop();
    foleyRef.current = null;

    setBeat("LITERAL_INTRO");
    setLensPos({ x: 78, y: 62 });
    setScanProgress(0);
    setIsShockwaving(false);
    setIsBouncingReveal(false);
    setPeekLiteral(false);
    setParticles([]);
    setSleepBubbles(createInitialSleepBubbles());
    setSelectedCorrectId(null);
    setWobbleChoiceId(null);
    setTriedCurrent(false);
    setMascotText(currentScene.voiceoverIntro);

    if (autoVoice) {
      speak(currentScene.voiceoverIntro, {
        pitch: 1.08,
        rate: 0.94,
        force: true,
      });
    }

    return () => {
      clearAllTimers();
      foleyRef.current?.stop();
      foleyRef.current = null;
    };
  }, [sceneIndex, currentScene, autoVoice, clearAllTimers, speak]);

  useEffect(() => {
    return () => {
      stop();
      foleyRef.current?.stop();
    };
  }, [stop]);

  const triggerFullReveal = useCallback(() => {
    if (
      beat === "FULL_REVEAL" ||
      beat === "MEANING_PICK" ||
      beat === "CELEBRATE"
    ) {
      return;
    }

    foleyRef.current?.stop();
    foleyRef.current = null;
    setIsDragging(false);
    setScanProgress(1);
    setBeat("FULL_REVEAL");
    setIsShockwaving(true);
    setIsBouncingReveal(true);
    playPrismReveal();

    setMascotText(`👀 Manh mối: ${currentScene.clueToast}`);
    if (autoVoice) {
      speak(currentScene.clueToast, {
        pitch: 1.08,
        rate: 0.94,
        force: true,
      });
    }

    scheduleTimer(() => setIsShockwaving(false), 600);
    scheduleTimer(() => setIsBouncingReveal(false), 380);
    scheduleTimer(() => {
      setBeat("MEANING_PICK");
    }, 950);
  }, [autoVoice, beat, currentScene.clueToast, scheduleTimer, speak]);

  const spawnStardust = useCallback(
    (xPercent: number, yPercent: number, speedNorm: number) => {
      if (speedNorm < 0.08) return;
      const id = ++particleIdRef.current;
      const color = STARDUST_COLORS[id % STARDUST_COLORS.length];
      const size = 6 + Math.round(speedNorm * 6);
      setParticles((prev) => [
        ...prev.slice(-19),
        { id, xPercent, yPercent, color, size },
      ]);
      scheduleTimer(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 500);
    },
    [scheduleTimer]
  );

  const updatePointerTiltAndLens = useCallback(
    (clientX: number, clientY: number, isPointerDrag: boolean) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const xPct = Math.max(
        6,
        Math.min(94, ((clientX - rect.left) / rect.width) * 100)
      );
      const yPct = Math.max(
        8,
        Math.min(92, ((clientY - rect.top) / rect.height) * 100)
      );

      // Cập nhật độ nghiêng 2.5D tối đa ±3.5deg
      const normX = (xPct - 50) / 50; // -1..1
      const normY = (yPct - 50) / 50; // -1..1
      targetTiltRef.current = {
        rx: -normY * 3.5,
        ry: normX * 3.5,
      };

      if (!isPointerDrag) return;
      if (beat !== "LITERAL_INTRO" && beat !== "PRISM_SCAN") return;

      if (beat === "LITERAL_INTRO") {
        setBeat("PRISM_SCAN");
      }

      setLensPos({ x: xPct, y: yPct });

      // Tính vận tốc kéo để tạo Foley & bụi sao
      const now = performance.now();
      let speedNorm = 0.25;
      if (lastMoveRef.current) {
        const dx = xPct - lastMoveRef.current.x;
        const dy = yPct - lastMoveRef.current.y;
        const dtMs = Math.max(8, now - lastMoveRef.current.t);
        const dist = Math.hypot(dx, dy);
        speedNorm = Math.min(1, dist / (dtMs * 0.22));
      }
      lastMoveRef.current = { x: xPct, y: yPct, t: now };

      if (!foleyRef.current) {
        foleyRef.current = createPrismScanFoley();
      }
      foleyRef.current.updateVelocity(speedNorm);
      spawnStardust(xPct, yPct, speedNorm);

      // Cảnh 4: Bong bóng ngủ vỡ pop khi lăng kính quét qua
      if (currentScene.ambientKind === "foot") {
        setSleepBubbles((prev) => {
          let changed = false;
          const next = prev.map((b) => {
            if (!b.popped && Math.hypot(b.xPercent - xPct, b.yPercent - yPct) < 15) {
              changed = true;
              playBubblePop();
              return { ...b, popped: true };
            }
            return b;
          });
          return changed ? next : prev;
        });
      }

      // Tích lũy thời gian quét vùng trung tâm (~1.4s)
      const inCenterZone = xPct > 15 && xPct < 85 && yPct > 15 && yPct < 85;
      if (inCenterZone) {
        setScanProgress((prev) => {
          const next = Math.min(1, prev + 0.042);
          if (next >= 1) {
            scheduleTimer(() => triggerFullReveal(), 20);
          }
          return next;
        });
      }
    },
    [
      beat,
      currentScene.ambientKind,
      scheduleTimer,
      spawnStardust,
      triggerFullReveal,
    ]
  );

  const handlePointerEnd = useCallback(() => {
    setIsDragging(false);
    lastMoveRef.current = null;
    foleyRef.current?.stop();
    foleyRef.current = null;
    targetTiltRef.current = { rx: 0, ry: 0 };
  }, []);

  const visibleChoices = useMemo(() => {
    if (ageMode === "preschool") {
      return currentScene.choices.filter((c) => c.showInPreschool);
    }
    return currentScene.choices;
  }, [ageMode, currentScene.choices]);

  const handleSelectChoice = (choice: PrismChoice) => {
    if (beat !== "MEANING_PICK" || selectedCorrectId) return;

    if (!choice.isCorrect) {
      playGentleNudge();
      setTriedCurrent(true);
      setWobbleChoiceId(choice.id);
      scheduleTimer(() => setWobbleChoiceId(null), 400);
      const hint =
        choice.gentleHint ??
        "Mình cùng nhìn lại bức tranh qua lăng kính thêm một chút nhé!";
      setMascotText(hint);
      if (autoVoice) {
        speak(hint, { pitch: 1.08, force: true });
      }
      return;
    }

    // Chọn đúng!
    playCelebration();
    setSelectedCorrectId(choice.id);
    if (!triedCurrent) {
      setFirstTryCount((c) => c + 1);
    }
    const praise = "Chính xác rồi! Bé hiểu ý bạn bè tuyệt vời quá!";
    setMascotText(praise);
    if (autoVoice) {
      speak(praise, { pitch: 1.12, force: true });
    }
  };

  const handleNextScene = () => {
    if (sceneIndex + 1 < PRISM_STORIES.length) {
      setSceneIndex((i) => i + 1);
      return;
    }

    // Hoàn thành cả 5 câu ví von -> Lưu sao vào localStorage
    if (!savedStars) {
      setSavedStars(true);
      try {
        const child = ensureActiveChildForPlay();
        saveGameSessionAndEvents(
          {
            id: createUuid(),
            childId: child.id,
            gameType: "meaning_prism",
            playedAt: new Date().toISOString(),
            durationSeconds: 90,
            accuracyRate: Math.round(
              (firstTryCount / PRISM_STORIES.length) * 100
            ),
            calmCornerVisits: 0,
            starsEarned: 3,
            summaryMetrics: {
              activityKey: "meaning_prism",
              firstAttemptCorrectCount: firstTryCount,
              totalQuestions: PRISM_STORIES.length,
            },
          },
          []
        );
      } catch {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    }
    setBeat("CELEBRATE");
  };

  const isRevealed =
    (beat === "FULL_REVEAL" || beat === "MEANING_PICK") && !peekLiteral;

  if (beat === "CELEBRATE") {
    return (
      <StationShell
        title="Lăng Kính Hiểu Ý Bạn Bè"
        subtitle="Chặng 3 • Giải mã câu ví von"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="mx-auto max-w-2xl rounded-[32px] border-2 border-violet-300 border-b-[8px] bg-gradient-to-b from-violet-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
          <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-violet-400 via-pink-400 to-amber-300 text-5xl shadow-lg animate-bounce-soft">
            🔮
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-4 py-1 text-sm font-extrabold text-violet-800">
            <Sparkles className="h-4 w-4" /> Hoàn thành 5 câu ví von!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Bậc Thầy Giải Mã Ẩn Dụ! 🎉
          </h2>
          <p className="mt-2 text-base font-semibold text-slate-600">
            Bé đã biết dùng Lăng Kính Cầu Vồng để nhìn ra ý nghĩa thật ẩn sau lời nói của bạn bè!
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
                🏅 Huy hiệu Bậc Thầy Giải Mã Ẩn Dụ
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 3 • Lăng Kính Hiểu Ý
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="lavender"
              label="Chơi lại từ đầu!"
              emoji="🔮"
              onClick={() => {
                setFirstTryCount(0);
                setSavedStars(false);
                setSceneIndex(0);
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
      title="Lăng Kính Hiểu Ý Bạn Bè"
      subtitle={`Chặng 3 • Câu ví von ${sceneIndex + 1}/${PRISM_STORIES.length}`}
      ageMode={ageMode}
      onAgeModeChange={setAgeMode}
      autoVoice={autoVoice}
      onAutoVoiceToggle={() => {
        stop();
        toggleAutoVoice();
      }}
    >
      {/* Thanh tiến trình 5 ngôi sao */}
      <div className="flex items-center justify-between gap-2 rounded-[22px] border-2 border-white bg-white/90 px-4 py-2.5 shadow-sm">
        <span className="text-xs font-extrabold text-violet-800 sm:text-sm">
          🔮 Giải mã câu {sceneIndex + 1}/{PRISM_STORIES.length}
        </span>
        <div className="flex items-center gap-2">
          {PRISM_STORIES.map((s, idx) => {
            const done = idx < sceneIndex || (idx === sceneIndex && Boolean(selectedCorrectId));
            const current = idx === sceneIndex;
            return (
              <div
                key={s.id}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                  done
                    ? "border-amber-400 bg-amber-300 text-amber-950 scale-110"
                    : current
                      ? "border-violet-500 bg-violet-500 text-white"
                      : "border-slate-200 bg-slate-100 text-slate-400"
                }`}
              >
                {done ? "⭐" : idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sân Khấu 2.5D Diorama 16:9 */}
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          setIsDragging(true);
          updatePointerTiltAndLens(e.clientX, e.clientY, true);
        }}
        onPointerMove={(e) => {
          updatePointerTiltAndLens(e.clientX, e.clientY, isDragging);
        }}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerLeave={handlePointerEnd}
        style={{
          touchAction: "none",
          transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
            isBouncingReveal ? 1.025 : 1
          })`,
          transition: isBouncingReveal
            ? "transform 350ms cubic-bezier(0.16, 1, 0.3, 1)"
            : undefined,
          willChange: "transform",
        }}
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[30px] border-4 border-white bg-violet-50 shadow-[0_18px_40px_-12px_rgba(124,58,237,0.28)] sm:aspect-[16/9] ${
          currentScene.ambientKind === "rain" && !isRevealed
            ? "animate-prism-boat"
            : ""
        }`}
      >
        {/* Lớp dưới: Tranh nghĩa đen hài hước */}
        <div className="absolute inset-0">
          <SceneMedia
            src={currentScene.literalImage}
            alt={currentScene.literalCaption}
            kind={currentScene.ambientKind}
            layer="literal"
          />
        </div>

        {/* Lớp trên: Tranh nghĩa thật X-Quang điều khiển bằng GPU clip-path */}
        <div
          className="absolute inset-0"
          style={{
            clipPath: isRevealed
              ? `circle(150% at ${lensPos.x}% ${lensPos.y}%)`
              : beat === "PRISM_SCAN"
                ? `circle(125px at ${lensPos.x}% ${lensPos.y}%)`
                : "circle(0px at 78% 62%)",
            transition: isRevealed
              ? "clip-path 0.55s cubic-bezier(0.16, 1, 0.3, 1)"
              : undefined,
            willChange: "clip-path",
          }}
        >
          <SceneMedia
            src={currentScene.realImage}
            alt={currentScene.clueToast}
            kind={currentScene.ambientKind}
            layer="real"
          />
        </div>

        {/* Bong bóng câu ví von trên đỉnh tranh */}
        <div className="pointer-events-auto absolute left-3 right-3 top-3 z-40 flex items-start justify-between gap-2">
          <div className="flex max-w-[82%] items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white/92 px-3.5 py-2 shadow-md backdrop-blur-sm">
            <span className="text-sm font-extrabold text-violet-900 sm:text-base">
              “{currentScene.quote}”
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                speak(currentScene.quote, { pitch: 1.08, userInitiated: true });
              }}
              aria-label="Nghe lại câu nói"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>

          {(beat === "FULL_REVEAL" || beat === "MEANING_PICK") && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setPeekLiteral((v) => !v);
              }}
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-white bg-white/90 px-3 py-1.5 text-xs font-extrabold text-violet-800 shadow-md backdrop-blur-sm hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{peekLiteral ? "Xem tranh thật" : "Xem lại tranh vui"}</span>
            </button>
          )}
        </div>

        {/* Lớp VFX Quang học & Lăng Kính */}
        <PrismOpticsOverlay
          ambientKind={currentScene.ambientKind}
          isRevealed={isRevealed}
          isShockwaving={isShockwaving}
          lensX={lensPos.x}
          lensY={lensPos.y}
          scanProgress={scanProgress}
          isDragging={isDragging}
          particles={particles}
          sleepBubbles={sleepBubbles}
          showLens={beat === "LITERAL_INTRO" || beat === "PRISM_SCAN"}
        />

        {/* Dải Manh mối dưới đáy tranh khi giải mã xong */}
        {isRevealed ? (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-40 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50/95 px-4 py-2 text-xs font-extrabold text-amber-950 shadow-lg backdrop-blur-sm sm:text-sm">
              <Eye className="h-4 w-4 shrink-0 text-amber-600" />
              <span>Manh mối: {currentScene.clueToast}</span>
            </div>
          </div>
        ) : (
          <div className="pointer-events-none absolute bottom-3 left-3 z-40 hidden sm:block">
            <div className="rounded-xl bg-slate-900/60 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
              {currentScene.literalCaption}
            </div>
          </div>
        )}
      </div>

      {/* Nút hỗ trợ chiếu lăng kính cho bé nhỏ (hoặc nếu bé muốn bấm trực tiếp) */}
      {(beat === "LITERAL_INTRO" || beat === "PRISM_SCAN") && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-[24px] border-2 border-violet-200 bg-white/95 p-3.5 shadow-sm sm:flex-row sm:px-5">
          <p className="text-center text-sm font-bold text-slate-700 sm:text-left">
            Kéo <strong>Lăng Kính Cầu Vồng</strong> quét qua giữa tranh để xem sự thật bên trong nhé!
          </p>
          <Kid3DButton
            variant="lavender"
            label="Chiếu lăng kính biến hình!"
            emoji="✨"
            onClick={triggerFullReveal}
          />
        </div>
      )}

      {/* Khung Mascot Cún Dẫn Chuyện */}
      <div className="flex items-center gap-3 rounded-[24px] border-2 border-violet-200 bg-white p-3.5 shadow-sm sm:p-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-2xl ${
            isSpeaking ? "animate-bounce-soft" : ""
          }`}
        >
          🐶
        </div>
        <p className="flex-1 text-sm font-bold leading-relaxed text-slate-800 sm:text-base">
          {mascotText}
        </p>
        <button
          type="button"
          onClick={() => speak(mascotText, { pitch: 1.08, userInitiated: true })}
          aria-label="Nghe lại lời bạn Cún"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300 border-b-[4px] bg-amber-100 text-amber-800 active:translate-y-[2px]"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Khay Thẻ Biểu Tượng 3D (MEANING_PICK) */}
      {beat === "MEANING_PICK" && (
        <div className="rounded-[26px] border-2 border-violet-200 bg-white/95 p-4 shadow-sm">
          <p className="mb-3 text-sm font-extrabold text-violet-900 sm:text-base">
            Theo bé, câu nói ấy thật sự có ý nghĩa là gì?
          </p>
          <div
            className={`grid grid-cols-1 gap-3 ${
              visibleChoices.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
            }`}
          >
            {visibleChoices.map((choice) => {
              const isCorrectPicked = selectedCorrectId === choice.id;
              const isWobbling = wobbleChoiceId === choice.id;
              return (
                <div
                  key={choice.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectChoice(choice)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectChoice(choice);
                    }
                  }}
                  className={`flex cursor-pointer flex-col justify-between gap-3 rounded-[24px] border-2 border-b-[6px] p-4 transition-all ${
                    isWobbling ? "animate-gentle-wobble" : ""
                  } ${
                    isCorrectPicked
                      ? "border-amber-400 bg-amber-50 shadow-md -translate-y-1"
                      : "border-slate-200 bg-white hover:border-violet-300 hover:-translate-y-0.5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-3xl select-none" aria-hidden="true">
                      {choice.emoji}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(choice.label, { pitch: 1.12, userInitiated: true });
                      }}
                      aria-label={`Nghe thử lựa chọn: ${choice.label}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm font-extrabold leading-snug text-slate-800 sm:text-base">
                    {choice.label}
                  </p>
                </div>
              );
            })}
          </div>

          {selectedCorrectId && (
            <div className="mt-4 flex justify-center">
              <Kid3DButton
                variant="lavender"
                label={
                  sceneIndex + 1 < PRISM_STORIES.length
                    ? "Câu ví von tiếp theo!"
                    : "Nhận Huy Hiệu Giải Mã!"
                }
                emoji="➡️"
                onClick={handleNextScene}
              />
            </div>
          )}
        </div>
      )}
    </StationShell>
  );
}
