import { isSupabaseConfigured } from "@/lib/supabase/client";
import * as demo from "./demo-storage";
import { pushLocalDataToSupabaseCloud } from "./supabase-storage";
import type {
  AiReportRecord,
  ChildProfile,
  EmotionThermometerLevel,
  GameSession,
  InteractionEvent,
  ParentSettings,
  ScreeningAssessment,
} from "@/types";

export {
  SAMPLE_ASSESSMENT_ID,
  SAMPLE_CHILD_ID,
  STORAGE_CHANGE_EVENT,
  clearLocalFallbackAccount,
  clearScreeningDraft,
  createUuid,
  ensureActiveChildForPlay,
  getActiveChild,
  getAiReportByAssessmentId,
  getAssessmentById,
  getHomePracticeDays,
  getParentSettings,
  getScreeningDraft,
  getSensoryPreferences,
  inferAgeGroupFromBirthYear,
  listAiReportsByChild,
  listAssessmentsByChild,
  listChildren,
  listCustomAiStories,
  listGameSessionsByChild,
  listParentCoachHistoryByChild,
  listVisualPrepJourneysByChild,
  loadDemoState,
  resetLocalDemoCache,
  saveCustomAiStory,
  saveDemoState,
  saveLocalFallbackAccount,
  saveParentCoachHistoryItem,
  saveScreeningDraft,
  saveVisualPrepJourney,
  seedSampleMinhAnProfile,
  setActiveChildId,
  toggleHomePracticeToday,
  toggleVisualPrepStepDone,
  updateSensoryPreferences,
} from "./demo-storage";

export {
  getCloudAuthSession,
  pullCloudDataToLocalCache,
  pushLocalDataToSupabaseCloud,
  resendSignupConfirmationEmail,
  signInParentCloud,
  signOutParentCloud,
  signUpParentCloud,
  translateSupabaseAuthError,
} from "./supabase-storage";

let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Tự động đồng bộ nền có gom nhóm (debounce 350ms) lên Supabase Cloud khi phụ huynh đã đăng nhập,
 * tránh gọi mạng dồn dập khi trẻ chạm liên tiếp trong Khu Vườn Tinh Tú.
 */
function triggerBackgroundCloudSync(): void {
  if (typeof window === "undefined" || !isSupabaseConfigured()) {
    return;
  }
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
  }
  syncDebounceTimer = setTimeout(() => {
    void pushLocalDataToSupabaseCloud().catch(() => {
      // Giữ an toàn dữ liệu cục bộ nếu mạng tạm thời gián đoạn
    });
  }, 350);
}

export function updateParentSettings(
  patch: Partial<ParentSettings>
): ParentSettings {
  const updated = demo.updateParentSettings(patch);
  triggerBackgroundCloudSync();
  return updated;
}

export function upsertChildProfile(
  input: Omit<ChildProfile, "createdAt" | "updatedAt"> & {
    createdAt?: string;
  }
): ChildProfile {
  const saved = demo.upsertChildProfile(input);
  triggerBackgroundCloudSync();
  return saved;
}

export function saveScreeningAssessment(
  assessment: ScreeningAssessment
): ScreeningAssessment {
  const saved = demo.saveScreeningAssessment(assessment);
  triggerBackgroundCloudSync();
  return saved;
}

export function saveGameSessionAndEvents(
  session: GameSession,
  events: InteractionEvent[]
): GameSession {
  const saved = demo.saveGameSessionAndEvents(session, events);
  triggerBackgroundCloudSync();
  return saved;
}

export function recordCalmCornerVisit(
  emotionLevel?: EmotionThermometerLevel
): void {
  demo.recordCalmCornerVisit(emotionLevel);
  triggerBackgroundCloudSync();
}

export function waterGardenFlower(
  childId: string,
  potId?: number
): ChildProfile | null {
  const updated = demo.waterGardenFlower(childId, potId);
  triggerBackgroundCloudSync();
  return updated;
}

export function unlockGardenCollectible(
  childId: string,
  collectibleId: string
): ChildProfile | null {
  const updated = demo.unlockGardenCollectible(childId, collectibleId);
  triggerBackgroundCloudSync();
  return updated;
}

export function saveAiReportRecord(record: AiReportRecord): AiReportRecord {
  const saved = demo.saveAiReportRecord(record);
  triggerBackgroundCloudSync();
  return saved;
}
