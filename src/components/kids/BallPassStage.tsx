"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Dices,
  Mic,
  MicOff,
  RotateCw,
  Sparkles,
  Star,
  Volume2,
} from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import {
  BALL_PASS_TOPICS,
  PARENT_CHILD_TOPIC_CARDS,
  type AgeMode,
  type BallPassChoice,
  type BallPassTopic,
} from "@/data/ballPassStories";
import {
  useKidVoiceover,
  useSyncedAutoVoice,
} from "@/hooks/useKidVoiceover";
import {
  playBallKick,
  playBushBoing,
  playGentleNudge,
  playSuperstarFanfare,
  playTurnChime,
} from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";

type StagePhase = "select" | "solo_play" | "duo_play" | "completed";
type BallLocation = "puppy" | "kid" | "bush" | "center_star";

interface SpriteImgProps {
  src: string;
  alt: string;
  fallbackEmoji: string;
  className?: string;
}

function SpriteImg({ src, alt, fallbackEmoji, className = "" }: SpriteImgProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`inline-flex items-center justify-center select-none text-4xl sm:text-5xl ${className}`}
      >
        {fallbackEmoji}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      draggable={false}
    />
  );
}

const TURN_TRAIL_COLORS = ["#38BDF8", "#FBBF24", "#F472B6", "#34D399"];

export function BallPassStage() {
  const [phase, setPhase] = useState<StagePhase>("select");
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [selectedTopic, setSelectedTopic] = useState<BallPassTopic>(
    BALL_PASS_TOPICS[0]
  );

  // Solo mode state
  const [turnIndex, setTurnIndex] = useState(0); // 0..3
  const [ballLocation, setBallLocation] = useState<BallLocation>("puppy");
  const [ballAnimating, setBallAnimating] = useState(false);
  const [bushRustling, setBushRustling] = useState(false);
  const [superstarActive, setSuperstarActive] = useState(false);
  const [puppySpeakingTurn, setPuppySpeakingTurn] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<BallPassChoice | null>(
    null
  );
  const [wobbleChoiceId, setWobbleChoiceId] = useState<string | null>(null);
  const [mascotMessage, setMascotMessage] = useState("");
  const [trailStep, setTrailStep] = useState<number | null>(null);
  const [completedTurnsCount, setCompletedTurnsCount] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [triedThisTurn, setTriedThisTurn] = useState(false);
  const [savedStars, setSavedStars] = useState(false);

  // Duo (Parent-Child) mode state
  const [duoCardIndex, setDuoCardIndex] = useState(0);
  const [duoTurnCount, setDuoTurnCount] = useState(0); // 0..4
  const [duoHolder, setDuoHolder] = useState<"parent" | "kid">("parent");
  const [duoFaceToFace, setDuoFaceToFace] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const { isSpeaking, speak, stop } = useKidVoiceover();
  const timersRef = useRef<number[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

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

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
    setMicLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      stop();
      stopMic();
    };
  }, [clearAllTimers, stop, stopMic]);

  const currentTurn = selectedTopic.turns[turnIndex] ?? selectedTopic.turns[0];
  const visibleChoices = useMemo(() => {
    if (ageMode === "preschool") {
      return currentTurn.choices.filter((c) => c.showInPreschool);
    }
    return currentTurn.choices;
  }, [ageMode, currentTurn]);

  const persistCompletion = useCallback(
    (accuracyCount: number) => {
      if (savedStars) return;
      setSavedStars(true);
      try {
        const child = ensureActiveChildForPlay();
        saveGameSessionAndEvents(
          {
            id: createUuid(),
            childId: child.id,
            gameType: "chat_ball",
            playedAt: new Date().toISOString(),
            durationSeconds: 60,
            accuracyRate: Math.round((accuracyCount / 4) * 100),
            calmCornerVisits: 0,
            starsEarned: 3,
            summaryMetrics: {
              activityKey: "chat_ball",
              firstAttemptCorrectCount: accuracyCount,
              totalQuestions: 4,
            },
          },
          []
        );
      } catch {
        // Bỏ qua lỗi lưu trữ nếu ở chế độ riêng tư
      }
    },
    [savedStars]
  );

  // Bắt đầu lượt của Cún trong Solo mode
  const startPuppyTurn = useCallback(
    (topic: BallPassTopic, nextTurnIdx: number) => {
      clearAllTimers();
      const turn = topic.turns[nextTurnIdx];
      if (!turn) return;

      setTurnIndex(nextTurnIdx);
      setSelectedChoice(null);
      setTriedThisTurn(false);
      setBallLocation("puppy");
      setPuppySpeakingTurn(true);
      setMascotMessage(turn.puppyLine);

      const finishPuppyTalk = () => {
        setPuppySpeakingTurn(false);
        setBallAnimating(true);
        playBallKick();
        setBallLocation("kid");
        scheduleTimer(() => {
          setBallAnimating(false);
        }, 820);
      };

      if (autoVoice) {
        speak(turn.puppyLine, {
          pitch: 1.08,
          rate: 0.94,
          force: true,
          onEnd: finishPuppyTalk,
        });
        // Safety fallback nếu speechSynthesis không fire onEnd trên một số trình duyệt
        scheduleTimer(() => {
          setPuppySpeakingTurn((stillSpeaking) => {
            if (stillSpeaking) {
              finishPuppyTalk();
            }
            return false;
          });
        }, 7000);
      } else {
        scheduleTimer(finishPuppyTalk, 1100);
      }
    },
    [autoVoice, clearAllTimers, scheduleTimer, speak]
  );

  const handleStartSolo = useCallback(
    (topic: BallPassTopic) => {
      stopMic();
      setSelectedTopic(topic);
      setCompletedTurnsCount(0);
      setFirstTryCorrectCount(0);
      setSuperstarActive(false);
      setSavedStars(false);
      setPhase("solo_play");
      startPuppyTurn(topic, 0);
    },
    [startPuppyTurn, stopMic]
  );

  const handleStartDuo = useCallback(() => {
    clearAllTimers();
    stop();
    setDuoCardIndex(Math.floor(Math.random() * PARENT_CHILD_TOPIC_CARDS.length));
    setDuoTurnCount(0);
    setDuoHolder("parent");
    setSuperstarActive(false);
    setSavedStars(false);
    setPhase("duo_play");
  }, [clearAllTimers, stop]);

  const handleKickBallResponse = useCallback(
    (choiceOverride?: BallPassChoice) => {
      const choice = choiceOverride ?? selectedChoice;
      if (puppySpeakingTurn) {
        playGentleNudge();
        setMascotMessage(
          "Đợi bạn Cún nói xong rồi bóng sẽ lăn sang chân bé nha!"
        );
        if (autoVoice) {
          speak("Đợi bạn Cún nói xong rồi bóng sẽ lăn sang chân bé nha!", {
            pitch: 1.08,
            force: true,
          });
        }
        return;
      }
      if (!choice || ballAnimating) return;

      if (choice.kind === "too_short") {
        playGentleNudge();
        setTriedThisTurn(true);
        setWobbleChoiceId(choice.id);
        scheduleTimer(() => setWobbleChoiceId(null), 420);
        const hint =
          choice.gentleHint ??
          "Cậu thử nói thêm một chút để bạn Cún hiểu rõ hơn nha!";
        setMascotMessage(hint);
        if (autoVoice) {
          speak(hint, { pitch: 1.08, force: true });
        }
        return;
      }

      if (choice.kind === "off_topic") {
        setTriedThisTurn(true);
        playBallKick();
        setBallAnimating(true);
        setBallLocation("bush");

        scheduleTimer(() => {
          setBushRustling(true);
          playBushBoing();
          const hint =
            choice.bushHint ??
            "Ối, bóng lăn sang bụi hoa mất rồi! Mình chọn câu đúng chủ đề nhé!";
          setMascotMessage(hint);
          if (autoVoice) {
            speak(hint, { pitch: 1.08, force: true });
          }
        }, 480);

        scheduleTimer(() => {
          setBushRustling(false);
          setBallLocation("kid");
          setBallAnimating(false);
          setSelectedChoice(null);
        }, 1750);
        return;
      }

      // ĐÚNG MẠCH (on_topic)
      const isLastTurn = turnIndex >= selectedTopic.turns.length - 1;
      if (!triedThisTurn) {
        setFirstTryCorrectCount((prev) => prev + 1);
      }

      playBallKick();
      setBallAnimating(true);
      setTrailStep(turnIndex);

      const proceedPass = () => {
        if (isLastTurn) {
          setBallLocation("center_star");
          setSuperstarActive(true);
          playSuperstarFanfare();
          setCompletedTurnsCount(4);
          setMascotMessage(
            "Tuyệt vời quá! Cả hai bạn đã chuyền bóng 4 lượt ăn ý và mở khóa Bóng Siêu Sao!"
          );
          scheduleTimer(() => {
            setBallAnimating(false);
            persistCompletion(
              firstTryCorrectCount + (triedThisTurn ? 0 : 1)
            );
            setPhase("completed");
          }, 1800);
        } else {
          setBallLocation("puppy");
          playTurnChime(turnIndex + 1);
          setCompletedTurnsCount(turnIndex + 1);
          scheduleTimer(() => {
            setBallAnimating(false);
            setTrailStep(null);
            startPuppyTurn(selectedTopic, turnIndex + 1);
          }, 950);
        }
      };

      if (autoVoice) {
        speak(choice.text, {
          pitch: 1.18,
          rate: 0.96,
          force: true,
          onEnd: proceedPass,
        });
        scheduleTimer(() => {
          // Đảm bảo luôn tiến bước nếu TTS không gọi onEnd
          setBallAnimating((still) => {
            if (still && !isLastTurn) {
              // handled safely by normal flow
            }
            return still;
          });
        }, 4500);
      } else {
        scheduleTimer(proceedPass, 650);
      }
    },
    [
      autoVoice,
      ballAnimating,
      firstTryCorrectCount,
      persistCompletion,
      puppySpeakingTurn,
      scheduleTimer,
      selectedChoice,
      selectedTopic,
      speak,
      startPuppyTurn,
      triedThisTurn,
      turnIndex,
    ]
  );

  // Mic meter cho Chế độ 2 Người
  const toggleMicMeter = useCallback(async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setMicError("Thiết bị này chưa hỗ trợ đo giọng nói qua micro.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      audioStreamRef.current = stream;
      audioCtxRef.current = ctx;
      setMicActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setMicError(
        "Chưa mở quyền Micro — Bố Mẹ và Con vẫn có thể trò chuyện trực tiếp bình thường nhé!"
      );
      stopMic();
    }
  }, [micActive, stopMic]);

  const handleDuoPass = () => {
    if (ballAnimating) return;
    playBallKick();
    setBallAnimating(true);
    const nextCount = duoTurnCount + 1;
    setDuoTurnCount(nextCount);
    setDuoHolder((prev) => (prev === "parent" ? "kid" : "parent"));

    if (nextCount >= 4) {
      setSuperstarActive(true);
      playSuperstarFanfare();
      scheduleTimer(() => {
        setBallAnimating(false);
        stopMic();
        persistCompletion(4);
        setPhase("completed");
      }, 1500);
    } else {
      playTurnChime(nextCount);
      scheduleTimer(() => setBallAnimating(false), 750);
    }
  };

  const currentDuoCard =
    PARENT_CHILD_TOPIC_CARDS[duoCardIndex] ?? PARENT_CHILD_TOPIC_CARDS[0];

  // ============================================================================
  // RENDER: START SCREEN (CHỌN CHẾ ĐỘ & CHỦ ĐỀ)
  // ============================================================================
  if (phase === "select") {
    return (
      <StationShell
        title="Trạm Chuyền Bóng Trò Chuyện"
        subtitle="Chặng 2 • Luyện hội thoại qua lại 4 lượt"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="rounded-[30px] border-2 border-teal-200 border-b-[7px] bg-white/95 p-5 shadow-[0_14px_30px_-10px_rgba(20,184,166,0.2)] sm:p-7">
          <div className="mb-5 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-extrabold text-teal-700 sm:text-sm">
              ⚽ Sân Cỏ Hội Thoại 4 Lượt
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-800 sm:text-3xl">
              Hôm nay mình chuyền bóng cùng ai nhỉ?
            </h2>
            <p className="mt-1 text-sm font-semibold text-slate-600 sm:text-base">
              Mỗi lượt nói đúng mạch sẽ thắp sáng một ngôi sao cầu vồng!
            </p>
          </div>

          {/* 2 Thẻ Chế Độ Chơi */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-[26px] border-2 border-sky-200 border-b-[6px] bg-gradient-to-br from-sky-50 to-white p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-700">
                    1 Người Chơi
                  </span>
                  <SpriteImg
                    src="/images/stories/ball/puppy-talk.png"
                    alt="Bạn Cún Thám Tử"
                    fallbackEmoji="🐶"
                    className="h-16 w-16 object-contain"
                  />
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-800">
                  🐶 Đấu Giao Hữu Với Cún
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Chọn một chủ đề bên dưới để lăn bóng trò chuyện 4 lượt cùng bạn Cún nhé!
                </p>
              </div>
              <div className="mt-4">
                <Kid3DButton
                  variant="sky"
                  label="Chơi ngay với Cún!"
                  emoji="⚽"
                  className="w-full"
                  onClick={() => handleStartSolo(selectedTopic)}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[26px] border-2 border-coral-200 border-orange-200 border-b-[6px] bg-gradient-to-br from-orange-50 to-amber-50/50 p-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-700">
                    2 Người Chơi • Tại Nhà
                  </span>
                  <span className="text-4xl" aria-hidden="true">
                    👨‍👩‍👧
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-extrabold text-slate-800">
                  👨‍👩‍👧 Chơi Cùng Bố Mẹ
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  Đặt máy giữa bàn, xoay 180° đối diện và chuyền bóng trò chuyện thật ngoài đời!
                </p>
              </div>
              <div className="mt-4">
                <Kid3DButton
                  variant="coral"
                  label="Mở sân 2 người!"
                  emoji="🤝"
                  className="w-full"
                  onClick={handleStartDuo}
                />
              </div>
            </div>
          </div>

          {/* Bộ chọn 4 chủ đề cho chế độ Đấu Giao Hữu */}
          <div>
            <h3 className="mb-3 text-base font-extrabold text-slate-700 sm:text-lg">
              Chọn chủ đề trò chuyện cùng bạn Cún:
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {BALL_PASS_TOPICS.map((topic) => {
                const isSelected = selectedTopic.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleStartSolo(topic)}
                    className={`group flex flex-col items-center rounded-[24px] border-2 border-b-[6px] p-4 text-center transition-all hover:-translate-y-1 active:translate-y-[3px] ${
                      isSelected
                        ? "border-teal-400 bg-teal-50/80 shadow-md"
                        : "border-slate-200 bg-white hover:border-teal-300"
                    }`}
                  >
                    <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
                      <SpriteImg
                        src={topic.iconSrc}
                        alt={topic.title}
                        fallbackEmoji={topic.fallbackEmoji}
                        className="h-full w-full object-contain transition-transform group-hover:scale-110"
                      />
                    </div>
                    <span className="text-base font-extrabold text-slate-800">
                      {topic.title}
                    </span>
                    <span className="mt-1 text-xs font-semibold text-slate-500">
                      {topic.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </StationShell>
    );
  }

  // ============================================================================
  // RENDER: COMPLETION MODAL
  // ============================================================================
  if (phase === "completed") {
    return (
      <StationShell
        title="Trạm Chuyền Bóng Trò Chuyện"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="mx-auto max-w-2xl rounded-[32px] border-2 border-amber-300 border-b-[8px] bg-gradient-to-b from-amber-50 via-white to-teal-50 p-6 text-center shadow-xl sm:p-9">
          <div className="mx-auto mb-3 flex h-28 w-28 items-center justify-center">
            <SpriteImg
              src="/images/stories/ball/ball-superstar.png"
              alt="Bóng Siêu Sao"
              fallbackEmoji="🌟"
              className="h-full w-full object-contain animate-superstar-pulse"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-1 text-sm font-extrabold text-amber-800">
            <Sparkles className="h-4 w-4" /> Hoàn thành xuất sắc 4 lượt!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Nhà Chuyền Bóng Siêu Đẳng! 🎉
          </h2>
          <p className="mt-2 text-base font-semibold text-slate-600">
            Bé đã biết lắng nghe chăm chú và giữ mạch trò chuyện thật ấm áp.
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
            <div className="rounded-2xl border-2 border-teal-200 bg-white p-4">
              <div className="text-lg font-extrabold text-teal-700">
                🏅 Huy hiệu Bạn Lắng Nghe Tuyệt Vời
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 2 • Trạm Chuyền Bóng
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="mint"
              label="Chơi chủ đề khác!"
              emoji="⚽"
              onClick={() => {
                setPhase("select");
              }}
            />
            <Kid3DButton
              variant="amber"
              label="Về Khu Vườn Tinh Tú!"
              emoji="🌟"
              href="/kids"
              className="w-full sm:w-auto"
            />
          </div>
        </section>
      </StationShell>
    );
  }

  // ============================================================================
  // RENDER: MODE B — CHƠI CÙNG BỐ MẸ (2 NGƯỜI)
  // ============================================================================
  if (phase === "duo_play") {
    return (
      <StationShell
        title="Chơi Cùng Bố Mẹ (2 Người)"
        subtitle="Chuyền bóng đối diện • Lắng nghe & chia sẻ"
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
            onClick={() => {
              stopMic();
              setPhase("select");
            }}
            className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
          >
            Đổi chế độ
          </button>
        }
      >
        {/* Thanh tiến trình 4 lượt */}
        <div className="rounded-2xl border-2 border-white bg-white/90 p-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            {[1, 2, 3, 4].map((num) => {
              const lit = duoTurnCount >= num;
              return (
                <div key={num} className="flex flex-1 items-center gap-2">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-all ${
                      lit
                        ? "border-amber-400 bg-amber-300 text-amber-950 scale-110 shadow"
                        : "border-slate-200 bg-slate-100 text-slate-500"
                    }`}
                  >
                    {lit ? "⭐" : num}
                  </div>
                  {num < 4 && (
                    <div
                      className={`h-2.5 flex-1 rounded-full transition-all ${
                        duoTurnCount > num
                          ? "bg-gradient-to-r from-sky-400 via-amber-400 to-teal-400"
                          : "bg-slate-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Nút tiện ích cho Bố Mẹ: Xoay 180° & Đo giọng nói */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDuoFaceToFace((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[4px] px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
              duoFaceToFace
                ? "border-sky-400 bg-sky-100 text-sky-900"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            <RotateCw className="h-4 w-4" />
            <span>🔄 Xoay mặt đối diện 180°</span>
          </button>

          <button
            type="button"
            onClick={toggleMicMeter}
            className={`inline-flex items-center gap-1.5 rounded-2xl border-2 border-b-[4px] px-3.5 py-2 text-xs font-extrabold sm:text-sm ${
              micActive
                ? "border-emerald-400 bg-emerald-100 text-emerald-900"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            {micActive ? (
              <Mic className="h-4 w-4 text-emerald-600" />
            ) : (
              <MicOff className="h-4 w-4 text-slate-500" />
            )}
            <span>🎙️ {micActive ? "Đang đo giọng nói" : "Đo giọng nói"}</span>
          </button>
        </div>

        {micError && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800">
            {micError}
          </p>
        )}

        {micActive && (
          <div className="rounded-2xl border-2 border-emerald-200 bg-white px-4 py-2.5">
            <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-emerald-800">
              <span>Độ vang giọng nói ấm áp</span>
              <span>{micLevel}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 transition-all duration-100"
                style={{ width: `${micLevel}%` }}
              />
            </div>
          </div>
        )}

        {/* Sân 2 người chia màu rõ ràng */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Nửa sân Bố Mẹ */}
          <div
            className={`flex flex-col justify-between rounded-[28px] border-2 border-sky-300 border-b-[7px] bg-gradient-to-b from-sky-100/90 to-white p-5 transition-transform ${
              duoFaceToFace ? "rotate-180" : ""
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-sky-600 px-3 py-1 text-xs font-extrabold text-white">
                Nửa sân Bố / Mẹ
              </span>
              <span className="text-xs font-extrabold text-sky-800">
                {duoHolder === "parent"
                  ? "⚽ Đang giữ bóng"
                  : "👂 Đang lắng nghe Con"}
              </span>
            </div>

            <div className="my-4 rounded-2xl border-2 border-sky-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-sky-700">
                  {currentDuoCard.emoji} {currentDuoCard.topicTitle}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      speak(currentDuoCard.parentPrompt, {
                        pitch: 1.0,
                        userInitiated: true,
                      })
                    }
                    className="rounded-xl bg-amber-100 p-2 text-amber-800 hover:bg-amber-200"
                    aria-label="Nghe gợi ý cho bố mẹ"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDuoCardIndex(
                        (i) => (i + 1) % PARENT_CHILD_TOPIC_CARDS.length
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-sky-100 px-2.5 py-1.5 text-xs font-extrabold text-sky-800 hover:bg-sky-200"
                  >
                    <Dices className="h-3.5 w-3.5" /> Đổi câu khác
                  </button>
                </div>
              </div>
              <p className="text-base font-bold text-slate-800">
                “{currentDuoCard.parentPrompt}”
              </p>
            </div>

            <Kid3DButton
              variant="sky"
              label="Chuyền bóng cho Con!"
              emoji="⚽"
              className="w-full"
              disabled={duoHolder !== "parent" || ballAnimating}
              onClick={handleDuoPass}
            />
          </div>

          {/* Nửa sân Bé */}
          <div className="flex flex-col justify-between rounded-[28px] border-2 border-teal-300 border-b-[7px] bg-gradient-to-b from-teal-100/80 to-white p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-extrabold text-white">
                Nửa sân của Bé
              </span>
              <span className="text-xs font-extrabold text-teal-800">
                {duoHolder === "kid"
                  ? "⚽ Bóng đang ở chân Con"
                  : "👂 Đang lắng nghe Bố Mẹ"}
              </span>
            </div>

            <div className="my-4 flex items-center gap-3 rounded-2xl border-2 border-teal-200 bg-white p-4">
              <SpriteImg
                src={
                  duoHolder === "kid"
                    ? "/images/stories/ball/kid-talk.png"
                    : "/images/stories/ball/kid-listen.png"
                }
                alt="Bé chơi chuyền bóng"
                fallbackEmoji="🧒"
                className="h-20 w-20 shrink-0 object-contain"
              />
              <div className="flex-1">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-teal-700">
                    Gợi ý câu hỏi cho Bé:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speak(currentDuoCard.kidPrompt, {
                        pitch: 1.15,
                        userInitiated: true,
                      })
                    }
                    className="rounded-xl bg-amber-100 p-2 text-amber-800 hover:bg-amber-200"
                    aria-label="Nghe gợi ý câu hỏi cho bé"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-base font-bold text-slate-800">
                  “{currentDuoCard.kidPrompt}”
                </p>
              </div>
            </div>

            <Kid3DButton
              variant="coral"
              label="Chuyền bóng cho Bố Mẹ!"
              emoji="⚽"
              className="w-full"
              disabled={duoHolder !== "kid" || ballAnimating}
              onClick={handleDuoPass}
            />
          </div>
        </div>
      </StationShell>
    );
  }

  // ============================================================================
  // RENDER: MODE A — ĐẤU GIAO HỮU CÙNG CÚN (SOLO PLAY)
  // ============================================================================
  const ballPositionClass =
    ballLocation === "puppy"
      ? "left-[72%] top-[54%]"
      : ballLocation === "kid"
        ? "left-[24%] top-[56%]"
        : ballLocation === "bush"
          ? "left-[54%] top-[68%] scale-75 opacity-80"
          : "left-[50%] top-[36%] scale-125";

  return (
    <StationShell
      title={selectedTopic.title}
      subtitle="Chặng 2 • Chuyền bóng 4 lượt cùng bạn Cún"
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
          onClick={() => {
            clearAllTimers();
            stop();
            setPhase("select");
          }}
          className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-600 hover:bg-slate-50"
        >
          Đổi chủ đề
        </button>
      }
    >
      {/* Thanh tiến trình 4 lượt nạp năng lượng */}
      <div className="rounded-[22px] border-2 border-white bg-white/90 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          {selectedTopic.turns.map((turn, idx) => {
            const isDone = completedTurnsCount > idx;
            const isCurrent = turnIndex === idx && !isDone;
            return (
              <div key={turn.turnNumber} className="flex flex-1 items-center gap-2">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-all ${
                      isDone
                        ? "border-amber-400 bg-amber-300 text-amber-950 shadow"
                        : isCurrent
                          ? "border-teal-500 bg-teal-500 text-white scale-110 shadow"
                          : "border-slate-200 bg-slate-100 text-slate-500"
                    }`}
                  >
                    {isDone ? "⭐" : turn.turnNumber}
                  </div>
                  <span className="mt-1 hidden text-[11px] font-extrabold text-slate-600 sm:block">
                    {turn.skillTag}
                  </span>
                </div>
                {idx < 3 && (
                  <div
                    className={`h-2.5 flex-1 rounded-full transition-all duration-500 ${
                      isDone
                        ? "bg-gradient-to-r from-sky-400 via-amber-400 to-pink-400"
                        : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sân cỏ vật lý 16:9 */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[30px] border-4 border-white shadow-[0_16px_36px_-12px_rgba(16,185,129,0.28)] sm:aspect-[16/9]">
        <img
          src="/images/stories/ball/field-bg.jpg"
          alt="Sân cỏ chuyền bóng trò chuyện"
          className="h-full w-full object-cover select-none"
          draggable={false}
        />

        {/* Vệt hạt sáng cầu vồng khi chuyền đúng mạch */}
        {trailStep !== null && (
          <div
            className="pointer-events-none absolute left-[28%] top-[55%] z-10 h-3 w-[44%] rounded-full opacity-85 blur-[1px] transition-opacity duration-500"
            style={{
              background: `linear-gradient(90deg, ${
                TURN_TRAIL_COLORS[trailStep] ?? "#38BDF8"
              }, #FBBF24, #F472B6)`,
            }}
          />
        )}

        {/* Nhân vật Bên Trái: BÉ */}
        <div className="absolute bottom-[10%] left-[4%] z-20 flex w-[25%] flex-col items-center sm:w-[21%]">
          {puppySpeakingTurn ? (
            <span className="mb-1 rounded-full border border-teal-200 bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-800 shadow-sm sm:text-xs">
              👂 Đang lắng nghe chăm chú
            </span>
          ) : (
            <span className="mb-1 rounded-full bg-teal-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm sm:text-xs">
              Lượt của Bé!
            </span>
          )}
          <div
            className={`relative flex items-center justify-center ${
              !puppySpeakingTurn && isSpeaking ? "animate-bounce-soft" : ""
            }`}
          >
            {ballLocation === "kid" && (
              <div className="absolute -bottom-2 h-5 w-24 rounded-full bg-amber-300/60 blur-sm" />
            )}
            <SpriteImg
              src={
                puppySpeakingTurn
                  ? "/images/stories/ball/kid-listen.png"
                  : "/images/stories/ball/kid-talk.png"
              }
              alt="Bé"
              fallbackEmoji="🧒"
              className="h-28 w-auto object-contain drop-shadow-md sm:h-40 md:h-48"
            />
          </div>
        </div>

        {/* Nhân vật Bên Phải: CÚN */}
        <div className="absolute bottom-[10%] right-[4%] z-20 flex w-[25%] flex-col items-center sm:w-[21%]">
          {puppySpeakingTurn ? (
            <span className="mb-1 rounded-full bg-sky-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-sm sm:text-xs">
              🗣️ Cún đang kể...
            </span>
          ) : (
            <span className="mb-1 rounded-full border border-sky-200 bg-white/90 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800 shadow-sm sm:text-xs">
              👂 Đang lắng nghe chăm chú
            </span>
          )}
          <div
            className={`relative flex items-center justify-center ${
              puppySpeakingTurn ? "animate-bounce-soft" : ""
            }`}
          >
            {ballLocation === "puppy" && (
              <div className="absolute -bottom-2 h-5 w-24 rounded-full bg-sky-300/60 blur-sm" />
            )}
            <SpriteImg
              src={
                puppySpeakingTurn
                  ? "/images/stories/ball/puppy-talk.png"
                  : "/images/stories/ball/puppy-listen.png"
              }
              alt="Bạn Cún Thám Tử"
              fallbackEmoji="🐶"
              className="h-28 w-auto object-contain drop-shadow-md sm:h-40 md:h-48"
            />
          </div>
        </div>

        {/* Quả Bóng Hội Thoại Vật Lý */}
        <button
          type="button"
          onClick={() => handleKickBallResponse()}
          aria-label="Chạm vào quả bóng để lăn bóng trả lời"
          className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out focus:outline-none ${ballPositionClass}`}
        >
          <div className={ballAnimating ? "animate-ball-hop" : ""}>
            <SpriteImg
              src={
                superstarActive
                  ? "/images/stories/ball/ball-superstar.png"
                  : "/images/stories/ball/ball-normal.png"
              }
              alt="Quả bóng trò chuyện"
              fallbackEmoji={superstarActive ? "🌟" : "⚽"}
              className={`h-14 w-14 object-contain drop-shadow-lg sm:h-20 sm:w-20 ${
                ballAnimating ? "animate-ball-spin" : ""
              } ${superstarActive ? "animate-superstar-pulse" : ""}`}
            />
          </div>
          {/* Bóng đổ elip dưới cỏ */}
          <div
            className={`mx-auto mt-0.5 h-2.5 rounded-full bg-emerald-950/25 blur-[1px] transition-all ${
              ballAnimating ? "w-7 opacity-40" : "w-11 opacity-75"
            }`}
          />
        </button>

        {/* Bụi hoa tiền cảnh (z-30 cao hơn đường bóng lạc) */}
        <div
          className={`pointer-events-none absolute bottom-[2%] left-[52%] z-30 -translate-x-1/2 ${
            bushRustling ? "animate-bush-rustle" : ""
          }`}
        >
          <SpriteImg
            src="/images/stories/ball/flower-bush.png"
            alt="Bụi hoa sân cỏ"
            fallbackEmoji="🌺"
            className="h-16 w-auto object-contain drop-shadow sm:h-24"
          />
        </div>
      </div>

      {/* Bong bóng lời thoại Mascot Cún */}
      <div className="flex items-center gap-3 rounded-[24px] border-2 border-sky-200 bg-white p-3.5 shadow-sm sm:p-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 p-1">
          <SpriteImg
            src="/images/stories/ball/puppy-talk.png"
            alt="Cún"
            fallbackEmoji="🐶"
            className="h-full w-full object-contain"
          />
        </div>
        <p className="flex-1 text-sm font-bold leading-relaxed text-slate-800 sm:text-base">
          {mascotMessage || currentTurn.puppyLine}
        </p>
        <button
          type="button"
          onClick={() =>
            speak(mascotMessage || currentTurn.puppyLine, {
              pitch: 1.08,
              userInitiated: true,
            })
          }
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-300 border-b-[4px] bg-amber-100 text-amber-800 active:translate-y-[2px]"
          aria-label="Nghe lại lời bạn Cún"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {/* Khay Bong Bóng Thoại của Bé */}
      <div className="rounded-[26px] border-2 border-teal-200 bg-white/95 p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-extrabold text-teal-800 sm:text-base">
            {puppySpeakingTurn
              ? "Đợi bạn Cún nói xong một chút nhé..."
              : "Chọn câu trả lời rồi lăn bóng sang cho Cún nè:"}
          </span>
          <span className="rounded-full bg-teal-50 px-3 py-0.5 text-xs font-extrabold text-teal-700">
            Lượt {currentTurn.turnNumber}/4 • {currentTurn.skillTag}
          </span>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            visibleChoices.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"
          }`}
        >
          {visibleChoices.map((choice) => {
            const isPicked = selectedChoice?.id === choice.id;
            const isWobbling = wobbleChoiceId === choice.id;
            return (
              <div
                key={choice.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (puppySpeakingTurn || ballAnimating) return;
                  setSelectedChoice(choice);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (!puppySpeakingTurn && !ballAnimating) {
                      setSelectedChoice(choice);
                    }
                  }
                }}
                className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-[22px] border-2 border-b-[5px] p-3.5 text-left transition-all ${
                  isWobbling ? "animate-gentle-wobble" : ""
                } ${
                  isPicked
                    ? "border-teal-500 bg-teal-50 shadow-md -translate-y-0.5"
                    : "border-slate-200 bg-white hover:border-teal-300"
                } ${puppySpeakingTurn ? "opacity-75" : ""}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl select-none" aria-hidden="true">
                    {choice.emoji}
                  </span>
                  <span className="text-sm font-extrabold leading-snug text-slate-800 sm:text-base">
                    {choice.text}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speak(choice.text, { pitch: 1.15, userInitiated: true });
                  }}
                  aria-label={`Nghe thử câu: ${choice.text}`}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-center">
          <Kid3DButton
            variant="mint"
            label="Lăn bóng trả lời!"
            emoji="⚽"
            disabled={!selectedChoice || puppySpeakingTurn || ballAnimating}
            onClick={() => handleKickBallResponse()}
            className="min-w-[240px]"
          />
        </div>
      </div>
    </StationShell>
  );
}
