import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseNetworkOrConfigError,
  translateSupabaseAuthError,
} from "@/lib/supabase/auth-errors";
import { getSupabaseServerClient } from "@/lib/supabase/server";

interface LoginRequestBody {
  email?: string;
  password?: string;
}

/**
 * POST /api/auth/login
 * Cổng đăng nhập trung gian qua Next.js Server Route:
 * Khắc phục các trường hợp trình duyệt của Phụ huynh bị chặn CORS / AdBlock / Firewall khi gọi thẳng `*.supabase.co`.
 */
export async function POST(request: NextRequest) {
  let body: LoginRequestBody = {};
  try {
    body = (await request.json()) as LoginRequestBody;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        canUseLocalFallback: false,
        error: "Dữ liệu đăng nhập gửi lên chưa hợp lệ.",
      },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      {
        ok: false,
        canUseLocalFallback: false,
        error: "Mời bạn nhập đầy đủ Email và Mật khẩu.",
      },
      { status: 400 }
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      ok: false,
      canUseLocalFallback: true,
      error:
        "Máy chủ chưa được cấu hình biến môi trường NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY. Bạn có thể tiếp tục ngay với Hồ sơ Lưu trên thiết bị này!",
    });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const lower = error.message.toLowerCase();
      const canFallback =
        isSupabaseNetworkOrConfigError(error.message) ||
        lower.includes("email not confirmed") ||
        lower.includes("invalid api key");

      return NextResponse.json({
        ok: false,
        canUseLocalFallback: canFallback,
        error: translateSupabaseAuthError(error.message),
      });
    }

    const metaMap = (data.user?.user_metadata ?? {}) as Record<string, unknown>;
    let fullName =
      (typeof metaMap.full_name === "string" && metaMap.full_name) ||
      "Phụ huynh Đồng hành";
    let role: "parent" | "educator" =
      metaMap.role === "educator" ? "educator" : "parent";
    let pinCode =
      (typeof metaMap.parent_pin === "string" && /^\d{4}$/.test(metaMap.parent_pin)
        ? metaMap.parent_pin
        : typeof metaMap.pin_code === "string" && /^\d{4}$/.test(metaMap.pin_code)
          ? metaMap.pin_code
          : "1234");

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
          if (typeof rowMap.parent_pin === "string" && /^\d{4}$/.test(rowMap.parent_pin)) {
            pinCode = rowMap.parent_pin;
          } else if (
            !(typeof metaMap.parent_pin === "string" && /^\d{4}$/.test(metaMap.parent_pin)) &&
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

    return NextResponse.json({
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
    });
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to fetch";
    return NextResponse.json({
      ok: false,
      canUseLocalFallback: true,
      error: translateSupabaseAuthError(raw),
    });
  }
}
