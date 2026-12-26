import { NextResponse } from "next/server";
import {
  isGeminiApiKeyConfigured,
  isLikelyValidGeminiApiKeyFormat,
} from "@/lib/ai/gemini-client";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const geminiConfigured = isGeminiApiKeyConfigured();
  const geminiKeyFormatValid = isLikelyValidGeminiApiKeyFormat();

  return NextResponse.json({
    ok: true,
    supabaseConfigured,
    geminiConfigured,
    geminiKeyFormatValid,
    ttsFallbackReady: true,
    timestamp: new Date().toISOString(),
  });
}
