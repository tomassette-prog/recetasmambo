/**
 * Enrich recipes with per-serving nutrition taken from their source pages
 * (JSON-LD NutritionInformation). Idempotent: recipes that already have
 * `nutricion` are skipped; sources that publish nothing are simply retried
 * on later runs (bounded by --limit).
 *
 * Usage: npx tsx scripts/enrich-nutrition.ts [--limit N]
 */

import fs from "node:fs";
import path from "node:path";
import { parseRecipeHtml } from "../src/lib/scrape";
import type { NutricionRacion } from "../src/lib/types";

const RECIPES_PATH = path.join(process.cwd(), "data", "recipes.json");

type Recipe = {
  slug: string;
  fuente_url?: string;
  nutricion?: NutricionRacion;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function argValue(flag: string): number | undefined {
  const i = process.argv.indexOf(flag);
  const raw = i >= 0 ? process.argv[i + 1] : undefined;
  const n = raw !== undefined ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  return res?.ok ? await res.text() : "";
}

async function main() {
  const limit = argValue("--limit") ?? Number.POSITIVE_INFINITY;
  const recipes = JSON.parse(fs.readFileSync(RECIPES_PATH, "utf8")) as Recipe[];

  // Source data upgrades recipes that have nothing or only an estimate.
  const pending = recipes.filter(
    (r) => r.fuente_url && (!r.nutricion || r.nutricion.estimada)
  );
  const batch = pending.slice(0, limit);
  console.log(`Recetas pendientes de nutrición: ${pending.length} · procesando ${batch.length}`);

  let enriched = 0;
  let withoutNutrition = 0;
  let failed = 0;

  for (const [i, r] of batch.entries()) {
    const html = await fetchHtml(r.fuente_url!);
    if (!html) {
      failed++;
    } else {
      const nutrition = parseRecipeHtml(html).nutrition;
      if (nutrition && Object.values(nutrition).some((v) => v !== undefined)) {
        r.nutricion = nutrition;
        enriched++;
      } else {
        withoutNutrition++;
      }
    }

    if ((i + 1) % 25 === 0) {
      console.log(`${i + 1}/${batch.length} — nutrición añadida ${enriched} · sin dato ${withoutNutrition} · fallos ${failed}`);
      fs.writeFileSync(RECIPES_PATH, JSON.stringify(recipes, null, 2));
    }
    await sleep(400);
  }

  fs.writeFileSync(RECIPES_PATH, JSON.stringify(recipes, null, 2));
  console.log(`\nListo: nutrición añadida ${enriched} · fuente sin nutrición ${withoutNutrition} · fallos de red ${failed}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
