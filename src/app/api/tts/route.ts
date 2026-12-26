import { NextResponse, type NextRequest } from "next/server";
import { sanitizeEnvValue } from "@/lib/supabase/client";
import {
  cleanVietnameseTextForSpeech,
  splitCleanedVietnameseClauses,
} from "@/lib/vietnameseSpeechCleaner";

export const runtime = "nodejs";

type SpeechSpeedMode = "slow" | "normal";

// Bộ đệm LRU trên RAM Node.js bổ trợ cho Vercel Edge CDN Cache
const memoryMp3Cache = new Map<string, Buffer>();
const MAX_MEMORY_CACHE_ITEMS = 120;

function saveToMemoryCache(key: string, buf: Buffer): void {
  if (memoryMp3Cache.size >= MAX_MEMORY_CACHE_ITEMS) {
    const oldestKey = memoryMp3Cache.keys().next().value;
    if (oldestKey) {
      memoryMp3Cache.delete(oldestKey);
    }
  }
  memoryMp3Cache.set(key, buf);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 6500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tầng 1A: Google Cloud Text-to-Speech chính thức (nếu có cấu hình GOOGLE_TTS_API_KEY).
 */
async function tryGoogleCloudOfficialTts(
  text: string,
  speed: SpeechSpeedMode
): Promise<Buffer | null> {
  const apiKey = sanitizeEnvValue(process.env.GOOGLE_TTS_API_KEY);
  if (!apiKey) return null;

  try {
    const res = await fetchWithTimeout(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: "vi-VN",
            name: "vi-VN-Wavenet-A",
          },
          audioConfig: {
            audioEncoding: "MP3",
            speakingRate: speed === "slow" ? 0.85 : 0.96,
            pitch: 1.0,
          },
        }),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { audioContent?: string };
    if (!json.audioContent) return null;
    const buf = Buffer.from(json.audioContent, "base64");
    return buf.byteLength > 300 ? buf : null;
  } catch {
    return null;
  }
}

/**
 * Tầng 1B: OpenAI Audio Speech TTS (nếu có cấu hình OPENAI_API_KEY hợp lệ).
 */
async function tryOpenAiTts(
  text: string,
  speed: SpeechSpeedMode
): Promise<Buffer | null> {
  const apiKey = sanitizeEnvValue(process.env.OPENAI_API_KEY);
  if (!apiKey || apiKey.includes("dan_khoa_")) return null;

  try {
    const res = await fetchWithTimeout(
      "https://api.openai.com/v1/audio/speech",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "tts-1",
          voice: "nova",
          input: text,
          response_format: "mp3",
          speed: speed === "slow" ? 0.86 : 0.98,
        }),
      }
    );
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return arr.byteLength > 300 ? Buffer.from(arr) : null;
  } catch {
    return null;
  }
}

/**
 * Tầng 1C: ElevenLabs Multilingual v2 TTS (nếu có cấu hình ELEVENLABS_API_KEY).
 */
async function tryElevenLabsTts(text: string): Promise<Buffer | null> {
  const apiKey = sanitizeEnvValue(process.env.ELEVENLABS_API_KEY);
  if (!apiKey) return null;
  const voiceId =
    sanitizeEnvValue(process.env.ELEVENLABS_VOICE_ID) ||
    "21m00Tcm4TlvDq8ikWAM";

  try {
    const res = await fetchWithTimeout(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(
        voiceId
      )}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
        }),
      }
    );
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    return arr.byteLength > 300 ? Buffer.from(arr) : null;
  } catch {
    return null;
  }
}

/**
 * Tầng 2 (Mặc định miễn phí, hoạt động ngay trên Vercel không cần API Key):
 * Gọi luồng giọng nữ Tiếng Việt chuẩn (`tl=vi`) qua Pure Node `fetch`, tách câu < 170 ký tự
 * và ghép `Buffer.concat` thành một luồng `audio/mpeg` liền mạch.
 */
async function synthesizeFreeVietnameseMp3(
  rawText: string,
  speed: SpeechSpeedMode
): Promise<Buffer | null> {
  const clauses = splitCleanedVietnameseClauses(rawText, 165);
  if (clauses.length === 0) return null;

  const ttsSpeedParam = speed === "slow" ? "0.35" : "1";
  const upstreamTemplates = [
    (q: string) =>
      `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=vi&ttsspeed=${ttsSpeedParam}&q=${q}`,
    (q: string) =>
      `https://translate.googleapis.com/translate_tts?client=tw-ob&ie=UTF-8&tl=vi&ttsspeed=${ttsSpeedParam}&q=${q}`,
    (q: string) =>
      `https://translate.google.com/translate_tts?client=gtx&ie=UTF-8&tl=vi&ttsspeed=${ttsSpeedParam}&q=${q}`,
  ];

  const buffers: Buffer[] = [];

  for (const clause of clauses) {
    const encoded = encodeURIComponent(clause);
    let partBuffer: Buffer | null = null;

    for (const buildUrl of upstreamTemplates) {
      try {
        const res = await fetchWithTimeout(
          buildUrl(encoded),
          {
            method: "GET",
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
              Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
              Referer: "https://translate.google.com/",
            },
          },
          6000
        );

        if (res.ok) {
          const arr = await res.arrayBuffer();
          if (arr.byteLength > 256) {
            partBuffer = Buffer.from(arr);
            break;
          }
        }
      } catch {
        // Tự động thử mirror kế tiếp
      }
    }

    if (!partBuffer) {
      return null;
    }
    buffers.push(partBuffer);
  }

  return Buffer.concat(buffers);
}

async function resolveVietnameseMp3Buffer(
  rawText: string,
  speed: SpeechSpeedMode
): Promise<Buffer | null> {
  const cleaned = cleanVietnameseTextForSpeech(rawText).slice(0, 680);
  if (!cleaned) return null;

  const cacheKey = `${speed}::${cleaned}`;
  const cached = memoryMp3Cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  // Tầng 1: Ưu tiên API TTS chuyên dụng nếu người dùng có cấu hình khóa trong môi trường
  const tier1Buffer =
    (await tryGoogleCloudOfficialTts(cleaned, speed)) ??
    (await tryOpenAiTts(cleaned, speed)) ??
    (await tryElevenLabsTts(cleaned));

  if (tier1Buffer) {
    saveToMemoryCache(cacheKey, tier1Buffer);
    return tier1Buffer;
  }

  // Tầng 2: Luồng Tiếng Việt chuẩn mặc định không cần Key
  const tier2Buffer = await synthesizeFreeVietnameseMp3(cleaned, speed);
  if (tier2Buffer) {
    saveToMemoryCache(cacheKey, tier2Buffer);
    return tier2Buffer;
  }

  return null;
}

function createAudioMpegResponse(mp3Buffer: Buffer): NextResponse {
  return new NextResponse(new Uint8Array(mp3Buffer), {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(mp3Buffer.byteLength),
      "Cache-Control":
        "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawText = searchParams.get("text") ?? "";
  const speedParam = searchParams.get("speed");
  const speed: SpeechSpeedMode = speedParam === "slow" ? "slow" : "normal";

  const cleaned = cleanVietnameseTextForSpeech(rawText);
  if (!cleaned) {
    return NextResponse.json(
      { error: "Thiếu văn bản Tiếng Việt cần đọc (tham số ?text=...)." },
      { status: 400 }
    );
  }

  const mp3Buffer = await resolveVietnameseMp3Buffer(cleaned, speed);
  if (!mp3Buffer) {
    return NextResponse.json(
      { error: "Không thể kết nối luồng tổng hợp giọng đọc Tiếng Việt lúc này." },
      { status: 503 }
    );
  }

  return createAudioMpegResponse(mp3Buffer);
}

export async function POST(request: NextRequest) {
  let rawText = "";
  let speed: SpeechSpeedMode = "normal";

  try {
    const body = (await request.json()) as {
      text?: string;
      speed?: string;
    };
    rawText = body.text ?? "";
    if (body.speed === "slow") {
      speed = "slow";
    }
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu JSON không hợp lệ." },
      { status: 400 }
    );
  }

  const cleaned = cleanVietnameseTextForSpeech(rawText);
  if (!cleaned) {
    return NextResponse.json(
      { error: "Thiếu văn bản Tiếng Việt cần đọc." },
      { status: 400 }
    );
  }

  const mp3Buffer = await resolveVietnameseMp3Buffer(cleaned, speed);
  if (!mp3Buffer) {
    return NextResponse.json(
      { error: "Không thể kết nối luồng tổng hợp giọng đọc Tiếng Việt lúc này." },
      { status: 503 }
    );
  }

  return createAudioMpegResponse(mp3Buffer);
}
