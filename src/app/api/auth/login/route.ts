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

interface LoginRequestBody {
  email?: string;
  password?: string;
}

/**
 * POST /api/auth/login
 * Xác thực đăng nhập Supabase Auth hoàn toàn từ phía Server (Next.js Route Handler)
 * và lưu phiên Cookie bảo mật trực tiếp.
 */
export async function POST(request: NextRequest) {
  let body: LoginRequestBody = {};
  try {
    body = (await request.json()) as LoginRequestBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        canUseLocalFallback: false,
        error: "Dữ liệu đăng nhập gửi lên chưa hợp lệ.",
        details: "INVALID_JSON_BODY",
      },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        canUseLocalFallback: false,
        error: "Mời bạn nhập đầy đủ Email và Mật khẩu.",
        details: "MISSING_CREDENTIALS",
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

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const status =
        typeof error.status === "number" &&
        error.status >= 400 &&
        error.status < 600
          ? error.status
          : 502;
      const lower = error.message.toLowerCase();
      const canFallback =
        lower.includes("email not confirmed") ||
        lower.includes("invalid api key") ||
        lower.includes("fetch");

      return NextResponse.json(
        {
          success: false,
          ok: false,
          canUseLocalFallback: canFallback,
          error: error.message,
          friendlyError: translateSupabaseAuthError(error.message),
          details: formatSafeAuthTechnicalDetail(error, host),
        },
        { status }
      );
    }

    const metaMap = (data.user?.user_metadata ?? {}) as Record<string, unknown>;
    let fullName =
      (typeof metaMap.full_name === "string" && metaMap.full_name) ||
      "Phụ huynh Đồng hành";
    let role: "parent" | "educator" =
      metaMap.role === "educator" ? "educator" : "parent";
    let pinCode =
      typeof metaMap.parent_pin === "string" && /^\d{4}$/.test(metaMap.parent_pin)
        ? metaMap.parent_pin
        : typeof metaMap.pin_code === "string" && /^\d{4}$/.test(metaMap.pin_code)
          ? metaMap.pin_code
          : "1234";

    if (data.user) {
      try {
        const { data: profileRow } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileRow) {
          const rowMap = profileRow as Record<string, unknown>;
          if (typeof rowMap.full_name === "string" && rowMap.full_name) {
            fullName = rowMap.full_name;
          }
          if (rowMap.role === "educator" || rowMap.role === "parent") {
            role = rowMap.role;
          }
          if (
            typeof rowMap.parent_pin === "string" &&
            /^\d{4}$/.test(rowMap.parent_pin)
          ) {
            pinCode = rowMap.parent_pin;
          } else if (
            !(
              typeof metaMap.parent_pin === "string" &&
              /^\d{4}$/.test(metaMap.parent_pin)
            ) &&
            typeof rowMap.pin_code === "string" &&
            /^\d{4}$/.test(rowMap.pin_code)
          ) {
            pinCode = rowMap.pin_code;
          }
        }
      } catch {
        // Giữ thông tin từ user_metadata nếu bảng profiles chưa khởi tạo
      }
    }

    return NextResponse.json(
      {
        success: true,
        ok: true,
        session: data.session
          ? {
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
            }
          : null,
        profile: {
          userId: data.user?.id ?? "",
          email: data.user?.email ?? email,
          fullName,
          role,
          pinCode,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        success: false,
        ok: false,
        canUseLocalFallback: true,
        error: raw,
        friendlyError: translateSupabaseAuthError(raw),
        details: formatSafeAuthTechnicalDetail(err, host),
      },
      { status: 502 }
    );
  }
}
