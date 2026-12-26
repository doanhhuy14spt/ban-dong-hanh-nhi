import {
  formatSafeAuthTechnicalDetail,
  isSupabaseNetworkOrConfigError,
  translateSupabaseAuthError,
} from "@/lib/supabase/auth-errors";
import {
  getAuthRedirectUrl,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
  getSupabaseBrowserClient,
  getSupabaseProjectMismatchInfo,
  getSupabaseTargetHost,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  clearLocalFallbackAccount,
  createUuid,
  loadDemoState,
  resetLocalDemoCache,
  saveDemoState,
  updateParentSettings,
} from "@/lib/storage/demo-storage";
import type {
  AgeGroup,
  AiReportRecord,
  AnswerScore,
  AuthUserSession,
  ChildProfile,
  DomainScoreDetail,
  EmotionThermometerLevel,
  GameSession,
  GameSessionSummaryMetrics,
  GameType,
  InteractionEvent,
  ParentInsightReportData,
  ScreeningAssessment,
  ScreeningDomainCode,
  SensoryFlags,
  SpecialInterest,
  SupportTier,
} from "@/types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function ensureValidUuid(existingId?: string): string {
  if (existingId && UUID_REGEX.test(existingId)) {
    return existingId;
  }
  return createUuid();
}

/**
 * Việt hóa thân thiện các thông báo lỗi tiếng Anh từ Supabase Auth dành cho Chủ sản phẩm và Phụ huynh
 */
export { translateSupabaseAuthError };

interface ServerAuthApiResponse {
  ok: boolean;
  needsEmailConfirm?: boolean;
  canUseLocalFallback?: boolean;
  error?: string;
  session?: {
    access_token: string;
    refresh_token: string;
  } | null;
  profile?: {
    userId: string;
    email: string;
    fullName: string;
    role: "parent" | "educator";
    pinCode: string;
  };
}

async function callServerAuthRoute(
  endpoint: "/api/auth/login" | "/api/auth/register" | "/api/auth/resend",
  payload: Record<string, unknown>,
  timeoutMs = 8000
): Promise<ServerAuthApiResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const json = (await res.json()) as ServerAuthApiResponse;
    return json;
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to fetch";
    return {
      ok: false,
      canUseLocalFallback: true,
      error: translateSupabaseAuthError(raw),
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getCloudAuthSession(): Promise<AuthUserSession | null> {
  const localFallback = loadDemoState().localAccount ?? null;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return localFallback;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return localFallback;

    const { data: profileRow } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    const rowMap = (profileRow ?? {}) as Record<string, unknown>;
    const metaMap = (user.user_metadata ?? {}) as Record<string, unknown>;

    const fullName =
      (typeof rowMap.full_name === "string" && rowMap.full_name) ||
      (typeof metaMap.full_name === "string" && metaMap.full_name) ||
      "Phụ huynh Đồng hành";
    const role =
      rowMap.role === "educator" || metaMap.role === "educator"
        ? "educator"
        : "parent";

    const metaParentPin =
      typeof metaMap.parent_pin === "string" && /^\d{4}$/.test(metaMap.parent_pin)
        ? metaMap.parent_pin
        : null;
    const rowParentPin =
      typeof rowMap.parent_pin === "string" && /^\d{4}$/.test(rowMap.parent_pin)
        ? rowMap.parent_pin
        : null;
    const metaPinCode =
      typeof metaMap.pin_code === "string" && /^\d{4}$/.test(metaMap.pin_code)
        ? metaMap.pin_code
        : null;
    const rowPinCode =
      typeof rowMap.pin_code === "string" && /^\d{4}$/.test(rowMap.pin_code)
        ? rowMap.pin_code
        : null;

    const hasExplicitParentPin = Boolean(
      metaParentPin ||
        rowParentPin ||
        metaPinCode ||
        (rowPinCode && rowPinCode !== "1234")
    );

    const pinCode =
      metaParentPin ?? rowParentPin ?? metaPinCode ?? rowPinCode ?? "1234";

    updateParentSettings({
      fullName,
      role,
      pinCode,
    });

    return {
      userId: user.id,
      email: user.email ?? "",
      fullName,
      role,
      pinCode,
      needsPinSetup: !hasExplicitParentPin,
      isLocalFallback: false,
    };
  } catch {
    return localFallback;
  }
}

export async function signUpParentCloud(params: {
  email: string;
  password: string;
  fullName: string;
  role: "parent" | "educator";
  pinCode: string;
}): Promise<{
  ok: boolean;
  needsEmailConfirm?: boolean;
  canUseLocalFallback?: boolean;
  error?: string;
  technicalDetail?: string;
}> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanName = params.fullName.trim() || "Phụ huynh Đồng hành";
  const cleanPin = /^\d{4}$/.test(params.pinCode) ? params.pinCode : "1234";

  // Lưu ngay thông tin người đồng hành để đảm bảo không mất Họ tên, Vai trò & Mã PIN 4 số
  updateParentSettings({
    fullName: cleanName,
    role: params.role,
    pinCode: cleanPin,
  });

  const cleanUrl = getCleanSupabaseUrl();
  const cleanAnonKey = getCleanSupabaseAnonKey();
  const targetHost = getSupabaseTargetHost();
  const mismatch = getSupabaseProjectMismatchInfo();

  if (!cleanUrl || !cleanAnonKey) {
    const missingVars: string[] = [];
    if (!cleanUrl) missingVars.push("NEXT_PUBLIC_SUPABASE_URL");
    if (!cleanAnonKey) missingVars.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    const detail = `ENV_MISSING: Thiếu biến [${missingVars.join(", ")}] trên client bundle (cần khai báo trên Vercel & Redeploy)`;
    console.error("[Supabase SignUp] Missing environment variables:", {
      hasUrl: Boolean(cleanUrl),
      hasAnonKey: Boolean(cleanAnonKey),
    });
    return {
      ok: false,
      canUseLocalFallback: true,
      error:
        "Bản triển khai hiện tại chưa nhận được biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      technicalDetail: detail,
    };
  }

  if (mismatch.hasMismatch) {
    const detail = `PROJECT_MISMATCH: URL thuộc project "${mismatch.urlRef}" nhưng ANON_KEY thuộc project "${mismatch.keyRef}"`;
    console.error("[Supabase SignUp] Project ref mismatch:", mismatch);
    return {
      ok: false,
      canUseLocalFallback: true,
      error:
        "Biến NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY đang thuộc 2 dự án Supabase khác nhau.",
      technicalDetail: detail,
    };
  }

  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    const detail = `CLIENT_INIT_FAILED • Domain: ${targetHost || "(trống)"}`;
    console.error("[Supabase SignUp] Browser client initialization returned null");
    return {
      ok: false,
      canUseLocalFallback: true,
      error: "Không khởi tạo được Supabase Client từ cấu hình môi trường hiện tại.",
      technicalDetail: detail,
    };
  }

  const emailRedirectTo =
    typeof window !== "undefined" && window.location?.origin
      ? `${window.location.origin}/auth/callback`
      : getAuthRedirectUrl("/auth/callback");

  try {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: params.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: cleanName,
          role: params.role,
          pin_code: cleanPin,
          parent_pin: cleanPin,
        },
      },
    });

    if (error) {
      console.error("[Supabase SignUp Error]", {
        name: error.name,
        status: error.status,
        code: error.code,
        message: error.message,
        targetHost,
        emailRedirectTo,
      });

      const lower = error.message.toLowerCase();
      const canFallback =
        isSupabaseNetworkOrConfigError(error.message) ||
        lower.includes("rate limit") ||
        lower.includes("invalid api key") ||
        lower.includes("database error");

      return {
        ok: false,
        canUseLocalFallback: canFallback,
        error: translateSupabaseAuthError(error.message),
        technicalDetail: formatSafeAuthTechnicalDetail(error, targetHost),
      };
    }

    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return {
        ok: false,
        error: "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.",
        technicalDetail: `USER_ALREADY_EXISTS (identities=0) • Domain: ${targetHost}`,
      };
    }

    clearLocalFallbackAccount();

    const needsEmailConfirm = Boolean(data.user && !data.session);
    if (data.session && data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: cleanName,
        role: params.role,
        pin_code: cleanPin,
      });
      await pullCloudDataToLocalCache();
    }

    return { ok: true, needsEmailConfirm };
  } catch (err) {
    console.error("[Supabase SignUp Exception]", {
      err,
      targetHost,
      emailRedirectTo,
    });
    const raw = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      canUseLocalFallback: true,
      error: translateSupabaseAuthError(raw),
      technicalDetail: formatSafeAuthTechnicalDetail(err, targetHost),
    };
  }
}

/**
 * Gửi lại Email xác nhận đăng ký tài khoản Đám mây (`supabase.auth.resend({ type: "signup" })`)
 * với cơ chế tự động fallback qua Server Route `/api/auth/resend`.
 */
export async function resendSignupConfirmationEmail(email: string): Promise<{
  ok: boolean;
  message?: string;
  error?: string;
}> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return {
      ok: false,
      error: "Địa chỉ Email chưa hợp lệ.",
    };
  }

  const supabase = getSupabaseBrowserClient();
  const redirectUrl = getAuthRedirectUrl("/auth/callback");

  const fallbackViaServer = async () => {
    const res = await callServerAuthRoute("/api/auth/resend", {
      email: cleanEmail,
      origin:
        typeof window !== "undefined" ? window.location.origin : undefined,
    });
    if (!res.ok) {
      return {
        ok: false,
        error:
          res.error ??
          "Chưa thể gửi lại Email xác nhận lúc này. Mời bạn thử lại sau ít phút.",
      };
    }
    return {
      ok: true,
      message: `Đã gửi lại liên kết xác nhận tới ${cleanEmail}. Mời bạn kiểm tra Hộp thư đến và mục Spam/Quảng cáo nhé!`,
    };
  };

  if (!supabase) {
    return fallbackViaServer();
  }

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      if (isSupabaseNetworkOrConfigError(error.message)) {
        return fallbackViaServer();
      }
      return {
        ok: false,
        error: translateSupabaseAuthError(error.message),
      };
    }

    return {
      ok: true,
      message: `Đã gửi lại liên kết xác nhận tới ${cleanEmail}. Mời bạn kiểm tra Hộp thư đến và mục Spam/Quảng cáo nhé!`,
    };
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to fetch";
    if (isSupabaseNetworkOrConfigError(raw)) {
      return fallbackViaServer();
    }
    return {
      ok: false,
      error: translateSupabaseAuthError(raw),
    };
  }
}

export async function signInParentCloud(params: {
  email: string;
  password: string;
}): Promise<{
  ok: boolean;
  canUseLocalFallback?: boolean;
  error?: string;
  technicalDetail?: string;
}> {
  const cleanEmail = params.email.trim().toLowerCase();
  const targetHost = getSupabaseTargetHost();
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    const detail = `ENV_MISSING • Domain: ${targetHost || "(chưa có NEXT_PUBLIC_SUPABASE_URL)"}`;
    console.error("[Supabase SignIn] Browser client not configured");
    return {
      ok: false,
      canUseLocalFallback: true,
      error:
        "Bản triển khai hiện tại chưa nhận được biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      technicalDetail: detail,
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: params.password,
    });

    if (error) {
      console.error("[Supabase SignIn Error]", {
        name: error.name,
        status: error.status,
        code: error.code,
        message: error.message,
        targetHost,
      });

      const lower = error.message.toLowerCase();
      const canFallback =
        isSupabaseNetworkOrConfigError(error.message) ||
        lower.includes("email not confirmed") ||
        lower.includes("invalid api key");
      return {
        ok: false,
        canUseLocalFallback: canFallback,
        error: translateSupabaseAuthError(error.message),
        technicalDetail: formatSafeAuthTechnicalDetail(error, targetHost),
      };
    }

    clearLocalFallbackAccount();
    if (data.user) {
      await getCloudAuthSession();
    }
    await pullCloudDataToLocalCache();
    return { ok: true };
  } catch (err) {
    console.error("[Supabase SignIn Exception]", { err, targetHost });
    const raw = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      canUseLocalFallback: true,
      error: translateSupabaseAuthError(raw),
      technicalDetail: formatSafeAuthTechnicalDetail(err, targetHost),
    };
  }
}

export async function signOutParentCloud(): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Bỏ qua lỗi mạng khi đăng xuất
    }
  }
  clearLocalFallbackAccount();
  if (loadDemoState().cloudOwnerId) {
    resetLocalDemoCache();
  }
}

/**
 * Tải toàn bộ hồ sơ bé, lịch sử sàng lọc, phiên chơi và sự kiện tương tác vi mô của phụ huynh đang đăng nhập.
 * Nếu đây là tài khoản mới tinh trên Cloud nhưng phụ huynh vừa làm thử dữ liệu ở Demo Mode trên trình duyệt này,
 * tự động đẩy dữ liệu Demo đó lên tài khoản mới để không mất công làm lại!
 */
export async function pullCloudDataToLocalCache(): Promise<{
  synced: boolean;
  childrenCount: number;
}> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { synced: false, childrenCount: 0 };

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { synced: false, childrenCount: 0 };

  let local = loadDemoState();

  // Nếu trình duyệt còn lưu dữ liệu của một tài khoản đám mây KHÁC trước đó, xóa ngay lập tức
  if (local.cloudOwnerId && local.cloudOwnerId !== user.id) {
    resetLocalDemoCache();
    local = loadDemoState();
  }

  const [childrenRes, assessmentsRes, sessionsRes, eventsRes, aiReportsRes] =
    await Promise.all([
      supabase
        .from("children")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("screening_assessments")
        .select("*")
        .order("completed_at", { ascending: false }),
      supabase
        .from("game_sessions")
        .select("*")
        .order("played_at", { ascending: false }),
      supabase
        .from("interaction_events")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("ai_reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  if (childrenRes.error) {
    return { synced: false, childrenCount: 0 };
  }

  const cloudChildren: ChildProfile[] = (childrenRes.data ?? []).map((row) => ({
    id: String(row.id),
    parentId: String(row.parent_id),
    nickname: String(row.nickname),
    birthYear: Number(row.birth_year),
    ageGroup: (row.age_group as AgeGroup) ?? "7-8",
    specialInterests: Array.isArray(row.special_interests)
      ? (row.special_interests as SpecialInterest[])
      : [],
    sensoryFlags: (row.sensory_flags as SensoryFlags) ?? {
      auditory: false,
      tactile: false,
      visual: false,
      foodTexture: false,
      crowdedSpaces: false,
    },
    lightStars: Number(row.light_stars ?? 5),
    calmCornerVisits: Number(row.calm_corner_visits ?? 0),
    unlockedRewards: Array.isArray(row.unlocked_rewards)
      ? (row.unlocked_rewards as string[])
      : [],
    wateredFlowers: Number(row.watered_flowers ?? 0),
    lastEmotionLevel:
      (row.last_emotion_level as EmotionThermometerLevel | null) ?? undefined,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  }));

  const cloudAssessments: ScreeningAssessment[] = (
    assessmentsRes.data ?? []
  ).map((row) => {
    const domainScores = (row.domain_scores ?? {}) as Record<
      ScreeningDomainCode,
      DomainScoreDetail
    >;
    const hasHighSingleDomain = Object.values(domainScores).some(
      (d) => d?.needsFocusedSupport
    );
    return {
      id: String(row.id),
      childId: String(row.child_id),
      parentId: String(row.parent_id),
      answers: (row.answers ?? {}) as Record<number, AnswerScore>,
      domainScores,
      totalScore: Number(row.total_score ?? 0),
      supportTier: (row.support_tier as SupportTier) ?? "emerald",
      hasHighSingleDomain,
      completedAt: String(row.completed_at),
    };
  });

  const cloudSessions: GameSession[] = (sessionsRes.data ?? []).map((row) => {
    const metricsObj = (row.summary_metrics ?? {}) as GameSessionSummaryMetrics;
    const resolvedGameType =
      metricsObj.activityKey ??
      ((row.game_type as GameType) || "emotion_detective");
    return {
      id: String(row.id),
      childId: String(row.child_id),
      gameType: resolvedGameType,
      durationSeconds: Number(row.duration_seconds ?? 0),
      accuracyRate: Number(row.accuracy_rate ?? 0),
      calmCornerVisits: Number(row.calm_corner_visits ?? 0),
      starsEarned: Number(row.stars_earned ?? 0),
      summaryMetrics: metricsObj,
      playedAt: String(row.played_at),
    };
  });

  const cloudEvents: InteractionEvent[] = (eventsRes.data ?? []).map((row) => ({
    id: String(row.id),
    sessionId: String(row.session_id),
    childId: String(row.child_id),
    stepIndex: Number(row.step_index ?? 0),
    eventType: String(row.event_type ?? "interaction"),
    responseTimeMs: Number(row.response_time_ms ?? 0),
    isAppropriate: Boolean(row.is_appropriate),
    isPostSwitchError: Boolean(row.is_post_switch_error),
    metadata:
      (row.metadata as Record<string, string | number | boolean> | null) ??
      undefined,
  }));

  const cloudAiReports: AiReportRecord[] = (aiReportsRes.data ?? []).map(
    (row) => ({
      id: String(row.id),
      childId: String(row.child_id),
      assessmentId: String(row.assessment_id ?? ""),
      parentId: String(row.parent_id),
      reportJson: row.report_json as ParentInsightReportData,
      modelVersion: String(row.model_version ?? "gemini-2.5-flash"),
      source: String(row.model_version ?? "").includes("offline")
        ? "offline_fallback"
        : "gemini",
      createdAt: String(row.created_at),
    })
  );

  const latestLocal = loadDemoState();

  if (cloudChildren.length > 0) {
    const preservedActiveId =
      latestLocal.parentSettings.activeChildId &&
      cloudChildren.some((c) => c.id === latestLocal.parentSettings.activeChildId)
        ? latestLocal.parentSettings.activeChildId
        : cloudChildren[0].id;

    saveDemoState({
      ...latestLocal,
      cloudOwnerId: user.id,
      children: cloudChildren,
      assessments: cloudAssessments,
      gameSessions: cloudSessions,
      interactionEvents: cloudEvents,
      aiReports: cloudAiReports,
      screeningDrafts: latestLocal.screeningDrafts,
      parentSettings: {
        ...latestLocal.parentSettings,
        activeChildId: preservedActiveId,
      },
    });
    return { synced: true, childrenCount: cloudChildren.length };
  }

  // Tài khoản Cloud mới chưa có dữ liệu, nhưng phụ huynh đã tạo hồ sơ ở chế độ Dùng thử -> Đồng bộ lên ngay!
  if (!latestLocal.cloudOwnerId && latestLocal.children.length > 0) {
    await pushLocalDataToSupabaseCloud();
    return { synced: true, childrenCount: latestLocal.children.length };
  }

    saveDemoState({
      ...latestLocal,
      cloudOwnerId: user.id,
    });

    return { synced: true, childrenCount: 0 };
  } catch {
    return { synced: false, childrenCount: 0 };
  }
}

/**
 * Đẩy toàn bộ hồ sơ bé, bài sàng lọc, phiên chơi và hành vi vi mô (interaction_events) lên Supabase Cloud
 */
export async function pushLocalDataToSupabaseCloud(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Chưa cấu hình biến môi trường Supabase trong .env.local.",
    };
  }
  const supabase = getSupabaseBrowserClient();
  if (!supabase) {
    return { ok: false, message: "Không thể khởi tạo kết nối Supabase." };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        ok: false,
        message:
          "Bạn đang dùng tài khoản trên thiết bị này. Dữ liệu đã được lưu an toàn trên trình duyệt!",
      };
    }

  const state = loadDemoState();

  // 1. Đồng bộ bảng profiles (cập nhật cả họ tên, vai trò và mã PIN 4 số)
  const cleanPin = /^\d{4}$/.test(state.parentSettings.pinCode)
    ? state.parentSettings.pinCode
    : "1234";

  const { error: profileErr } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: state.parentSettings.fullName || "Phụ huynh Đồng hành",
    role: state.parentSettings.role,
    pin_code: cleanPin,
  });

  if (profileErr) {
    return {
      ok: false,
      message: `Lỗi cập nhật tài khoản phụ huynh: ${profileErr.message}`,
    };
  }

  // 2. Đồng bộ bảng children
  const childIdMap = new Map<string, string>();
  const updatedChildren: ChildProfile[] = [];

  for (const child of state.children) {
    const cloudChildId = ensureValidUuid(child.id);
    childIdMap.set(child.id, cloudChildId);

    const { error } = await supabase.from("children").upsert({
      id: cloudChildId,
      parent_id: user.id,
      nickname: child.nickname,
      birth_year: child.birthYear,
      age_group: child.ageGroup,
      special_interests: child.specialInterests,
      sensory_flags: child.sensoryFlags,
      light_stars: child.lightStars,
      calm_corner_visits: child.calmCornerVisits,
      unlocked_rewards: child.unlockedRewards ?? [],
      watered_flowers: child.wateredFlowers ?? 0,
      last_emotion_level: child.lastEmotionLevel ?? null,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return { ok: false, message: `Lỗi đồng bộ hồ sơ bé: ${error.message}` };
    }

    updatedChildren.push({
      ...child,
      id: cloudChildId,
      parentId: user.id,
    });
  }

  // 3. Đồng bộ bảng screening_assessments
  const assessmentIdMap = new Map<string, string>();
  const updatedAssessments: ScreeningAssessment[] = [];
  for (const assess of state.assessments) {
    const mappedChildId = childIdMap.get(assess.childId);
    if (!mappedChildId) continue;

    const cloudAssessId = ensureValidUuid(assess.id);
    assessmentIdMap.set(assess.id, cloudAssessId);
    const { error } = await supabase.from("screening_assessments").upsert({
      id: cloudAssessId,
      child_id: mappedChildId,
      parent_id: user.id,
      answers: assess.answers,
      domain_scores: assess.domainScores,
      total_score: assess.totalScore,
      support_tier: assess.supportTier,
      completed_at: assess.completedAt,
    });

    if (error) {
      return {
        ok: false,
        message: `Lỗi đồng bộ bài sàng lọc: ${error.message}`,
      };
    }

    updatedAssessments.push({
      ...assess,
      id: cloudAssessId,
      childId: mappedChildId,
      parentId: user.id,
    });
  }

  // 4. Đồng bộ bảng game_sessions
  const sessionIdMap = new Map<string, string>();
  const updatedSessions: GameSession[] = [];
  for (const sess of state.gameSessions) {
    const mappedChildId = childIdMap.get(sess.childId);
    if (!mappedChildId) continue;

    const cloudSessId = ensureValidUuid(sess.id);
    sessionIdMap.set(sess.id, cloudSessId);

    // Ánh xạ tương thích ngược 100% với ràng buộc cột game_type trên Supabase Cloud hiện có,
    // đồng thời lưu mã trò chơi chính xác trong summary_metrics.activityKey
    const compatibleSqlGameType: "emotion_detective" | "social_story" | "rule_switch" =
      sess.gameType === "emotion_detective" || sess.gameType === "meaning_prism"
        ? "emotion_detective"
        : sess.gameType === "social_story" || sess.gameType === "chat_ball"
          ? "social_story"
          : "rule_switch";

    const enrichedMetrics: GameSessionSummaryMetrics = {
      ...sess.summaryMetrics,
      activityKey: sess.gameType,
    };

    const { error } = await supabase.from("game_sessions").upsert({
      id: cloudSessId,
      child_id: mappedChildId,
      game_type: compatibleSqlGameType,
      duration_seconds: sess.durationSeconds,
      accuracy_rate: sess.accuracyRate,
      calm_corner_visits: sess.calmCornerVisits,
      stars_earned: sess.starsEarned,
      summary_metrics: enrichedMetrics,
      played_at: sess.playedAt,
    });

    if (!error) {
      updatedSessions.push({
        ...sess,
        id: cloudSessId,
        childId: mappedChildId,
      });
    }
  }

  // 5. Đồng bộ bảng interaction_events (Bảng số 6: Hành vi vi mô từng lượt chạm)
  const updatedEvents: InteractionEvent[] = [];
  const eventRowsToUpsert: Array<Record<string, unknown>> = [];

  for (const evt of state.interactionEvents) {
    const mappedSessionId = sessionIdMap.get(evt.sessionId);
    const mappedChildId = childIdMap.get(evt.childId);
    if (!mappedSessionId || !mappedChildId) continue;

    const cloudEvtId = ensureValidUuid(evt.id);
    eventRowsToUpsert.push({
      id: cloudEvtId,
      session_id: mappedSessionId,
      child_id: mappedChildId,
      step_index: evt.stepIndex,
      event_type: evt.eventType,
      response_time_ms: evt.responseTimeMs,
      is_appropriate: evt.isAppropriate,
      is_post_switch_error: Boolean(evt.isPostSwitchError),
      metadata: evt.metadata ?? {},
    });

    updatedEvents.push({
      ...evt,
      id: cloudEvtId,
      sessionId: mappedSessionId,
      childId: mappedChildId,
    });
  }

  if (eventRowsToUpsert.length > 0) {
    await supabase.from("interaction_events").upsert(eventRowsToUpsert);
  }

  // 6. Đồng bộ bảng ai_reports (Bảng số 7: Báo cáo phân tích đa chiều từ Gemini AI)
  const updatedAiReports: AiReportRecord[] = [];
  for (const rep of state.aiReports) {
    const mappedChildId = childIdMap.get(rep.childId);
    if (!mappedChildId) continue;

    const cloudRepId = ensureValidUuid(rep.id);
    const mappedAssessId = assessmentIdMap.get(rep.assessmentId) ?? null;

    const { error } = await supabase.from("ai_reports").upsert({
      id: cloudRepId,
      child_id: mappedChildId,
      assessment_id: mappedAssessId,
      parent_id: user.id,
      report_json: rep.reportJson,
      model_version: rep.modelVersion,
      created_at: rep.createdAt,
    });

    if (!error) {
      updatedAiReports.push({
        ...rep,
        id: cloudRepId,
        childId: mappedChildId,
        assessmentId: mappedAssessId ?? rep.assessmentId,
        parentId: user.id,
      });
    }
  }

  saveDemoState({
    ...state,
    cloudOwnerId: user.id,
    children: updatedChildren,
    assessments: updatedAssessments,
    gameSessions: updatedSessions,
    interactionEvents: updatedEvents,
    aiReports: updatedAiReports,
    parentSettings: {
      ...state.parentSettings,
      pinCode: cleanPin,
      activeChildId:
        (state.parentSettings.activeChildId &&
          childIdMap.get(state.parentSettings.activeChildId)) ??
        updatedChildren[0]?.id ??
        null,
    },
  });

    return {
      ok: true,
      message: `Đã đồng bộ an toàn ${updatedChildren.length} hồ sơ bé, ${updatedAssessments.length} bài sàng lọc và ${updatedSessions.length} phiên chơi lên Supabase Cloud!`,
    };
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Network error";
    return {
      ok: false,
      message: translateSupabaseAuthError(raw),
    };
  }
}
