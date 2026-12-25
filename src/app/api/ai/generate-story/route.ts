import { NextResponse, type NextRequest } from "next/server";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { generateGeminiStructuredContent } from "@/lib/ai/gemini-client";
import { buildOfflineFallbackStory } from "@/lib/ai/offline-fallback";
import {
  buildSocialStorySystemPrompt,
  normalizeGeneratedStory,
} from "@/lib/ai/prompts";
import { SOCIAL_STORY_RESPONSE_SCHEMA } from "@/lib/ai/schemas";
import type { AgeGroup, SpecialInterest } from "@/types";

interface GenerateStoryRequestBody {
  ageGroup?: AgeGroup;
  specialInterest?: SpecialInterest;
  targetSkill?: string;
  childNickname?: string;
  sensoryNotes?: string;
}

export async function POST(request: NextRequest) {
  let body: GenerateStoryRequestBody = {};
  try {
    body = (await request.json()) as GenerateStoryRequestBody;
  } catch {
    body = {};
  }

  const ageGroup: AgeGroup =
    body.ageGroup === "5-6" || body.ageGroup === "9-10"
      ? body.ageGroup
      : "7-8";

  const specialInterest: SpecialInterest =
    body.specialInterest &&
    ["dinosaur", "train", "space", "cat", "music"].includes(
      body.specialInterest
    )
      ? body.specialInterest
      : "dinosaur";

  const interestMeta =
    SPECIAL_INTEREST_OPTIONS.find((o) => o.id === specialInterest) ??
    SPECIAL_INTEREST_OPTIONS[0];

  const targetSkill =
    body.targetSkill?.trim() ||
    "Khởi xướng giao tiếp ấm áp, chia sẻ đồ chơi và điều hòa cảm xúc cùng bạn bè ở lớp";

  try {
    const systemPrompt = buildSocialStorySystemPrompt({
      ageGroup,
      specialInterestLabel: interestMeta.label,
      targetSkill,
      childNickname: body.childNickname,
      sensoryNotes: body.sensoryNotes,
    });

    const userPrompt = `Hãy sáng tác một câu chuyện xã hội tương tác mới gồm đúng 4 cảnh liên tiếp dành cho bé nhóm tuổi ${ageGroup}, yêu thích chủ đề "${interestMeta.label}", rèn luyện kỹ năng "${targetSkill}". Đảm bảo bối cảnh trường học hoặc gia đình Việt Nam gần gũi, dễ thương.`;

    const result = await generateGeminiStructuredContent({
      systemInstruction: systemPrompt,
      userPrompt,
      responseSchema: SOCIAL_STORY_RESPONSE_SCHEMA,
      temperature: 0.75,
    });

    if (!result) {
      const fallbackStory = buildOfflineFallbackStory({
        ageGroup,
        specialInterest,
        targetSkill,
      });
      return NextResponse.json({
        story: fallbackStory,
        source: "offline_fallback",
        modelVersion: "offline-fallback-v1",
      });
    }

    const parsed = JSON.parse(result.rawText) as Record<string, unknown>;
    const story = normalizeGeneratedStory(parsed, specialInterest, ageGroup);

    if (story.scenes.length < 4) {
      throw new Error("Incomplete scene count from model");
    }

    return NextResponse.json({
      story,
      source: "gemini",
      modelVersion: result.usedModel,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown AI error";
    const fallbackStory = buildOfflineFallbackStory({
      ageGroup,
      specialInterest,
      targetSkill,
    });
    return NextResponse.json({
      story: fallbackStory,
      source: "offline_fallback",
      modelVersion: "offline-fallback-v1",
      fallbackNotice: errMsg,
    });
  }
}
