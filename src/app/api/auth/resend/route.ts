import { NextResponse, type NextRequest } from "next/server";
import { translateSupabaseAuthError } from "@/lib/supabase/auth-errors";
import { getAuthRedirectUrl } from "@/lib/supabase/client";
import { getSupabaseServerClient } from "@/lib/supabase/server";

interface ResendRequestBody {
  email?: string;
  origin?: string;
}

/**
 * POST /api/auth/resend
 * Gửi lại Email xác nhận đăng ký tài khoản (`supabase.auth.resend({ type: "signup" })`)
 * kèm `emailRedirectTo` chuẩn theo tên miền hiện tại.
 */
export async function POST(request: NextRequest) {
  let body: ResendRequestBody = {};
  try {
    body = (await request.json()) as ResendRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dữ liệu yêu cầu gửi lại Email chưa hợp lệ." },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { ok: false, error: "Mời bạn cung cấp địa chỉ Email hợp lệ." },
      { status: 400 }
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: false,
      error:
        "Máy chủ chưa được cấu hình đầy đủ NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    });
  }

  const requestUrl = new URL(request.url);
  const safeOrigin =
    body.origin && /^https?:\/\//i.test(body.origin)
      ? body.origin.replace(/\/+$/, "")
      : requestUrl.origin;
  const emailRedirectTo = getAuthRedirectUrl("/auth/callback", safeOrigin);

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo,
      },
    });

    if (error) {
      return NextResponse.json({
        ok: false,
        error: translateSupabaseAuthError(error.message),
      });
    }

    return NextResponse.json({
      ok: true,
      message: `Đã gửi lại liên kết xác nhận tới hộp thư ${email}.`,
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to fetch";
    return NextResponse.json({
      ok: false,
      error: translateSupabaseAuthError(raw),
    });
  }
}
