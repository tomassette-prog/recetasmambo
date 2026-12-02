/**
 * Generate own branded images for every recipe — site identity, never
 * scraped photos. Composition per recipe:
 *
 *   - category art background (AI-generated, assets/own-art) with a
 *     deterministic per-recipe variation (crop position, saturation)
 *   - category chip (top-left)
 *   - brand watermark with the site address (bottom-right, on a gradient
 *     scrim that also gives contrast to the title the site overlays)
 *
 * Idempotent: existing outputs are skipped unless --force.
 * Updates data/recipes.json `imagen` to /images/own/{slug}.jpg.
 *
 * Usage: npx tsx scripts/generate-recipe-images.ts [--force] [--limit N]
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const RECIPES_PATH = path.join(process.cwd(), "data", "recipes.json");
const ART_DIR = path.join(process.cwd(), "assets", "own-art");
const OUT_DIR = path.join(process.cwd(), "public", "images", "own");

const W = 1200;
const H = 800;

const CATEGORIES: Record<string, { nombre: string; color: string }> = {
  "sopas-y-cremas": { nombre: "Sopas y Cremas", color: "#F59E0B" },
  arroces: { nombre: "Arroces", color: "#EAB308" },
  carnes: { nombre: "Carnes", color: "#EF4444" },
  pescados: { nombre: "Pescados", color: "#06B6D4" },
  postres: { nombre: "Postres", color: "#EC4899" },
  salsas: { nombre: "Salsas", color: "#F59E0B" },
  "panes-masas": { nombre: "Panes y Masas", color: "#A16207" },
  verduras: { nombre: "Verduras", color: "#22C55E" },
  bebidas: { nombre: "Bebidas", color: "#3B82F6" },
  legumbres: { nombre: "Legumbres", color: "#A855F7" },
};

const POSITIONS = ["centre", "top", "bottom", "left", "right", "attention", "entropy"] as const;

type Recipe = {
  slug: string;
  titulo: string;
  categoria: string;
  imagen: string;
};

function hashBytes(slug: string, salt: string): Buffer {
  return createHash("sha256").update(`${slug}|${salt}`).digest();
}

function overlaySvg(categoryName: string, categoryColor: string): Buffer {
  return Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
          <stop offset="1" stop-color="#000000" stop-opacity="0.55"/>
        </linearGradient>
        <linearGradient id="topshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#000000" stop-opacity="0.28"/>
          <stop offset="1" stop-color="#000000" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#scrim)"/>
      <rect width="${W}" height="150" fill="url(#topshade)"/>

      <!-- category chip -->
      <g>
        <rect x="40" y="40" rx="22" ry="22" width="${categoryName.length * 14.5 + 64}" height="44"
              fill="${categoryColor}" fill-opacity="0.92"/>
        <text x="${40 + 32}" y="${40 + 29}" font-family="Segoe UI, Arial, sans-serif" font-size="22"
              font-weight="600" fill="#FFFFFF">${categoryName}</text>
      </g>

      <!-- brand watermark with site address -->
      <g>
        <text x="${W - 40}" y="${H - 42}" text-anchor="end"
              font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700"
              letter-spacing="0.5" fill="#000000" fill-opacity="0.35">recetasmambo.com</text>
        <text x="${W - 42}" y="${H - 44}" text-anchor="end"
              font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700"
              letter-spacing="0.5" fill="#FFFFFF" fill-opacity="0.92">recetasmambo.com</text>
      </g>
    </svg>
  `);
}

async function generateOne(r: Recipe): Promise<void> {
  const meta = CATEGORIES[r.categoria] ?? { nombre: "Recetas Mambo", color: "#00AC46" };
  const artFile = path.join(ART_DIR, `${r.categoria in CATEGORIES ? r.categoria : "postres"}.jpg`);
  const art = fs.existsSync(artFile) ? artFile : path.join(ART_DIR, "postres.jpg");

  const [h1, h2] = [hashBytes(r.slug, "variant"), hashBytes(r.slug, "tone")];
  const position = POSITIONS[h1[0] % POSITIONS.length];
  const saturation = 0.92 + (h2[0] / 255) * 0.16;
  const brightness = 0.96 + (h2[1] / 255) * 0.08;

  const background = await sharp(art)
    .resize(W, H, { fit: "cover", position })
    .modulate({ saturation, brightness })
    .jpeg({ quality: 82 })
    .toBuffer();

  const outPath = path.join(OUT_DIR, `${r.slug}.jpg`);
  await sharp(background)
    .composite([{ input: overlaySvg(meta.nombre, meta.color), top: 0, left: 0 }])
    .jpeg({ quality: 82 })
    .toFile(outPath);
}

function argPresent(flag: string): boolean {
  return process.argv.includes(flag);
}

function argValue(flag: string): number | undefined {
  const i = process.argv.indexOf(flag);
  const raw = i >= 0 ? process.argv[i + 1] : undefined;
  const n = raw !== undefined ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

async function main() {
  const force = argPresent("--force");
  const limit = argValue("--limit") ?? Number.POSITIVE_INFINITY;
  const recipes = JSON.parse(fs.readFileSync(RECIPES_PATH, "utf8")) as Recipe[];
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const pending = recipes.filter(
    (r) => force || !fs.existsSync(path.join(OUT_DIR, `${r.slug}.jpg`))
  );
  const batch = pending.slice(0, limit);
  console.log(`Imágenes propias pendientes: ${pending.length} · generando ${batch.length}`);

  let generated = 0;
  for (const [i, r] of batch.entries()) {
    await generateOne(r);
    r.imagen = `/images/own/${r.slug}.jpg`;
    generated++;
    if ((i + 1) % 50 === 0) console.log(`${i + 1}/${batch.length}`);
  }

  // Point every recipe with a generated file at it (covers re-runs too).
  for (const r of recipes) {
    if (fs.existsSync(path.join(OUT_DIR, `${r.slug}.jpg`))) {
      r.imagen = `/images/own/${r.slug}.jpg`;
    }
  }

  fs.writeFileSync(RECIPES_PATH, JSON.stringify(recipes, null, 2));
  console.log(`\nListo: ${generated} imágenes generadas en public/images/own/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
