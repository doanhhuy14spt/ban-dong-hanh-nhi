import { NextResponse, type NextRequest } from "next/server";
import { SPECIAL_INTEREST_OPTIONS } from "@/data/screening-questions";
import { generateGeminiStructuredContent } from "@/lib/ai/gemini-client";
import { buildOfflineFallbackReport } from "@/lib/ai/offline-fallback";
import {
  PARENT_REPORT_SYSTEM_PROMPT,
  buildParentReportUserPayload,
  sanitizeParentInsightReport,
} from "@/lib/ai/prompts";
import { PARENT_INSIGHT_REPORT_SCHEMA } from "@/lib/ai/schemas";
import type {
  AgeGroup,
  BehaviorOverviewMetrics,
  DomainScoreDetail,
  ParentInsightReportData,
  ScreeningDomainCode,
  SensoryFlags,
  SpecialInterest,
  SupportTier,
} from "@/types";

interface GenerateReportRequestBody {
  nickname: string;
  ageGroup: AgeGroup;
  specialInterests: SpecialInterest[];
  sensoryFlags: SensoryFlags;
  totalScore: number;
  supportTier: SupportTier;
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
  behaviorMetrics: BehaviorOverviewMetrics;
}

export async function POST(request: NextRequest) {
  let body: GenerateReportRequestBody;
  try {
    body = (await request.json()) as GenerateReportRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu đầu vào báo cáo chưa hợp lệ." },
      { status: 400 }
    );
  }

  const nickname = body.nickname?.trim() || "Bé Yêu";
  const ageGroup: AgeGroup = body.ageGroup ?? "7-8";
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
  const totalScore = Number(body.totalScore ?? 0);
  const supportTier: SupportTier = body.supportTier ?? "emerald";
  const domainScores = body.domainScores;
  const behaviorMetrics: BehaviorOverviewMetrics = body.behaviorMetrics ?? {
    emotionRecognitionRate: null,
    ruleSwitchAdaptationRate: null,
    needsVisualTransitionCue: false,
    averageThinkingTimeSec: null,
    selfRegulationCount: 0,
    totalSessionsPlayed: 0,
  };

  const specialInterestsLabels = SPECIAL_INTEREST_OPTIONS.filter((opt) =>
    specialInterests.includes(opt.id)
  ).map((opt) => opt.label);

  try {
    const userPayload = buildParentReportUserPayload({
      nickname,
      ageGroup,
      specialInterestsLabels,
      sensoryFlags,
      totalScore,
      supportTier,
      domainScores,
      behaviorMetrics,
    });

    const result = await generateGeminiStructuredContent({
      systemInstruction: PARENT_REPORT_SYSTEM_PROMPT,
      userPrompt: userPayload,
      responseSchema: PARENT_INSIGHT_REPORT_SCHEMA,
      temperature: 0.55,
    });

    if (!result) {
      const fallbackReport = buildOfflineFallbackReport({
        nickname,
        ageGroup,
        specialInterests,
        sensoryFlags,
        totalScore,
        supportTier,
        domainScores,
        behaviorMetrics,
      });
      return NextResponse.json({
        report: fallbackReport,
        source: "offline_fallback",
        modelVersion: "offline-fallback-v1",
      });
    }

    const parsed = JSON.parse(result.rawText) as Partial<ParentInsightReportData>;
    const cleanReport = sanitizeParentInsightReport(parsed);

    if (cleanReport.homeActivities.length < 5) {
      const backup = buildOfflineFallbackReport({
        nickname,
        ageGroup,
        specialInterests,
        sensoryFlags,
        totalScore,
        supportTier,
        domainScores,
        behaviorMetrics,
      });
      while (cleanReport.homeActivities.length < 5) {
        cleanReport.homeActivities.push(
          backup.homeActivities[cleanReport.homeActivities.length]
        );
      }
    }

    return NextResponse.json({
      report: cleanReport,
      source: "gemini",
      modelVersion: result.usedModel,
    });
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown AI error";
    const fallbackReport = buildOfflineFallbackReport({
      nickname,
      ageGroup,
      specialInterests,
      sensoryFlags,
      totalScore,
      supportTier,
      domainScores,
      behaviorMetrics,
    });
    return NextResponse.json({
      report: fallbackReport,
      source: "offline_fallback",
      modelVersion: "offline-fallback-v1",
      fallbackNotice: errMsg,
    });
  }
}
