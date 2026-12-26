import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseNetworkOrConfigError,
  translateSupabaseAuthError,
} from "@/lib/supabase/auth-errors";
import { getAuthRedirectUrl } from "@/lib/supabase/client";
import { getSupabaseServerClient } from "@/lib/supabase/server";

interface RegisterRequestBody {
  email?: string;
  password?: string;
  fullName?: string;
  role?: "parent" | "educator";
  pinCode?: string;
  origin?: string;
}

/**
 * POST /api/auth/register
 * Cổng đăng ký trung gian qua Next.js Server Route:
 * Tự động chuẩn hóa Redirect URL theo tên miền thực tế và bảo vệ luồng đăng ký khi trình duyệt gặp lỗi mạng trực tiếp.
 */
export async function POST(request: NextRequest) {
  let body: RegisterRequestBody = {};
  try {
    body = (await request.json()) as RegisterRequestBody;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        canUseLocalFallback: false,
        error: "Dữ liệu đăng ký gửi lên chưa hợp lệ.",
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

  if (!email || password.length < 6) {
    return NextResponse.json(
      {
        ok: false,
        canUseLocalFallback: false,
        error: "Mời bạn nhập địa chỉ Email hợp lệ và mật khẩu tối thiểu 6 ký tự.",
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

  const requestUrl = new URL(request.url);
  const safeOrigin =
    body.origin && /^https?:\/\//i.test(body.origin)
      ? body.origin.replace(/\/+$/, "")
      : requestUrl.origin;
  const emailRedirectTo = getAuthRedirectUrl("/auth/callback", safeOrigin);

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName,
          role,
          parent_pin: pinCode,
          pin_code: pinCode,
        },
      },
    });

    if (error) {
      const lower = error.message.toLowerCase();
      const canFallback =
        isSupabaseNetworkOrConfigError(error.message) ||
        lower.includes("rate limit") ||
        lower.includes("invalid api key");

      return NextResponse.json({
        ok: false,
        canUseLocalFallback: canFallback,
        error: translateSupabaseAuthError(error.message),
      });
    }

    // Supabase ẩn lỗi trùng email khi bật Confirm Email bằng cách trả về identities rỗng
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return NextResponse.json({
        ok: false,
        canUseLocalFallback: false,
        error: "Email này đã được đăng ký, mời bạn chuyển sang Đăng nhập.",
      });
    }

    const needsEmailConfirm = Boolean(data.user && !data.session);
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

    return NextResponse.json({
      ok: true,
      needsEmailConfirm,
      session: data.session
        ? {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          }
        : null,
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
