import { NextResponse, type NextRequest } from "next/server";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { generateGeminiStructuredContent } from "@/lib/ai/gemini-client";
import { buildOfflineVisualPrepJourney } from "@/lib/ai/offline-fallback";
import {
  buildVisualPrepSystemPrompt,
  sanitizeVisualPrepJourney,
} from "@/lib/ai/prompts";
import { VISUAL_PREP_RESPONSE_SCHEMA } from "@/lib/ai/schemas";
import type {
  AgeGroup,
  SensoryFlags,
  SpecialInterest,
  VisualPrepJourneyData,
} from "@/types";

interface VisualPrepRequestBody {
  eventTopic?: string;
  nickname?: string;
  ageGroup?: AgeGroup;
  specialInterest?: SpecialInterest;
  sensoryFlags?: SensoryFlags;
}

export async function POST(request: NextRequest) {
  let body: VisualPrepRequestBody = {};
  try {
    body = (await request.json()) as VisualPrepRequestBody;
  } catch {
    body = {};
  }

  const eventTopic =
    body.eventTopic?.trim() || "Đi cắt tóc gọn gàng ở tiệm quen";
  const nickname = body.nickname?.trim() || "Bé Yêu";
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

  const sensoryFlags: SensoryFlags = body.sensoryFlags ?? {
    auditory: false,
    tactile: false,
    visual: false,
    foodTexture: false,
    crowdedSpaces: false,
  };

  try {
    const systemPrompt = buildVisualPrepSystemPrompt({
      nickname,
      ageGroup,
      specialInterestLabel: interestMeta.label,
      sensoryFlags,
    });

    const userPrompt = `Hãy thiết kế Hành trình Chuẩn bị Sự kiện Mới gồm đúng 4 bước trực quan, ấm áp bằng tiếng Việt cho bé ${nickname} (${ageGroup} tuổi) trước sự kiện: "${eventTopic}". Hãy khéo léo nhắc tới người bạn đồng hành chủ đề "${interestMeta.label}" để bé thêm an tâm.`;

    const result = await generateGeminiStructuredContent({
      systemInstruction: systemPrompt,
      userPrompt,
      responseSchema: VISUAL_PREP_RESPONSE_SCHEMA,
      temperature: 0.65,
    });

    if (!result) {
      const fallbackJourney = buildOfflineVisualPrepJourney({
        eventTopic,
        nickname,
        ageGroup,
        specialInterest,
      });
      return NextResponse.json({
        journey: fallbackJourney,
        source: "offline_fallback",
        modelVersion: "offline-fallback-v3",
      });
    }

    const parsed = JSON.parse(result.rawText) as Partial<VisualPrepJourneyData>;
    const cleanJourney = sanitizeVisualPrepJourney(parsed, eventTopic, nickname);

    return NextResponse.json({
      journey: cleanJourney,
      source: "gemini",
      modelVersion: result.usedModel,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown AI error";
    const fallbackJourney = buildOfflineVisualPrepJourney({
      eventTopic,
      nickname,
      ageGroup,
      specialInterest,
    });
    return NextResponse.json({
      journey: fallbackJourney,
      source: "offline_fallback",
      modelVersion: "offline-fallback-v3",
      fallbackNotice: errMsg,
    });
  }
}
