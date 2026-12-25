import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

  if (!url || !anonKey) return false;
  if (
    url.includes("dan_duong_dan_") ||
    anonKey.includes("dan_ma_khoa_") ||
    !url.startsWith("https://")
  ) {
    return false;
  }
  return true;
}

let browserClient: SupabaseClient | null = null;

/**
 * Khởi tạo Supabase Client phía trình duyệt an toàn tuyệt đối:
 * Trả về null nếu Chủ sản phẩm chưa điền khóa vào .env.local để Chế độ Dùng thử hoạt động trơn tru.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
  }
  return browserClient;
}
