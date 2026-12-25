import { GoogleGenAI, type Schema } from "@google/genai";

/**
 * Tháng 12/2026: Google AI Studio đã nâng cấp các khóa API mới từ `gemini-2.5-flash` lên `gemini-3.5-flash-lite`.
 * Hệ thống ưu tiên gọi `gemini-3.5-flash-lite` để phản hồi ngay sau ~2-3 giây, đồng thời giữ chuỗi dự phòng
 * tự động sang `gemini-2.5-flash` cho các khóa cũ để tương thích 100%.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const CANDIDATE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
] as const;

function withModelTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const timeoutErr = new Error("GEMINI_TIMEOUT");
      (timeoutErr as { status?: number }).status = 503;
      reject(timeoutErr);
    }, timeoutMs);

    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function isGeminiApiKeyConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!key || key.includes("dan_ma_khoa_")) {
    return false;
  }
  return true;
}

export function getServerGeminiClient(): GoogleGenAI | null {
  if (!isGeminiApiKeyConfigured()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!.trim(),
  });
}

export async function generateGeminiStructuredContent(params: {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Schema;
  temperature?: number;
}): Promise<{ rawText: string; usedModel: string } | null> {
  const ai = getServerGeminiClient();
  if (!ai) {
    return null;
  }

  const customModel = process.env.GEMINI_MODEL?.trim();
  const modelsToTry = customModel
    ? [customModel, ...CANDIDATE_MODELS.filter((m) => m !== customModel)]
    : [...CANDIDATE_MODELS];

  let lastError: unknown = null;

  for (const modelName of modelsToTry) {
    try {
      const response = await withModelTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: params.userPrompt,
          config: {
            systemInstruction: params.systemInstruction,
            responseMimeType: "application/json",
            responseSchema: params.responseSchema,
            temperature: params.temperature ?? 0.65,
          },
        }),
        16000
      );

      const rawText = response.text?.trim();
      if (rawText) {
        return { rawText, usedModel: modelName };
      }
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      // Nếu lỗi 404 (model ngừng hỗ trợ) hoặc 503/429 (quá tải cục bộ tạm thời trên Google),
      // tự động chuyển sang model dự phòng kế tiếp trong danh sách trước khi rơi về Offline Fallback
      if (status === 404 || status === 503 || status === 429) {
        continue;
      }
      throw err;
    }
  }

  if (lastError) {
    throw lastError;
  }
  return null;
}
