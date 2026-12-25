import type {
  BehaviorOverviewMetrics,
  ChildProfile,
  GameSession,
} from "@/types";

/**
 * Tổng hợp 4 Chỉ số Đối chiếu Hành vi Thực tế từ Trò chơi (Hạng mục 4.3 - MASTER BLUEPRINT):
 * 1. Re: Tỷ lệ nhận diện cảm xúc ngay ở lần chạm đầu tiên (%) trong Thám Tử Cảm Xúc.
 * 2. Fs: Chỉ số thích nghi khi đổi luật (%) ở 3 lượt thẻ đầu ngay sau khi đổi sang quy tắc mới.
 *    (Nếu tỷ lệ nhầm theo luật cũ vượt quá 50%, bật cờ needsVisualTransitionCue).
 * 3. Tr: Thời gian suy nghĩ trung bình (giây) từ khi giọng đọc tiếng Việt kết thúc đến khi trẻ chạm chọn.
 * 4. Cb: Tần suất tự điều hòa (số lần trẻ chủ động chạm vào Góc Bình Yên để hít thở).
 */
export function computeBehaviorOverviewMetrics(
  child: ChildProfile | null,
  sessions: GameSession[]
): BehaviorOverviewMetrics {
  const selfRegulationCount = child?.calmCornerVisits ?? 0;

  if (sessions.length === 0) {
    return {
      emotionRecognitionRate: null,
      ruleSwitchAdaptationRate: null,
      needsVisualTransitionCue: false,
      averageThinkingTimeSec: null,
      selfRegulationCount,
      totalSessionsPlayed: 0,
    };
  }

  // 1. Tính Re từ các phiên Thám Tử Cảm Xúc
  const emotionSessions = sessions.filter(
    (s) => s.gameType === "emotion_detective"
  );
  let emotionRecognitionRate: number | null = null;
  if (emotionSessions.length > 0) {
    let totalFirstCorrect = 0;
    let totalEmotionQuestions = 0;
    for (const s of emotionSessions) {
      if (
        typeof s.summaryMetrics.firstAttemptCorrectCount === "number" &&
        typeof s.summaryMetrics.totalQuestions === "number" &&
        s.summaryMetrics.totalQuestions > 0
      ) {
        totalFirstCorrect += s.summaryMetrics.firstAttemptCorrectCount;
        totalEmotionQuestions += s.summaryMetrics.totalQuestions;
      } else {
        totalFirstCorrect += s.accuracyRate;
        totalEmotionQuestions += 100;
      }
    }
    if (totalEmotionQuestions > 0) {
      emotionRecognitionRate = Math.round(
        (totalFirstCorrect / totalEmotionQuestions) * 100
      );
    }
  }

  // 2. Tính Fs từ các phiên Vũ Điệu Đổi Luật Vui Vẻ
  const ruleSessions = sessions.filter((s) => s.gameType === "rule_switch");
  let ruleSwitchAdaptationRate: number | null = null;
  let needsVisualTransitionCue = false;

  if (ruleSessions.length > 0) {
    let postSwitchCorrect = 0;
    let postSwitchTotal = 0;
    let maxOldRuleErrorRate = 0;

    for (const s of ruleSessions) {
      const c = s.summaryMetrics.postSwitchCorrectCount ?? 0;
      const t = s.summaryMetrics.postSwitchTotalCount ?? 3;
      postSwitchCorrect += c;
      postSwitchTotal += t;

      const oldRuleErr =
        s.summaryMetrics.postSwitchOldRuleErrorRate ??
        Math.round(((t - c) / Math.max(1, t)) * 100);
      if (oldRuleErr > maxOldRuleErrorRate) {
        maxOldRuleErrorRate = oldRuleErr;
      }
    }

    if (postSwitchTotal > 0) {
      ruleSwitchAdaptationRate = Math.round(
        (postSwitchCorrect / postSwitchTotal) * 100
      );
    }
    needsVisualTransitionCue = maxOldRuleErrorRate > 50;
  }

  // 3. Tính Tr (Thời gian suy nghĩ trung bình bằng giây sau khi giọng đọc kết thúc)
  const validResponseTimes = sessions
    .map((s) => s.summaryMetrics.averageResponseTimeSec)
    .filter((v): v is number => typeof v === "number" && v > 0);

  const averageThinkingTimeSec =
    validResponseTimes.length > 0
      ? Number(
          (
            validResponseTimes.reduce((acc, cur) => acc + cur, 0) /
            validResponseTimes.length
          ).toFixed(1)
        )
      : null;

  return {
    emotionRecognitionRate,
    ruleSwitchAdaptationRate,
    needsVisualTransitionCue,
    averageThinkingTimeSec,
    selfRegulationCount,
    totalSessionsPlayed: sessions.length,
  };
}
