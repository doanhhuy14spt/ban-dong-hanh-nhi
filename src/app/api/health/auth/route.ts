import { NextResponse } from "next/server";
import {
  createSupabaseFetchWithTimeout,
  getCleanSupabaseAnonKey,
  getCleanSupabaseUrl,
} from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

function maskHost(fullUrl: string): string | null {
  try {
    return new URL(fullUrl).host;
  } catch {
    return null;
  }
}

/**
 * GET /api/health/auth
 * Chẩn đoán trực tiếp kết nối từ Server (Vercel / Local) tới Supabase Auth mà không lộ bất kỳ khóa bí mật nào.
 */
export async function GET() {
  const url = getCleanSupabaseUrl();
  const anonKey = getCleanSupabaseAnonKey();
  const envConfigured = Boolean(url && anonKey);

  if (!envConfigured) {
    return NextResponse.json({
      envConfigured: false,
      supabaseReachable: false,
      supabaseHost: null,
      statusMessage:
        "Chưa cấu hình đầy đủ NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY trên môi trường máy chủ (Vercel Environment Variables).",
      checkedAt: new Date().toISOString(),
    });
  }

  const startedAt = Date.now();
  const timeoutFetch = createSupabaseFetchWithTimeout(5000);

  try {
    const res = await timeoutFetch(`${url}/auth/v1/health`, {
      method: "GET",
      headers: {
        apikey: anonKey,
      },
      cache: "no-store",
    });

    const latencyMs = Date.now() - startedAt;

    if (res.ok) {
      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: true,
        supabaseHost: maskHost(url),
        httpStatus: res.status,
        latencyMs,
        statusMessage:
          "Kết nối từ máy chủ tới Đám mây Supabase Auth hoạt động thông suốt.",
        checkedAt: new Date().toISOString(),
      });
    }

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({
        envConfigured: true,
        supabaseReachable: false,
        supabaseHost: maskHost(url),
        httpStatus: res.status,
        latencyMs,
        statusMessage:
          "Máy chủ Supabase phản hồi từ chối khóa NEXT_PUBLIC_SUPABASE_ANON_KEY (HTTP 401/403). Mời kiểm tra lại Anon Key trong Vercel Settings.",
        checkedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      supabaseHost: maskHost(url),
      httpStatus: res.status,
      latencyMs,
      statusMessage: `Máy chủ Supabase đang phản hồi mã HTTP ${res.status} (dự án có thể đang tạm nghỉ / Paused trên Supabase Dashboard).`,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const latencyMs = Date.now() - startedAt;
    const raw = err instanceof Error ? err.message : "Network error";
    const isTimeout = raw.toLowerCase().includes("timeout") || raw.toLowerCase().includes("abort");

    return NextResponse.json({
      envConfigured: true,
      supabaseReachable: false,
      supabaseHost: maskHost(url),
      latencyMs,
      statusMessage: isTimeout
        ? "Quá thời gian 5 giây chờ phản hồi từ Supabase Cloud (dự án Supabase có thể đang tạm nghỉ / Paused — hãy mở Supabase Dashboard bấm Restore Project)."
        : "Không thể phân giải DNS hoặc kết nối mạng tới địa chỉ NEXT_PUBLIC_SUPABASE_URL (hãy kiểm tra lại Project URL hoặc đánh thức dự án trên Supabase Dashboard).",
      checkedAt: new Date().toISOString(),
    });
  }
}
