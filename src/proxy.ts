import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSupabaseFetchWithTimeout,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
} from "@/lib/supabase/client";

/**
 * Next.js 16 Proxy (thay thế middleware.ts đã deprecated):
 * 1. Tự động chuyển tiếp `/?code=...` hoặc `/?token_hash=...&type=...` về `/auth/callback`
 *    khi người dùng bấm liên kết xác nhận Email mà Supabase fallback về Site URL gốc.
 * 2. Làm mới phiên Cookie của Supabase Auth an toàn với URL/Key đã làm sạch và timeout ngắn 3.5 giây.
 */
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (
    pathname === "/" &&
    (searchParams.has("code") ||
      (searchParams.has("token_hash") && searchParams.has("type")))
  ) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    return NextResponse.redirect(callbackUrl);
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  if (pathname === "/") {
    return supabaseResponse;
  }

  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  if (!url || !anonKey) {
    return supabaseResponse;
  }

  try {
    const supabase = createServerClient(url, anonKey, {
      global: {
        fetch: createSupabaseFetchWithTimeout(3500),
      },
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options: CookieOptions;
          }>
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    });

    await supabase.auth.getUser();
  } catch {
    // Không bao giờ chặn render trang nếu Supabase đang tạm nghỉ hoặc mạng chậm
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/", "/parent/:path*", "/login", "/register"],
};
