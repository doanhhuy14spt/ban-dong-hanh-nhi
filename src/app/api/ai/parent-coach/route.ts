import { NextResponse, type NextRequest } from "next/server";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { generateGeminiStructuredContent } from "@/lib/ai/gemini-client";
import { buildOfflineParentCoachAdvice } from "@/lib/ai/offline-fallback";
import {
  PARENT_COACH_SYSTEM_PROMPT,
  buildParentCoachUserPayload,
  sanitizeParentCoachAdvice,
} from "@/lib/ai/prompts";
import { PARENT_COACH_RESPONSE_SCHEMA } from "@/lib/ai/schemas";
import type {
  AgeGroup,
  ParentCoachAdvice,
  SensoryFlags,
  SpecialInterest,
  SupportTier,
} from "@/types";

interface ParentCoachRequestBody {
  questionText?: string;
  nickname?: string;
  ageGroup?: AgeGroup;
  specialInterests?: SpecialInterest[];
  sensoryFlags?: SensoryFlags;
  latestSupportTier?: SupportTier | null;
  priorityDomains?: string[];
}

export async function POST(request: NextRequest) {
  let body: ParentCoachRequestBody = {};
  try {
    body = (await request.json()) as ParentCoachRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu câu hỏi tình huống chưa hợp lệ." },
      { status: 400 }
    );
  }

  const questionText =
    body.questionText?.trim() ||
    "Con phản ứng căng thẳng khi phải dừng chơi để chuyển sang việc khác.";
  const nickname = body.nickname?.trim() || "Bé Yêu";
  const ageGroup: AgeGroup =
    body.ageGroup === "5-6" || body.ageGroup === "9-10"
      ? body.ageGroup
      : "7-8";
  const specialInterests: SpecialInterest[] =
    Array.isArray(body.specialInterests) && body.specialInterests.length > 0
      ? body.specialInterests
      : ["dinosaur"];
  const sensoryFlags: SensoryFlags = body.sensoryFlags ?? {
    auditory: false,
    tactile: false,
    visual: false,
    foodTexture: false,
    crowdedSpaces: false,
  };

  const specialInterestsLabels = SPECIAL_INTEREST_OPTIONS.filter((opt) =>
    specialInterests.includes(opt.id)
  ).map((opt) => opt.label);

  try {
    const userPayload = buildParentCoachUserPayload({
      questionText,
      nickname,
      ageGroup,
      specialInterestsLabels,
      sensoryFlags,
      latestSupportTier: body.latestSupportTier ?? null,
      priorityDomains: body.priorityDomains ?? [],
    });

    const result = await generateGeminiStructuredContent({
      systemInstruction: PARENT_COACH_SYSTEM_PROMPT,
      userPrompt: userPayload,
      responseSchema: PARENT_COACH_RESPONSE_SCHEMA,
      temperature: 0.55,
    });

    if (!result) {
      const fallbackAdvice = buildOfflineParentCoachAdvice({
        questionText,
        nickname,
        ageGroup,
        specialInterests,
        sensoryFlags,
      });
      return NextResponse.json({
        advice: fallbackAdvice,
        source: "offline_fallback",
        modelVersion: "offline-fallback-v3",
      });
    }

    const parsed = JSON.parse(result.rawText) as Partial<ParentCoachAdvice>;
    const cleanAdvice = sanitizeParentCoachAdvice(parsed);

    return NextResponse.json({
      advice: cleanAdvice,
      source: "gemini",
      modelVersion: result.usedModel,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown AI error";
    const fallbackAdvice = buildOfflineParentCoachAdvice({
      questionText,
      nickname,
      ageGroup,
      specialInterests,
      sensoryFlags,
    });
    return NextResponse.json({
      advice: fallbackAdvice,
      source: "offline_fallback",
      modelVersion: "offline-fallback-v3",
      fallbackNotice: errMsg,
    });
  }
}
