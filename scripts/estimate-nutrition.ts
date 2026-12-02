/**
 * Backfill estimated per-serving nutrition for recipes whose source publishes
 * no nutrition data. Source-published nutrition always wins: recipes that
 * already have `nutricion` without `estimada` are skipped. Estimates are
 * flagged `estimada: true`.
 *
 * Usage: npx tsx scripts/estimate-nutrition.ts [--reestimate]
 *   --reestimate  recompute recipes whose current nutrition is an estimate
 *                 (after engine improvements); source data is never touched.
 */

import fs from "node:fs";
import path from "node:path";
import { estimateNutrition } from "../src/lib/nutrition";

const RECIPES_PATH = path.join(process.cwd(), "data", "recipes.json");

type Recipe = {
  slug: string;
  ingredientes: string[];
  comensales: number;
  nutricion?: Record<string, unknown>;
};

function main() {
  const reestimate = process.argv.includes("--reestimate");
  const recipes = JSON.parse(fs.readFileSync(RECIPES_PATH, "utf8")) as Recipe[];

  let estimated = 0;
  let skipped = 0;
  let noCoverage = 0;

  for (const r of recipes) {
    const isEstimate = Boolean(r.nutricion?.estimada);
    if (r.nutricion && !(reestimate && isEstimate)) {
      skipped++;
      continue;
    }
    const nutricion = estimateNutrition(r.ingredientes, r.comensales || 4);
    if (nutricion) {
      r.nutricion = nutricion;
      estimated++;
    } else {
      delete r.nutricion;
      noCoverage++;
      console.log(`  sin cobertura suficiente: ${r.slug} (${r.ingredientes.length} ingredientes)`);
    }
  }

  fs.writeFileSync(RECIPES_PATH, JSON.stringify(recipes, null, 2));
  console.log(
    `\nListo: estimada ${estimated} · con dato de fuente ${skipped} · sin cobertura ${noCoverage}`
  );
}

main();
