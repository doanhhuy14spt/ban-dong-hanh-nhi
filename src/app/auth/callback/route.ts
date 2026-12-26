import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Cổng tiếp nhận liên kết xác nhận Email (hỗ trợ cả Token Hash OTP lẫn PKCE Code) từ Supabase Cloud:
 * Đổi mã một lần thành phiên đăng nhập bảo mật trong Cookie hoặc thông báo rõ ràng trên trang Đăng nhập.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type") as EmailOtpType | null;
  const errorDesc =
    requestUrl.searchParams.get("error_description") ??
    requestUrl.searchParams.get("error");
  const nextPath = requestUrl.searchParams.get("next") ?? "/parent/dashboard";
  const safeNext = nextPath.startsWith("/") ? nextPath : "/parent/dashboard";

  if (errorDesc) {
    const loginUrl = new URL("/login", requestUrl.origin);
    loginUrl.searchParams.set("error", errorDesc);
    return NextResponse.redirect(loginUrl);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
  }

  try {
    if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (error) {
        const loginUrl = new URL("/login", requestUrl.origin);
        loginUrl.searchParams.set("error", error.message);
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
    }

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        // Trường hợp mở liên kết xác nhận trên thiết bị khác trình duyệt lúc đăng ký (thiếu PKCE verifier)
        const loginUrl = new URL("/login", requestUrl.origin);
        loginUrl.searchParams.set("confirmed", "1");
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
    }
  } catch {
    const loginUrl = new URL("/login", requestUrl.origin);
    loginUrl.searchParams.set("confirmed", "1");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
}
