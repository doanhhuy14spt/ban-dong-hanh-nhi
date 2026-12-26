import { NextResponse, type NextRequest } from "next/server";
import { getServerGeminiClient } from "@/lib/ai/gemini-client";
import { cleanVietnameseTextForSpeech } from "@/lib/vietnameseSpeechCleaner";

const GEMINI_TTS_MODELS = ["gemini-2.5-flash-preview-tts"] as const;

// Bộ nhớ đệm âm thanh trên RAM Server giúp các câu thoại lặp lại phản hồi tức thì (< 5ms)
const serverAudioCache = new Map<
  string,
  { audioDataUri: string; modelVersion: string }
>();
const MAX_SERVER_TTS_CACHE = 80;

function rememberInServerCache(
  key: string,
  value: { audioDataUri: string; modelVersion: string }
): void {
  if (serverAudioCache.size >= MAX_SERVER_TTS_CACHE) {
    const oldest = serverAudioCache.keys().next().value;
    if (oldest) {
      serverAudioCache.delete(oldest);
    }
  }
  serverAudioCache.set(key, value);
}

/**
 * Loại bỏ ký tự Emoji trang trí để bộ đọc tập trung phát âm tròn vành rõ chữ Tiếng Việt.
 */
function stripDecorativeEmojis(input: string): string {
  return cleanVietnameseTextForSpeech(input);
}

/**
 * Chia câu dài thành các mệnh đề ngắn <= 170 ký tự theo dấu câu tự nhiên.
 */
function splitVietnameseSentences(text: string, maxLen = 170): string[] {
  const normalized = stripDecorativeEmojis(text);
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const rawParts = normalized.split(/(?<=[.!?…;,:])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const part of rawParts) {
    if (!part) continue;
    if ((current + " " + part).trim().length <= maxLen) {
      current = (current + " " + part).trim();
    } else {
      if (current) chunks.push(current);
      if (part.length <= maxLen) {
        current = part;
      } else {
        // Cắt an toàn theo khoảng trắng nếu 1 mệnh đề quá dài
        const words = part.split(/\s+/);
        let sub = "";
        for (const w of words) {
          if ((sub + " " + w).trim().length <= maxLen) {
            sub = (sub + " " + w).trim();
          } else {
            if (sub) chunks.push(sub);
            sub = w;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Đóng gói PCM 16-bit đơn kênh (24000 Hz) thành WAV chuẩn (RIFF header 44 byte).
 */
function wrapPcm16ToWavBase64(pcmBase64: string, sampleRate = 24000): string {
  const pcmBuffer = Buffer.from(pcmBase64, "base64");
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write("RIFF", 0);
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  wavHeader.write("WAVE", 8);
  wavHeader.write("fmt ", 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write("data", 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([wavHeader, pcmBuffer]).toString("base64");
}

/**
 * Tầng dự phòng Tiếng Việt không cần khóa API:
 * Tải luồng MP3 giọng nữ Tiếng Việt chuẩn từ dịch vụ TTS phía Server, đảm bảo Chrome Windows
 * chưa cài gói ngôn ngữ vi-VN vẫn phát giọng Tiếng Việt ấm áp 100%.
 */
async function synthesizeFallbackVietnameseMp3(
  cleanText: string
): Promise<string | null> {
  const chunks = splitVietnameseSentences(cleanText, 170);
  if (chunks.length === 0) return null;

  const buffers: Buffer[] = [];
  const endpoints = [
    "https://translate.googleapis.com/translate_tts",
    "https://translate.google.com/translate_tts",
  ];

  for (const chunk of chunks) {
    let chunkBuf: Buffer | null = null;

    for (const baseUrl of endpoints) {
      try {
        const url = `${baseUrl}?ie=UTF-8&client=tw-ob&tl=vi&q=${encodeURIComponent(
          chunk
        )}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6500);
        const res = await fetch(url, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            Accept: "audio/mpeg,audio/*;q=0.9,*/*;q=0.8",
          },
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.ok) {
          const arr = await res.arrayBuffer();
          if (arr.byteLength > 256) {
            chunkBuf = Buffer.from(arr);
            break;
          }
        }
      } catch {
        // Thử endpoint dự phòng tiếp theo
      }
    }

    if (!chunkBuf) {
      return null;
    }
    buffers.push(chunkBuf);
  }

  const combined = Buffer.concat(buffers);
  return `data:audio/mpeg;base64,${combined.toString("base64")}`;
}

interface TtsRequestBody {
  text?: string;
}

export async function POST(request: NextRequest) {
  let body: TtsRequestBody = {};
  try {
    body = (await request.json()) as TtsRequestBody;
  } catch {
    body = {};
  }

  const cleanText = stripDecorativeEmojis((body.text ?? "").trim()).slice(
    0,
    450
  );
  if (!cleanText) {
    return NextResponse.json(
      { error: "Thiếu nội dung văn bản tiếng Việt cần đọc." },
      { status: 400 }
    );
  }

  const cached = serverAudioCache.get(cleanText);
  if (cached) {
    return NextResponse.json({
      available: true,
      modelVersion: cached.modelVersion,
      audioDataUri: cached.audioDataUri,
      cached: true,
    });
  }

  // Nhánh 1: Gemini Native Audio TTS (khi có khóa AI Studio chuẩn AIza...)
  const ai = getServerGeminiClient();
  if (ai) {
    for (const modelName of GEMINI_TTS_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: `Đọc nguyên văn câu tiếng Việt sau bằng giọng nữ dịu dàng, ấm áp cho trẻ nhỏ: "${cleanText}"`,
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: "Aoede",
                },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find((p) => p.inlineData?.data);
        const rawBase64 = audioPart?.inlineData?.data;
        const rawMime =
          audioPart?.inlineData?.mimeType ?? "audio/L16;rate=24000";

        if (rawBase64) {
          let audioDataUri: string;
          if (
            rawMime.toLowerCase().includes("wav") ||
            rawMime.toLowerCase().includes("mpeg") ||
            rawMime.toLowerCase().includes("mp3")
          ) {
            audioDataUri = `data:${rawMime};base64,${rawBase64}`;
          } else {
            const rateMatch = /rate=(\d+)/i.exec(rawMime);
            const sampleRate = rateMatch
              ? Number.parseInt(rateMatch[1], 10)
              : 24000;
            const wavBase64 = wrapPcm16ToWavBase64(rawBase64, sampleRate);
            audioDataUri = `data:audio/wav;base64,${wavBase64}`;
          }

          rememberInServerCache(cleanText, {
            audioDataUri,
            modelVersion: modelName,
          });

          return NextResponse.json({
            available: true,
            modelVersion: modelName,
            audioDataUri,
          });
        }
      } catch {
        // Tự động chuyển sang Nhánh 2 (Server Vietnamese TTS Stream)
      }
    }
  }

  // Nhánh 2: Luồng Giọng Đọc Tiếng Việt Chuẩn Phía Server (Hoạt động cả khi chưa cấu hình Gemini Key)
  const fallbackDataUri = await synthesizeFallbackVietnameseMp3(cleanText);
  if (fallbackDataUri) {
    rememberInServerCache(cleanText, {
      audioDataUri: fallbackDataUri,
      modelVersion: "vi-server-tts",
    });

    return NextResponse.json({
      available: true,
      modelVersion: "vi-server-tts",
      audioDataUri: fallbackDataUri,
    });
  }

  return NextResponse.json(
    { available: false, reason: "tts_temporarily_unreachable" },
    { status: 200 }
  );
}
