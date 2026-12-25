"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Star,
  WandSparkles,
} from "lucide-react";
import { SpeakButton } from "@/components/common/SpeakButton";
import { VisualScheduleBar } from "@/components/common/VisualScheduleBar";
import { StoryIllustration } from "@/components/kids/StoryIllustration";
import { getPrioritizedStoriesForChild } from "@/data/fallback-stories";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import {
  playGentleSuccessNote,
  playStarRewardMelody,
} from "@/lib/speech/sound-effects";
import { speakVietnamese, stopVietnameseSpeech } from "@/lib/speech/tts";
import {
  createUuid,
  ensureActiveChildForPlay,
  listCustomAiStories,
  saveCustomAiStory,
  saveGameSessionAndEvents,
} from "@/lib/storage";
import type {
  ChildProfile,
  InteractionEvent,
  SocialStory,
  SocialStoryChoice,
  SpecialInterest,
} from "@/types";

const TARGET_SKILL_SUGGESTIONS = [
  "Xin nhập cuộc chơi và chia sẻ đồ chơi ấm áp cùng bạn ở lớp",
  "Nhận biết khi lớp học hơi ồn và xin phép cô nghỉ ở góc yên tĩnh",
  "Bình tĩnh thích nghi vui vẻ khi lịch trình hoặc luật chơi thay đổi",
  "Trò chuyện qua lại hai chiều và lắng nghe câu chuyện của bạn",
  "Hiểu câu nói đùa thân thiện và đọc ánh mắt vui vẻ của bạn cùng bàn",
];

export default function SocialStoriesGamePage() {
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [stories, setStories] = useState<SocialStory[]>([]);
  const [activeStory, setActiveStory] = useState<SocialStory | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [triedChoiceIds, setTriedChoiceIds] = useState<string[]>([]);
  const [solvedScene, setSolvedScene] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isOptimalFeedback, setIsOptimalFeedback] = useState(false);
  const [storyFinished, setStoryFinished] = useState(false);

  // Trạng thái sáng tác truyện mới cùng Người Bạn Ánh Sáng (Gemini AI)
  const [selectedTheme, setSelectedTheme] =
    useState<SpecialInterest>("dinosaur");
  const [selectedSkillIdx, setSelectedSkillIdx] = useState(0);
  const [isGeneratingStory, setIsGeneratingStory] = useState(false);
  const [aiBanner, setAiBanner] = useState<string | null>(null);

  const sessionStartRef = useRef<number>(Date.now());
  const sceneReadyTimeRef = useRef<number>(Date.now());
  const calmBaselineRef = useRef<number>(0);
  const eventsRef = useRef<InteractionEvent[]>([]);
  const firstTryOptimalRef = useRef<number>(0);

  useEffect(() => {
    const active = ensureActiveChildForPlay();
    setChild(active);
    if (active.specialInterests.length > 0) {
      setSelectedTheme(active.specialInterests[0]);
    }

    const customAi = listCustomAiStories();
    const orderedBuiltIn = getPrioritizedStoriesForChild(
      active.specialInterests,
      active.ageGroup
    );
    const merged = [...customAi, ...orderedBuiltIn];

    setStories(merged);
    setActiveStory(merged[0] ?? null);
    sessionStartRef.current = Date.now();
    calmBaselineRef.current = active.calmCornerVisits;
    return () => stopVietnameseSpeech();
  }, []);

  const currentScene = activeStory?.scenes[sceneIndex] ?? null;

  const visibleChoices = useMemo(() => {
    if (!currentScene) return [];
    if (child?.ageGroup === "5-6") {
      const filtered = currentScene.choices.filter((c) => c.coreForYoungest);
      return filtered.length >= 2
        ? filtered.slice(0, 2)
        : currentScene.choices.slice(0, 2);
    }
    return currentScene.choices;
  }, [currentScene, child?.ageGroup]);

  useEffect(() => {
    if (!currentScene || storyFinished || isGeneratingStory) return;
    sceneReadyTimeRef.current = Date.now();
    speakVietnamese(currentScene.narrationText, {
      onEnd: () => {
        sceneReadyTimeRef.current = Date.now();
      },
    });
  }, [currentScene, storyFinished, isGeneratingStory]);

  const handleChooseStory = (story: SocialStory) => {
    stopVietnameseSpeech();
    setActiveStory(story);
    setSceneIndex(0);
    setTriedChoiceIds([]);
    setSolvedScene(false);
    setFeedback(null);
    setStoryFinished(false);
    eventsRef.current = [];
    firstTryOptimalRef.current = 0;
    sessionStartRef.current = Date.now();
  };

  const handleGenerateNewAiStory = async () => {
    if (!child || isGeneratingStory) return;
    stopVietnameseSpeech();
    setIsGeneratingStory(true);
    setAiBanner(null);

    try {
      const response = await fetch("/api/ai/generate-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ageGroup: child.ageGroup,
          specialInterest: selectedTheme,
          targetSkill: TARGET_SKILL_SUGGESTIONS[selectedSkillIdx],
          childNickname: child.nickname,
          sensoryNotes: child.sensoryFlags.notes,
        }),
      });

      const data = (await response.json()) as {
        story: SocialStory;
        source: "gemini" | "offline_fallback";
      };

      if (data.story) {
        const savedStory = saveCustomAiStory(data.story);
        setStories((prev) => [
          savedStory,
          ...prev.filter((s) => s.id !== savedStory.id),
        ]);
        handleChooseStory(savedStory);
        setAiBanner(
          data.source === "gemini"
            ? `✨ Người Bạn Ánh Sáng vừa sáng tác riêng cho ${child.nickname} câu chuyện mới: “${savedStory.storyTitle}”!`
            : `🌟 Đã mở câu chuyện phù hợp sở thích cho ${child.nickname}: “${savedStory.storyTitle}”!`
        );
      }
    } catch {
      // Dự phòng êm ái ngay từ phía trình duyệt nếu đứt kết nối đột ngột
      const backup = getPrioritizedStoriesForChild(
        [selectedTheme],
        child.ageGroup
      )[0];
      if (backup) {
        handleChooseStory(backup);
      }
    } finally {
      setIsGeneratingStory(false);
    }
  };

  const handleSelectChoice = (choice: SocialStoryChoice) => {
    if (!child || !activeStory || !currentScene || solvedScene) return;

    const responseTimeMs = Math.max(250, Date.now() - sceneReadyTimeRef.current);
    const isFirstTry = triedChoiceIds.length === 0;

    eventsRef.current.push({
      id: createUuid(),
      sessionId: "pending",
      childId: child.id,
      stepIndex: sceneIndex,
      eventType: "story_choice",
      responseTimeMs,
      isAppropriate: choice.isOptimal,
      isFirstAttempt: isFirstTry,
      metadata: {
        storyId: activeStory.id,
        sceneNumber: currentScene.sceneNumber,
        choiceId: choice.choiceId,
      },
    });

    if (choice.isOptimal) {
      if (isFirstTry) {
        firstTryOptimalRef.current += 1;
      }
      playGentleSuccessNote();
      setSolvedScene(true);
      setIsOptimalFeedback(true);
      setFeedback(choice.gentleFeedback);
      speakVietnamese(choice.gentleFeedback);
    } else {
      if (!triedChoiceIds.includes(choice.choiceId)) {
        setTriedChoiceIds((prev) => [...prev, choice.choiceId]);
      }
      setIsOptimalFeedback(false);
      setFeedback(choice.gentleFeedback);
      speakVietnamese(choice.gentleFeedback, {
        onEnd: () => {
          sceneReadyTimeRef.current = Date.now();
        },
      });
    }
  };

  const handleNextScene = () => {
    if (!activeStory || !child) return;
    stopVietnameseSpeech();

    if (sceneIndex + 1 < activeStory.scenes.length) {
      setSceneIndex((prev) => prev + 1);
      setTriedChoiceIds([]);
      setSolvedScene(false);
      setFeedback(null);
      return;
    }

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
        : 3000;
    const accuracyRate = Math.round(
      (firstTryOptimalRef.current / Math.max(1, activeStory.scenes.length)) *
        100
    );

    saveGameSessionAndEvents(
      {
        id: sessionId,
        childId: child.id,
        gameType: "social_story",
        durationSeconds: Math.max(
          12,
          Math.round((Date.now() - sessionStartRef.current) / 1000)
        ),
        accuracyRate,
        calmCornerVisits: Math.max(
          0,
          latestChild.calmCornerVisits - calmBaselineRef.current
        ),
        starsEarned: 5,
        summaryMetrics: {
          firstAttemptCorrectCount: firstTryOptimalRef.current,
          totalQuestions: activeStory.scenes.length,
          averageResponseTimeSec: Number((avgMs / 1000).toFixed(1)),
          storyId: activeStory.id,
        },
        playedAt: new Date().toISOString(),
      },
      finalizedEvents
    );

    setChild(ensureActiveChildForPlay());
    playStarRewardMelody();
    setStoryFinished(true);
    speakVietnamese(activeStory.closingEncouragement);
  };

  if (!child || !activeStory || !currentScene) {
    return (
      <div className="rounded-3xl bg-kid-card p-8 text-center text-lg">
        Đang mở kho Câu Chuyện Của Mình cho bé...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/kids"
          onClick={() => stopVietnameseSpeech()}
          className="inline-flex min-h-14 items-center gap-2 rounded-2xl border-2 border-[#BAE6FD] bg-white px-5 py-2.5 text-lg font-bold text-slate-ink hover:bg-[#E0F2FE]/50"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Bản đồ Khu Vườn Tinh Tú</span>
        </Link>

        <span className="rounded-2xl bg-white px-4 py-2 text-base font-semibold text-calm-teal shadow-2xs">
          Người Bạn Ánh Sáng AI & Kho Truyện Việt Nam
        </span>
      </div>

      {/* Khối Sáng Tác Truyện Mới Theo Sở Thích Của Bé (Tác nhân AI Số 1 - Gemini 2.5 Flash) */}
      <section className="rounded-3xl border-2 border-star-amber bg-[#FFFDF9] p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-ink">
              <WandSparkles className="h-6 w-6 text-star-amber" />
              <span>Người Bạn Ánh Sáng AI Viết Truyện Riêng Cho {child.nickname}</span>
            </h2>
            <p className="text-base text-[#475569]">
              Chọn người bạn đồng hành bé yêu thích rồi bấm nút để AI sáng tác
              ngay một câu chuyện 4 cảnh mới tinh nhé!
            </p>
          </div>

          <button
            type="button"
            disabled={isGeneratingStory}
            onClick={handleGenerateNewAiStory}
            className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-kid-primary px-6 py-3.5 text-lg font-bold text-white shadow-xs transition-colors hover:bg-[#0369A1] disabled:cursor-wait disabled:opacity-70"
          >
            <Sparkles className="h-5 w-5" />
            <span>
              {isGeneratingStory
                ? "Người Bạn Ánh Sáng đang viết truyện..."
                : "Sáng Tác Truyện Mới Theo Sở Thích Của Bé"}
            </span>
          </button>
        </div>

        {/* Chọn nhanh sở thích nhân vật & kỹ năng xã hội */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {SPECIAL_INTEREST_OPTIONS.map((opt) => {
            const active = selectedTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isGeneratingStory}
                onClick={() => setSelectedTheme(opt.id)}
                className={`inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 px-4 py-2 text-base font-bold transition-colors ${
                  active
                    ? "border-kid-primary bg-[#E0F2FE] text-kid-primary"
                    : "border-[#E2E8F0] bg-white text-slate-ink hover:border-kid-primary"
                }`}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}

          <select
            aria-label="Chọn tình huống kỹ năng xã hội"
            disabled={isGeneratingStory}
            value={selectedSkillIdx}
            onChange={(e) =>
              setSelectedSkillIdx(Number.parseInt(e.target.value, 10) || 0)
            }
            className="min-h-12 flex-1 rounded-2xl border-2 border-[#CBD5E1] bg-white px-4 py-2 text-base font-semibold text-slate-ink focus:border-kid-primary focus:outline-none"
          >
            {TARGET_SKILL_SUGGESTIONS.map((skill, idx) => (
              <option key={skill} value={idx}>
                Tình huống: {skill}
              </option>
            ))}
          </select>
        </div>

        {isGeneratingStory && (
          <div className="mt-4 rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4 text-center text-lg font-semibold text-kid-primary">
            ✨ Người Bạn Ánh Sáng đang kết nối các ngôi sao để viết câu chuyện 4
            cảnh ấm áp cho {child.nickname}... Bé đợi vài giây nhé!
          </div>
        )}

        {aiBanner && !isGeneratingStory && (
          <div className="mt-4 rounded-2xl border border-[#5EEAD4] bg-[#F0FDFA] p-4 text-base font-semibold text-[#115E59]">
            {aiBanner}
          </div>
        )}
      </section>

      {/* Bộ chọn nhanh kệ truyện của bé */}
      <section className="rounded-3xl border-2 border-[#99F6E4] bg-white p-5 shadow-2xs">
        <div className="mb-3 flex items-center gap-2 text-base font-bold text-slate-ink">
          <BookOpen className="h-5 w-5 text-calm-teal" />
          <span>Kệ truyện của {child.nickname} ({stories.length} câu chuyện):</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {stories.map((st, idx) => {
            const isSelected = st.id === activeStory.id;
            const isAiCreated = st.id.startsWith("ai-story-");
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => handleChooseStory(st)}
                className={`min-h-14 shrink-0 rounded-2xl border-2 px-4 py-2.5 text-left text-base font-bold transition-colors ${
                  isSelected
                    ? "border-calm-teal bg-[#CCFBF1]/80 text-[#115E59]"
                    : "border-[#E2E8F0] bg-[#FFFDF9] text-slate-ink hover:border-calm-teal"
                }`}
              >
                {isAiCreated ? "✨ " : `${idx + 1}. `}
                {st.storyTitle}
              </button>
            );
          })}
        </div>
      </section>

      <VisualScheduleBar
        totalSteps={activeStory.scenes.length}
        currentStepIndex={
          storyFinished ? activeStory.scenes.length - 1 : sceneIndex
        }
        label={activeStory.storyTitle}
      />

      {storyFinished ? (
        <section className="space-y-6 rounded-3xl border-2 border-star-amber bg-kid-card p-8 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FEF3C7] text-star-amber">
            <Star className="h-12 w-12 fill-star-amber" />
          </div>
          <h1 className="text-3xl font-bold text-slate-ink">
            {activeStory.closingEncouragement}
          </h1>
          <p className="text-xl text-[#475569]">
            Bé nhận thêm <strong>5 Ngôi Sao Ánh Sáng</strong> vào khu vườn của mình!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleGenerateNewAiStory}
              className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-kid-primary px-7 py-3.5 text-xl font-bold text-white hover:bg-[#0369A1]"
            >
              <WandSparkles className="h-6 w-6" />
              <span>Sáng tác thêm truyện AI mới</span>
            </button>

            <Link
              href="/kids/star-garden"
              className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-calm-teal px-7 py-3.5 text-xl font-bold text-white hover:bg-[#0F766E]"
            >
              <Sparkles className="h-6 w-6" />
              <span>Mở Khu Vườn Sao Ánh Sáng</span>
            </Link>
          </div>
        </section>
      ) : (
        <section className="space-y-6 rounded-3xl border-2 border-[#99F6E4] bg-kid-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-sm font-bold text-calm-teal">
                Cảnh {currentScene.sceneNumber} / {activeStory.scenes.length} •{" "}
                {activeStory.targetSkill}
              </span>
              <h1 className="mt-1 text-2xl font-bold text-slate-ink sm:text-3xl">
                {activeStory.storyTitle}
              </h1>
            </div>

            <SpeakButton
              text={currentScene.narrationText}
              label="Nghe giọng kể"
            />
          </div>

          <StoryIllustration
            sceneKey={currentScene.illustrationKey}
            caption={currentScene.emotionCue}
          />

          <p className="rounded-2xl bg-[#F0FDFA] p-5 text-xl font-medium leading-relaxed text-slate-ink sm:text-2xl">
            {currentScene.narrationText}
          </p>

          <div className="space-y-4">
            <p className="text-lg font-bold text-slate-ink">
              Theo bé, mình nên làm gì tiếp theo nhỉ?
            </p>
            {visibleChoices.map((choice) => {
              const wasTried = triedChoiceIds.includes(choice.choiceId);
              const isChosenOptimal = solvedScene && choice.isOptimal;

              return (
                <button
                  key={choice.choiceId}
                  type="button"
                  disabled={wasTried || (solvedScene && !choice.isOptimal)}
                  onClick={() => handleSelectChoice(choice)}
                  className={`flex min-h-16 w-full items-center gap-4 rounded-3xl border-2 p-5 text-left text-lg font-semibold leading-relaxed transition-all sm:text-xl ${
                    isChosenOptimal
                      ? "border-calm-teal bg-[#CCFBF1]/70 text-[#115E59] ring-2 ring-calm-teal"
                      : wasTried
                        ? "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] opacity-50"
                        : "border-[#99F6E4] bg-white text-slate-ink hover:border-calm-teal hover:bg-[#F0FDFA]"
                  }`}
                >
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F0FDFA] text-3xl"
                    role="img"
                    aria-hidden="true"
                  >
                    {choice.emoji}
                  </span>
                  <span>{choice.text}</span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-3xl border-2 p-5 text-lg font-medium leading-relaxed sm:text-xl ${
                isOptimalFeedback
                  ? "border-calm-teal bg-[#F0FDFA] text-[#115E59]"
                  : "border-[#BAE6FD] bg-[#F0F9FF] text-slate-ink"
              }`}
            >
              <p>{feedback}</p>
              {solvedScene && (
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextScene}
                    className="inline-flex min-h-14 items-center gap-2.5 rounded-2xl bg-calm-teal px-7 py-3.5 text-xl font-bold text-white hover:bg-[#0F766E]"
                  >
                    <span>
                      {sceneIndex + 1 < activeStory.scenes.length
                        ? `Sang Cảnh ${sceneIndex + 2} / 4`
                        : "Hoàn thành câu chuyện & Nhận Sao"}
                    </span>
                    <ArrowRight className="h-6 w-6" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
