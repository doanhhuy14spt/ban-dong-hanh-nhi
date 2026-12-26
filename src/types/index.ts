export type AgeGroup = "5-6" | "7-8" | "9-10";

export type SpecialInterest =
  | "dinosaur"
  | "train"
  | "space"
  | "cat"
  | "music";

export interface SpecialInterestOption {
  id: SpecialInterest;
  label: string;
  description: string;
  emoji: string;
}

export interface SensoryFlags {
  auditory: boolean;
  tactile: boolean;
  visual: boolean;
  foodTexture: boolean;
  crowdedSpaces: boolean;
  notes?: string;
}

export type EmotionThermometerLevel =
  | "very_happy"
  | "peaceful"
  | "slightly_tired"
  | "noise_overloaded"
  | "need_rest";

export type SpeechRateMode = "slow" | "normal";

export interface SensoryPreferences {
  autoRead: boolean;
  reducedMotion: boolean;
  calmChimeEnabled: boolean;
  soundEffectsEnabled: boolean;
  voiceGuidedBreathing: boolean;
  speechRateMode: SpeechRateMode;
}

export type ScreeningDomainCode =
  | "pragmatic_comm"
  | "peer_interaction"
  | "emotion_tom"
  | "cognitive_flexibility"
  | "sensory_processing";

export type AnswerScore = 0 | 1 | 2 | 3;

export type SupportTier = "emerald" | "amber" | "deep_blue";

export interface ScreeningQuestion {
  id: number;
  domain: ScreeningDomainCode;
  title: string;
  questionText: string;
  dailyExample: string;
  displayOrder: number;
}

export interface DomainScoreDetail {
  domain: ScreeningDomainCode;
  label: string;
  shortLabel: string;
  rawScore: number;
  maxRawScore: 15;
  strengthScore: number;
  needsFocusedSupport: boolean;
}

export interface ScreeningAssessment {
  id: string;
  childId: string;
  parentId?: string;
  answers: Record<number, AnswerScore>;
  domainScores: Record<ScreeningDomainCode, DomainScoreDetail>;
  totalScore: number;
  supportTier: SupportTier;
  hasHighSingleDomain: boolean;
  completedAt: string;
}

export interface ChildProfile {
  id: string;
  parentId?: string;
  isSample?: boolean;
  nickname: string;
  birthYear: number;
  ageGroup: AgeGroup;
  specialInterests: SpecialInterest[];
  sensoryFlags: SensoryFlags;
  lightStars: number;
  calmCornerVisits: number;
  unlockedRewards?: string[];
  wateredFlowers?: number;
  flowerStages?: Record<number, number>; // potId (1..6) -> stage (0..3)
  lastEmotionLevel?: EmotionThermometerLevel;
  createdAt: string;
  updatedAt: string;
}

export interface ParentSettings {
  fullName: string;
  role: "parent" | "educator";
  pinCode: string;
  activeChildId: string | null;
}

// ============================================================================
// GIAI ĐOẠN 3 & NÂNG CẤP v2.0: TRÒ CHƠI TƯƠNG TÁC, THẺ GIAO TIẾP AAC & HÀNH VI
// ============================================================================

export type GameType =
  | "emotion_detective"
  | "social_story"
  | "rule_switch"
  | "routine_train"
  | "chat_ball"
  | "meaning_prism"
  | "wind_chime";

export type IllustrationSceneKey =
  | "ice_cream_drop"
  | "nervous_speech"
  | "happy_painting"
  | "loud_drum"
  | "broken_crayon"
  | "friendly_joke"
  | "team_project"
  | "school_yard"
  | "classroom"
  | "canteen"
  | "home_living"
  | "park"
  | "bear_guide"
  | "rabbit_gaze";

export interface EmotionChoice {
  id: string;
  label: string;
  emoji: string;
  isAppropriate: boolean;
  feedbackText: string;
  coreChoiceForYoungest?: boolean;
}

export interface EmotionSituationCard {
  id: string;
  ageGroups: AgeGroup[];
  title: string;
  promptText: string;
  shortPrompt5to6: string;
  illustrationKey: IllustrationSceneKey;
  emotionHint: string;
  choices: EmotionChoice[];
}

export interface SocialStoryChoice {
  choiceId: string;
  text: string;
  emoji: string;
  isOptimal: boolean;
  gentleFeedback: string;
  coreForYoungest?: boolean;
}

export interface SocialStoryScene {
  sceneNumber: number;
  illustrationKey: IllustrationSceneKey;
  narrationText: string;
  emotionCue: string;
  choices: SocialStoryChoice[];
}

export interface SocialStory {
  id: string;
  storyTitle: string;
  targetSkill: string;
  recommendedAgeGroup: string;
  characterTheme: SpecialInterest | "general";
  scenes: SocialStoryScene[];
  closingEncouragement: string;
}

export type CommunicationCardCategory =
  | "feelings"
  | "support_needs"
  | "peer_social";

export interface CommunicationCardItem {
  id: string;
  category: CommunicationCardCategory;
  shortTitle: string;
  spokenPhrase: string;
  helperNote: string;
  emoji: string;
  accentClass: string;
}

export interface InteractionEvent {
  id: string;
  sessionId: string;
  childId: string;
  stepIndex: number;
  eventType: string;
  responseTimeMs: number;
  isAppropriate: boolean;
  isFirstAttempt?: boolean;
  isPostSwitchTrial?: boolean;
  isPostSwitchError?: boolean;
  metadata?: Record<string, string | number | boolean>;
}

export interface GameSessionSummaryMetrics {
  activityKey?: GameType;
  firstAttemptCorrectCount?: number;
  totalQuestions?: number;
  postSwitchCorrectCount?: number;
  postSwitchTotalCount?: number;
  postSwitchOldRuleErrorRate?: number;
  jointAttentionCorrectCount?: number;
  averageResponseTimeSec?: number;
  storyId?: string;
}

export interface GameSession {
  id: string;
  childId: string;
  gameType: GameType;
  durationSeconds: number;
  accuracyRate: number;
  calmCornerVisits: number;
  starsEarned: number;
  summaryMetrics: GameSessionSummaryMetrics;
  playedAt: string;
}

export interface BehaviorOverviewMetrics {
  emotionRecognitionRate: number | null; // Re (%)
  ruleSwitchAdaptationRate: number | null; // Fs (%)
  needsVisualTransitionCue: boolean; // Tỷ lệ nhầm luật cũ > 50%
  averageThinkingTimeSec: number | null; // Tr (giây)
  selfRegulationCount: number; // Cb (số lần mở Góc Bình Yên)
  totalSessionsPlayed: number;
}

// ============================================================================
// GIAI ĐOẠN 4, 5 & NÂNG CẤP v2.0: SUPABASE, BÁO CÁO AI & NHẬT KÝ ĐỒNG HÀNH
// ============================================================================

export interface AuthUserSession {
  userId: string;
  email: string;
  fullName: string;
  role: "parent" | "educator";
  pinCode: string;
  needsPinSetup?: boolean;
  isLocalFallback?: boolean;
}

export interface ParentInsightAreaForSupport {
  domainName: string;
  observation: string;
  practicalTip: string;
}

export interface ParentHomeActivity {
  title: string;
  durationMinutes: number;
  targetSkill: string;
  howToPlay: string;
}

export interface ParentInsightReportData {
  overallSummary: string;
  childStrengths: string[];
  areasForSupport: ParentInsightAreaForSupport[];
  crossAnalysisInsight: string;
  homeActivities: ParentHomeActivity[];
  professionalGuidance: string;
  medicalDisclaimer: string;
}

export interface AiReportRecord {
  id: string;
  childId: string;
  assessmentId: string;
  parentId?: string;
  reportJson: ParentInsightReportData;
  modelVersion: string;
  source: "gemini" | "offline_fallback";
  createdAt: string;
}

// ============================================================================
// BẢN MỞ RỘNG v3.0: 4 HOẠT ĐỘNG TÂM LÝ HỌC MỚI & 2 TRỢ LÝ AI ĐỒNG HÀNH
// ============================================================================

export interface RoutineStepCard {
  stepId: string;
  orderNumber: number; // 1..4
  title: string;
  emoji: string;
  whyItHelps: string;
  includeForYoungest: boolean; // true cho 3 bước cốt lõi của nhóm 5-6 tuổi
}

export interface RoutineSequenceTask {
  id: string;
  title: string;
  contextPrompt: string;
  illustrationKey: IllustrationSceneKey;
  steps: RoutineStepCard[];
}

export interface ChatBallTurnOption {
  optionId: string;
  replyText: string;
  emoji: string;
  keepsBallRolling: boolean;
  coachFeedback: string;
  coreForYoungest?: boolean;
}

export interface ChatBallExchangeTurn {
  turnNumber: number; // 1..4
  partnerName: string;
  partnerEmoji: string;
  partnerSpeech: string;
  options: ChatBallTurnOption[];
}

export interface ChatBallScenario {
  id: string;
  title: string;
  settingLabel: string;
  illustrationKey: IllustrationSceneKey;
  turns: ChatBallExchangeTurn[];
  closingCheer: string;
}

export interface MeaningPrismChoice {
  choiceId: string;
  meaningText: string;
  emoji: string;
  isRealMeaning: boolean;
  gentleExplanation: string;
  coreForYoungest?: boolean;
}

export interface MeaningPrismCard {
  id: string;
  ageGroups: AgeGroup[];
  spokenPhrase: string;
  speakerContext: string;
  literalFunnyPictureLabel: string;
  literalFunnyEmoji: string;
  toneAndFaceCue: string;
  choices: MeaningPrismChoice[];
}

export interface ParentCoachAdvice {
  situationTitle: string;
  childPerspectiveExplanation: string;
  immediateActionSteps: string[];
  sampleVietnameseScript: string;
  proactivePreventionTip: string;
  ethicalReminder: string;
}

export interface ParentCoachHistoryItem {
  id: string;
  childId: string;
  questionText: string;
  advice: ParentCoachAdvice;
  source: "gemini" | "offline_fallback";
  createdAt: string;
}

export interface VisualPrepStep {
  stepNumber: number;
  stepTitle: string;
  childFriendlyText: string;
  sensoryNote: string;
  iconEmoji: string;
}

export interface VisualPrepJourneyData {
  journeyTitle: string;
  reassuringIntro: string;
  steps: VisualPrepStep[];
  braveMantra: string;
}

export interface SavedVisualPrepJourney {
  id: string;
  childId: string;
  eventTopic: string;
  journey: VisualPrepJourneyData;
  completedStepNumbers: number[];
  rewardedStars: boolean;
  source: "gemini" | "offline_fallback";
  createdAt: string;
}

/**
 * Nhật ký gia đình đánh dấu các buổi đã cùng con thực hành 5 hoạt động tại nhà không dùng màn hình
 * key: `${assessmentId}::${activityIndex}` -> mảng ngày thực hành (YYYY-MM-DD)
 */
export type HomePracticeLogs = Record<string, string[]>;

export interface DemoDatabaseState {
  version: number;
  cloudOwnerId?: string | null;
  localAccount?: AuthUserSession | null;
  parentSettings: ParentSettings;
  sensoryPreferences: SensoryPreferences;
  children: ChildProfile[];
  assessments: ScreeningAssessment[];
  screeningDrafts: Record<string, Record<number, AnswerScore>>;
  gameSessions: GameSession[];
  interactionEvents: InteractionEvent[];
  aiReports: AiReportRecord[];
  customStories: SocialStory[];
  homePracticeLogs: HomePracticeLogs;
  coachHistory: ParentCoachHistoryItem[];
  visualPrepJourneys: SavedVisualPrepJourney[];
}
