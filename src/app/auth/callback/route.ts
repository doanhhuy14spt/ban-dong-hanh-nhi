import type { EmailOtpType, SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

async function syncConfirmedUserProfile(supabase: SupabaseClient): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const fullName =
      typeof meta.full_name === "string" && meta.full_name.trim()
        ? meta.full_name.trim()
        : "Phụ huynh Đồng hành";
    const role: "parent" | "educator" =
      meta.role === "educator" ? "educator" : "parent";
    const rawPin =
      (typeof meta.parent_pin === "string" && meta.parent_pin) ||
      (typeof meta.pin_code === "string" && meta.pin_code) ||
      "1234";
    const pinCode = /^\d{4}$/.test(rawPin) ? rawPin : "1234";

    await supabase.from("profiles").upsert({
      id: user.id,
      full_name: fullName,
      role,
      pin_code: pinCode,
    });
  } catch {
    // Bỏ qua nếu trigger DB đã tự khởi tạo hoặc bảng đang đồng bộ
  }
}

/**
 * Cổng tiếp nhận liên kết xác nhận Email (hỗ trợ cả Token Hash OTP lẫn PKCE Code) từ Supabase Cloud:
 * Đổi mã một lần thành phiên đăng nhập bảo mật trong Cookie, đồng bộ hồ sơ `profiles`,
 * hoặc chuyển về trang Đăng nhập kèm thông báo xác nhận thành công.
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
      await syncConfirmedUserProfile(supabase);
      return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
    }

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        // Trường hợp mở liên kết xác nhận trên thiết bị/trình duyệt khác lúc đăng ký (thiếu PKCE verifier)
        const loginUrl = new URL("/login", requestUrl.origin);
        loginUrl.searchParams.set("confirmed", "1");
        return NextResponse.redirect(loginUrl);
      }
      await syncConfirmedUserProfile(supabase);
      return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
    }
  } catch {
    const loginUrl = new URL("/login", requestUrl.origin);
    loginUrl.searchParams.set("confirmed", "1");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(safeNext, requestUrl.origin));
}
