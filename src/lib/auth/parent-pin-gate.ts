import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  getCloudAuthSession,
  getParentSettings,
  loadDemoState,
  saveDemoState,
  signInParentCloud,
  updateParentSettings,
} from "@/lib/storage";

export const PARENT_PIN_SESSION_KEY = "asd_parent_pin_unlock_v1";
export const PARENT_PIN_LOCK_EVENT = "asd-parent-pin-lock-changed";
// Tự động khóa lại Cổng Phụ Huynh sau 15 phút không thao tác
export const PARENT_PIN_TIMEOUT_MS = 15 * 60 * 1000;

interface PinUnlockSessionPayload {
  unlockedAt: number;
  lastActiveAt: number;
}

function notifyPinLockChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PARENT_PIN_LOCK_EVENT));
  }
}

/**
 * Cấp quyền mở khóa Cổng Phụ Huynh tạm thời trong phiên trình duyệt (tự khóa sau 15 phút không thao tác).
 */
export function grantParentPinUnlockSession(): void {
  if (typeof window === "undefined") return;
  try {
    const now = Date.now();
    const payload: PinUnlockSessionPayload = {
      unlockedAt: now,
      lastActiveAt: now,
    };
    window.sessionStorage.setItem(
      PARENT_PIN_SESSION_KEY,
      JSON.stringify(payload)
    );
    notifyPinLockChanged();
  } catch {
    // Bỏ qua lỗi sessionStorage ở chế độ ẩn danh đặc biệt
  }
}

/**
 * Gia hạn thời gian hoạt động 15 phút mỗi khi Phụ huynh/Giáo viên thao tác trong Góc Phụ Huynh.
 */
export function touchParentPinActivity(): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(PARENT_PIN_SESSION_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PinUnlockSessionPayload>;
    const now = Date.now();
    if (
      !parsed.lastActiveAt ||
      now - parsed.lastActiveAt > PARENT_PIN_TIMEOUT_MS
    ) {
      window.sessionStorage.removeItem(PARENT_PIN_SESSION_KEY);
      notifyPinLockChanged();
      return;
    }
    window.sessionStorage.setItem(
      PARENT_PIN_SESSION_KEY,
      JSON.stringify({
        unlockedAt: parsed.unlockedAt ?? now,
        lastActiveAt: now,
      })
    );
  } catch {
    // Bỏ qua
  }
}

/**
 * Kiểm tra xem phiên mở khóa Mã PIN 4 số hiện tại còn hiệu lực hay không.
 */
export function isParentPinSessionUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.sessionStorage.getItem(PARENT_PIN_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<PinUnlockSessionPayload>;
    if (!parsed.lastActiveAt) {
      window.sessionStorage.removeItem(PARENT_PIN_SESSION_KEY);
      return false;
    }
    if (Date.now() - parsed.lastActiveAt > PARENT_PIN_TIMEOUT_MS) {
      window.sessionStorage.removeItem(PARENT_PIN_SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Xóa ngay cờ mở khóa phiên để khóa chặt Cổng Phụ Huynh ngay tức thì khi quay về Khu Vườn của Bé.
 */
export function lockParentPinSession(): void {
  if (typeof window === "undefined") return;
  try {
    const existed =
      window.sessionStorage.getItem(PARENT_PIN_SESSION_KEY) !== null;
    window.sessionStorage.removeItem(PARENT_PIN_SESSION_KEY);
    if (existed) {
      notifyPinLockChanged();
    }
  } catch {
    // Bỏ qua
  }
}

export interface ParentPinContextInfo {
  mode: "cloud_account" | "local_account" | "demo";
  expectedPin: string;
  needsInitialPinSetup: boolean;
  accountEmail: string;
  accountFullName: string;
}

/**
 * Đọc trạng thái Mã PIN chuẩn xác cho cả 3 kịch bản:
 * 1. Tài khoản Đám mây Supabase (`cloud_account`)
 * 2. Hồ sơ Lưu trên thiết bị (`local_account`)
 * 3. Chế độ Dùng thử Hồ sơ Bé Minh An (`demo` — mặc định `1234`)
 */
export async function resolveParentPinContext(): Promise<ParentPinContextInfo> {
  const localState = loadDemoState();
  const settings = getParentSettings();
  const fallbackPin = /^\d{4}$/.test(settings.pinCode)
    ? settings.pinCode
    : "1234";

  const authUser = await getCloudAuthSession();
  if (authUser) {
    if (authUser.isLocalFallback) {
      const localPin = /^\d{4}$/.test(authUser.pinCode)
        ? authUser.pinCode
        : fallbackPin;
      return {
        mode: "local_account",
        expectedPin: localPin,
        needsInitialPinSetup: false,
        accountEmail: authUser.email,
        accountFullName: authUser.fullName,
      };
    }

    const cloudPin = /^\d{4}$/.test(authUser.pinCode)
      ? authUser.pinCode
      : fallbackPin;

    return {
      mode: "cloud_account",
      expectedPin: cloudPin,
      needsInitialPinSetup: Boolean(authUser.needsPinSetup),
      accountEmail: authUser.email,
      accountFullName: authUser.fullName,
    };
  }

  if (localState.cloudOwnerId) {
    return {
      mode: "cloud_account",
      expectedPin: fallbackPin,
      needsInitialPinSetup: false,
      accountEmail: "",
      accountFullName: settings.fullName,
    };
  }

  return {
    mode: "demo",
    expectedPin: fallbackPin,
    needsInitialPinSetup: false,
    accountEmail: "",
    accountFullName: settings.fullName,
  };
}

/**
 * Lưu và đồng bộ Mã PIN 4 số mới lên cả thiết bị hiện tại lẫn Supabase Cloud (`user_metadata.parent_pin` + `profiles`).
 */
export async function saveNewParentPinEverywhere(
  newPin: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanPin = newPin.trim();
  if (!/^\d{4}$/.test(cleanPin)) {
    return {
      ok: false,
      error: "Mã khóa Cổng Phụ huynh phải gồm đúng 4 chữ số (0–9).",
    };
  }

  // 1. Cập nhật ngay trong localStorage (cả parentSettings và localAccount nếu có)
  const state = loadDemoState();
  saveDemoState({
    ...state,
    localAccount: state.localAccount
      ? {
          ...state.localAccount,
          pinCode: cleanPin,
          needsPinSetup: false,
        }
      : null,
    parentSettings: {
      ...state.parentSettings,
      pinCode: cleanPin,
    },
  });
  updateParentSettings({ pinCode: cleanPin });

  // 2. Đồng bộ lên Supabase Cloud nếu người dùng đang đăng nhập tài khoản Đám mây
  const supabase = getSupabaseBrowserClient();
  let syncedOnBrowser = false;

  if (supabase) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { error: metaErr } = await supabase.auth.updateUser({
          data: {
            parent_pin: cleanPin,
            pin_code: cleanPin,
          },
        });

        const { error: bothErr } = await supabase
          .from("profiles")
          .update({
            pin_code: cleanPin,
            parent_pin: cleanPin,
          })
          .eq("id", user.id);

        if (bothErr) {
          await supabase
            .from("profiles")
            .update({ pin_code: cleanPin })
            .eq("id", user.id);
        }

        if (!metaErr) {
          syncedOnBrowser = true;
        }
      }
    } catch {
      syncedOnBrowser = false;
    }
  }

  // 3. Dự phòng qua Server Route `/api/auth/pin` nếu trình duyệt bị chặn gọi thẳng Supabase
  if (!syncedOnBrowser && state.cloudOwnerId) {
    try {
      await fetch("/api/auth/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPin: cleanPin }),
      });
    } catch {
      // Đã lưu an toàn trên thiết bị, sẽ tự đồng bộ khi có mạng lại
    }
  }

  return { ok: true };
}

/**
 * Xác thực lại Mật khẩu đăng nhập tài khoản để đặt lại Mã PIN 4 số mới khi phụ huynh quên PIN.
 */
export async function resetParentPinWithAccountPassword(params: {
  email: string;
  password: string;
  newPin: string;
  isLocalAccount?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanPin = params.newPin.trim();

  if (!/^\d{4}$/.test(cleanPin)) {
    return {
      ok: false,
      error: "Mã PIN mới phải gồm đúng 4 chữ số (0–9).",
    };
  }

  if (params.isLocalAccount) {
    const localAcc = loadDemoState().localAccount;
    if (
      localAcc &&
      localAcc.email.trim().toLowerCase() !== cleanEmail
    ) {
      return {
        ok: false,
        error: "Địa chỉ Email chưa khớp với Hồ sơ đang lưu trên thiết bị này.",
      };
    }
    await saveNewParentPinEverywhere(cleanPin);
    grantParentPinUnlockSession();
    return { ok: true };
  }

  if (!params.password || params.password.length < 6) {
    return {
      ok: false,
      error: "Mời bạn nhập đúng mật khẩu đăng nhập tài khoản (tối thiểu 6 ký tự).",
    };
  }

  const verifyRes = await signInParentCloud({
    email: cleanEmail,
    password: params.password,
  });

  if (!verifyRes.ok) {
    return {
      ok: false,
      error:
        verifyRes.error ??
        "Mật khẩu tài khoản chưa chính xác, mời bạn kiểm tra lại.",
    };
  }

  await saveNewParentPinEverywhere(cleanPin);
  grantParentPinUnlockSession();
  return { ok: true };
}
