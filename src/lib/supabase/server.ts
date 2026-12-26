import { createServerClient, type CookieOptions } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  createSupabaseFetchWithTimeout,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
} from "./client";

/**
 * Khởi tạo Supabase Server Client tuân thủ chuẩn bất đồng bộ Next.js 16 (`await cookies()`),
 * sử dụng URL & Anon Key đã làm sạch kèm timeout 6 giây an toàn.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient | null> {
  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    global: {
      fetch: createSupabaseFetchWithTimeout(6000),
    },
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
