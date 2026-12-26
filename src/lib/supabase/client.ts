import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const PLACEHOLDER_PATTERNS = [
  "dan_duong_dan_",
  "dan_ma_khoa_",
  "placeholder.supabase.co",
  "example.supabase.co",
  "your-project",
  "your_supabase",
  "your-anon-key",
];

/**
 * Làm sạch chuỗi biến môi trường:
 * - Xóa khoảng trắng thừa (.trim()), ký tự ẩn Unicode (zero-width / BOM), xuống dòng (\r, \n) và dấu `;` dán dư.
 * - Gỡ bỏ dấu nháy kép `"` hoặc nháy đơn `'` bọc hai đầu khi copy-paste lên Vercel.
 */
export function sanitizeEnvValue(raw?: string | null): string {
  if (!raw) return "";
  let cleaned = raw
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim()
    .replace(/[\r\n\t]+/g, "")
    .replace(/;+$/, "")
    .trim();

  while (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

function hasPlaceholderToken(val: string): boolean {
  const lower = val.toLowerCase();
  return PLACEHOLDER_PATTERNS.some((token) => lower.includes(token));
}

/**
 * Giải mã trường `ref` (mã dự án) từ JWT `NEXT_PUBLIC_SUPABASE_ANON_KEY` phục vụ chẩn đoán lệch URL <-> Key.
 */
export function extractProjectRefFromSupabaseJwt(anonKey: string): string | null {
  if (!anonKey || !anonKey.startsWith("eyJ")) return null;
  const parts = anonKey.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);

    const jsonStr =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");

    const payload = JSON.parse(jsonStr) as { iss?: string; ref?: string };
    if (
      payload.iss === "supabase" &&
      typeof payload.ref === "string" &&
      /^[a-z0-9]{15,32}$/i.test(payload.ref)
    ) {
      return payload.ref.trim();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Đọc tĩnh `process.env.NEXT_PUBLIC_SUPABASE_URL` theo đúng quy chuẩn Next.js Client Bundle.
 * Tuyệt đối không dùng dynamic access `process.env[key]` và không fallback về URL giả / URL cũ.
 */
export function getCleanSupabaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  let url = sanitizeEnvValue(rawUrl);

  if (!url || hasPlaceholderToken(url)) {
    return "";
  }

  if (!/^https?:\/\//i.test(url)) {
    if (url.startsWith("localhost") || url.startsWith("127.0.0.1")) {
      url = `http://${url}`;
    } else {
      url = `https://${url}`;
    }
  }

  url = url.replace(/\/+$/, "");

  try {
    const parsed = new URL(url);
    if (
      !parsed.hostname ||
      (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")
    ) {
      return "";
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return "";
  }
}

/**
 * Đọc tĩnh `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY` theo đúng quy chuẩn Next.js Client Bundle.
 */
export function getCleanSupabaseAnonKey(): string {
  const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const key = sanitizeEnvValue(rawKey);

  if (!key || key.length < 20 || hasPlaceholderToken(key)) {
    return "";
  }
  return key;
}

/**
 * Trả về tên host Supabase đang được cấu hình (ẩn hoàn toàn khóa bảo mật) để hiển thị trong dòng chẩn đoán kỹ thuật.
 */
export function getSupabaseTargetHost(): string {
  const url = getCleanSupabaseUrl();
  if (!url) return "";
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/**
 * Kiểm tra xem Project Ref trong `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` có khớp nhau không.
 */
export function getSupabaseProjectMismatchInfo(): {
  hasMismatch: boolean;
  urlRef: string | null;
  keyRef: string | null;
} {
  const url = getCleanSupabaseUrl();
  const key = getCleanSupabaseAnonKey();
  const keyRef = extractProjectRefFromSupabaseJwt(key);
  if (!url || !keyRef) {
    return { hasMismatch: false, urlRef: null, keyRef };
  }

  try {
    const host = new URL(url).hostname.toLowerCase();
    const match = host.match(/^([a-z0-9-]+)\.supabase\.co$/i);
    const urlRef = match ? match[1] : null;
    if (urlRef && urlRef.toLowerCase() !== keyRef.toLowerCase()) {
      return { hasMismatch: true, urlRef, keyRef };
    }
    return { hasMismatch: false, urlRef, keyRef };
  } catch {
    return { hasMismatch: false, urlRef: null, keyRef };
  }
}

/**
 * Sinh URL callback xác thực linh hoạt theo tên miền thực tế (Vercel Production, Preview hoặc Local).
 */
export function getAuthRedirectUrl(
  callbackPath = "/auth/callback",
  serverOriginFallback?: string
): string | undefined {
  const normalizedPath = callbackPath.startsWith("/")
    ? callbackPath
    : `/${callbackPath}`;

  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${normalizedPath}`;
  }

  const configuredSite = sanitizeEnvValue(
    process.env.NEXT_PUBLIC_SITE_URL
  ).replace(/\/+$/, "");
  if (configuredSite && /^https?:\/\//i.test(configuredSite)) {
    return `${configuredSite}${normalizedPath}`;
  }

  if (serverOriginFallback) {
    return `${serverOriginFallback.replace(/\/+$/, "")}${normalizedPath}`;
  }

  return undefined;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getCleanSupabaseUrl() && getCleanSupabaseAnonKey());
}

/**
 * Fetch có giới hạn thời gian dùng riêng cho Server / Proxy (tránh treo SSR khi DB tạm nghỉ).
 */
export function createSupabaseFetchWithTimeout(
  timeoutMs = 6000
): typeof fetch {
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    const controller = new AbortController();
    const externalSignal = init?.signal;

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort, {
          once: true,
        });
      }
    }

    const timer = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      return await fetch(input, {
        ...init,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener("abort", onExternalAbort);
    }
  };
}

let browserClient: SupabaseClient | null = null;
let cachedClientKey = "";

/**
 * Khởi tạo Supabase Browser Client chuẩn `@supabase/ssr` dùng `fetch` gốc của trình duyệt
 * (không bọc custom fetch wrapper ở phía client để tránh làm sai lệch CORS / Request headers / mã lỗi gốc).
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  if (!url || !anonKey) {
    return null;
  }

  const compositeKey = `${url}::${anonKey.slice(0, 20)}`;
  if (!browserClient || cachedClientKey !== compositeKey) {
    browserClient = createBrowserClient(url, anonKey);
    cachedClientKey = compositeKey;
  }
  return browserClient;
}
