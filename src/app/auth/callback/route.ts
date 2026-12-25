import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Cổng tiếp nhận liên kết xác nhận Email (PKCE Auth Callback) từ Supabase Cloud:
 * Đổi mã `code` một lần thành phiên đăng nhập bảo mật trong Cookie rồi đưa Phụ huynh về Bảng Tổng Quan.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = requestUrl.searchParams.get("next") ?? "/parent/dashboard";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/parent/dashboard";

  if (code) {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      await supabase.auth.exchangeCodeForSession(code);
    }
  }

  return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
}
