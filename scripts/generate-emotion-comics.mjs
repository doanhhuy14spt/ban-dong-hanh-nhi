#!/usr/bin/env node
/**
 * ============================================================================
 * SCRIPT TỰ ĐỘNG SINH ẢNH HÀNG LOẠT CHO CHẶNG 1: THÁM TỬ CẢM XÚC (10 ẢNH 16:9)
 * Lệnh chạy: node scripts/generate-emotion-comics.mjs
 * ============================================================================
 * - Đọc toàn bộ `beforePrompt` & `afterPrompt` từ `src/data/emotionStories.data.json`
 * - Ghép cố định `styleAnchor` + `characterAnchor` chuẩn 3D Lingokids / KidsUP
 * - Hỗ trợ Fal.ai (`FAL_KEY`) hoặc OpenAI (`OPENAI_API_KEY`) qua `.env` / `.env.local`
 * - Tự động bỏ qua nếu file ảnh đã tồn tại trong `public/images/stories/emotion/`
 * - Hỗ trợ `--dry-run` để xem trước Prompt và kiểm tra đường dẫn không tốn phí API
 * - Hỗ trợ `--overwrite` để tạo lại đè ảnh cũ
 * ============================================================================
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..");

function loadEnvFiles() {
  for (const name of [".env.local", ".env"]) {
    const filePath = path.join(PROJECT_ROOT, name);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed
        .slice(eq + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

function parseArgs(argv) {
  return {
    dryRun: argv.includes("--dry-run"),
    overwrite: argv.includes("--overwrite"),
    provider:
      argv
        .find((a) => a.startsWith("--provider="))
        ?.split("=")[1]
        ?.toLowerCase() ?? null,
  };
}

function pickProvider(explicitProvider) {
  if (explicitProvider) {
    if (!["fal", "openai"].includes(explicitProvider)) {
      throw new Error(
        `Provider "${explicitProvider}" chưa được hỗ trợ. Dùng: fal hoặc openai.`
      );
    }
    return explicitProvider;
  }
  if (process.env.FAL_KEY) return "fal";
  if (process.env.OPENAI_API_KEY) return "openai";
  return null;
}

async function callFalFlux(prompt) {
  const key = process.env.FAL_KEY?.trim();
  if (!key) throw new Error("Thiếu FAL_KEY trong .env hoặc .env.local");

  const res = await fetch("https://fal.run/fal-ai/flux/dev", {
    method: "POST",
    headers: {
      Authorization: `Key ${key}`,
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

  if (!res.ok) {
    throw new Error(`Fal.ai HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  const url = json?.images?.[0]?.url || json?.image?.url;
  if (!url) throw new Error("Fal.ai không trả về URL ảnh");

  const imgRes = await fetch(url);
  if (!imgRes.ok) {
    throw new Error(`Không tải được ảnh từ Fal.ai: HTTP ${imgRes.status}`);
  }
  return Buffer.from(await imgRes.arrayBuffer());
}

async function callOpenAiImage(prompt) {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("Thiếu OPENAI_API_KEY trong .env hoặc .env.local");

  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt,
      n: 1,
      size: "1792x1024",
      quality: "hd",
      response_format: "b64_json",
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  const b64 = json?.data?.[0]?.b64_json;
  if (b64) return Buffer.from(b64, "base64");

  const url = json?.data?.[0]?.url;
  if (!url) throw new Error("OpenAI không trả về dữ liệu ảnh");
  const imgRes = await fetch(url);
  return Buffer.from(await imgRes.arrayBuffer());
}

async function main() {
  loadEnvFiles();
  const args = parseArgs(process.argv.slice(2));

  const dataPath = path.join(
    PROJECT_ROOT,
    "src",
    "data",
    "emotionStories.data.json"
  );
  const raw = JSON.parse(await fsp.readFile(dataPath, "utf8"));
  const outDir = path.join(
    PROJECT_ROOT,
    "public",
    "images",
    "stories",
    "emotion"
  );
  await fsp.mkdir(outDir, { recursive: true });

  const jobs = [];
  for (const scene of raw.scenes) {
    const baseAnchor = `${raw.styleAnchor} ${raw.characterAnchor}`;
    jobs.push({
      sceneId: scene.id,
      title: `${scene.title} (Khung A - Trước)`,
      relativeWebPath: scene.assets.beforeImage,
      prompt: `${baseAnchor} ${scene.assets.beforePrompt}`,
    });
    jobs.push({
      sceneId: scene.id,
      title: `${scene.title} (Khung B - Sau)`,
      relativeWebPath: scene.assets.afterImage,
      prompt: `${baseAnchor} ${scene.assets.afterPrompt}`,
    });
  }

  const provider = pickProvider(args.provider);

  console.log("================================================================");
  console.log("🎨 SINH ẢNH HÀNG LOẠT: THÁM TỬ CẢM XÚC (5 TÌNH HUỐNG = 10 ẢNH 16:9)");
  console.log(`📁 Thư mục lưu : public/images/stories/emotion/`);
  console.log(`📊 Tổng số ảnh : ${jobs.length}`);
  console.log(
    `🤖 API Provider: ${
      args.dryRun
        ? `${provider || "chưa cấu hình key"} (--dry-run)`
        : provider || "CHƯA CÓ KHÓA API"
    }`
  );
  console.log("================================================================\n");

  if (!args.dryRun && !provider) {
    console.error(
      "❌ Chưa tìm thấy FAL_KEY hoặc OPENAI_API_KEY trong .env / .env.local.\n" +
        "💡 Chạy `node scripts/generate-emotion-comics.mjs --dry-run` để kiểm tra danh sách prompt."
    );
    process.exit(1);
  }

  let created = 0;
  let skipped = 0;
  let failed = 0;

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const cleanRel = job.relativeWebPath.replace(/^\/+/, "");
    const absTarget = path.join(PROJECT_ROOT, "public", cleanRel);
    const fileName = path.basename(absTarget);

    if (!args.overwrite && fs.existsSync(absTarget) && !args.dryRun) {
      console.log(`⏭️  [${i + 1}/${jobs.length}] Đã tồn tại, bỏ qua: ${fileName}`);
      skipped++;
      continue;
    }

    if (args.dryRun) {
      console.log(
        `📝 [DRY-RUN ${i + 1}/${jobs.length}] ${job.title}\n` +
          `   -> File  : public/${cleanRel}\n` +
          `   -> Prompt: ${job.prompt.slice(0, 140)}...\n`
      );
      created++;
      continue;
    }

    console.log(`🚀 [${i + 1}/${jobs.length}] Đang tạo ${fileName} (${job.title})...`);
    try {
      const buffer =
        provider === "fal"
          ? await callFalFlux(job.prompt)
          : await callOpenAiImage(job.prompt);
      await fsp.mkdir(path.dirname(absTarget), { recursive: true });
      await fsp.writeFile(absTarget, buffer);
      console.log(
        `✅ [${i + 1}/${jobs.length}] Đã lưu ${fileName} (${(buffer.length / 1024).toFixed(1)} KB)`
      );
      created++;
    } catch (err) {
      failed++;
      console.error(
        `❌ [${i + 1}/${jobs.length}] Lỗi khi tạo ${fileName}:`,
        err instanceof Error ? err.message : err
      );
    }
  }

  console.log("\n================================================================");
  console.log(
    `🏁 Hoàn tất! Tạo mới: ${created} | Bỏ qua (đã có): ${skipped} | Lỗi: ${failed}`
  );
  console.log("================================================================");

  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("❌ Lỗi script:", err);
  process.exit(1);
});
