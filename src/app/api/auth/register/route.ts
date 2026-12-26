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

interface RegisterRequestBody {
  email?: string;
  password?: string;
  fullName?: string;
  role?: "parent" | "educator";
  pinCode?: string;
  origin?: string;
}

interface NodeErrorCause {
  code?: string;
  hostname?: string;
  message?: string;
}

function extractNodeCauseDetail(err: unknown, host: string): string {
  const base = formatSafeAuthTechnicalDetail(err, host);
  if (err && typeof err === "object" && "cause" in err) {
    const cause = (err as { cause?: NodeErrorCause }).cause;
    if (cause && (cause.code || cause.message)) {
      const causeParts = [
        cause.code ? `cause.code=${cause.code}` : "",
        cause.hostname ? `hostname=${cause.hostname}` : "",
        cause.message ? `cause=${cause.message}` : "",
      ].filter(Boolean);
      if (causeParts.length > 0) {
        return `${base} (${causeParts.join(", ")})`;
      }
    }
  }
  return base;
}

/**
 * POST /api/auth/register
 * Thực hiện đăng ký tài khoản Supabase Auth hoàn toàn từ phía Server (Next.js Route Handler)
 * và kích hoạt gửi Email xác nhận với `emailRedirectTo: ${origin}/auth/callback`.
 */
export async function POST(request: NextRequest) {
  let body: RegisterRequestBody = {};
  try {
    body = (await request.json()) as RegisterRequestBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Dữ liệu đăng ký gửi lên không đúng định dạng JSON.",
        details: "INVALID_JSON_BODY",
      },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const fullName = (body.fullName ?? "").trim() || "Phụ huynh Đồng hành";
  const role: "parent" | "educator" =
    body.role === "educator" ? "educator" : "parent";
  const pinCode =
    body.pinCode && /^\d{4}$/.test(body.pinCode) ? body.pinCode : "1234";

  if (!email || !email.includes("@")) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Địa chỉ Email chưa hợp lệ.",
        details: "INVALID_EMAIL",
      },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        error: "Mật khẩu cần có tối thiểu 6 ký tự.",
        details: "PASSWORD_TOO_SHORT",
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
        canUseLocalFallback: true,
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
        canUseLocalFallback: true,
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName,
          role,
          pin_code: pinCode,
          parent_pin: pinCode,
        },
      },
    });

    if (error) {
      const details = extractNodeCauseDetail(error, host);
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
          canUseLocalFallback: true,
          error: error.message,
          friendlyError: translateSupabaseAuthError(error.message),
          details,
        },
        { status }
      );
    }

    // Khi bật Confirm Email, Supabase trả về identities=[] nếu email đã tồn tại
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          ok: false,
          canUseLocalFallback: false,
          error: "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.",
          friendlyError:
            "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.",
          details: `USER_ALREADY_REGISTERED • Domain: ${host}`,
        },
        { status: 409 }
      );
    }

    const needsEmailConfirmation = !data.session;

    if (data.session && data.user) {
      try {
        await supabase.from("profiles").upsert({
          id: data.user.id,
          full_name: fullName,
          role,
          pin_code: pinCode,
        });
      } catch {
        // Trigger handle_new_user trên DB đã tự tạo dòng mặc định nếu có
      }
    }

    return NextResponse.json(
      {
        success: true,
        ok: true,
        needsEmailConfirmation,
        needsEmailConfirm: needsEmailConfirmation,
        email,
        session: data.session
          ? {
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
            }
          : null,
      },
      { status: 200 }
    );
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    const details = extractNodeCauseDetail(err, host);

    return NextResponse.json(
      {
        success: false,
        ok: false,
        canUseLocalFallback: true,
        error: raw,
        friendlyError: translateSupabaseAuthError(raw),
        details,
      },
      { status: 502 }
    );
  }
}
