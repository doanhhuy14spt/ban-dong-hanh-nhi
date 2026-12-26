"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Disc,
  Music,
  Play,
  Sparkles,
  Square,
  Star,
  Volume2,
} from "lucide-react";
import { StationShell } from "@/components/kids/StationShell";
import { Kid3DButton } from "@/components/kids/Kid3DButton";
import { OrthographicInstruments } from "@/components/kids/OrthographicInstruments";
import type { AgeMode } from "@/data/ballPassStories";
import {
  FREE_PLAY_SONGBOOK,
  INSTRUMENTS_META,
  MUSIC_CHALLENGES,
  NATURAL_NOTES_2_OCTAVES,
  type InstrumentId,
  type SongbookEntry,
} from "@/data/musicAcademyData";
import { useSyncedAutoVoice } from "@/hooks/useKidVoiceover";
import { useMusicStationVoice } from "@/hooks/useMusicStationVoice";
import { CALM_AUDIO_PAUSE_EVENT } from "@/lib/speech/tts";
import {
  playBackingTick,
  playInstrumentNote,
  playOrchestraFinaleChord,
  setMusicComfortMode,
  type PianoTimbre,
} from "@/lib/instrumentSynth";
import { playClueFound, playGentleNudge } from "@/lib/speech/kidSfx";
import {
  createUuid,
  ensureActiveChildForPlay,
  saveGameSessionAndEvents,
} from "@/lib/storage";

type OrchestraMode = "CHALLENGES" | "FREE_PLAY";

interface RecordedNoteEvent {
  noteId: string;
  timeOffsetMs: number;
  instrument: InstrumentId;
}

const FINALE_BUTTERFLIES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 11) % 90)}%`,
  top: `${10 + ((i * 17) % 75)}%`,
  delay: `${(i * 90) % 1200}ms`,
}));

export function WindChimeOrchestraStage() {
  const [ageMode, setAgeMode] = useState<AgeMode>("primary");
  const [autoVoice, toggleAutoVoice] = useSyncedAutoVoice();
  const [mode, setMode] = useState<OrchestraMode>("CHALLENGES");
  const [instrument, setInstrument] = useState<InstrumentId>("trung");
  const [pianoTimbre, setPianoTimbre] = useState<PianoTimbre>("concert_grand");
  const [whisperMode, setWhisperMode] = useState(false);
  const [showSharps, setShowSharps] = useState(false);
  const [twoTierLayout, setTwoTierLayout] = useState(false);

  // Active note glow map
  const [activeNotes, setActiveNotes] = useState<Record<string, number>>({});
  const [fireflyNoteId, setFireflyNoteId] = useState<string | null>(null);

  // Challenge mode state (1..5)
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userStepIndex, setUserStepIndex] = useState(0);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [questionSolved, setQuestionSolved] = useState(false);
  const [rhythmDropProgress, setRhythmDropProgress] = useState(0);
  const [showFinale, setShowFinale] = useState(false);
  const [showShockwave, setShowShockwave] = useState(false);
  const [savedStars, setSavedStars] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);

  // Free Play state
  const [selectedSong, setSelectedSong] = useState<SongbookEntry | null>(null);
  const [songStepIndex, setSongStepIndex] = useState(0);
  const [backingBpm, setBackingBpm] = useState<0 | 75 | 95>(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedEvents, setRecordedEvents] = useState<RecordedNoteEvent[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);

  // Dialogue text
  const [captionText, setCaptionText] = useState(
    MUSIC_CHALLENGES[0].introText
  );

  const { isSpeaking, activeWordIndex, currentWords, speakLine, stop } =
    useMusicStationVoice();

  const timersRef = useRef<number[]>([]);
  const recordStartRef = useRef<number>(0);
  const backingBeatStepRef = useRef<number>(0);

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

  const currentQuestion =
    MUSIC_CHALLENGES[questionIndex] ?? MUSIC_CHALLENGES[0];

  const targetSequence = useMemo(() => {
    if (
      currentQuestion.order === 5 &&
      ageMode === "primary" &&
      currentQuestion.extendedNotes
    ) {
      return currentQuestion.extendedNotes;
    }
    return currentQuestion.notes;
  }, [ageMode, currentQuestion]);

  const flashNote = useCallback(
    (noteId: string) => {
      const stamp = Date.now();
      setActiveNotes((prev) => ({ ...prev, [noteId]: stamp }));
      scheduleTimer(() => {
        setActiveNotes((prev) => {
          if (prev[noteId] !== stamp) return prev;
          const copy = { ...prev };
          delete copy[noteId];
          return copy;
        });
      }, 280);
    },
    [scheduleTimer]
  );

  // Đồng bộ chế độ Độ Êm Tai
  useEffect(() => {
    setMusicComfortMode(whisperMode);
  }, [whisperMode]);

  // Phát mẫu giai điệu của câu hỏi hiện tại
  const playChallengeDemo = useCallback(
    (qIdx: number) => {
      clearAllTimers();
      const q = MUSIC_CHALLENGES[qIdx] ?? MUSIC_CHALLENGES[0];
      const seq =
        q.order === 5 && ageMode === "primary" && q.extendedNotes
          ? q.extendedNotes
          : q.notes;

      setIsDemoPlaying(true);
      setUserStepIndex(0);
      setQuestionSolved(false);

      seq.forEach((noteId, idx) => {
        scheduleTimer(() => {
          setFireflyNoteId(noteId);
          flashNote(noteId);
          playInstrumentNote(instrument, noteId, 1, pianoTimbre);
        }, idx * q.tempoMs);
      });

      scheduleTimer(() => {
        setIsDemoPlaying(false);
        setFireflyNoteId(seq[0] ?? null);
      }, seq.length * q.tempoMs + 220);
    },
    [ageMode, clearAllTimers, flashNote, instrument, scheduleTimer]
  );

  // Khi đổi câu hỏi trong Challenge Mode
  useEffect(() => {
    if (mode !== "CHALLENGES" || showFinale) return;
    const q = MUSIC_CHALLENGES[questionIndex] ?? MUSIC_CHALLENGES[0];
    const adaptedText =
      instrument === "trung"
        ? q.introText
        : `${q.title}: Bé hãy nghe Đom Đóm dẫn đường rồi chạm theo các phím đàn Đom Đóm vừa thắp sáng nhé!`;
    setCaptionText(adaptedText);
    const persona = whisperMode ? "whisper_girl" : "conductor_puppy";

    if (autoVoice) {
      speakLine(q.introLineId, adaptedText, persona, {
        enabled: true,
        onEnd: () => playChallengeDemo(questionIndex),
      });
    } else {
      playChallengeDemo(questionIndex);
    }

    return () => {
      clearAllTimers();
    };
  }, [
    mode,
    questionIndex,
    showFinale,
    autoVoice,
    whisperMode,
    instrument,
    clearAllTimers,
    playChallengeDemo,
    speakLine,
  ]);

  // Hiệu ứng rơi Hạt Sao Nhịp Điệu ở Câu 5
  useEffect(() => {
    if (
      mode !== "CHALLENGES" ||
      !currentQuestion.isRhythmDrop ||
      isDemoPlaying ||
      questionSolved ||
      showFinale
    ) {
      setRhythmDropProgress(0);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 1800;

    const tick = (now: number) => {
      const elapsed = now - start;
      // Tự hãm mềm gần vạch 0.92 nếu bé chưa kịp bấm
      const raw = Math.min(0.92, elapsed / duration);
      setRhythmDropProgress(raw);
      if (raw < 0.92) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    mode,
    currentQuestion.isRhythmDrop,
    isDemoPlaying,
    questionSolved,
    showFinale,
    userStepIndex,
  ]);

  // Tạm dừng nhịp đệm và phát mẫu ngay khi mở Góc Bình Yên
  useEffect(() => {
    const onCalmPause = () => {
      clearAllTimers();
      setIsDemoPlaying(false);
      setIsReplaying(false);
      setBackingBpm(0);
      stop();
    };
    window.addEventListener(CALM_AUDIO_PAUSE_EVENT, onCalmPause);
    return () => window.removeEventListener(CALM_AUDIO_PAUSE_EVENT, onCalmPause);
  }, [clearAllTimers, stop]);

  // Backing Beat Loop cho Free Play
  useEffect(() => {
    if (mode !== "FREE_PLAY" || backingBpm === 0) return;
    const intervalMs = Math.round(60000 / backingBpm);
    const id = window.setInterval(() => {
      const step = backingBeatStepRef.current % 4;
      playBackingTick(step === 0);
      backingBeatStepRef.current += 1;
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [mode, backingBpm]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      stop();
    };
  }, [clearAllTimers, stop]);

  const handlePlayNote = useCallback(
    (noteId: string) => {
      // Ngắt lời thoại dài khi bé bắt đầu gõ đàn để tiếng đàn vang trọn vẹn
      if (isSpeaking) {
        stop();
      }

      flashNote(noteId);
      playInstrumentNote(instrument, noteId, 1, pianoTimbre);

      // Ghi âm trong Free Play
      if (mode === "FREE_PLAY" && isRecording) {
        const offset = Date.now() - recordStartRef.current;
        if (offset <= 45000) {
          setRecordedEvents((prev) => [
            ...prev,
            { noteId, timeOffsetMs: offset, instrument },
          ]);
        } else {
          setIsRecording(false);
        }
      }

      // Sách nhạc dẫn đường trong Free Play
      if (mode === "FREE_PLAY" && selectedSong) {
        const expected = selectedSong.notes[songStepIndex];
        if (noteId === expected) {
          const next = songStepIndex + 1;
          if (next >= selectedSong.notes.length) {
            playClueFound();
            setSongStepIndex(0);
            setFireflyNoteId(selectedSong.notes[0] ?? null);
            const praise = "Hay quá! Bé đã đánh trọn vẹn cả bài hát rồi!";
            setCaptionText(praise);
            if (autoVoice) {
              speakLine("song_done", praise, "conductor_puppy");
            }
          } else {
            setSongStepIndex(next);
            setFireflyNoteId(selectedSong.notes[next] ?? null);
          }
        }
        return;
      }

      // Challenge Mode
      if (mode !== "CHALLENGES" || isDemoPlaying || questionSolved) return;

      const expectedNote = targetSequence[userStepIndex];
      if (noteId === expectedNote) {
        const nextIdx = userStepIndex + 1;
        if (nextIdx >= targetSequence.length) {
          setQuestionSolved(true);
          setFireflyNoteId(null);
          playClueFound();

          if (questionIndex === MUSIC_CHALLENGES.length - 1) {
            // Cao trào Câu 5!
            setShowShockwave(true);
            playOrchestraFinaleChord();

            if (!savedStars) {
              setSavedStars(true);
              try {
                const child = ensureActiveChildForPlay();
                saveGameSessionAndEvents(
                  {
                    id: createUuid(),
                    childId: child.id,
                    gameType: "wind_chime",
                    playedAt: new Date().toISOString(),
                    durationSeconds: 110,
                    accuracyRate: Math.max(
                      70,
                      Math.round(((25 - Math.min(8, wrongCount)) / 25) * 100)
                    ),
                    calmCornerVisits: whisperMode ? 1 : 0,
                    starsEarned: 3,
                    summaryMetrics: {
                      activityKey: "wind_chime",
                      firstAttemptCorrectCount: Math.max(1, 5 - wrongCount),
                      totalQuestions: 5,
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
              setShowFinale(true);
            }, 1600);
          } else {
            const praises = ["Chuẩn nhịp!", "Hay quá!", "Tuyệt vời!"];
            const praise = praises[questionIndex % praises.length];
            setCaptionText(praise);
            if (autoVoice) {
              speakLine(`praise_${questionIndex}`, praise, "conductor_puppy");
            }
          }
        } else {
          setUserStepIndex(nextIdx);
          setFireflyNoteId(targetSequence[nextIdx] ?? null);
        }
      } else {
        // Chọn nhầm -> Đom đóm bay về nốt đúng và gõ nhẹ gợi ý, không phạt lỗi
        setWrongCount((w) => w + 1);
        playGentleNudge();
        setFireflyNoteId(expectedNote ?? null);
        scheduleTimer(() => {
          if (expectedNote) {
            flashNote(expectedNote);
            playInstrumentNote(instrument, expectedNote, 0.55);
          }
        }, 280);
      }
    },
    [
      autoVoice,
      flashNote,
      instrument,
      isDemoPlaying,
      isRecording,
      isSpeaking,
      mode,
      questionIndex,
      questionSolved,
      savedStars,
      scheduleTimer,
      selectedSong,
      songStepIndex,
      speakLine,
      stop,
      targetSequence,
      userStepIndex,
      whisperMode,
      wrongCount,
    ]
  );

  // Phím tắt bàn phím máy tính (Z-X-C-V-B-N-M & Q-W-E-R-T-Y-U-I)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toUpperCase();
      const found = NATURAL_NOTES_2_OCTAVES.find((n) => n.keyHint === key);
      if (found) {
        handlePlayNote(found.id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handlePlayNote]);

  const handleGhostReplay = () => {
    if (recordedEvents.length === 0 || isReplaying) return;
    setIsReplaying(true);
    let maxOffset = 0;
    recordedEvents.forEach((ev) => {
      if (ev.timeOffsetMs > maxOffset) maxOffset = ev.timeOffsetMs;
      scheduleTimer(() => {
        setInstrument(ev.instrument);
        flashNote(ev.noteId);
        playInstrumentNote(ev.instrument, ev.noteId);
      }, ev.timeOffsetMs);
    });
    scheduleTimer(() => setIsReplaying(false), maxOffset + 400);
  };

  if (showFinale) {
    return (
      <StationShell
        title="Dàn Nhạc Chuông Gió Tinh Tú"
        subtitle="Chặng 8 • Đại Nhạc Trưởng Tinh Tú"
        ageMode={ageMode}
        onAgeModeChange={setAgeMode}
        autoVoice={autoVoice}
        onAutoVoiceToggle={() => {
          stop();
          toggleAutoVoice();
        }}
      >
        <section className="relative mx-auto max-w-2xl overflow-hidden rounded-[32px] border-2 border-emerald-300 border-b-[8px] bg-gradient-to-b from-emerald-50 via-white to-amber-50 p-6 text-center shadow-xl sm:p-9">
          {FINALE_BUTTERFLIES.map((b) => (
            <img
              key={b.id}
              src="/images/stories/music/prop-butterfly.png"
              alt=""
              style={{ left: b.left, top: b.top, animationDelay: b.delay }}
              className="animate-comic-heart pointer-events-none absolute h-9 w-9 object-contain"
            />
          ))}

          <img
            src="/images/stories/music/prop-baton.png"
            alt="Đũa chỉ huy sao"
            className="mx-auto h-24 w-auto object-contain animate-bounce-soft"
          />
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-4 py-1 text-sm font-extrabold text-emerald-800">
            <Sparkles className="h-4 w-4" /> Giao Hưởng Cầu Vồng Hoàn Hảo!
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-slate-800 sm:text-3xl">
            Chúc mừng Đại Nhạc Trưởng Tinh Tú! 🎉
          </h2>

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
            <div className="rounded-2xl border-2 border-emerald-200 bg-white p-4">
              <div className="text-lg font-extrabold text-emerald-700">
                🏅 Huy hiệu Đại Nhạc Trưởng Tinh Tú
              </div>
              <p className="mt-1 text-xs font-bold text-slate-500">
                Chặng 8 • Nhạc Viện Tinh Tú
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Kid3DButton
              variant="jade"
              label="Vào Tự Đánh & Phòng Thu!"
              emoji="🎹"
              onClick={() => {
                setShowFinale(false);
                setMode("FREE_PLAY");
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
      title="Dàn Nhạc Chuông Gió Tinh Tú"
      subtitle="Chặng 8 • Nhạc Viện 2 Quãng Tám (C4–C6)"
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
            setMode((m) => (m === "CHALLENGES" ? "FREE_PLAY" : "CHALLENGES"));
          }}
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
        >
          {mode === "CHALLENGES" ? "🎨 Chuyển sang Tự Đánh" : "🌟 Về 5 Thử Thách"}
        </button>
      }
    >
      {/* Thanh chọn 4 Nhạc Cụ + Độ Êm Tai */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[22px] border-2 border-white bg-white/92 p-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {INSTRUMENTS_META.map((inst) => (
            <button
              key={inst.id}
              type="button"
              onClick={() => setInstrument(inst.id)}
              className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
                instrument === inst.id
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50"
              }`}
            >
              <span>{inst.emoji}</span>
              <span>{inst.name}</span>
            </button>
          ))}
        </div>

        {/* Thanh gạt Giác quan: Độ Êm Tai */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !whisperMode;
              setWhisperMode(next);
              if (autoVoice) {
                speakLine(
                  next ? "whisper_on" : "bright_on",
                  next
                    ? "Đã bật Làn Gió Thì Thầm dịu êm cho đôi tai."
                    : "Đã bật Ngân Vang Tươi Sáng!",
                  next ? "whisper_girl" : "conductor_puppy"
                );
              }
            }}
            className={`rounded-2xl border-2 border-b-[4px] px-3 py-1.5 text-xs font-extrabold transition-all ${
              whisperMode
                ? "border-teal-400 bg-teal-100 text-teal-950"
                : "border-amber-300 bg-amber-50 text-amber-900"
            }`}
          >
            {whisperMode ? "🍃 Gió Thì Thầm (Êm tai)" : "☀️ Ngân Vang Tươi Sáng"}
          </button>

          <button
            type="button"
            onClick={() => setShowSharps((v) => !v)}
            className={`rounded-xl border px-2.5 py-1.5 text-xs font-extrabold ${
              showSharps
                ? "border-slate-700 bg-slate-800 text-white"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            ± Bán âm
          </button>

          {instrument === "piano" && (
            <button
              type="button"
              onClick={() => setTwoTierLayout((v) => !v)}
              className="hidden rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-600 sm:inline-block"
            >
              {twoTierLayout ? "2 Tầng Quãng" : "1 Dải Chuẩn"}
            </button>
          )}
        </div>
      </div>

      {/* Sub-selector 3 chất đàn Piano */}
      {instrument === "piano" && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50/90 px-3 py-2">
          <span className="text-xs font-extrabold text-sky-900">
            Chọn chất đàn Dương Cầm:
          </span>
          {(
            [
              { id: "concert_grand", label: "🎹 Hòa Nhạc (Ngân sâu)" },
              { id: "warm_upright", label: "🪵 Gỗ Ấm (Êm dịu)" },
              { id: "toy_celesta", label: "✨ Pha Lê (Trong trẻo)" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPianoTimbre(t.id)}
              className={`rounded-xl border px-3 py-1 text-xs font-extrabold transition-all ${
                pianoTimbre === t.id
                  ? "border-sky-500 bg-sky-500 text-white shadow-sm"
                  : "border-sky-200 bg-white text-sky-900 hover:bg-sky-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Thanh tiến trình 5 câu (CHALLENGES) hoặc Sách Nhạc & Phòng Thu (FREE_PLAY) */}
      {mode === "CHALLENGES" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[22px] border-2 border-white bg-white/90 px-4 py-2.5 shadow-sm">
          <div>
            <span className="text-xs font-extrabold text-emerald-800 sm:text-sm">
              Câu {currentQuestion.order}/5: {currentQuestion.title}
            </span>
            <p className="text-[11px] font-bold text-slate-500">
              {currentQuestion.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {MUSIC_CHALLENGES.map((q, idx) => (
              <div
                key={q.id}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold ${
                  idx < questionIndex || (idx === questionIndex && questionSolved)
                    ? "border-amber-400 bg-amber-300 text-amber-950"
                    : idx === questionIndex
                      ? "border-emerald-500 bg-emerald-500 text-white scale-110"
                      : "border-slate-200 bg-slate-100 text-slate-400"
                }`}
              >
                {idx < questionIndex || (idx === questionIndex && questionSolved)
                  ? "⭐"
                  : idx + 1}
              </div>
            ))}
            <button
              type="button"
              disabled={isDemoPlaying}
              onClick={() => playChallengeDemo(questionIndex)}
              className="ml-2 inline-flex items-center gap-1 rounded-xl border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-extrabold text-sky-800 hover:bg-sky-100"
            >
              <Volume2 className="h-3.5 w-3.5" /> Nghe mẫu
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2 rounded-[22px] border-2 border-white bg-white/90 p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800">
                <Music className="h-4 w-4" /> Sách Nhạc:
              </span>
              {FREE_PLAY_SONGBOOK.map((song) => (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    if (selectedSong?.id === song.id) {
                      setSelectedSong(null);
                      setFireflyNoteId(null);
                    } else {
                      setSelectedSong(song);
                      setSongStepIndex(0);
                      setFireflyNoteId(song.notes[0] ?? null);
                    }
                  }}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                    selectedSong?.id === song.id
                      ? "border-amber-400 bg-amber-100 text-amber-950"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-amber-50"
                  }`}
                >
                  {song.emoji} {song.title}
                </button>
              ))}
            </div>

            {/* Nhịp Đệm & Thu Âm */}
            <div className="flex flex-wrap items-center gap-1.5">
              {([0, 75, 95] as const).map((bpm) => (
                <button
                  key={bpm}
                  type="button"
                  onClick={() => setBackingBpm(bpm)}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                    backingBpm === bpm
                      ? "border-teal-500 bg-teal-500 text-white"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  {bpm === 0 ? "Tắt nhịp" : `${bpm} BPM`}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  if (isRecording) {
                    setIsRecording(false);
                  } else {
                    setRecordedEvents([]);
                    recordStartRef.current = Date.now();
                    setIsRecording(true);
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                  isRecording
                    ? "border-rose-400 bg-rose-100 text-rose-800 animate-pulse"
                    : "border-slate-200 bg-white text-slate-700"
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-3.5 w-3.5" /> Dừng thu
                  </>
                ) : (
                  <>
                    <Disc className="h-3.5 w-3.5 text-rose-500" /> Thu âm
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={recordedEvents.length === 0 || isReplaying}
                onClick={handleGhostReplay}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-800 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" /> Nghe lại ({recordedEvents.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sân Khấu Vườn Nhạc + Nhạc Cụ Top-Down 90° */}
      <div className="relative overflow-hidden rounded-[30px] border-4 border-white p-3 shadow-xl sm:p-5">
        <img
          src="/images/stories/music/music-garden-stage.jpg"
          alt="Sân khấu Vườn Nhạc Tinh Tú"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ${
            whisperMode ? "brightness-75 saturate-75" : "brightness-100"
          }`}
          draggable={false}
        />

        {showShockwave && (
          <div className="animate-prism-shockwave pointer-events-none absolute left-1/2 top-1/2 z-40 h-48 w-48 rounded-full border-[6px] border-amber-300" />
        )}

        <div className="relative z-20 py-2">
          <OrthographicInstruments
            instrument={instrument}
            pianoTimbre={pianoTimbre}
            activeNotes={activeNotes}
            fireflyNoteId={fireflyNoteId}
            showSharps={showSharps}
            twoTierLayout={twoTierLayout}
            whisperMode={whisperMode}
            octaveJumpHighlight={Boolean(currentQuestion.isOctaveJump)}
            rhythmDropNoteId={
              mode === "CHALLENGES" &&
              currentQuestion.isRhythmDrop &&
              !isDemoPlaying &&
              !questionSolved
                ? targetSequence[userStepIndex] ?? null
                : null
            }
            rhythmDropProgress={rhythmDropProgress}
            onPlayNote={handlePlayNote}
          />
        </div>
      </div>

      {/* Bong bóng thoại Karaoke & Mascot Cún Nhạc Trưởng */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-[24px] border-2 border-emerald-200 bg-white p-4 shadow-sm sm:flex-row">
        <div className="flex items-center gap-3">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-2xl ${
              isSpeaking ? "animate-bounce-soft" : ""
            }`}
          >
            🐶
            {isSpeaking && (
              <span className="absolute -right-1 -top-1 flex gap-0.5">
                <span className="h-2 w-1 rounded-full bg-amber-400 animate-ping" />
                <span className="h-3 w-1 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            )}
          </div>

          <p className="text-sm font-bold leading-relaxed text-slate-800 sm:text-base">
            {currentWords.length > 0 && isSpeaking
              ? currentWords.map((w, i) => (
                  <span
                    key={i}
                    className={
                      i === activeWordIndex
                        ? "rounded bg-amber-200/85 px-1 text-emerald-950"
                        : ""
                    }
                  >
                    {w}{" "}
                  </span>
                ))
              : captionText}
          </p>

          <button
            type="button"
            onClick={() =>
              speakLine(
                currentQuestion.introLineId,
                captionText,
                whisperMode ? "whisper_girl" : "conductor_puppy",
                { enabled: true, userInitiated: true }
              )
            }
            aria-label="Nghe lại lời Cún Nhạc Trưởng"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300 bg-amber-50 text-amber-800"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        {mode === "CHALLENGES" &&
          questionSolved &&
          questionIndex < MUSIC_CHALLENGES.length - 1 && (
            <Kid3DButton
              variant="jade"
              label="Qua Câu tiếp theo!"
              emoji="➡️"
              onClick={() => setQuestionIndex((i) => i + 1)}
            />
          )}
      </div>
    </StationShell>
  );
}
