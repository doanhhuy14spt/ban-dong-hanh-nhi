import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { sanitizeEnvValue } from "./client";

/**
 * Đọc biến môi trường Supabase trực tiếp tại runtime trên Node.js Server
 * (đảm bảo nhận ngay giá trị mới nhất trên Vercel mà không phụ thuộc client bundle).
 */
export function getServerRuntimeSupabaseConfig(): {
  url: string;
  anonKey: string;
  host: string;
} {
  const rawUrl =
    process.env["NEXT_PUBLIC_SUPABASE_URL"] ??
    process.env["SUPABASE_URL"] ??
    "";
  const rawKey =
    process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ??
    process.env["SUPABASE_ANON_KEY"] ??
    "";

  let url = sanitizeEnvValue(rawUrl);
  const anonKey = sanitizeEnvValue(rawKey);

  if (url && !/^https?:\/\//i.test(url)) {
    url =
      url.startsWith("localhost") || url.startsWith("127.0.0.1")
        ? `http://${url}`
        : `https://${url}`;
  }
  url = url.replace(/\/+$/, "");

  let cleanOrigin = "";
  let host = "";
  if (url) {
    try {
      const parsed = new URL(url);
      if (
        parsed.hostname &&
        (parsed.hostname.includes(".") || parsed.hostname === "localhost")
      ) {
        cleanOrigin = `${parsed.protocol}//${parsed.host}`;
        host = parsed.host;
      }
    } catch {
      cleanOrigin = "";
      host = "";
    }
  }

  return {
    url: cleanOrigin,
    anonKey: anonKey.length >= 20 ? anonKey : "",
    host,
  };
}

/**
 * Khởi tạo Supabase Server Client tuân thủ chuẩn bất đồng bộ Next.js 16 (`await cookies()`),
 * sử dụng `fetch` gốc của Node.js runtime.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  const { url, anonKey } = getServerRuntimeSupabaseConfig();
  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options: CookieOptions;
        }>
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Bỏ qua khi được gọi từ Server Component chỉ đọc
        }
      },
    },
  });
}
