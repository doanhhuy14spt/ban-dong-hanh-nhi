"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sparkles, Star, Volume2 } from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import type { AgeMode } from "@/data/ballPassStories";
import {
  HABIT_TRAIN_TRIPS,
  type HabitTrainTrip,
  type HabitWagon,
  type TrainSkyTheme,
} from "@/data/habitTrainStories";
import {
  useKidVoiceover,
  useSyncedAutoVoice,
} from "@/hooks/useKidVoiceover";
import {
  playBubblePop,
  playCelebration,
  playChuggaLoop,
  playMagnetBounce,
  playMagnetSnap,
  playTrainWhistle,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";

const SOAP_BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${8 + ((i * 7) % 84)}%`,
  top: `${12 + ((i * 13) % 48)}%`,
  size: 20 + (i % 4) * 8,
  delay: `${(i * 220) % 1800}ms`,
}));

const NIGHT_FIREFLIES = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 11) % 92)}%`,
  top: `${8 + ((i * 17) % 58)}%`,
  size: 4 + (i % 3) * 2,
  delay: `${(i * 180) % 2000}ms`,
}));

function shuffleWagons(wagons: HabitWagon[]): HabitWagon[] {
  const arr = [...wagons];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Đảm bảo không trùng 100% thứ tự 1-2-3-4 ngay từ đầu
  if (arr.every((w, idx) => w.order === idx + 1) && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

function getSkyOverlayClass(theme: TrainSkyTheme): string {
  switch (theme) {
    case "sunrise":
      return "from-amber-200/35 via-sky-100/15 to-transparent";
    case "midday_bubbles":
      return "from-sky-300/25 via-cyan-100/15 to-transparent";
    case "noon_warm":
      return "from-orange-200/25 via-amber-100/10 to-transparent";
    case "sunset_lamp":
      return "from-amber-400/30 via-orange-200/20 to-transparent";
    case "starry_night":
      return "from-indigo-950/70 via-slate-900/45 to-indigo-950/20";
  }
}

export function HabitTrainStage() {
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [tripIndex, setTripIndex] = useState(0);

  const currentTrip: HabitTrainTrip =
    HABIT_TRAIN_TRIPS[tripIndex] ?? HABIT_TRAIN_TRIPS[0];

  const [coupledWagons, setCoupledWagons] = useState<HabitWagon[]>([]);
  const [yardWagons, setYardWagons] = useState<HabitWagon[]>(() =>
    shuffleWagons(HABIT_TRAIN_TRIPS[0].wagons)
  );
  const [poppedBubbles, setPoppedBubbles] = useState<number[]>([]);
  const [joltTrain, setJoltTrain] = useState(false);
  const [snapSparkIndex, setSnapSparkIndex] = useState<number | null>(null);
  const [bouncingWagonId, setBouncingWagonId] = useState<string | null>(null);
  const [mascotText, setMascotText] = useState(currentTrip.introVoice);
  const [isDeparting, setIsDeparting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [locoFailed, setLocoFailed] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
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

  // Khởi tạo mỗi chuyến tàu mới
  useEffect(() => {
    clearAllTimers();
    const trip = HABIT_TRAIN_TRIPS[tripIndex] ?? HABIT_TRAIN_TRIPS[0];
    setCoupledWagons([]);
    setYardWagons(shuffleWagons(trip.wagons));
    setPoppedBubbles([]);
    setJoltTrain(false);
    setSnapSparkIndex(null);
    setBouncingWagonId(null);
    setIsDeparting(false);
    setBgFailed(false);
    setMascotText(trip.introVoice);

    if (autoVoice) {
      speak(trip.introVoice, {
        pitch: 1.06,
        rate: trip.voiceRate,
        force: true,
      });
    }

    return () => clearAllTimers();
  }, [tripIndex, autoVoice, clearAllTimers, speak]);

  useEffect(() => {
    return () => stop();
  }, [stop]);

  const expectedOrder = coupledWagons.length + 1;
  const allCoupled = coupledWagons.length === 4;
  const isNightTrip = currentTrip.skyTheme === "starry_night";

  const handleTryCoupleWagon = useCallback(
    (wagon: HabitWagon) => {
      if (isDeparting || allCoupled) return;

      if (wagon.order !== expectedOrder) {
        playMagnetBounce();
        setWrongAttempts((w) => w + 1);
        setBouncingWagonId(wagon.id);
        scheduleTimer(() => setBouncingWagonId(null), 420);
        setMascotText(wagon.paradoxHint);
        if (autoVoice) {
          speak(wagon.paradoxHint, {
            pitch: 1.08,
            rate: currentTrip.voiceRate,
            force: true,
          });
        }
        return;
      }

      // Lắp đúng toa -> Magnetic Snap!
      const snapIdx = coupledWagons.length;
      playMagnetSnap(snapIdx);
      setCoupledWagons((prev) => [...prev, wagon]);
      setYardWagons((prev) => prev.filter((w) => w.id !== wagon.id));
      setJoltTrain(true);
      setSnapSparkIndex(snapIdx);
      setMascotText(wagon.voiceover);

      scheduleTimer(() => setJoltTrain(false), 300);
      scheduleTimer(() => setSnapSparkIndex(null), 650);

      if (autoVoice) {
        speak(wagon.voiceover, {
          pitch: 1.06,
          rate: currentTrip.voiceRate,
          force: true,
        });
      }
    },
    [
      allCoupled,
      autoVoice,
      coupledWagons.length,
      currentTrip.voiceRate,
      expectedOrder,
      isDeparting,
      scheduleTimer,
      speak,
    ]
  );

  const handleDepartTrain = () => {
    if (!allCoupled || isDeparting) return;
    setIsDeparting(true);
    playTrainWhistle(isNightTrip);
    scheduleTimer(() => {
      playChuggaLoop();
    }, 320);

    const departDuration = isNightTrip ? 2300 : 1850;
    scheduleTimer(() => {
      if (tripIndex + 1 < HABIT_TRAIN_TRIPS.length) {
        setTripIndex((i) => i + 1);
      } else {
        playCelebration();
        if (!savedStars) {
          setSavedStars(true);
          try {
            const child = ensureActiveChildForPlay();
            const accuracy = Math.max(
              60,
              Math.round(((20 - Math.min(10, wrongAttempts)) / 20) * 100)
            );
            saveGameSessionAndEvents(
              {
                id: createUuid(),
                childId: child.id,
                gameType: "routine_train",
                playedAt: new Date().toISOString(),
                durationSeconds: 120,
                accuracyRate: accuracy,
                calmCornerVisits: 0,
                starsEarned: 3,
                summaryMetrics: {
                  activityKey: "routine_train",
                  firstAttemptCorrectCount: Math.max(1, 5 - wrongAttempts),
                  totalQuestions: 5,
                },
              },
              []
            );
          } catch {
            // Bỏ qua lỗi localStorage
          }
        }
        setShowCelebration(true);
      }
    }, departDuration);
  };

  // Highlight toa đúng kế tiếp nhẹ nhàng cho chế độ Mầm non (3–5t)
  const preschoolNextId = useMemo(() => {
    if (ageMode !== "preschool") return null;
    return yardWagons.find((w) => w.order === expectedOrder)?.id ?? null;
  }, [ageMode, expectedOrder, yardWagons]);

  if (showCelebration) {
    return (
      <StationShell
        title="Đoàn Tàu Thói Quen Vui Vẻ"
        subtitle="Chặng 5 • Chuyến Tàu Sao Mai"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="mx-auto max-w-2xl rounded-[32px] border-2 border-sky-300 border-b-[8px] bg-gradient-to-b from-sky-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
          <div className="mx-auto mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-tr from-sky-400 via-teal-400 to-amber-300 text-5xl shadow-lg animate-bounce-soft">
            🚂
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-4 py-1 text-sm font-extrabold text-sky-800">
            <Sparkles className="h-4 w-4" /> Hoàn thành 5 chuyến tàu trong ngày!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Trưởng Tàu Tự Lập! 🎉
          </h2>
          <p className="mt-2 text-base font-semibold text-slate-600">
            Bé đã biết tự sắp xếp gọn gàng từ lúc thức dậy buổi sáng cho đến khi đi ngủ bình yên!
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
            <div className="rounded-2xl border-2 border-sky-200 bg-white p-4">
              <div className="text-lg font-extrabold text-sky-700">
                🏅 Huy hiệu Trưởng Tàu Tự Lập
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 5 • Đoàn Tàu Thói Quen
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="sky"
              label="Lái tàu lại từ sáng!"
              emoji="🚂"
              onClick={() => {
                setShowCelebration(false);
                setWrongAttempts(0);
                setSavedStars(false);
                setTripIndex(0);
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
      title="Đoàn Tàu Thói Quen Vui Vẻ"
      subtitle={`${currentTrip.subtitle} • ${currentTrip.title}`}
      ageMode={ageMode}
      onAgeModeChange={setAgeMode}
      autoVoice={autoVoice}
      onAutoVoiceToggle={() => {
        stop();
        toggleAutoVoice();
      }}
    >
      {/* Thanh tiến trình 5 chuyến tàu xuyên ngày */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[22px] border-2 border-white bg-white/90 px-4 py-2.5 shadow-sm">
        <span className="text-xs font-extrabold text-sky-800 sm:text-sm">
          🚂 Chuyến {tripIndex + 1}/5: {currentTrip.title}
        </span>
        <div className="flex items-center gap-2">
          {HABIT_TRAIN_TRIPS.map((t, idx) => {
            const done = idx < tripIndex;
            const current = idx === tripIndex;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTripIndex(idx)}
                title={t.title}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                  done
                    ? "border-amber-400 bg-amber-300 text-amber-950"
                    : current
                      ? "border-sky-500 bg-sky-500 text-white scale-110 shadow"
                      : "border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                {done ? "⭐" : idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sân Khấu Đường Ray 2.5D & Bầu Trời Động */}
      <div className="relative min-h-[340px] w-full overflow-hidden rounded-[30px] border-4 border-white bg-sky-100 shadow-[0_18px_40px_-12px_rgba(2,132,199,0.28)] sm:min-h-[390px]">
        {/* Ảnh bối cảnh Google Flow */}
        {!bgFailed && (
          <img
            src={currentTrip.bgImage}
            alt={currentTrip.title}
            onError={() => setBgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-85 select-none"
            draggable={false}
          />
        )}

        {/* Bầu trời chuyển sắc theo thời gian trong ngày */}
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${getSkyOverlayClass(
            currentTrip.skyTheme
          )}`}
        />

        {/* Chuyến 2: 14 bong bóng xà phòng chạm nổ pop */}
        {currentTrip.skyTheme === "midday_bubbles" &&
          SOAP_BUBBLES.map((b) =>
            poppedBubbles.includes(b.id) ? null : (
              <button
                key={b.id}
                type="button"
                aria-label="Chạm nổ bong bóng xà phòng"
                onClick={() => {
                  playBubblePop();
                  setPoppedBubbles((prev) => [...prev, b.id]);
                }}
                style={{
                  left: b.left,
                  top: b.top,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  animationDelay: b.delay,
                }}
                className="animate-soap-bubble absolute z-20 rounded-full border-2 border-white/90 bg-cyan-100/40 shadow-[inset_0_2px_6px_rgba(255,255,255,0.9)] backdrop-blur-[1px] transition-transform hover:scale-110"
              />
            )
          )}

        {/* Chuyến 5: Trời đêm trăng sao & 25 đom đóm nhấp nháy */}
        {isNightTrip && (
          <>
            <div className="pointer-events-none absolute right-6 top-5 z-10 text-4xl drop-shadow-[0_0_14px_rgba(253,224,71,0.85)]">
              🌙
            </div>
            {NIGHT_FIREFLIES.map((f) => (
              <span
                key={f.id}
                aria-hidden="true"
                style={{
                  left: f.left,
                  top: f.top,
                  width: `${f.size}px`,
                  height: `${f.size}px`,
                  animationDelay: f.delay,
                }}
                className="animate-firefly pointer-events-none absolute z-10 rounded-full bg-amber-200 shadow-[0_0_10px_#FDE047]"
              />
            ))}
          </>
        )}

        {/* Vùng Đoàn Tàu & Đường Ray Gỗ-Thép 3D ở phần dưới sân khấu */}
        <div className="relative z-20 mt-36 flex flex-col justify-end px-3 pb-4 pt-6 sm:mt-44 sm:px-6">
          <div
            className={`relative flex items-end gap-1.5 sm:gap-2.5 ${
              isDeparting
                ? isNightTrip
                  ? "animate-train-night-ascend"
                  : "animate-train-depart"
                : joltTrain
                  ? "animate-train-jolt"
                  : ""
            }`}
          >
            {/* Đầu Tàu Sao Mai bên trái */}
            <div className="relative shrink-0">
              {/* Chùm đèn pha vàng ấm khi Chuyến 5 */}
              {isNightTrip && (
                <div
                  className="pointer-events-none absolute -left-28 top-1/2 h-16 w-28 -translate-y-1/2 opacity-75 blur-[2px]"
                  style={{
                    background:
                      "linear-gradient(270deg, rgba(253,224,71,0.75), transparent)",
                    clipPath: "polygon(100% 35%, 0% 0%, 0% 100%, 100% 65%)",
                  }}
                />
              )}

              {/* Khói hình sao/tim khi tàu khởi hành */}
              {isDeparting && (
                <div className="pointer-events-none absolute -top-10 left-4 flex gap-1.5">
                  <span className="animate-comic-heart text-xl">⭐</span>
                  <span className="animate-comic-heart text-lg">💛</span>
                </div>
              )}

              {!locoFailed ? (
                <img
                  src="/images/stories/train/locomotive-saomai.png"
                  alt="Đầu tàu Sao Mai"
                  onError={() => setLocoFailed(true)}
                  className="h-24 w-auto object-contain drop-shadow-lg sm:h-32"
                  draggable={false}
                />
              ) : (
                <div className="flex h-24 w-28 items-center justify-center rounded-2xl border-2 border-red-300 bg-red-500 text-4xl text-white shadow-md sm:h-32 sm:w-36">
                  🚂
                </div>
              )}
            </div>

            {/* 4 Vị Trí Khớp Nối Toa Tàu (1 -> 2 -> 3 -> 4) */}
            <div className="grid flex-1 grid-cols-4 gap-1.5 sm:gap-2.5">
              {[0, 1, 2, 3].map((slotIdx) => {
                const coupled = coupledWagons[slotIdx];
                const isNextSlot = slotIdx === coupledWagons.length;
                const isSparking = snapSparkIndex === slotIdx;

                return (
                  <div
                    key={slotIdx}
                    onDragOver={(e) => {
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData("text/plain");
                      const found = yardWagons.find((w) => w.id === id);
                      if (found) handleTryCoupleWagon(found);
                    }}
                    className={`relative flex min-h-[82px] flex-col items-center justify-center rounded-2xl border-2 p-1.5 text-center transition-all sm:min-h-[104px] sm:p-2 ${
                      coupled
                        ? "border-amber-300 border-b-[5px] bg-gradient-to-b from-amber-50 to-orange-100 shadow-md"
                        : isNextSlot
                          ? "border-dashed border-sky-400 bg-white/80 shadow-[0_0_16px_rgba(56,189,248,0.45)]"
                          : "border-dashed border-white/75 bg-white/55"
                    }`}
                  >
                    {/* Tia sao vàng khi vừa khớp nam châm */}
                    {isSparking && (
                      <span
                        aria-hidden="true"
                        className="absolute -left-2 -top-2 z-30 text-xl animate-ping"
                      >
                        ✨
                      </span>
                    )}

                    {/* Thanh khớp nối nam châm phát sáng */}
                    <div
                      className={`absolute -left-2 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border ${
                        coupled || allCoupled
                          ? "border-amber-500 bg-amber-400 shadow-[0_0_8px_#FBBF24]"
                          : "border-slate-300 bg-slate-200"
                      }`}
                    />

                    {coupled ? (
                      <>
                        <span className="text-2xl sm:text-3xl">
                          {coupled.emoji}
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-[10px] font-extrabold leading-tight text-slate-800 sm:text-xs">
                          {coupled.label}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-extrabold text-slate-500 sm:text-sm">
                        Toa {slotIdx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Đường ray gỗ-thép 3D hoặc Dải ánh sáng sao Chuyến 5 */}
          <div
            className={`mt-1 h-4 w-full rounded-full border-t-2 ${
              isNightTrip && allCoupled
                ? "border-amber-300 bg-gradient-to-r from-amber-300 via-sky-300 to-violet-400 shadow-[0_0_18px_rgba(251,191,36,0.8)]"
                : "border-slate-400 bg-gradient-to-r from-amber-800/85 via-amber-700/85 to-amber-800/85"
            }`}
          />
        </div>
      </div>

      {/* Bong bóng thoại Mascot Cún */}
      <div className="flex items-center gap-3 rounded-[24px] border-2 border-sky-200 bg-white p-3.5 shadow-sm sm:p-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-2xl ${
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
          onClick={() =>
            speak(mascotText, {
              pitch: 1.06,
              rate: currentTrip.voiceRate,
              userInitiated: true,
            })
          }
          aria-label="Nghe lại hướng dẫn"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300 border-b-[4px] bg-amber-100 text-amber-800 active:translate-y-[2px]"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Bãi đỗ Toa tàu (Kéo thả hoặc Chạm để lắp) / Cần gạt Khởi Hành */}
      <div className="rounded-[26px] border-2 border-sky-200 bg-white/95 p-4 shadow-sm">
        {allCoupled ? (
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <p className="text-base font-extrabold text-sky-900">
              Tuyệt vời! 4 toa tàu đã nối liền mạch sẵn sàng rồi!
            </p>
            <Kid3DButton
              variant="sky"
              label={
                isNightTrip
                  ? "Bay lên bầu trời sao!"
                  : "Kéo Còi Lăn Bánh!"
              }
              emoji="🚂"
              disabled={isDeparting}
              onClick={handleDepartTrain}
              className="min-w-[260px]"
            />
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm font-extrabold text-sky-900 sm:text-base">
              Chạm hoặc kéo toa tiếp theo vào <strong>Toa {expectedOrder}</strong> nhé:
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {yardWagons.map((wagon) => {
                const isBouncing = bouncingWagonId === wagon.id;
                const isHinted = preschoolNextId === wagon.id;
                return (
                  <div
                    key={wagon.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", wagon.id);
                    }}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleTryCoupleWagon(wagon)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleTryCoupleWagon(wagon);
                      }
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-[22px] border-2 border-b-[6px] p-3.5 transition-all hover:-translate-y-0.5 active:translate-y-[3px] ${
                      isBouncing ? "animate-gentle-wobble" : ""
                    } ${
                      isHinted
                        ? "border-amber-400 bg-amber-50/90 shadow-md"
                        : "border-sky-200 bg-white hover:border-sky-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl select-none" aria-hidden="true">
                        {wagon.emoji}
                      </span>
                      <span className="text-sm font-extrabold text-slate-800">
                        {wagon.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(wagon.label, {
                          pitch: 1.08,
                          rate: currentTrip.voiceRate,
                          userInitiated: true,
                        });
                      }}
                      aria-label={`Nghe tên toa: ${wagon.label}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </StationShell>
  );
}
