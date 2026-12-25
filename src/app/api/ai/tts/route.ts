import { NextResponse, type NextRequest } from "next/server";
import { getServerGeminiClient } from "@/lib/ai/gemini-client";

const TTS_CANDIDATE_MODELS = [
  "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
] as const;

/**
 * Đóng gói dữ liệu âm thanh PCM 16-bit đơn kênh (24000 Hz) thành tệp WAV chuẩn (RIFF header 44 byte)
 * để mọi trình duyệt (Windows, iPad, Android) đều phát trực tiếp mượt mà không cần thư viện ngoài.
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
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  wavHeader.writeUInt16LE(1, 20); // AudioFormat = 1 (Linear PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write("data", 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([wavHeader, pcmBuffer]).toString("base64");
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

  const cleanText = (body.text ?? "").trim().slice(0, 450);
  if (!cleanText) {
    return NextResponse.json(
      { error: "Thiếu nội dung văn bản tiếng Việt cần đọc." },
      { status: 400 }
    );
  }

  const ai = getServerGeminiClient();
  if (!ai) {
    return NextResponse.json(
      { available: false, reason: "no_api_key" },
      { status: 200 }
    );
  }

  for (const modelName of TTS_CANDIDATE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: `Hãy đọc nguyên văn câu tiếng Việt sau bằng giọng kể chuyện nữ dịu dàng, ấm áp, rõ dấu dành cho trẻ nhỏ: "${cleanText}"`,
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            languageCode: "vi-VN",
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
      const rawMime = audioPart?.inlineData?.mimeType ?? "audio/L16;rate=24000";

      if (rawBase64) {
        if (
          rawMime.toLowerCase().includes("wav") ||
          rawMime.toLowerCase().includes("mpeg") ||
          rawMime.toLowerCase().includes("mp3")
        ) {
          return NextResponse.json({
            available: true,
            modelVersion: modelName,
            audioDataUri: `data:${rawMime};base64,${rawBase64}`,
          });
        }

        const rateMatch = /rate=(\d+)/i.exec(rawMime);
        const sampleRate = rateMatch ? Number.parseInt(rateMatch[1], 10) : 24000;
        const wavBase64 = wrapPcm16ToWavBase64(rawBase64, sampleRate);

        return NextResponse.json({
          available: true,
          modelVersion: modelName,
          audioDataUri: `data:audio/wav;base64,${wavBase64}`,
        });
      }
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 404) {
        continue;
      }
      break;
    }
  }

  return NextResponse.json(
    { available: false, reason: "tts_model_unavailable" },
    { status: 200 }
  );
}
