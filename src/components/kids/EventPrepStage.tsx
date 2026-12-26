"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Compass,
  Heart,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import type { AgeMode } from "@/data/ballPassStories";
import {
  PRESET_EVENT_CONFIGS,
  resolvePresetEventByTopic,
  SENSORY_BACKPACK_TOOLS,
} from "@/data/eventPrepStories";
import {
  useKidVoiceover,
  useSyncedAutoVoice,
} from "@/hooks/useKidVoiceover";
import {
  playCalmHeartbeat,
  playEventPreviewSound,
  playGentleNudge,
  playPackToolPop,
  playSuperstarFanfare,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  listVisualPrepJourneysByChild,
  saveGameSessionAndEvents,
  saveVisualPrepJourney,
  toggleVisualPrepStepDone,
} from "@/lib/storage";
import type {
  ChildProfile,
  SavedVisualPrepJourney,
  VisualPrepJourneyData,
} from "@/types";

type EventPhase =
  | "SELECT"
  | "PACK_BACKPACK"
  | "STEP_STAGE"
  | "MANTRA_SHIELD"
  | "READY_CARD";

const STEP_PAN_ORIGINS = [
  "35% 45%",
  "65% 40%",
  "45% 60%",
  "55% 50%",
];

const CELEBRATION_STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 13) % 90)}%`,
  top: `${8 + ((i * 19) % 75)}%`,
  delay: `${(i * 60) % 900}ms`,
}));

export function EventPrepStage() {
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [child, setChild] = useState<ChildProfile | null>(null);

  // Cá nhân hóa tên bé & bạn đồng hành
  const [customNickname, setCustomNickname] = useState("Bé Minh An");
  const [customBuddy, setCustomBuddy] = useState("Khủng Long Xanh");
  const [customTopic, setCustomTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedJourneys, setSavedJourneys] = useState<SavedVisualPrepJourney[]>(
    []
  );

  // Flow 3 giai đoạn
  const [phase, setPhase] = useState<EventPhase>("SELECT");
  const [activeJourney, setActiveJourney] =
    useState<SavedVisualPrepJourney | null>(null);

  // Giai đoạn A: Xếp Ba lô Bảo bối
  const [packedTools, setPackedTools] = useState<string[]>([]);
  const [backpackGlow, setBackpackGlow] = useState(false);

  // Giai đoạn B: Bản đồ 4 Trạm Radar
  const [stepIndex, setStepIndex] = useState(0); // 0..3
  const [earmuffsOn, setEarmuffsOn] = useState(false);
  const [soundWaveActive, setSoundWaveActive] = useState(false);
  const [calmHeartLevel, setCalmHeartLevel] = useState(45);
  const [quietHearts, setQuietHearts] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);

  // Giai đoạn C: Khiên Ánh Sáng & 2 nhịp thở
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathText, setBreathText] = useState(
    "Chạm nút bên dưới để cùng Khủng Long thở 2 nhịp ánh sáng nhé!"
  );
  const [breathScale, setBreathScale] = useState<"idle" | "inhale" | "exhale">(
    "idle"
  );
  const [breathCycle, setBreathCycle] = useState(0);
  const [showShockwave, setShowShockwave] = useState(false);
  const [showParentSummary, setShowParentSummary] = useState(false);
  const [savedStars, setSavedStars] = useState(false);

  const { isSpeaking, speak, stop } = useKidVoiceover();
  const timersRef = useRef<number[]>([]);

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

  useEffect(() => {
    const active = ensureActiveChildForPlay();
    setChild(active);
    setCustomNickname(active.nickname || "Bé Minh An");
    setSavedJourneys(listVisualPrepJourneysByChild(active.id));
    return () => {
      clearAllTimers();
      stop();
    };
  }, [clearAllTimers, stop]);

  const presetMatch = useMemo(() => {
    if (!activeJourney) return null;
    return resolvePresetEventByTopic(activeJourney.eventTopic);
  }, [activeJourney]);

  const startJourneySession = useCallback(
    (record: SavedVisualPrepJourney) => {
      clearAllTimers();
      setActiveJourney(record);
      setPackedTools([]);
      setStepIndex(0);
      setEarmuffsOn(false);
      setCalmHeartLevel(45);
      setQuietHearts(false);
      setBgFailed(false);
      setIsBreathing(false);
      setBreathScale("idle");
      setBreathCycle(0);
      setShowShockwave(false);
      setShowParentSummary(false);
      setSavedStars(false);
      setPhase("PACK_BACKPACK");

      const intro = `Chào ${customNickname}! Bạn ${customBuddy} đang hơi hồi hộp trước chuyến ${record.eventTopic}. Bé hãy bỏ 3 bảo bối vào Ba lô Điệp viên giúp bạn ấy nhé!`;
      if (autoVoice) {
        speak(intro, { pitch: 1.08, rate: 0.9, force: true });
      }
    },
    [autoVoice, clearAllTimers, customBuddy, customNickname, speak]
  );

  const handleGenerateJourney = async (eventTopic: string) => {
    const cleanTopic = eventTopic.trim();
    if (!child || !cleanTopic || isGenerating) return;
    stop();
    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/visual-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventTopic: cleanTopic,
          nickname: customNickname.trim() || child.nickname,
          ageGroup: child.ageGroup,
          specialInterest: customBuddy.trim() || child.specialInterests[0] || "dinosaur",
          sensoryFlags: child.sensoryFlags,
        }),
      });

      const data = (await response.json()) as {
        journey: VisualPrepJourneyData;
        source: "gemini" | "offline_fallback";
      };

      const record: SavedVisualPrepJourney = {
        id: createUuid(),
        childId: child.id,
        eventTopic: cleanTopic,
        journey: data.journey,
        completedStepNumbers: [],
        rewardedStars: false,
        source: data.source ?? "offline_fallback",
        createdAt: new Date().toISOString(),
      };

      saveVisualPrepJourney(record);
      setSavedJourneys(listVisualPrepJourneysByChild(child.id));
      setCustomTopic("");
      startJourneySession(record);
    } catch {
      playGentleNudge();
    } finally {
      setIsGenerating(false);
    }
  };

  // Giai đoạn A: Xếp bảo bối vào Ba lô
  const handlePackTool = (toolId: string) => {
    if (packedTools.includes(toolId)) return;
    const next = [...packedTools, toolId];
    setPackedTools(next);
    setBackpackGlow(true);
    playPackToolPop(next.length - 1);
    scheduleTimer(() => setBackpackGlow(false), 500);

    if (next.length === 3 && autoVoice) {
      speak("Ba lô bảo bối đã đầy đủ rồi! Mình lên đường tới Trạm 1 nhé!", {
        pitch: 1.1,
        rate: 0.92,
        force: true,
      });
    }
  };

  // Giai đoạn B: Đọc tự động khi vào mỗi trạm
  const currentStep =
    activeJourney?.journey.steps[stepIndex] ?? activeJourney?.journey.steps[0];

  useEffect(() => {
    if (phase !== "STEP_STAGE" || !currentStep) return;
    setCalmHeartLevel(55);
    if (autoVoice) {
      speak(
        `Trạm ${currentStep.stepNumber}: ${currentStep.stepTitle}. ${currentStep.childFriendlyText}`,
        { pitch: 1.06, rate: 0.9, force: true }
      );
    }
  }, [phase, stepIndex, currentStep, autoVoice, speak]);

  const handlePreviewSound = () => {
    const kind = presetMatch?.soundKind ?? "custom";
    playEventPreviewSound(kind, earmuffsOn);
    setSoundWaveActive(true);
    scheduleTimer(() => setSoundWaveActive(false), 1100);
  };

  const handleToggleEarmuffs = () => {
    const next = !earmuffsOn;
    setEarmuffsOn(next);
    playCalmHeartbeat();
    if (autoVoice) {
      speak(
        next
          ? "Đã đeo chụp tai giảm ồn! Mọi âm thanh xung quanh trở nên êm dịu hẳn rồi."
          : "Đã tháo chụp tai êm.",
        { pitch: 1.08, rate: 0.92, force: true }
      );
    }
  };

  const handleSootheDino = () => {
    playCalmHeartbeat();
    setCalmHeartLevel(100);
    setQuietHearts(true);
    scheduleTimer(() => setQuietHearts(false), 1400);
  };

  const handleAdvanceStep = () => {
    if (!activeJourney || !currentStep) return;
    toggleVisualPrepStepDone(activeJourney.id, currentStep.stepNumber);

    if (stepIndex + 1 < activeJourney.journey.steps.length) {
      setStepIndex((i) => i + 1);
    } else {
      setPhase("MANTRA_SHIELD");
      const mantra = `${customNickname} dũng cảm, có ${customBuddy} kề bên, mọi việc đều thật yên bình!`;
      setBreathText(
        "Chạm nút bên dưới để cùng Khủng Long thực hành 2 nhịp thở ánh sáng nhé!"
      );
      if (autoVoice) {
        speak(mantra, { pitch: 1.06, rate: 0.88, force: true });
      }
    }
  };

  // Giai đoạn C: Thực hành 2 nhịp thở ánh sáng (3s hít vào -> 3s thở ra x 2)
  const handleStartBreathingShield = () => {
    if (isBreathing) return;
    setIsBreathing(true);
    setBreathCycle(1);
    setBreathScale("inhale");
    setBreathText("Nhịp 1: Hít vào thật êm... 1... 2... 3...");
    if (autoVoice) {
      speak("Hít vào thật êm.", { pitch: 1.0, rate: 0.86, force: true });
    }

    scheduleTimer(() => {
      setBreathScale("exhale");
      setBreathText("Thở ra nhẹ nhàng... 1... 2... 3...");
      if (autoVoice) {
        speak("Thở ra nhẹ nhàng.", { pitch: 0.98, rate: 0.86, force: true });
      }
    }, 3000);

    scheduleTimer(() => {
      setBreathCycle(2);
      setBreathScale("inhale");
      setBreathText("Nhịp 2: Hít vào thật êm... 1... 2... 3...");
      if (autoVoice) {
        speak("Hít vào thật êm.", { pitch: 1.0, rate: 0.86, force: true });
      }
    }, 6000);

    scheduleTimer(() => {
      setBreathScale("exhale");
      setBreathText("Thở ra nhẹ nhàng... thật bình yên...");
      if (autoVoice) {
        speak("Thở ra nhẹ nhàng.", { pitch: 0.98, rate: 0.86, force: true });
      }
    }, 9000);

    scheduleTimer(() => {
      setIsBreathing(false);
      setShowShockwave(true);
      playSuperstarFanfare();

      if (!savedStars && child) {
        setSavedStars(true);
        try {
          saveGameSessionAndEvents(
            {
              id: createUuid(),
              childId: child.id,
              gameType: "social_story",
              playedAt: new Date().toISOString(),
              durationSeconds: 120,
              accuracyRate: 100,
              calmCornerVisits: 0,
              starsEarned: 3,
              summaryMetrics: {
                activityKey: "social_story",
                firstAttemptCorrectCount: 4,
                totalQuestions: 4,
              },
            },
            []
          );
        } catch {
          // Bỏ qua lỗi localStorage
        }
      }

      scheduleTimer(() => {
        setShowShockwave(false);
        setPhase("READY_CARD");
      }, 950);
    }, 12000);
  };

  // ============================================================================
  // RENDER: CHỌN SỰ KIỆN & CÁ NHÂN HÓA
  // ============================================================================
  if (phase === "SELECT") {
    return (
      <StationShell
        title="Hành Trang Sự Kiện Mới"
        subtitle="Chặng 7 • Điệp Viên Ba Lô Bảo Bối"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="space-y-5 rounded-[30px] border-2 border-teal-200 border-b-[7px] bg-white/95 p-5 shadow-md sm:p-7">
          <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
            <img
              src="/images/stories/events/dino-brave.png"
              alt="Bạn Khủng Long đồng hành"
              className="h-20 w-20 shrink-0 object-contain"
            />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-700">
                <Compass className="h-3.5 w-3.5" /> Điệp Viên Ba Lô Bảo Bối
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-800 sm:text-3xl">
                Hôm nay mình chuẩn bị đi đâu nhỉ?
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Chọn sự kiện có sẵn hoặc nhập sự kiện riêng để AI tạo 4 trạm hành trang cho bé!
              </p>
            </div>
          </div>

          {/* Ô cá nhân hóa tên bé & bạn đồng hành */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border-2 border-sky-100 bg-sky-50/60 p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-extrabold text-slate-700">
              <span>Tên thân mật của bé:</span>
              <input
                type="text"
                value={customNickname}
                onChange={(e) => setCustomNickname(e.target.value)}
                placeholder="Ví dụ: Bé Minh An"
                className="rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-sm font-bold text-slate-800 focus:border-teal-400 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-extrabold text-slate-700">
              <span>Bạn đồng hành / Món đồ bé thích:</span>
              <input
                type="text"
                value={customBuddy}
                onChange={(e) => setCustomBuddy(e.target.value)}
                placeholder="Ví dụ: Khủng Long Xanh"
                className="rounded-xl border-2 border-sky-200 bg-white px-3 py-2 text-sm font-bold text-slate-800 focus:border-teal-400 focus:outline-none"
              />
            </label>
          </div>

          {/* Ô nhập sự kiện riêng cho AI tạo */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerateJourney(customTopic);
            }}
            className="flex flex-col gap-2.5 sm:flex-row"
          >
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Hoặc gõ sự kiện riêng của bé (VD: Đi tiêm vắc-xin, Đi siêu thị cuối tuần)..."
              className="flex-1 rounded-2xl border-2 border-teal-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 focus:border-teal-500 focus:outline-none"
            />
            <Kid3DButton
              variant="mint"
              label={isGenerating ? "Đang tạo..." : "AI Tạo Hành Trang!"}
              emoji="✨"
              disabled={isGenerating || !customTopic.trim()}
              onClick={() => handleGenerateJourney(customTopic)}
            />
          </form>

          {/* 6 thẻ sự kiện mặc định nổi khối 3D */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_EVENT_CONFIGS.map((ev) => (
              <button
                key={ev.id}
                type="button"
                disabled={isGenerating}
                onClick={() => handleGenerateJourney(ev.title)}
                className="group flex flex-col overflow-hidden rounded-[24px] border-2 border-teal-200 border-b-[6px] bg-white text-left transition-all hover:-translate-y-1 hover:border-teal-400 active:translate-y-[3px]"
              >
                <div className="aspect-video w-full overflow-hidden bg-teal-50">
                  <img
                    src={ev.sceneImage}
                    alt={ev.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{ev.emoji}</span>
                    <h3 className="text-base font-extrabold text-slate-800">
                      {ev.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {ev.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Hành trình đã lưu gần đây */}
          {savedJourneys.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Hành trang đã chuẩn bị gần đây:
              </p>
              <div className="flex flex-wrap gap-2">
                {savedJourneys.slice(0, 4).map((j) => (
                  <button
                    key={j.id}
                    type="button"
                    onClick={() => startJourneySession(j)}
                    className="rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-xs font-extrabold text-teal-800 hover:bg-teal-100"
                  >
                    🎒 {j.eventTopic}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </StationShell>
    );
  }

  // ============================================================================
  // RENDER: GIAI ĐOẠN A — XẾP BA LÔ BẢO BỐI
  // ============================================================================
  if (phase === "PACK_BACKPACK" && activeJourney) {
    const allPacked = packedTools.length === 3;
    return (
      <StationShell
        title={activeJourney.eventTopic}
        subtitle="Giai đoạn 1 • Xếp Ba Lô Bảo Bối"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
        rightSlot={
          <button
            type="button"
            onClick={() => setPhase("SELECT")}
            className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600"
          >
            Chọn sự kiện khác
          </button>
        }
      >
        <section className="rounded-[30px] border-2 border-teal-200 border-b-[7px] bg-gradient-to-b from-sky-50 via-white to-teal-50/60 p-5 shadow-md sm:p-7">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
            {/* Bạn Khủng Long hồi hộp & Ba lô mở nắp */}
            <div className="flex flex-col items-center justify-center rounded-[26px] border-2 border-white bg-white/85 p-5 text-center shadow-sm">
              <div className="flex items-end justify-center gap-4">
                <img
                  src={
                    allPacked
                      ? "/images/stories/events/dino-calm.png"
                      : "/images/stories/events/dino-shy.png"
                  }
                  alt="Bạn Khủng Long Nhỏ"
                  className={`h-28 w-auto object-contain sm:h-36 ${
                    allPacked ? "animate-bounce-soft" : "animate-gentle-wobble"
                  }`}
                />
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData("text/plain");
                    if (id) handlePackTool(id);
                  }}
                  className={`relative rounded-3xl p-2 transition-all ${
                    backpackGlow
                      ? "bg-emerald-100/80 shadow-[0_0_24px_rgba(16,185,129,0.55)] scale-105"
                      : ""
                  }`}
                >
                  <img
                    src="/images/stories/events/backpack-open.png"
                    alt="Ba lô Điệp viên"
                    className="h-28 w-auto object-contain sm:h-36"
                  />
                  <span className="mt-1 inline-block rounded-full bg-teal-600 px-3 py-0.5 text-xs font-extrabold text-white">
                    Đã xếp {packedTools.length}/3 bảo bối
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm font-bold text-slate-700 sm:text-base">
                {allPacked
                  ? `Tuyệt vời! ${customBuddy} đã có đủ 3 bảo bối giác quan an toàn rồi!`
                  : `Bạn ${customBuddy} đang hơi hồi hộp một chút. ${customNickname} hãy chạm hoặc kéo 3 bảo bối vào Ba lô nhé!`}
              </p>
            </div>

            {/* 3 Bảo bối giác quan */}
            <div className="space-y-3">
              {SENSORY_BACKPACK_TOOLS.map((tool) => {
                const isPacked = packedTools.includes(tool.id);
                return (
                  <button
                    key={tool.id}
                    type="button"
                    draggable={!isPacked}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", tool.id)}
                    onClick={() => handlePackTool(tool.id)}
                    disabled={isPacked}
                    className={`flex w-full items-center gap-3.5 rounded-[22px] border-2 border-b-[5px] p-3.5 text-left transition-all ${
                      isPacked
                        ? "border-emerald-300 bg-emerald-50/80 opacity-85"
                        : "border-teal-200 bg-white hover:-translate-y-0.5 hover:border-teal-400 active:translate-y-[2px]"
                    }`}
                  >
                    <img
                      src={tool.imageSrc}
                      alt={tool.label}
                      className="h-14 w-14 shrink-0 object-contain"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 text-base font-extrabold text-slate-800">
                        <span>{tool.emoji}</span>
                        <span>{tool.label}</span>
                      </div>
                      <p className="text-xs font-semibold text-slate-500">
                        {tool.description}
                      </p>
                    </div>
                    {isPacked && (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    )}
                  </button>
                );
              })}

              {allPacked && (
                <div className="pt-2">
                  <Kid3DButton
                    variant="mint"
                    label="Vào Trạm 1 ngay!"
                    emoji="🌟"
                    className="w-full"
                    onClick={() => setPhase("STEP_STAGE")}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      </StationShell>
    );
  }

  // ============================================================================
  // RENDER: GIAI ĐOẠN C — KHIÊN ÁNH SÁNG & THẺ HÀNH TRANG SẴN SÀNG
  // ============================================================================
  if (phase === "MANTRA_SHIELD" && activeJourney) {
    const mantra = `${customNickname} dũng cảm, có ${customBuddy} kề bên, mọi việc đều thật yên bình!`;
    return (
      <StationShell
        title="Khiên Ánh Sáng Bình Tĩnh"
        subtitle="Giai đoạn 3 • Thực hành 2 nhịp thở ánh sáng"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="relative overflow-hidden rounded-[32px] border-2 border-teal-200 border-b-[8px] bg-gradient-to-b from-sky-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-10">
          {showShockwave && (
            <div className="animate-prism-shockwave pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 rounded-full border-[6px] border-amber-300" />
          )}

          <div className="mx-auto flex flex-col items-center">
            {/* Vòng tròn Khiên Ánh Sáng Cầu Vồng */}
            <div
              className="relative flex h-44 w-44 items-center justify-center rounded-full border-4 border-white shadow-[0_0_40px_rgba(45,212,191,0.45)] transition-transform duration-[2800ms] ease-in-out sm:h-52 sm:w-52"
              style={{
                background:
                  "conic-gradient(from 0deg, #99f6e4, #bae6fd, #ddd6fe, #fde68a, #99f6e4)",
                transform:
                  breathScale === "inhale"
                    ? "scale(1.18)"
                    : breathScale === "exhale"
                      ? "scale(0.95)"
                      : "scale(1)",
              }}
            >
              <div className="flex h-[82%] w-[82%] items-center justify-center rounded-full bg-white/90 p-3">
                <img
                  src={
                    showShockwave
                      ? "/images/stories/events/dino-brave.png"
                      : "/images/stories/events/tool-shield.png"
                  }
                  alt="Khiên Ánh Sáng"
                  className="h-24 w-24 object-contain sm:h-28 sm:w-28"
                />
              </div>
            </div>

            <h2 className="mt-5 text-xl font-extrabold text-teal-900 sm:text-2xl">
              “{mantra}”
            </h2>
            <button
              type="button"
              onClick={() =>
                speak(mantra, {
                  pitch: 1.06,
                  rate: 0.88,
                  userInitiated: true,
                })
              }
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-extrabold text-amber-900 shadow-2xs hover:bg-amber-100"
            >
              <Volume2 className="h-3.5 w-3.5 text-amber-600" />
              <span>Nghe câu thần chú</span>
            </button>
            <p className="mt-2 text-base font-bold text-slate-700">
              {breathText} {breathCycle > 0 ? `(Nhịp ${breathCycle}/2)` : ""}
            </p>

            <div className="mt-6">
              <Kid3DButton
                variant="mint"
                label={
                  isBreathing
                    ? "Đang thở cùng Khủng Long..."
                    : "Bắt đầu 2 nhịp thở ánh sáng!"
                }
                emoji="🌬️"
                disabled={isBreathing}
                onClick={handleStartBreathingShield}
              />
            </div>
          </div>
        </section>
      </StationShell>
    );
  }

  if (phase === "READY_CARD" && activeJourney) {
    return (
      <StationShell
        title="Thẻ Hành Trang Sẵn Sàng"
        subtitle="Hoàn thành Chặng 7 • Điệp Viên Tự Tin"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="relative mx-auto max-w-2xl overflow-hidden rounded-[32px] border-2 border-teal-300 border-b-[8px] bg-gradient-to-b from-teal-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
          {CELEBRATION_STARS.map((s) => (
            <span
              key={s.id}
              aria-hidden="true"
              style={{ left: s.left, top: s.top, animationDelay: s.delay }}
              className="animate-comic-heart pointer-events-none absolute text-base"
            >
              ⭐
            </span>
          ))}

          <img
            src="/images/stories/events/dino-brave.png"
            alt="Khủng Long Tự Tin High-five"
            className="mx-auto h-28 w-auto object-contain animate-bounce-soft"
          />
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-4 py-1 text-sm font-extrabold text-teal-800">
            <Sparkles className="h-4 w-4" /> Đập tay High-five! Sẵn sàng lên đường!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Điệp Viên Tự Tin {customNickname}! 🎉
          </h2>

          <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-amber-200 bg-white p-4">
              <div className="flex items-center justify-center gap-1.5 text-xl font-extrabold text-amber-600">
                <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                +3 Ngôi Sao Ánh Sáng
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Đã cất vào Khay Sao Khu Vườn
              </p>
            </div>
            <div className="rounded-2xl border-2 border-teal-200 bg-white p-4">
              <div className="text-lg font-extrabold text-teal-700">
                🏅 Huy hiệu Điệp Viên Tự Tin
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 7 • Hành Trang Sự Kiện Mới
              </p>
            </div>
          </div>

          {/* Tóm tắt 4 bước cho bố mẹ */}
          <div className="mb-5 text-left">
            <button
              type="button"
              onClick={() => setShowParentSummary((v) => !v)}
              className="mx-auto block rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
            >
              {showParentSummary
                ? "Ẩn tóm tắt 4 bước"
                : "📋 Xem nhanh tóm tắt 4 bước (Dành cho Bố Mẹ)"}
            </button>

            {showParentSummary && (
              <div className="mt-3 space-y-2 rounded-2xl border border-teal-200 bg-white p-4">
                {activeJourney.journey.steps.map((st) => (
                  <div key={st.stepNumber} className="text-xs font-semibold text-slate-700">
                    <strong>
                      Trạm {st.stepNumber} ({st.stepTitle}):
                    </strong>{" "}
                    {st.childFriendlyText} — <em>({st.sensoryNote})</em>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="mint"
              label="Chuẩn bị sự kiện khác!"
              emoji="🎒"
              onClick={() => setPhase("SELECT")}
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

  // ============================================================================
  // RENDER: GIAI ĐOẠN B — BẢN ĐỒ 4 TRẠM RADAR TUẦN TỰ
  // ============================================================================
  if (!activeJourney || !currentStep) return null;

  return (
    <StationShell
      title={activeJourney.eventTopic}
      subtitle={`Trạm ${currentStep.stepNumber}/4 • ${currentStep.stepTitle}`}
      ageMode={ageMode}
      onAgeModeChange={setAgeMode}
      autoVoice={autoVoice}
      onAutoVoiceToggle={() => {
        stop();
        toggleAutoVoice();
      }}
      rightSlot={
        <button
          type="button"
          onClick={() => setPhase("SELECT")}
          className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600"
        >
          Đổi sự kiện
        </button>
      }
    >
      {/* Thanh Đường Đi Radar Trạm 1 -> 2 -> 3 -> 4 */}
      <div className="rounded-[22px] border-2 border-white bg-white/90 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          {activeJourney.journey.steps.map((st, idx) => {
            const done = idx < stepIndex;
            const current = idx === stepIndex;
            return (
              <div key={st.stepNumber} className="flex flex-1 items-center gap-2">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                      done
                        ? "border-emerald-400 bg-emerald-400 text-white"
                        : current
                          ? "border-teal-500 bg-teal-500 text-white scale-110 shadow"
                          : "border-slate-200 bg-slate-100 text-slate-400"
                    }`}
                  >
                    {done ? "✓" : `T${st.stepNumber}`}
                  </div>
                  <span className="mt-1 hidden max-w-[95px] truncate text-[11px] font-extrabold text-slate-600 sm:block">
                    {st.stepTitle}
                  </span>
                </div>
                {idx < activeJourney.journey.steps.length - 1 && (
                  <div
                    className={`h-2 flex-1 rounded-full ${
                      done ? "bg-teal-400" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Khung Sân Khấu 16:9 Trung Tâm */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[30px] border-4 shadow-lg transition-all sm:aspect-[16/9] ${
          earmuffsOn
            ? "border-emerald-300 shadow-[0_0_28px_rgba(45,212,191,0.45)]"
            : "border-white"
        }`}
      >
        {presetMatch && !bgFailed ? (
          <img
            src={presetMatch.sceneImage}
            alt={activeJourney.eventTopic}
            onError={() => setBgFailed(true)}
            style={{
              transformOrigin: STEP_PAN_ORIGINS[stepIndex] ?? "50% 50%",
            }}
            className="animate-ken-burns h-full w-full object-cover select-none"
            draggable={false}
          />
        ) : (
          /* Sân Khấu Diorama 3D Pastel Ghép Lớp cho sự kiện AI tự tạo */
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-sky-100 via-teal-50 to-amber-50 p-6 text-center">
            <div className="flex items-center gap-4">
              <img
                src="/images/stories/events/backpack-open.png"
                alt="Ba lô"
                className="h-24 w-auto object-contain sm:h-32"
              />
              <span className="text-5xl sm:text-6xl">
                {currentStep.iconEmoji}
              </span>
            </div>
            <p className="mt-3 rounded-2xl bg-white/85 px-4 py-2 text-sm font-extrabold text-teal-900 shadow-sm sm:text-base">
              {activeJourney.eventTopic} — Trạm {currentStep.stepNumber}
            </p>
          </div>
        )}

        {/* Vòng sóng âm vàng mật ong khi nghe thử âm thanh */}
        {soundWaveActive && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="animate-ping h-40 w-40 rounded-full border-4 border-amber-300/85" />
          </div>
        )}

        {/* Khủng Long đồng hành ở góc phải & thanh Nhịp Tim Bình Yên */}
        <div className="absolute bottom-3 right-3 z-20 flex items-end gap-2 rounded-2xl border-2 border-white bg-white/90 px-3 py-2 shadow-md backdrop-blur-sm">
          {quietHearts && (
            <span className="animate-comic-heart text-xl">💚</span>
          )}
          <img
            src={
              earmuffsOn || calmHeartLevel >= 90
                ? "/images/stories/events/dino-calm.png"
                : "/images/stories/events/dino-shy.png"
            }
            alt="Bạn Khủng Long"
            className="h-14 w-auto object-contain sm:h-16"
          />
          <div className="w-24 sm:w-28">
            <div className="flex items-center justify-between text-[10px] font-extrabold text-teal-800">
              <span>Nhịp tim bình yên</span>
              <span>{calmHeartLevel}%</span>
            </div>
            <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${calmHeartLevel}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Câu dẫn ngắn gọn chữ to + Loa */}
      <div className="flex items-center gap-3 rounded-[24px] border-2 border-teal-200 bg-white p-4 shadow-sm">
        <span className="text-3xl select-none">{currentStep.iconEmoji}</span>
        <div className="flex-1">
          <h3 className="text-base font-extrabold text-teal-900 sm:text-lg">
            Trạm {currentStep.stepNumber}: {currentStep.stepTitle}
          </h3>
          <p className="mt-0.5 text-sm font-bold text-slate-700 sm:text-base">
            {currentStep.childFriendlyText}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            speak(
              `${currentStep.stepTitle}. ${currentStep.childFriendlyText}`,
              { pitch: 1.06, rate: 0.9, userInitiated: true }
            )
          }
          aria-label="Nghe lại hướng dẫn trạm này"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300 border-b-[4px] bg-amber-100 text-amber-800"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Khay Bảo Bối Bấm Dùng Thật Ngay Trên Sân Khấu */}
      <div className="rounded-[26px] border-2 border-teal-200 bg-white/95 p-4 shadow-sm">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wide text-teal-700">
          Dùng thử Bảo Bối Giác Quan ({currentStep.sensoryNote}):
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={handlePreviewSound}
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 border-b-[4px] bg-amber-50 px-3 py-2.5 text-xs font-extrabold text-amber-900 active:translate-y-[2px] sm:text-sm"
          >
            <Volume2 className="h-4 w-4 text-amber-600" />
            <span>Nghe thử âm thanh trước</span>
          </button>

          <button
            type="button"
            onClick={handleToggleEarmuffs}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 border-b-[4px] px-3 py-2.5 text-xs font-extrabold active:translate-y-[2px] sm:text-sm ${
              earmuffsOn
                ? "border-emerald-400 bg-emerald-100 text-emerald-900"
                : "border-sky-200 bg-sky-50 text-sky-900"
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>{earmuffsOn ? "Đang đeo Chụp Tai Êm ✓" : "🎧 Đeo Chụp Tai Êm"}</span>
          </button>

          <button
            type="button"
            onClick={handleSootheDino}
            className="flex items-center justify-center gap-2 rounded-2xl border-2 border-teal-300 border-b-[4px] bg-teal-50 px-3 py-2.5 text-xs font-extrabold text-teal-900 active:translate-y-[2px] sm:text-sm"
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>⛺ Xoa dịu Khủng Long</span>
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <Kid3DButton
            variant="mint"
            label={
              stepIndex + 1 < activeJourney.journey.steps.length
                ? "Khủng Long yên tâm rồi — Qua Trạm tiếp theo!"
                : "Mở Khiên Ánh Sáng Bình Tĩnh!"
            }
            emoji="🌟"
            onClick={handleAdvanceStep}
          />
        </div>
      </div>
    </StationShell>
  );
}
