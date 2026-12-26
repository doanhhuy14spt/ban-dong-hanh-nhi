import { GoogleGenAI, type Schema } from "@google/genai";

/**
 * Danh mục model chuẩn xác của Google Gemini API dành cho phản hồi JSON Schema tốc độ cao.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const CANDIDATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
] as const;

function withModelTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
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

/**
 * Khóa Google AI Studio chuẩn cho SDK @google/genai bắt đầu bằng "AIza".
 */
export function isLikelyValidGeminiApiKeyFormat(): boolean {
  if (!isGeminiApiKeyConfigured()) return false;
  const key = process.env.GEMINI_API_KEY!.trim();
  return key.startsWith("AIza") && key.length >= 30;
}

export function getServerGeminiClient(): GoogleGenAI | null {
  if (!isLikelyValidGeminiApiKeyFormat()) {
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
        14000
      );

      const rawText = response.text?.trim();
      if (rawText) {
        return { rawText, usedModel: modelName };
      }
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 404 || status === 503 || status === 429) {
        continue;
      }
      // Lỗi khóa API (400/401/403) -> Trả về null để các Route tự động chuyển mượt sang Offline Fallback
      return null;
    }
  }

  return null;
}
