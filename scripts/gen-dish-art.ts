#!/usr/bin/env node
/**
 * Brand dish art generator — the image rule, automated.
 *
 * For each target recipe it produces assets/own-art/gen-{slug}.jpg (the own
 * brand art used by generate-recipe-images.ts):
 *   - the rescued source photo is REFERENCE-ONLY: it guides the dish identity
 *     (same silhouette, plating and garnish) and is never published;
 *   - the published art is generated in the brand style anchored on
 *     assets/own-art/gen-crema-de-calabaza.jpg + gen-nuggets-de-pavo.jpg.
 *
 * Targets by default: recipes created in the last --days days that still lack
 * dedicated art (the daily cron owns those; the manual backfill owns the rest).
 * After writing art it removes the composed output so the composer rebuilds it
 * against the new art on the next run.
 *
 * Usage:
 *   npx tsx scripts/gen-dish-art.ts [--days 7] [--limit 12] [--slugs a,b] [--force]
 *
 * Env: GEMINI_API_KEY (required to generate), GEMINI_IMAGE_MODEL (optional).
 */

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const RECIPES_PATH = path.join(ROOT, "data", "recipes.json");
const REF_DIR = path.join(ROOT, "public", "images", "recipes");
const ART_DIR = path.join(ROOT, "assets", "own-art");
const OUT_DIR = path.join(ROOT, "public", "images", "own");

const W = 1536;
const H = 1024;

const API = "https://generativelanguage.googleapis.com/v1beta";
const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";

const STYLE_ANCHORS = ["gen-crema-de-calabaza.jpg", "gen-nuggets-de-pavo.jpg"];

const STYLE =
  "warm cozy homemade food photography, rustic dark wooden table, soft warm natural side light, " +
  "shallow depth of field, rich natural colors, appetizing mood, a few fresh raw ingredients and " +
  "herbs scattered around the plate, the finished dish is the clear hero centered in frame";

const RULES =
  "Landscape 3:2 composition. Absolutely no text, no letters, no watermark, no logos, " +
  "no date stamps, no hands, no people.";

type Recipe = {
  slug: string;
  titulo: string;
  categoria: string;
  ingredientes?: string[];
  imagen?: string;
  creado_en?: string;
  fuente_url?: string;
};

function argPresent(flag: string): boolean {
  return process.argv.includes(flag);
}

function argValue(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function findRefPhoto(slug: string): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const p = path.join(REF_DIR, `${slug}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function imagePart(filePath: string) {
  return {
    inlineData: {
      mimeType: "image/jpeg",
      data: (await sharp(filePath).jpeg({ quality: 90 }).toBuffer()).toString("base64"),
    },
  };
}

/** Reference crop: source blogs burn watermarks/date stamps into the top band. */
async function refPart(filePath: string) {
  const meta = await sharp(filePath).metadata();
  const ph = meta.height ?? 0;
  const pw = meta.width ?? 0;
  const cropTop = Math.round(ph * 0.3);
  const buf =
    cropTop > 0 && ph - cropTop > 100
      ? await sharp(filePath).extract({ left: 0, top: cropTop, width: pw, height: ph - cropTop }).jpeg({ quality: 90 }).toBuffer()
      : await sharp(filePath).jpeg({ quality: 90 }).toBuffer();
  return { inlineData: { mimeType: "image/jpeg", data: buf.toString("base64") } };
}

async function fetchRemoteRef(r: Recipe): Promise<string | null> {
  if (!/^https?:\/\//.test(r.imagen ?? "")) return null;
  try {
    const res = await fetch(r.imagen!, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const dest = path.join(REF_DIR, `${r.slug}.jpg`);
    await sharp(buf).resize({ width: 1280, withoutEnlargement: true }).jpeg({ quality: 85 }).toFile(dest);
    return dest;
  } catch (e) {
    console.warn(`   ref fetch failed for ${r.slug}: ${(e as Error).message}`);
    return null;
  }
}

function promptFor(r: Recipe, hasRef: boolean, note?: string): string {
  const ingredients = (r.ingredientes ?? []).slice(0, 6).join(", ");
  const extra = note ? `\nExtra plating instructions: ${note}` : "";
  if (hasRef) {
    return [
      "Recreate the dish in the REFERENCE PHOTO (the first attached image) as a professional recipe cover image.",
      "Keep the same dish identity as the reference: same silhouette, same plating, same garnish and main components.",
      "Ignore any watermark, text or date stamp visible in the reference photo.",
      `The last two attached images are STYLE ANCHORS — match their look exactly: ${STYLE}.`,
      RULES + extra,
    ].join("\n");
  }
  return [
    `Create a professional recipe cover image for the recipe "${r.titulo}" (${r.categoria}).`,
    ingredients ? `Key ingredients: ${ingredients}.` : "",
    "Plating: appetizing homemade Spanish presentation of the finished dish.",
    `The two attached images are STYLE ANCHORS — match their look exactly: ${STYLE}.`,
    RULES + extra,
  ]
    .filter(Boolean)
    .join("\n");
}

async function generateDishArt(r: Recipe, note?: string): Promise<boolean> {
  const ref = findRefPhoto(r.slug) ?? (await fetchRemoteRef(r));
  const parts: unknown[] = [{ text: promptFor(r, !!ref, note) }];
  if (ref) parts.push(await refPart(ref));
  for (const anchor of STYLE_ANCHORS) parts.push(await imagePart(path.join(ART_DIR, anchor)));

  const call = async () => {
    const res = await fetch(`${API}/models/${IMAGE_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:2" } },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    const part = (data.candidates?.[0]?.content?.parts ?? []).find(
      (p: { inlineData?: { data?: string } }) => p.inlineData?.data
    );
    if (!part) throw new Error("no inlineData part in image response");
    return Buffer.from(part.inlineData.data, "base64");
  };

  let raw: Buffer;
  try {
    raw = await call();
  } catch (e) {
    // One quiet retry; the daily cron picks the recipe up again while it is
    // inside the --days window, so never hammer the service here.
    console.warn(`   retry once for ${r.slug}: ${(e as Error).message}`);
    await new Promise((r2) => setTimeout(r2, 5_000));
    raw = await call();
  }

  const dest = path.join(ART_DIR, `gen-${r.slug}.jpg`);
  await sharp(raw).resize(W, H, { fit: "cover" }).jpeg({ quality: 85 }).toFile(dest);
  // Force the composer to rebuild this recipe against the new art.
  fs.rmSync(path.join(OUT_DIR, `${r.slug}.jpg`), { force: true });
  return true;
}

async function main() {
  const days = Number(argValue("--days") ?? 7);
  const limit = Number(argValue("--limit") ?? 12);
  const force = argPresent("--force");
  const slugsArg = argValue("--slugs");
  const note = argValue("--note");
  const deadlineMin = Number(argValue("--deadline-min") ?? 0);
  const olderThanDays = Number(argValue("--older-than-days") ?? 0);

  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY not set — skipping dish art generation.");
    return;
  }
  for (const anchor of STYLE_ANCHORS) {
    if (!fs.existsSync(path.join(ART_DIR, anchor))) throw new Error(`missing style anchor ${anchor}`);
  }

  const recipes = JSON.parse(fs.readFileSync(RECIPES_PATH, "utf8")) as Recipe[];
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

  let targets = recipes.filter((r) => force || !fs.existsSync(path.join(ART_DIR, `gen-${r.slug}.jpg`)));
  if (slugsArg) {
    const want = new Set(slugsArg.split(",").map((s) => s.trim()));
    targets = targets.filter((r) => want.has(r.slug));
  } else {
    // Cron scope: only fresh recipes. The manual backfill owns the backlog.
    targets = targets.filter((r) => (r.creado_en ?? "") >= since);
  }
  if (olderThanDays > 0) {
    // Backfill scope: leave recipes created within the last N days to the
    // daily cron, which generates them with their rescued reference photo.
    const cutoff = new Date(Date.now() - olderThanDays * 86_400_000).toISOString().slice(0, 10);
    targets = targets.filter((r) => (r.creado_en ?? "") < cutoff);
  }
  const batch = targets.slice(0, limit);

  console.log(`Dish art targets: ${targets.length} · generating ${batch.length} (model ${IMAGE_MODEL})`);
  const startedAt = Date.now();
  let ok = 0;
  for (const [i, r] of batch.entries()) {
    // Keep the CI step well inside the workflow job budget: stop starting new
    // recipes once the deadline is hit and let the next run pick them up.
    if (deadlineMin > 0 && Date.now() - startedAt > deadlineMin * 60_000) {
      console.warn(`deadline of ${deadlineMin} min reached — ${batch.length - i} left for the next run`);
      break;
    }
    try {
      await generateDishArt(r, note);
      ok++;
      console.log(`   [${i + 1}/${batch.length}] ${r.slug} → gen-${r.slug}.jpg`);
    } catch (e) {
      console.warn(`   [${i + 1}/${batch.length}] ${r.slug} FAILED: ${(e as Error).message}`);
    }
  }
  console.log(`Done: ${ok}/${batch.length} dedicated art files in assets/own-art/`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
