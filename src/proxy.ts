import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  createSupabaseFetchWithTimeout,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
} from "@/lib/supabase/client";

/**
 * Next.js 16 Proxy (thay thế middleware.ts đã deprecated):
 * Làm mới phiên Cookie của Supabase Auth an toàn với URL/Key đã làm sạch và timeout ngắn 3.5 giây.
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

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
  matcher: ["/parent/:path*", "/login", "/register"],
};
