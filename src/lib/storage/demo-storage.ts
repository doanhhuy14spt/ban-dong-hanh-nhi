import { calculateScreeningAssessment } from "@/lib/scoring/screening-scorer";
import type {
  AgeGroup,
  AiReportRecord,
  AnswerScore,
  AuthUserSession,
  ChildProfile,
  DemoDatabaseState,
  EmotionThermometerLevel,
  GameSession,
  InteractionEvent,
  ParentCoachHistoryItem,
  ParentSettings,
  SavedVisualPrepJourney,
  ScreeningAssessment,
  SensoryPreferences,
  SocialStory,
} from "@/types";

const STORAGE_KEY = "asd_kids_companion_demo_v1";
export const STORAGE_CHANGE_EVENT = "asd-storage-updated";

export const SAMPLE_CHILD_ID = "sample-minh-an-7y";
export const SAMPLE_ASSESSMENT_ID = "sample-assessment-minh-an";

/**
 * Sinh mã định danh chuẩn UUID v4 tương thích 100% với cột `uuid` của Supabase PostgreSQL,
 * đảm bảo đường dẫn `/parent/reports/[id]` không bao giờ bị đổi ID sau khi đồng bộ đám mây.
 */
export function createUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const DEFAULT_STATE: DemoDatabaseState = {
  version: 2,
  cloudOwnerId: null,
  localAccount: null,
  parentSettings: {
    fullName: "Phụ huynh Đồng hành",
    role: "parent",
    pinCode: "1234",
    activeChildId: null,
  },
  sensoryPreferences: {
    autoRead: true,
    reducedMotion: false,
    calmChimeEnabled: false,
    soundEffectsEnabled: true,
    voiceGuidedBreathing: true,
    speechRateMode: "normal",
  },
  children: [],
  assessments: [],
  screeningDrafts: {},
  gameSessions: [],
  interactionEvents: [],
  aiReports: [],
  customStories: [],
  homePracticeLogs: {},
  coachHistory: [],
  visualPrepJourneys: [],
};

export function notifyStorageChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  }
}

export function inferAgeGroupFromBirthYear(birthYear: number): AgeGroup {
  const currentYear = new Date().getFullYear();
  const age = Math.max(5, Math.min(10, currentYear - birthYear));
  if (age <= 6) return "5-6";
  if (age <= 8) return "7-8";
  return "9-10";
}

export function loadDemoState(): DemoDatabaseState {
  if (typeof window === "undefined") {
    return DEFAULT_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<DemoDatabaseState>;
    return {
      version: 2,
      cloudOwnerId: parsed.cloudOwnerId ?? null,
      localAccount: parsed.localAccount ?? null,
      parentSettings: {
        ...DEFAULT_STATE.parentSettings,
        ...(parsed.parentSettings ?? {}),
      },
      sensoryPreferences: {
        ...DEFAULT_STATE.sensoryPreferences,
        ...(parsed.sensoryPreferences ?? {}),
      },
      children: Array.isArray(parsed.children) ? parsed.children : [],
      assessments: Array.isArray(parsed.assessments) ? parsed.assessments : [],
      screeningDrafts: parsed.screeningDrafts ?? {},
      gameSessions: Array.isArray(parsed.gameSessions)
        ? parsed.gameSessions
        : [],
      interactionEvents: Array.isArray(parsed.interactionEvents)
        ? parsed.interactionEvents
        : [],
      aiReports: Array.isArray(parsed.aiReports) ? parsed.aiReports : [],
      customStories: Array.isArray(parsed.customStories)
        ? parsed.customStories
        : [],
      homePracticeLogs: parsed.homePracticeLogs ?? {},
      coachHistory: Array.isArray(parsed.coachHistory)
        ? parsed.coachHistory
        : [],
      visualPrepJourneys: Array.isArray(parsed.visualPrepJourneys)
        ? parsed.visualPrepJourneys
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveDemoState(state: DemoDatabaseState): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    notifyStorageChanged();
  } catch {
    // Bỏ qua lỗi quota trình duyệt để không gián đoạn trải nghiệm
  }
}

/**
 * Xóa sạch dữ liệu đám mây khỏi bộ đệm trình duyệt khi Phụ huynh/Giáo viên đăng xuất,
 * bảo vệ tuyệt đối quyền riêng tư trên máy tính dùng chung ở trường hoặc phòng khám.
 */
export function resetLocalDemoCache(): void {
  const current = loadDemoState();
  saveDemoState({
    ...DEFAULT_STATE,
    sensoryPreferences: current.sensoryPreferences,
  });
}

export function getSensoryPreferences(): SensoryPreferences {
  return loadDemoState().sensoryPreferences;
}

export function updateSensoryPreferences(
  patch: Partial<SensoryPreferences>
): SensoryPreferences {
  const state = loadDemoState();
  const next: SensoryPreferences = {
    ...state.sensoryPreferences,
    ...patch,
  };
  saveDemoState({
    ...state,
    sensoryPreferences: next,
  });
  return next;
}

export function getParentSettings(): ParentSettings {
  return loadDemoState().parentSettings;
}

export function saveLocalFallbackAccount(params: {
  email: string;
  fullName?: string;
  role?: "parent" | "educator";
  pinCode?: string;
}): AuthUserSession {
  const state = loadDemoState();
  const cleanEmail = params.email.trim().toLowerCase() || "phuhuynh@local.app";
  const cleanName =
    params.fullName?.trim() ||
    state.parentSettings.fullName ||
    cleanEmail.split("@")[0] ||
    "Phụ huynh Đồng hành";
  const cleanRole = params.role ?? state.parentSettings.role ?? "parent";
  const cleanPin =
    params.pinCode && /^\d{4}$/.test(params.pinCode)
      ? params.pinCode
      : /^\d{4}$/.test(state.parentSettings.pinCode)
        ? state.parentSettings.pinCode
        : "1234";

  const session: AuthUserSession = {
    userId: state.localAccount?.userId ?? createUuid(),
    email: cleanEmail,
    fullName: cleanName,
    role: cleanRole,
    pinCode: cleanPin,
    isLocalFallback: true,
  };

  saveDemoState({
    ...state,
    localAccount: session,
    parentSettings: {
      ...state.parentSettings,
      fullName: cleanName,
      role: cleanRole,
      pinCode: cleanPin,
    },
  });

  return session;
}

export function clearLocalFallbackAccount(): void {
  const state = loadDemoState();
  if (!state.localAccount) return;
  saveDemoState({
    ...state,
    localAccount: null,
  });
}

export function updateParentSettings(
  patch: Partial<ParentSettings>
): ParentSettings {
  const state = loadDemoState();
  const next: ParentSettings = {
    ...state.parentSettings,
    ...patch,
  };
  saveDemoState({
    ...state,
    parentSettings: next,
  });
  return next;
}

export function listChildren(): ChildProfile[] {
  return loadDemoState().children;
}

export function getActiveChild(): ChildProfile | null {
  const state = loadDemoState();
  if (state.children.length === 0) {
    return null;
  }
  const found = state.children.find(
    (c) => c.id === state.parentSettings.activeChildId
  );
  return found ?? state.children[0];
}

export function setActiveChildId(childId: string): void {
  const state = loadDemoState();
  saveDemoState({
    ...state,
    parentSettings: {
      ...state.parentSettings,
      activeChildId: childId,
    },
  });
}

export function upsertChildProfile(
  input: Omit<ChildProfile, "createdAt" | "updatedAt"> & {
    createdAt?: string;
  }
): ChildProfile {
  const state = loadDemoState();
  const now = new Date().toISOString();
  const existingIndex = state.children.findIndex((c) => c.id === input.id);
  const existing = existingIndex >= 0 ? state.children[existingIndex] : null;

  const record: ChildProfile = {
    ...input,
    unlockedRewards: input.unlockedRewards ?? existing?.unlockedRewards ?? [],
    wateredFlowers: input.wateredFlowers ?? existing?.wateredFlowers ?? 0,
    flowerStages: input.flowerStages ?? existing?.flowerStages ?? {},
    createdAt: existing ? existing.createdAt : input.createdAt ?? now,
    updatedAt: now,
  };

  const nextChildren = [...state.children];
  if (existingIndex >= 0) {
    nextChildren[existingIndex] = record;
  } else {
    nextChildren.unshift(record);
  }

  saveDemoState({
    ...state,
    children: nextChildren,
    parentSettings: {
      ...state.parentSettings,
      activeChildId: record.id,
    },
  });

  return record;
}

export function ensureActiveChildForPlay(): ChildProfile {
  const existing = getActiveChild();
  if (existing) {
    return existing;
  }
  return seedSampleMinhAnProfile().child;
}

export function recordCalmCornerVisit(
  emotionLevel?: EmotionThermometerLevel
): void {
  const state = loadDemoState();
  const active = getActiveChild();
  if (!active) {
    return;
  }
  const nextChildren = state.children.map((child) =>
    child.id === active.id
      ? {
          ...child,
          calmCornerVisits: child.calmCornerVisits + 1,
          lastEmotionLevel: emotionLevel ?? child.lastEmotionLevel,
          updatedAt: new Date().toISOString(),
        }
      : child
  );
  saveDemoState({
    ...state,
    children: nextChildren,
  });
}

export function saveGameSessionAndEvents(
  session: GameSession,
  events: InteractionEvent[]
): GameSession {
  const state = loadDemoState();
  const nextChildren = state.children.map((child) =>
    child.id === session.childId
      ? {
          ...child,
          lightStars: child.lightStars + session.starsEarned,
          updatedAt: new Date().toISOString(),
        }
      : child
  );

  saveDemoState({
    ...state,
    children: nextChildren,
    gameSessions: [
      session,
      ...state.gameSessions.filter((s) => s.id !== session.id),
    ],
    interactionEvents: [
      ...events,
      ...state.interactionEvents.filter(
        (existing) => !events.some((ev) => ev.id === existing.id)
      ),
    ],
  });

  return session;
}

export function listGameSessionsByChild(childId: string): GameSession[] {
  const state = loadDemoState();
  return state.gameSessions
    .filter((s) => s.childId === childId)
    .sort(
      (a, b) => new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()
    );
}

export function waterGardenFlower(
  childId: string,
  potId?: number
): ChildProfile | null {
  const state = loadDemoState();
  let updated: ChildProfile | null = null;
  const nextChildren = state.children.map((child) => {
    if (child.id !== childId) return child;
    const prevStages = { ...(child.flowerStages ?? {}) };
    if (typeof potId === "number") {
      const currentStage = prevStages[potId] ?? 0;
      prevStages[potId] = Math.min(3, currentStage + 1);
    }
    const bloomedCount =
      Object.keys(prevStages).length > 0
        ? Object.values(prevStages).filter((st) => st >= 3).length
        : Math.min(6, (child.wateredFlowers ?? 0) + 1);

    updated = {
      ...child,
      flowerStages: prevStages,
      wateredFlowers: bloomedCount,
      updatedAt: new Date().toISOString(),
    };
    return updated;
  });

  if (updated) {
    saveDemoState({ ...state, children: nextChildren });
  }
  return updated;
}

export function unlockGardenCollectible(
  childId: string,
  collectibleId: string
): ChildProfile | null {
  const state = loadDemoState();
  let updated: ChildProfile | null = null;
  const nextChildren = state.children.map((child) => {
    if (child.id !== childId) return child;
    const prev = child.unlockedRewards ?? [];
    if (prev.includes(collectibleId)) {
      updated = child;
      return child;
    }
    updated = {
      ...child,
      unlockedRewards: [...prev, collectibleId],
      updatedAt: new Date().toISOString(),
    };
    return updated;
  });

  if (updated) {
    saveDemoState({ ...state, children: nextChildren });
  }
  return updated;
}

export function getScreeningDraft(
  childId: string
): Record<number, AnswerScore> {
  const state = loadDemoState();
  return state.screeningDrafts[childId] ?? {};
}

export function saveScreeningDraft(
  childId: string,
  answers: Record<number, AnswerScore>
): void {
  const state = loadDemoState();
  saveDemoState({
    ...state,
    screeningDrafts: {
      ...state.screeningDrafts,
      [childId]: answers,
    },
  });
}

export function clearScreeningDraft(childId: string): void {
  const state = loadDemoState();
  const nextDrafts = { ...state.screeningDrafts };
  delete nextDrafts[childId];
  saveDemoState({
    ...state,
    screeningDrafts: nextDrafts,
  });
}

export function saveScreeningAssessment(
  assessment: ScreeningAssessment
): ScreeningAssessment {
  const state = loadDemoState();
  const filtered = state.assessments.filter((a) => a.id !== assessment.id);
  const nextDrafts = { ...state.screeningDrafts };
  delete nextDrafts[assessment.childId];

  saveDemoState({
    ...state,
    assessments: [assessment, ...filtered],
    screeningDrafts: nextDrafts,
  });
  return assessment;
}

export function listAssessmentsByChild(childId: string): ScreeningAssessment[] {
  const state = loadDemoState();
  return state.assessments
    .filter((a) => a.childId === childId)
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
}

export function getAssessmentById(id: string): ScreeningAssessment | null {
  const state = loadDemoState();
  return state.assessments.find((a) => a.id === id) ?? null;
}

export function saveAiReportRecord(record: AiReportRecord): AiReportRecord {
  const state = loadDemoState();
  const filtered = state.aiReports.filter(
    (r) => r.id !== record.id && r.assessmentId !== record.assessmentId
  );
  saveDemoState({
    ...state,
    aiReports: [record, ...filtered],
  });
  return record;
}

export function getAiReportByAssessmentId(
  assessmentId: string
): AiReportRecord | null {
  const state = loadDemoState();
  return state.aiReports.find((r) => r.assessmentId === assessmentId) ?? null;
}

export function listAiReportsByChild(childId: string): AiReportRecord[] {
  const state = loadDemoState();
  return state.aiReports
    .filter((r) => r.childId === childId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function saveCustomAiStory(story: SocialStory): SocialStory {
  const state = loadDemoState();
  const filtered = state.customStories.filter((s) => s.id !== story.id);
  saveDemoState({
    ...state,
    customStories: [story, ...filtered].slice(0, 20),
  });
  return story;
}

export function listCustomAiStories(): SocialStory[] {
  return loadDemoState().customStories;
}

export function getHomePracticeDays(
  assessmentId: string,
  activityIndex: number
): string[] {
  const key = `${assessmentId}::${activityIndex}`;
  return loadDemoState().homePracticeLogs[key] ?? [];
}

export function toggleHomePracticeToday(
  assessmentId: string,
  activityIndex: number
): string[] {
  const state = loadDemoState();
  const key = `${assessmentId}::${activityIndex}`;
  const today = new Date().toISOString().slice(0, 10);
  const existing = state.homePracticeLogs[key] ?? [];
  const nextDays = existing.includes(today)
    ? existing.filter((d) => d !== today)
    : [...existing, today];

  saveDemoState({
    ...state,
    homePracticeLogs: {
      ...state.homePracticeLogs,
      [key]: nextDays,
    },
  });
  return nextDays;
}

export function saveParentCoachHistoryItem(
  item: ParentCoachHistoryItem
): ParentCoachHistoryItem {
  const state = loadDemoState();
  const filtered = state.coachHistory.filter((h) => h.id !== item.id);
  saveDemoState({
    ...state,
    coachHistory: [item, ...filtered].slice(0, 30),
  });
  return item;
}

export function listParentCoachHistoryByChild(
  childId: string
): ParentCoachHistoryItem[] {
  return loadDemoState()
    .coachHistory.filter((h) => h.childId === childId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function saveVisualPrepJourney(
  record: SavedVisualPrepJourney
): SavedVisualPrepJourney {
  const state = loadDemoState();
  const filtered = state.visualPrepJourneys.filter((j) => j.id !== record.id);
  saveDemoState({
    ...state,
    visualPrepJourneys: [record, ...filtered].slice(0, 20),
  });
  return record;
}

export function listVisualPrepJourneysByChild(
  childId: string
): SavedVisualPrepJourney[] {
  return loadDemoState()
    .visualPrepJourneys.filter((j) => j.childId === childId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function toggleVisualPrepStepDone(
  journeyId: string,
  stepNumber: number
): {
  journey: SavedVisualPrepJourney | null;
  justEarnedStars: boolean;
} {
  const state = loadDemoState();
  let updatedRecord: SavedVisualPrepJourney | null = null;
  let justEarnedStars = false;

  const nextJourneys = state.visualPrepJourneys.map((j) => {
    if (j.id !== journeyId) return j;
    const exists = j.completedStepNumbers.includes(stepNumber);
    const nextSteps = exists
      ? j.completedStepNumbers.filter((n) => n !== stepNumber)
      : [...j.completedStepNumbers, stepNumber];

    const completedAllFour = nextSteps.length >= j.journey.steps.length;
    if (completedAllFour && !j.rewardedStars) {
      justEarnedStars = true;
    }

    updatedRecord = {
      ...j,
      completedStepNumbers: nextSteps,
      rewardedStars: j.rewardedStars || completedAllFour,
    };
    return updatedRecord;
  });

  if (!updatedRecord) {
    return { journey: null, justEarnedStars: false };
  }

  const targetChildId = (updatedRecord as SavedVisualPrepJourney).childId;
  const nextChildren = justEarnedStars
    ? state.children.map((c) =>
        c.id === targetChildId ? { ...c, lightStars: c.lightStars + 5 } : c
      )
    : state.children;

  saveDemoState({
    ...state,
    children: nextChildren,
    visualPrepJourneys: nextJourneys,
  });

  return { journey: updatedRecord, justEarnedStars };
}

/**
 * Nạp sẵn hồ sơ mẫu "Bé Minh An – 7 tuổi – Yêu thích Khủng long" sử dụng mã UUID riêng cho từng trình duyệt
 * để không bao giờ bị xung đột khóa chính (Primary Key) khi nhiều tài khoản khác nhau đồng bộ lên Supabase Cloud.
 */
export function seedSampleMinhAnProfile(): {
  child: ChildProfile;
  assessment: ScreeningAssessment;
} {
  const currentYear = new Date().getFullYear();
  const state = loadDemoState();
  const now = new Date().toISOString();

  const existingSample = state.children.find(
    (c) => c.isSample || c.id === SAMPLE_CHILD_ID
  );

  const sampleChildUuid =
    existingSample && existingSample.id !== SAMPLE_CHILD_ID
      ? existingSample.id
      : createUuid();

  const sampleChild: ChildProfile = existingSample
    ? {
        ...existingSample,
        id: sampleChildUuid,
        isSample: true,
      }
    : {
        id: sampleChildUuid,
        isSample: true,
        nickname: "Bé Minh An",
        birthYear: currentYear - 7,
        ageGroup: "7-8",
        specialInterests: ["dinosaur", "space"],
        sensoryFlags: {
          auditory: true,
          tactile: true,
          visual: false,
          foodTexture: false,
          crowdedSpaces: true,
          notes:
            "Bé rất hào hứng khi trò chuyện về các loài khủng long ăn cỏ, hơi nhạy cảm với tiếng trống trường và tiếng ồn giờ ra chơi.",
        },
        lightStars: 15,
        calmCornerVisits: 3,
        unlockedRewards: ["dino_brachio", "space_saturn"],
        wateredFlowers: 3,
        flowerStages: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 1, 6: 0 },
        lastEmotionLevel: "peaceful",
        createdAt: now,
        updatedAt: now,
      };

  const existingSampleAssessment = state.assessments.find(
    (a) =>
      a.childId === sampleChildUuid ||
      a.childId === SAMPLE_CHILD_ID ||
      a.id === SAMPLE_ASSESSMENT_ID
  );
  const sampleAssessmentUuid =
    existingSampleAssessment &&
    existingSampleAssessment.id !== SAMPLE_ASSESSMENT_ID
      ? existingSampleAssessment.id
      : createUuid();

  const sampleAnswers: Record<number, AnswerScore> = {
    1: 2,
    2: 2,
    3: 1,
    4: 1,
    5: 0,
    6: 2,
    7: 1,
    8: 1,
    9: 0,
    10: 1,
    11: 1,
    12: 1,
    13: 0,
    14: 1,
    15: 1,
    16: 2,
    17: 3,
    18: 2,
    19: 1,
    20: 0,
    21: 3,
    22: 2,
    23: 1,
    24: 1,
    25: 3,
  };

  const sampleAssessment = calculateScreeningAssessment({
    id: sampleAssessmentUuid,
    childId: sampleChild.id,
    answers: sampleAnswers,
    completedAt: now,
  });

  // Bản sàng lọc trước đó 5 tuần của Bé Minh An để minh họa trực quan Biểu đồ So sánh Tiến bộ 2 Lớp
  const fiveWeeksAgo = new Date(
    Date.now() - 35 * 24 * 60 * 60 * 1000
  ).toISOString();
  const previousSampleAnswers: Record<number, AnswerScore> = {
    1: 2,
    2: 3,
    3: 2,
    4: 1,
    5: 1, // D1 = 9 -> V1 = 40% (nay tiến bộ lên 60%)
    6: 2,
    7: 2,
    8: 1,
    9: 1,
    10: 1, // D2 = 7 -> V2 = 53% (nay tiến bộ lên 67%)
    11: 2,
    12: 1,
    13: 1,
    14: 1,
    15: 1, // D3 = 6 -> V3 = 60% (nay tiến bộ lên 73%)
    16: 2,
    17: 3,
    18: 2,
    19: 2,
    20: 1, // D4 = 10 -> V4 = 33% (nay tiến bộ lên 47%)
    21: 3,
    22: 2,
    23: 2,
    24: 1,
    25: 3, // D5 = 11 -> V5 = 27% (nay tiến bộ lên 33%)
  };
  const existingOlderSample = state.assessments.find(
    (a) =>
      a.childId === sampleChild.id &&
      a.id !== sampleAssessmentUuid &&
      a.totalScore === 43
  );
  const previousSampleAssessment = calculateScreeningAssessment({
    id: existingOlderSample?.id ?? createUuid(),
    childId: sampleChild.id,
    answers: previousSampleAnswers,
    completedAt: fiveWeeksAgo,
  });

  const existingChildSessions = state.gameSessions.filter(
    (s) => s.childId === sampleChild.id
  );

  const sampleSessions: GameSession[] =
    existingChildSessions.length > 0
      ? existingChildSessions
      : [
          {
            id: createUuid(),
            childId: sampleChild.id,
            gameType: "emotion_detective",
            durationSeconds: 145,
            accuracyRate: 80,
            calmCornerVisits: 1,
            starsEarned: 5,
            summaryMetrics: {
              firstAttemptCorrectCount: 4,
              totalQuestions: 5,
              averageResponseTimeSec: 3.4,
            },
            playedAt: now,
          },
          {
            id: createUuid(),
            childId: sampleChild.id,
            gameType: "rule_switch",
            durationSeconds: 180,
            accuracyRate: 82,
            calmCornerVisits: 1,
            starsEarned: 5,
            summaryMetrics: {
              postSwitchCorrectCount: 2,
              postSwitchTotalCount: 3,
              postSwitchOldRuleErrorRate: 33,
              jointAttentionCorrectCount: 3,
              averageResponseTimeSec: 3.8,
            },
            playedAt: now,
          },
          {
            id: createUuid(),
            childId: sampleChild.id,
            gameType: "social_story",
            durationSeconds: 210,
            accuracyRate: 75,
            calmCornerVisits: 1,
            starsEarned: 5,
            summaryMetrics: {
              firstAttemptCorrectCount: 3,
              totalQuestions: 4,
              averageResponseTimeSec: 4.1,
              storyId: "story-6-dino-share",
            },
            playedAt: now,
          },
        ];

  const otherChildren = state.children.filter(
    (c) => !c.isSample && c.id !== SAMPLE_CHILD_ID && c.id !== sampleChild.id
  );
  const otherAssessments = state.assessments.filter(
    (a) =>
      a.id !== sampleAssessmentUuid &&
      a.id !== previousSampleAssessment.id &&
      a.id !== SAMPLE_ASSESSMENT_ID &&
      a.childId !== SAMPLE_CHILD_ID
  );
  const sampleSessionIds = new Set(sampleSessions.map((s) => s.id));
  const otherSessions = state.gameSessions.filter(
    (s) =>
      !sampleSessionIds.has(s.id) &&
      s.childId !== SAMPLE_CHILD_ID &&
      !s.id.startsWith("sample-sess-")
  );

  saveDemoState({
    ...state,
    children: [sampleChild, ...otherChildren],
    assessments: [
      sampleAssessment,
      previousSampleAssessment,
      ...otherAssessments,
    ],
    gameSessions: [...sampleSessions, ...otherSessions],
    parentSettings: {
      ...state.parentSettings,
      activeChildId: sampleChild.id,
    },
  });

  return {
    child: sampleChild,
    assessment: sampleAssessment,
  };
}
