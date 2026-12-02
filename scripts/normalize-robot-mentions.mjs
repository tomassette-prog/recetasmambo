#!/usr/bin/env node
// One-off + idempotent: rewrite device-brand mentions ("Thermomix") to "Mambo"
// in recipe display fields (titulo, descripcion, ingredientes, pasos[].instruccion).
// Mirrors normalizaMarcaRobot in src/lib/convert.ts (keep in sync) so this script
// matches what the converter applies at ingest time.
// Never touches: slug, fuente_url, instruccion_original (source preservation).
//
// Usage: node scripts/normalize-robot-mentions.mjs

import fs from "node:fs";

function normalizaMarcaRobot(s) {
  return s
    .replace(/\b(l[ao]s?)\s+thermomix\b/gi, "$1 Mambo")
    .replace(/\b(en|con)\s+thermomix\b/gi, "$1 la Mambo")
    .replace(/\b(vuestr[ao]s?|nuestr[ao]s?|su|sus)\s+thermomix\b/gi, "$1 Mambo")
    .replace(/\bthermomix\b/gi, "Mambo");
}

const path = "data/recipes.json";
const raw = JSON.parse(fs.readFileSync(path, "utf8"));
let cambios = 0;

const fix = (s) => {
  const n = normalizaMarcaRobot(s);
  if (n !== s) cambios++;
  return n;
};

for (const r of raw) {
  r.titulo = fix(r.titulo);
  r.descripcion = fix(r.descripcion || "");
  if (Array.isArray(r.ingredientes)) r.ingredientes = r.ingredientes.map(fix);
  if (Array.isArray(r.pasos_mambo)) {
    for (const p of r.pasos_mambo) p.instruccion = fix(p.instruccion);
  }
}

fs.writeFileSync(path, JSON.stringify(raw, null, 2) + "\n", "utf8");
console.log(`normalize-robot-mentions: ${cambios} campos actualizados en ${path}`);
