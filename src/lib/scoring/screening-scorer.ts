import { SCREENING_DOMAINS, SCREENING_QUESTIONS } from "@/data/screening-questions";
import type {
  AnswerScore,
  DomainScoreDetail,
  ScreeningAssessment,
  ScreeningDomainCode,
  SupportTier,
} from "@/types";

export interface SupportTierInfo {
  tier: SupportTier;
  badgeTitle: string;
  rangeLabel: string;
  headline: string;
  guidance: string;
}

export const SUPPORT_TIER_METADATA: Record<SupportTier, SupportTierInfo> = {
  emerald: {
    tier: "emerald",
    badgeTitle: "Ngưỡng Xanh Ngọc (0 – 20 điểm)",
    rangeLabel: "0 ≤ S ≤ 20 điểm",
    headline: "Phát triển Giao tiếp Điển hình",
    guidance:
      "Các kỹ năng xã hội và điều hòa giác quan của trẻ nhìn chung phù hợp với lứa tuổi. Khuyến khích trẻ trải nghiệm các trò chơi tương tác trong Khu Vườn Tinh Tú để làm giàu trí tuệ cảm xúc mỗi ngày.",
  },
  amber: {
    tier: "amber",
    badgeTitle: "Ngưỡng Vàng Ấm (21 – 38 điểm)",
    rangeLabel: "21 ≤ S ≤ 38 điểm",
    headline: "Cần Theo dõi và Bồi dưỡng Kỹ năng Có Định hướng",
    guidance:
      "Trẻ có một số nét đặc trưng cần được gia đình và giáo viên thấu hiểu, hỗ trợ rèn luyện qua các tình huống giao tiếp và điều hòa giác quan hàng ngày (đặc biệt lưu ý các lĩnh vực có điểm thô từ 10/15 trở lên).",
  },
  deep_blue: {
    tier: "deep_blue",
    badgeTitle: "Ngưỡng Xanh Dương Đậm (39 – 75 điểm)",
    rangeLabel: "39 ≤ S ≤ 75 điểm",
    headline: "Khuyến nghị Thăm khám và Đánh giá Chuyên sâu",
    guidance:
      "Trẻ thể hiện nhiều dấu hiệu cần sự đồng hành chuyên môn. Phụ huynh nên lưu hoặc in báo cáo chi tiết này để thuận tiện mang theo khi trao đổi cùng Bác sĩ Nhi khoa Phát triển, Bác sĩ Tâm thần Nhi hoặc Chuyên gia Tâm lý Lâm sàng.",
  },
};

export function classifySupportTier(totalScore: number): SupportTier {
  if (totalScore <= 20) {
    return "emerald";
  }
  if (totalScore <= 38) {
    return "amber";
  }
  return "deep_blue";
}

/**
 * Quy đổi điểm thô từng nhóm Dk (0..15) sang Độ vững vàng Vk (0..100) theo công thức Blueprint 4.3:
 * Vk = round((1 - Dk / 15) * 100)
 */
export function computeStrengthScore(rawScore: number): number {
  const clamped = Math.max(0, Math.min(15, rawScore));
  return Math.round((1 - clamped / 15) * 100);
}

export function calculateScreeningAssessment(params: {
  id: string;
  childId: string;
  parentId?: string;
  answers: Record<number, AnswerScore>;
  completedAt?: string;
}): ScreeningAssessment {
  const domainScores = {} as Record<ScreeningDomainCode, DomainScoreDetail>;
  let totalScore = 0;
  let hasHighSingleDomain = false;

  for (const domainMeta of SCREENING_DOMAINS) {
    const questionsInDomain = SCREENING_QUESTIONS.filter(
      (q) => q.domain === domainMeta.code
    );
    const rawScore = questionsInDomain.reduce<number>((sum, q) => {
      const val = params.answers[q.id] ?? 0;
      return sum + val;
    }, 0);

    const needsFocusedSupport = rawScore >= 10;
    if (needsFocusedSupport) {
      hasHighSingleDomain = true;
    }

    totalScore += rawScore;

    domainScores[domainMeta.code] = {
      domain: domainMeta.code,
      label: domainMeta.label,
      shortLabel: domainMeta.shortLabel,
      rawScore,
      maxRawScore: 15,
      strengthScore: computeStrengthScore(rawScore),
      needsFocusedSupport,
    };
  }

  return {
    id: params.id,
    childId: params.childId,
    parentId: params.parentId,
    answers: { ...params.answers },
    domainScores,
    totalScore,
    supportTier: classifySupportTier(totalScore),
    hasHighSingleDomain,
    completedAt: params.completedAt ?? new Date().toISOString(),
  };
}
