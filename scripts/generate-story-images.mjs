#!/usr/bin/env node
/**
 * ============================================================================
 * SCRIPT TỰ ĐỘNG HÓA TẠO ẢNH CỐT TRUYỆN 16:9 (3D PIXAR / LINGOKIDS STYLE)
 * Dự án: Bạn Đồng Hành Nhí – Khu Vườn Tinh Tú
 * ============================================================================
 * Tính năng:
 * 1. Đọc danh sách bài học / cảnh truyện từ `lessons.json` (hỗ trợ cả cấu trúc phẳng
 *    lẫn cấu trúc lồng nhiều `scenes` và từ điển ngoại hình `characterBible` đồng bộ nhân vật).
 * 2. Tự động ghép tên nhân vật, bối cảnh, tình huống và biểu cảm vào Template Prompt
 *    phong cách 3D Pixar / Lingokids dịu giác quan (Sensory-Friendly, 16:9, không chèn chữ lỗi).
 * 3. Hỗ trợ đa nhà cung cấp API tạo ảnh (tự động nhận diện theo API Key trong `.env.local`
 *    hoặc chỉ định qua tham số `--provider=fal|replicate|openai`):
 *    - Fal.ai     (`FAL_KEY`)             -> Flux 1.1 Pro / Flux Dev (landscape_16_9)
 *    - Replicate  (`REPLICATE_API_TOKEN`) -> black-forest-labs/flux-1.1-pro (16:9)
 *    - DALL-E 3   (`OPENAI_API_KEY`)      -> dall-e-3 (1792x1024 widescreen 16:9)
 * 4. Tải trực tiếp file ảnh về `public/images/stories/<fileName>` và xuất `manifest.json`
 *    để giao diện Next.js tra cứu sử dụng ngay.
 *
 * Cách chạy:
 *   - Xem trước toàn bộ Prompt (không tốn phí API):
 *       node scripts/generate-story-images.mjs --dry-run
 *   - Chạy tạo ảnh thật (tự nhận diện API Key trong .env.local):
 *       node scripts/generate-story-images.mjs
 *   - Chỉ định rõ nhà cung cấp hoặc tạo lại đè file cũ:
 *       node scripts/generate-story-images.mjs --provider=fal --overwrite
 *       node scripts/generate-story-images.mjs --provider=replicate --only=story-1-recess-join-s1
 *       node scripts/generate-story-images.mjs --provider=openai
 * ============================================================================
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

// ----------------------------------------------------------------------------
// 1. TỰ ĐỘNG NẠP BIẾN MÔI TRƯỜNG TỪ .env.local VÀ .env (KHÔNG CẦN CÀI DOTENV)
// ----------------------------------------------------------------------------
function loadLocalEnvFiles() {
  for (const envName of [".env.local", ".env"]) {
    const envPath = path.join(PROJECT_ROOT, envName);
    if (!fs.existsSync(envPath)) continue;
    const raw = fs.readFileSync(envPath, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed
        .slice(eqIdx + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

// ----------------------------------------------------------------------------
// 2. PHÂN TÍCH THAM SỐ DÒNG LỆNH (CLI ARGUMENTS)
// ----------------------------------------------------------------------------
function parseCliArgs(argv) {
  const opts = {
    input: path.join(PROJECT_ROOT, "lessons.json"),
    outDir: path.join(PROJECT_ROOT, "public", "images", "stories"),
    provider: null, // "fal" | "replicate" | "openai"
    model: null,
    overwrite: false,
    dryRun: false,
    onlyId: null,
    concurrency: 2,
  };

  for (const arg of argv) {
    if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg.startsWith("--provider="))
      opts.provider = arg.split("=")[1]?.trim().toLowerCase();
    else if (arg.startsWith("--model="))
      opts.model = arg.split("=")[1]?.trim();
    else if (arg.startsWith("--input="))
      opts.input = path.resolve(PROJECT_ROOT, arg.split("=")[1]);
    else if (arg.startsWith("--out="))
      opts.outDir = path.resolve(PROJECT_ROOT, arg.split("=")[1]);
    else if (arg.startsWith("--only="))
      opts.onlyId = arg.split("=")[1]?.trim();
    else if (arg.startsWith("--concurrency="))
      opts.concurrency = Math.max(1, Number.parseInt(arg.split("=")[1], 10) || 1);
  }

  return opts;
}

function detectProvider(requestedProvider) {
  if (requestedProvider) {
    if (!["fal", "replicate", "openai"].includes(requestedProvider)) {
      throw new Error(
        `Provider không hợp lệ: "${requestedProvider}". Hãy chọn: fal, replicate hoặc openai.`
      );
    }
    return requestedProvider;
  }
  if (process.env.FAL_KEY) return "fal";
  if (process.env.REPLICATE_API_TOKEN) return "replicate";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

// ----------------------------------------------------------------------------
// 3. CHUẨN HÓA TÊN FILE TIẾNG VIỆT SANG KEBAB-CASE AN TOÀN
// ----------------------------------------------------------------------------
function slugifyVietnamese(input) {
  return String(input ?? "story-scene")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function resolveOutputFileName(item, index) {
  if (item.fileName && String(item.fileName).trim()) {
    const clean = slugifyVietnamese(item.fileName);
    return /\.(jpg|jpeg|png|webp)$/i.test(clean) ? clean : `${clean}.jpg`;
  }
  const base = slugifyVietnamese(item.id || item.lessonTitle || `lesson-${index + 1}`);
  return `${base}.jpg`;
}

// ----------------------------------------------------------------------------
// 4. ĐỌC & PHẲNG HÓA DỮ LIỆU TỪ lessons.json
//    (Hỗ trợ cả mảng bài học phẳng lẫn bài học có mảng `scenes` bên trong)
// ----------------------------------------------------------------------------
async function loadLessonItems(jsonPath) {
  if (!fs.existsSync(jsonPath)) {
    throw new Error(`Không tìm thấy file dữ liệu đầu vào tại: ${jsonPath}`);
  }
  const raw = JSON.parse(await fsp.readFile(jsonPath, "utf8"));
  const characterBible =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? raw.characterBible ?? {}
      : {};
  const list = Array.isArray(raw) ? raw : raw.lessons ?? [];

  const flattened = [];
  list.forEach((entry, idx) => {
    if (Array.isArray(entry.scenes) && entry.scenes.length > 0) {
      entry.scenes.forEach((scene, sIdx) => {
        const sceneNum = scene.sceneNumber ?? sIdx + 1;
        const baseId = entry.id || entry.storyId || `story-${idx + 1}`;
        flattened.push({
          id: scene.id || `${baseId}-scene-${sceneNum}`,
          fileName:
            scene.fileName || `${slugifyVietnamese(baseId)}-canh-${sceneNum}.jpg`,
          lessonTitle:
            scene.lessonTitle ||
            `${entry.lessonTitle || entry.storyTitle || baseId} - Cảnh ${sceneNum}`,
          characters: scene.characters || entry.characters || ["Bé Minh"],
          setting:
            scene.setting ||
            entry.setting ||
            "a warm, bright Vietnamese primary school environment",
          situation:
            scene.situation ||
            scene.narrationText ||
            "Children interacting kindly and learning social-emotional skills together",
          emotionCue:
            scene.emotionCue ||
            entry.emotionCue ||
            "warm, gentle, expressive friendly emotions",
        });
      });
    } else {
      flattened.push({
        id: entry.id || `lesson-${idx + 1}`,
        fileName: resolveOutputFileName(entry, idx),
        lessonTitle: entry.lessonTitle || entry.title || `Bài học ${idx + 1}`,
        characters: Array.isArray(entry.characters)
          ? entry.characters
          : entry.character
            ? [String(entry.character)]
            : ["Bé Minh"],
        setting:
          entry.setting ||
          "a sunny, peaceful Vietnamese primary school and garden setting",
        situation:
          entry.situation ||
          entry.description ||
          "Children practicing warm social communication together",
        emotionCue:
          entry.emotionCue || "gentle, clear, reassuring facial expressions",
      });
    }
  });

  return { characterBible, items: flattened };
}

// ----------------------------------------------------------------------------
// 5. BỘ GHÉP TEMPLATE PROMPT 3D PIXAR / LINGOKIDS DỊU GIÁC QUAN (16:9)
// ----------------------------------------------------------------------------
function buildPixarLingokidsPrompt(item, characterBible) {
  const characterDescriptions = item.characters.map((name) => {
    const trait = characterBible[name];
    return trait ? `${name} (${trait})` : name;
  });

  const charactersBlock =
    characterDescriptions.length > 0
      ? `Featured characters: ${characterDescriptions.join("; ")}.`
      : "";

  return [
    "3D Pixar and Lingokids EdTech storybook illustration, cute stylized 3D clay-cartoon aesthetic with soft rounded proportions and tactile smooth textures.",
    charactersBlock,
    `Scene & Action: ${item.situation}.`,
    `Environment & Setting: ${item.setting}.`,
    `Facial Expressions & Mood: ${item.emotionCue}; clear, easy-to-read friendly facial cues designed for sensory-friendly children's learning (ages 5-10).`,
    "Color & Lighting: Soft pastel sky-blue, mint-jade, warm cream, and gentle morning sunlight; low-sensory soothing harmony, no harsh neon, no aggressive red.",
    "Composition: Wide 16:9 cinematic storybook framing, clean uncluttered background, high detail, 4k render quality, strictly NO text, NO letters, NO speech-bubble words, NO watermarks.",
  ]
    .filter(Boolean)
    .join(" ");
}

// ----------------------------------------------------------------------------
// 6. ADAPTER GỌI 3 NHÀ CUNG CẤP API: FAL.AI | REPLICATE | OPENAI DALL-E 3
// ----------------------------------------------------------------------------

/**
 * Adapter 1: Fal.ai REST API (Mặc định: `fal-ai/flux-pro/v1.1-ultra` hoặc `fal-ai/flux/dev`)
 */
async function generateWithFal(prompt, customModel) {
  const apiKey = process.env.FAL_KEY?.trim();
  if (!apiKey) {
    throw new Error("Thiếu biến môi trường FAL_KEY trong .env.local");
  }
  const modelId = customModel || "fal-ai/flux/dev";
  const endpoint = `https://fal.run/${modelId}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: "landscape_16_9",
      aspect_ratio: "16:9",
      num_images: 1,
      output_format: "jpeg",
      safety_tolerance: "2",
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Fal.ai HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const imageUrl = data?.images?.[0]?.url || data?.image?.url;
  if (!imageUrl) {
    throw new Error(`Fal.ai không trả về URL ảnh hợp lệ: ${JSON.stringify(data)}`);
  }
  return { imageUrl };
}

/**
 * Adapter 2: Replicate HTTP API (Mặc định: `black-forest-labs/flux-1.1-pro` tỷ lệ `16:9`)
 */
async function generateWithReplicate(prompt, customModel) {
  const token = process.env.REPLICATE_API_TOKEN?.trim();
  if (!token) {
    throw new Error("Thiếu biến môi trường REPLICATE_API_TOKEN trong .env.local");
  }
  const modelPath = customModel || "black-forest-labs/flux-1.1-pro";
  const createUrl = `https://api.replicate.com/v1/models/${modelPath}/predictions`;

  const createRes = await fetch(createUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "wait=60",
    },
    body: JSON.stringify({
      input: {
        prompt,
        aspect_ratio: "16:9",
        output_format: "jpg",
        output_quality: 92,
        prompt_upsampling: true,
      },
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Replicate HTTP ${createRes.status}: ${errText}`);
  }

  let prediction = await createRes.json();

  // Nếu quá 60s vẫn đang xử lý, tiếp tục poll cho tới khi hoàn tất
  while (
    prediction.status === "starting" ||
    prediction.status === "processing"
  ) {
    await new Promise((r) => setTimeout(r, 2200));
    const pollRes = await fetch(prediction.urls.get, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!pollRes.ok) {
      throw new Error(`Lỗi poll Replicate HTTP ${pollRes.status}`);
    }
    prediction = await pollRes.json();
  }

  if (prediction.status !== "succeeded") {
    throw new Error(
      `Replicate tạo ảnh thất bại (${prediction.status}): ${prediction.error || "Unknown"}`
    );
  }

  const output = prediction.output;
  const imageUrl = Array.isArray(output) ? output[0] : output;
  if (!imageUrl || typeof imageUrl !== "string") {
    throw new Error(`Replicate không trả về URL ảnh: ${JSON.stringify(output)}`);
  }
  return { imageUrl };
}

/**
 * Adapter 3: OpenAI DALL-E 3 (`1792x1024` widescreen chuẩn gần 16:9)
 */
async function generateWithOpenAiDalle3(prompt, customModel) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Thiếu biến môi trường OPENAI_API_KEY trong .env.local");
  }
  const model = customModel || "dall-e-3";

  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      prompt,
      n: 1,
      size: "1792x1024",
      quality: "hd",
      style: "vivid",
      response_format: "b64_json",
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const b64 = data?.data?.[0]?.b64_json;
  const url = data?.data?.[0]?.url;
  if (b64) {
    return { imageBuffer: Buffer.from(b64, "base64") };
  }
  if (url) {
    return { imageUrl: url };
  }
  throw new Error("OpenAI không trả về dữ liệu ảnh hợp lệ.");
}

// ----------------------------------------------------------------------------
// 7. TẢI FILE ẢNH VỀ Ổ CỨNG KÈM CƠ CHẾ THỬ LẠI TỰ ĐỘNG (RETRY BACKOFF)
// ----------------------------------------------------------------------------
async function downloadBufferFromUrl(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Không thể tải file ảnh từ ${url} (HTTP ${res.status})`);
  }
  const arrayBuf = await res.arrayBuffer();
  return Buffer.from(arrayBuf);
}

async function generateWithRetry(provider, prompt, customModel, maxAttempts = 3) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      if (provider === "fal") return await generateWithFal(prompt, customModel);
      if (provider === "replicate")
        return await generateWithReplicate(prompt, customModel);
      if (provider === "openai")
        return await generateWithOpenAiDalle3(prompt, customModel);
      throw new Error(`Provider chưa được hỗ trợ: ${provider}`);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable = /429|500|502|503|504|timeout|fetch failed/i.test(msg);
      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }
      const waitMs = attempt * 3000;
      console.warn(
        `  ⚠️  Lần thử ${attempt}/${maxAttempts} gặp lỗi tạm thời (${msg}). Thử lại sau ${waitMs / 1000}s...`
      );
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastError;
}

// ----------------------------------------------------------------------------
// 8. LUỒNG ĐIỀU PHỐI CHÍNH (MAIN WORKFLOW)
// ----------------------------------------------------------------------------
async function main() {
  loadLocalEnvFiles();
  const opts = parseCliArgs(process.argv.slice(2));
  const { characterBible, items } = await loadLessonItems(opts.input);

  const filteredItems = opts.onlyId
    ? items.filter((it) => it.id === opts.onlyId || it.fileName === opts.onlyId)
    : items;

  if (filteredItems.length === 0) {
    console.log("⚠️  Không có mục nào khớp điều kiện cần tạo ảnh.");
    return;
  }

  await fsp.mkdir(opts.outDir, { recursive: true });
  const provider = detectProvider(opts.provider);

  console.log("================================================================");
  console.log("🎨 TRÌNH TỰ ĐỘNG TẠO ẢNH CỐT TRUYỆN 16:9 (3D PIXAR / LINGOKIDS)");
  console.log(`📂 Nguồn dữ liệu : ${path.relative(PROJECT_ROOT, opts.input)}`);
  console.log(`📁 Thư mục lưu   : ${path.relative(PROJECT_ROOT, opts.outDir)}`);
  console.log(`📊 Số lượng ảnh  : ${filteredItems.length} cảnh truyện`);
  console.log(
    `🤖 Nhà cung cấp  : ${
      opts.dryRun
        ? `${provider || "chưa cấu hình key"} (CHẾ ĐỘ XEM TRƯỚC --dry-run)`
        : provider || "CHƯA CÓ KHÓA API"
    }`
  );
  console.log("================================================================\n");

  if (!opts.dryRun && !provider) {
    console.error(
      "❌ Chưa tìm thấy khóa API tạo ảnh! Hãy thêm 1 trong 3 khóa sau vào tệp .env.local:\n" +
        "   - FAL_KEY=...\n" +
        "   - REPLICATE_API_TOKEN=...\n" +
        "   - OPENAI_API_KEY=...\n" +
        "💡 Mẹo: Bạn có thể chạy kèm cờ `--dry-run` để kiểm tra trước toàn bộ Prompt và tên file."
    );
    process.exit(1);
  }

  const manifestPath = path.join(opts.outDir, "manifest.json");
  let manifest = {};
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(await fsp.readFile(manifestPath, "utf8"));
    } catch {
      manifest = {};
    }
  }

  let successCount = 0;
  let skippedCount = 0;
  let failedCount = 0;

  // Chạy theo nhóm song song vừa phải (`concurrency`) để tránh nghẽn Rate Limit
  let cursor = 0;
  async function worker() {
    while (cursor < filteredItems.length) {
      const idx = cursor++;
      const item = filteredItems[idx];
      const fileName = resolveOutputFileName(item, idx);
      const targetPath = path.join(opts.outDir, fileName);
      const publicWebUrl = `/images/stories/${fileName}`;
      const prompt = buildPixarLingokidsPrompt(item, characterBible);

      if (!opts.overwrite && fs.existsSync(targetPath) && !opts.dryRun) {
        console.log(
          `⏭️  [${idx + 1}/${filteredItems.length}] Đã tồn tại, bỏ qua: ${fileName} (dùng --overwrite để tạo lại)`
        );
        manifest[item.id] = {
          id: item.id,
          title: item.lessonTitle,
          imageUrl: publicWebUrl,
          updatedAt: new Date().toISOString(),
        };
        skippedCount++;
        continue;
      }

      if (opts.dryRun) {
        console.log(
          `📝 [DRY-RUN ${idx + 1}/${filteredItems.length}] ID: ${item.id}\n` +
            `   -> Lưu tới : public/images/stories/${fileName}\n` +
            `   -> Nhân vật: ${item.characters.join(", ")}\n` +
            `   -> Prompt  : ${prompt}\n`
        );
        successCount++;
        continue;
      }

      console.log(
        `🚀 [${idx + 1}/${filteredItems.length}] Đang tạo ảnh "${item.lessonTitle}" -> ${fileName}...`
      );

      try {
        const result = await generateWithRetry(provider, prompt, opts.model);
        const buffer = result.imageBuffer
          ? result.imageBuffer
          : await downloadBufferFromUrl(result.imageUrl);

        await fsp.writeFile(targetPath, buffer);
        const sizeKb = (buffer.length / 1024).toFixed(1);
        console.log(
          `✅ [${idx + 1}/${filteredItems.length}] Đã tải xong ${fileName} (${sizeKb} KB)`
        );

        manifest[item.id] = {
          id: item.id,
          title: item.lessonTitle,
          imageUrl: publicWebUrl,
          provider,
          prompt,
          updatedAt: new Date().toISOString(),
        };
        successCount++;
      } catch (err) {
        failedCount++;
        console.error(
          `❌ [${idx + 1}/${filteredItems.length}] Lỗi khi tạo ${fileName}:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  const workerCount = opts.dryRun
    ? 1
    : Math.min(opts.concurrency, filteredItems.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  if (!opts.dryRun) {
    await fsp.writeFile(
      manifestPath,
      JSON.stringify(manifest, null, 2),
      "utf8"
    );
  }

  console.log("\n================================================================");
  console.log(
    `🏁 Hoàn tất! Thành công: ${successCount} | Bỏ qua (đã có): ${skippedCount} | Lỗi: ${failedCount}`
  );
  if (!opts.dryRun) {
    console.log(
      `📄 Đã cập nhật bảng ánh xạ ảnh tại: public/images/stories/manifest.json`
    );
  }
  console.log("================================================================");

  if (failedCount > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ Lỗi thực thi script:", err);
  process.exit(1);
});
