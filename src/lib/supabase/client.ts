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
 * - Xóa khoảng trắng thừa, ký tự xuống dòng (\r, \n) và dấu chấm phẩy dán dư.
 * - Gỡ bỏ dấu nháy kép `"` hoặc nháy đơn `'` bọc hai đầu khi người dùng copy-paste lên Vercel.
 */
export function sanitizeEnvValue(raw?: string | null): string {
  if (!raw) return "";
  let cleaned = raw.trim().replace(/[\r\n\t]+/g, "").replace(/;+$/, "").trim();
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
 * Đọc và chuẩn hóa URL của Supabase:
 * - Tự động bổ sung `https://` nếu người dùng dán thiếu giao thức trên Vercel.
 * - Xóa dấu `/` dư ở cuối URL và kiểm tra tính hợp lệ qua `new URL()`.
 */
export function getCleanSupabaseUrl(): string {
  // Bắt buộc truy cập tĩnh process.env.NEXT_PUBLIC_* để Next.js nhúng vào Client Bundle
  const rawPublic = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const rawServer = process.env.SUPABASE_URL;
  let url = sanitizeEnvValue(rawPublic) || sanitizeEnvValue(rawServer);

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
    if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
      return "";
    }
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return "";
  }
}

/**
 * Đọc và chuẩn hóa Anon Public Key của Supabase.
 */
export function getCleanSupabaseAnonKey(): string {
  const rawPublic = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const rawServer = process.env.SUPABASE_ANON_KEY;
  const key = sanitizeEnvValue(rawPublic) || sanitizeEnvValue(rawServer);

  if (!key || key.length < 20 || hasPlaceholderToken(key)) {
    return "";
  }
  return key;
}

/**
 * Sinh URL callback xác thực linh hoạt theo tên miền thực tế (Vercel Production, Preview hoặc Local),
 * tuyệt đối không gán cứng `http://localhost:3000`.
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

  const configuredSite = sanitizeEnvValue(process.env.NEXT_PUBLIC_SITE_URL).replace(
    /\/+$/,
    ""
  );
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
 * Bọc `fetch` với giới hạn thời gian 6 giây để người dùng không bị treo màn hình
 * khi dự án Supabase Cloud tạm nghỉ (Paused) hoặc mạng chập chờn.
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
      controller.abort(new Error("SUPABASE_FETCH_TIMEOUT"));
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
 * Khởi tạo Supabase Client phía trình duyệt với URL & Key đã làm sạch và timeout 6 giây.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  if (!url || !anonKey) {
    return null;
  }

  const compositeKey = `${url}::${anonKey.slice(0, 16)}`;
  if (!browserClient || cachedClientKey !== compositeKey) {
    browserClient = createBrowserClient(url, anonKey, {
      global: {
        fetch: createSupabaseFetchWithTimeout(6000),
      },
    });
    cachedClientKey = compositeKey;
  }
  return browserClient;
}
