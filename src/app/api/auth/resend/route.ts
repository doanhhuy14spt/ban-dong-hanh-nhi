import { NextResponse, type NextRequest } from "next/server";
import {
  formatSafeAuthTechnicalDetail,
  translateSupabaseAuthError,
} from "@/lib/supabase/auth-errors";
import {
  getServerRuntimeSupabaseConfig,
  getSupabaseServerClient,
} from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ResendRequestBody {
  email?: string;
  origin?: string;
}

/**
 * POST /api/auth/resend
 * Gửi lại Email xác nhận đăng ký tài khoản từ phía Server (`supabase.auth.resend({ type: 'signup' })`)
 * kèm `options.emailRedirectTo: ${origin}/auth/callback`.
 */
export async function POST(request: NextRequest) {
  let body: ResendRequestBody = {};
  try {
    body = (await request.json()) as ResendRequestBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Dữ liệu yêu cầu gửi lại Email chưa hợp lệ.",
        details: "INVALID_JSON_BODY",
      },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Mời bạn cung cấp địa chỉ Email hợp lệ.",
        details: "INVALID_EMAIL",
      },
      { status: 400 }
    );
  }

  const { url, anonKey, host } = getServerRuntimeSupabaseConfig();
  if (!url || !anonKey) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error:
          "Thiếu biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY trên máy chủ.",
        details: `ENV_MISSING (hasUrl=${Boolean(url)}, hasAnonKey=${Boolean(anonKey)})`,
      },
      { status: 500 }
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Không thể khởi tạo Supabase Server Client.",
        details: `SERVER_CLIENT_NULL • Domain: ${host}`,
      },
      { status: 500 }
    );
  }

  const requestUrl = new URL(request.url);
  const safeOrigin =
    body.origin && /^https?:\/\//i.test(body.origin.trim())
      ? body.origin.trim().replace(/\/+$/, "")
      : requestUrl.origin;
  const emailRedirectTo = `${safeOrigin}/auth/callback`;

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo,
      },
    });

    if (error) {
      const status =
        typeof error.status === "number" &&
        error.status >= 400 &&
        error.status < 600
          ? error.status
          : 502;

      return NextResponse.json(
        {
          success: false,
          ok: false,
          error: error.message,
          friendlyError: translateSupabaseAuthError(error.message),
          details: formatSafeAuthTechnicalDetail(error, host),
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        success: true,
        ok: true,
        message: `Đã gửi lại liên kết xác nhận tới hộp thư ${email}. Vui lòng kiểm tra Hộp thư đến (hoặc mục Spam).`,
      },
      { status: 200 }
    );
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: raw,
        friendlyError: translateSupabaseAuthError(raw),
        details: formatSafeAuthTechnicalDetail(err, host),
      },
      { status: 502 }
    );
  }
}
