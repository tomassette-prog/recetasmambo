#!/usr/bin/env node
/**
 * map-legacy-redirects.mjs — genera src/lib/legacy-redirects.json (roadmap 2.2)
 *
 * Cruza las URLs legacy de WordPress (cosecha de Wayback CDX congelada en
 * scripts/legacy-urls-2026-11.txt) con el sitemap actual de recetasmambo.com y
 * produce el mapa de redirects para next.config.ts.
 *
 * Reglas de mapeo:
 *   1. Receta legacy /<cat>/<slug>/   -> /recetas/<match> (slug exacto o
 *      sufijo -mambo) o override revisado. Sin equivalente claro -> /
 *      (sancionado por el ROADMAP 2.2: "o a la home si no existe").
 *   2. Archivo de categoría legacy   -> /categorias/<cat> (tabla) o /categorias.
 *   3. /category/<slug>/ (WP)        -> /categorias/<cat> (tabla) o /categorias.
 *   4. Página suelta legacy          -> equivalente actual (tabla) o /.
 *   5. Plumbing WP (/tag/, /wp-json/, /wp-content/) -> wildcards al final.
 *   6. /.well-known/ y assets vivos (favicon, robots) -> sin redirect.
 *
 * Uso: node scripts/map-legacy-redirects.mjs [--dry-run]
 */
import { readFileSync, writeFileSync } from "node:fs";

const SITEMAP_URL = "https://recetasmambo.com/sitemap.xml";
const LEGACY_FILE = new URL("./legacy-urls-2026-11.txt", import.meta.url);
const OUT_FILE = new URL("../src/lib/legacy-redirects.json", import.meta.url);
const DRY = process.argv.includes("--dry-run");

const stripTrailing = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
const pathOf = (raw) => {
  try {
    return stripTrailing(decodeURI(new URL(raw).pathname));
  } catch {
    return null;
  }
};

// ── 1. URLs legacy (cosecha congelada) ──────────────────────────────────────
const legacyPaths = new Set();
for (const line of readFileSync(LEGACY_FILE, "utf8").split(/\r?\n/)) {
  const p = pathOf(line.trim());
  if (p && p !== "/") legacyPaths.add(p);
}

// ── 2. slugs actuales del sitemap ───────────────────────────────────────────
const sitemap = await (await fetch(SITEMAP_URL)).text();
const recipeSlugs = new Set([...sitemap.matchAll(/\/recetas\/([^<]+)/g)].map((m) => m[1]));
const categorySlugs = new Set([...sitemap.matchAll(/\/categorias\/([^<]+)/g)].map((m) => m[1]));

// ── 3. tablas de mapeo (revisadas a mano sobre la cosecha) ──────────────────
const CATEGORY_MAP = {
  // archivos de categoría legacy (raíz del WP)
  "/bebida-y-coctel-con-mambo": "/categorias/bebidas",
  "/carne-con-mambo": "/categorias/carnes",
  "/legumbres-y-verduras-con-mambo": "/categorias/legumbres",
  "/mariscos-y-pescado-con-mambo": "/categorias/pescados",
  "/masas-y-pan-con-mambo": "/categorias/panes-masas",
  "/pastas-y-arroz-con-mambo": "/categorias/arroces",
  "/postres-con-mambo": "/categorias/postres",
  "/salsas-con-mambo": "/categorias/salsas",
  "/sopas-y-cremas-con-mambo": "/categorias/sopas-y-cremas",
  "/confituras-y-conservas-con-mambo": "/categorias",
  // taxonomía WP /category/<slug>
  "/category/carne-con-mambo": "/categorias/carnes",
  "/category/cerdo": "/categorias/carnes",
  "/category/pollo": "/categorias/carnes",
  "/category/vacuno": "/categorias/carnes",
  "/category/pescados": "/categorias/pescados",
  "/category/mariscos-y-pescado-con-mambo": "/categorias/pescados",
  "/category/masas": "/categorias/panes-masas",
  "/category/pan": "/categorias/panes-masas",
  "/category/masas-y-pan-con-mambo": "/categorias/panes-masas",
  "/category/pastas": "/categorias/arroces",
  "/category/pastas-y-arroz-con-mambo": "/categorias/arroces",
  "/category/postres-con-mambo": "/categorias/postres",
  "/category/postres-faciles": "/categorias/postres",
  "/category/postres-fruta": "/categorias/postres",
  "/category/verduras": "/categorias/verduras",
  "/category/legumbres-y-verduras-con-mambo": "/categorias/legumbres",
  "/category/platos-de-cuchara": "/categorias",
  "/category/non-classe": "/categorias",
};

const STATIC_MAP = {
  "/contacto": "/",
  "/sobre-nosotros": "/",
  "/mambo-cecotec": "/",
  "/politica-de-cookies": "/cookies",
  "/politica-privadidad": "/privacidad",
  "/aviso-legal": "/aviso-legal",
  "/sitemap_index.xml": "/sitemap.xml",
  "/page-sitemap.xml": "/sitemap.xml",
  "/post-sitemap.xml": "/sitemap.xml",
};

// Overrides revisados uno a uno: slug legacy -> destino cuando el match
// automático falla pero el plato es el mismo. El resto sin equivalente va a /.
const RECIPE_OVERRIDES = {
  "/postres-con-mambo/bizcocho-de-yogur": "/recetas/bizcocho-de-yogur-mambo",
  "/legumbres-y-verduras-con-mambo/lentejas-con-mambo": "/recetas/lentejas-mambo",
  "/sopas-y-cremas-con-mambo/crema-de-calabaza-y-zanahoria": "/recetas/crema-de-calabaza",
  "/carne-con-mambo/alitas-de-pollo-con-mambo": "/recetas/alitas-de-pollo-con-salsa-de-caramelo",
  "/legumbres-y-verduras-con-mambo/potaje-de-garbanzos": "/recetas/potaje-de-garbanzos-y-acelgas",
  // 21 recetas legacy recuperadas del Wayback y añadidas a data/recipes.json
  // (2026-12-23). matchRecipe() ya resuelve sus slugs, pero solo contra el
  // sitemap publicado: hasta que el catálogo nuevo se despliegue, el override
  // fija el destino correcto. Mismo destino con y sin despliegue.
  "/bebida-y-coctel-con-mambo/sorbete-de-limon-con-mambo": "/recetas/sorbete-de-limon-mambo",
  "/carne-con-mambo/caldereta-de-cordero-con-mambo": "/recetas/caldereta-de-cordero-mambo",
  "/carne-con-mambo/conejo-guisado-con-mambo": "/recetas/conejo-guisado-mambo",
  "/carne-con-mambo/pulled-pork-con-mambo": "/recetas/pulled-pork-mambo",
  "/carne-con-mambo/steak-tartar-con-mambo": "/recetas/steak-tartar-mambo",
  "/legumbres-y-verduras-con-mambo/champinones-al-ajillo-con-mambo": "/recetas/champinones-al-ajillo-mambo",
  "/legumbres-y-verduras-con-mambo/ensalada-campera": "/recetas/ensalada-campera",
  "/legumbres-y-verduras-con-mambo/menestra-de-verduras": "/recetas/menestra-de-verduras",
  "/legumbres-y-verduras-con-mambo/musaka-con-mambo": "/recetas/musaka-mambo",
  "/legumbres-y-verduras-con-mambo/pisto-manchego-con-mambo": "/recetas/pisto-manchego-mambo",
  "/mariscos-y-pescado-con-mambo/dorada-a-la-sal-con-mambo": "/recetas/dorada-a-la-sal-mambo",
  "/mariscos-y-pescado-con-mambo/merluza-en-salsa-verde": "/recetas/merluza-en-salsa-verde",
  "/masas-y-pan-con-mambo/pan-brioche-con-mambo": "/recetas/pan-brioche-mambo",
  "/masas-y-pan-con-mambo/pan-de-pita-con-mambo": "/recetas/pan-de-pita-mambo",
  "/masas-y-pan-con-mambo/pan-integral-con-mambo": "/recetas/pan-integral-mambo",
  "/masas-y-pan-con-mambo/pan-rapido-con-mambo": "/recetas/pan-rapido-mambo",
  "/masas-y-pan-con-mambo/pizza-con-mambo": "/recetas/pizza-mambo",
  "/pastas-y-arroz-con-mambo/lasana-de-verduras": "/recetas/lasana-de-verduras",
  "/postres-con-mambo/flan-de-huevo-casero": "/recetas/flan-de-huevo-casero",
  "/postres-con-mambo/french-toast": "/recetas/french-toast",
  "/postres-con-mambo/tarta-de-queso-sin-horno": "/recetas/tarta-de-queso-sin-horno",
};

const LEGACY_CATS = new Set(
  Object.keys(CATEGORY_MAP).filter((k) => !k.startsWith("/category/"))
);

function matchRecipe(slug) {
  const base = slug.replace(/-con-mambo$/, "");
  for (const cand of [slug, base, `${base}-mambo`, `${slug}-mambo`]) {
    if (recipeSlugs.has(cand)) return `/recetas/${cand}`;
  }
  return null;
}

// ── 4. clasificación ────────────────────────────────────────────────────────
const entries = [];
const unmatched = [];
const stats = { overrides: 0, exact: 0, categories: 0, statics: 0, home: 0, skipped: 0 };

for (const p of [...legacyPaths].sort()) {
  const segs = p.split("/").filter(Boolean);

  if (STATIC_MAP[p]) { entries.push([p, STATIC_MAP[p]]); stats.statics++; continue; }
  if (CATEGORY_MAP[p]) { entries.push([p, CATEGORY_MAP[p]]); stats.categories++; continue; }

  // plumbing WP -> wildcards al final; protocolo y assets vivos -> sin redirect
  if (/^\/(wp-content|wp-json|tag|category)(\/|$)/.test(p)) continue;
  if (p.startsWith("/.well-known")) { stats.skipped++; continue; }
  if (/\.(jpe?g|png|gif|webp|svg|css|js|woff2?|ttf|eot)$/i.test(p)) { stats.skipped++; continue; }
  // Ficheros de protocolo que debe servir la propia app: redirigirlos taparía
  // cualquier ads.txt real, porque next.config evalúa redirects() antes que public/.
  if (p === "/favicon.ico" || p === "/robots.txt" || p === "/sitemap.xml" || p === "/ads.txt" || p === "/app-ads.txt") { stats.skipped++; continue; }

  if (segs.length === 2 && LEGACY_CATS.has(`/${segs[0]}`)) {
    const dest = RECIPE_OVERRIDES[p] ?? matchRecipe(segs[1]);
    entries.push([p, dest ?? "/"]);
    if (RECIPE_OVERRIDES[p]) stats.overrides++;
    else if (dest) stats.exact++;
    else { stats.home++; unmatched.push(p); }
    continue;
  }

  entries.push([p, "/"]);
  stats.home++;
  unmatched.push(p);
}

// wildcards de plumbing WP (siempre al final: Next evalúa en orden)
entries.push(["/tag/:path*", "/"]);
entries.push(["/category/:path*", "/categorias"]);
entries.push(["/wp-json/:path*", "/"]);
entries.push(["/wp-content/:path*", "/"]);

// ── 5. salida ───────────────────────────────────────────────────────────────
const redirects = entries.map(([source, destination]) => ({ source, destination }));

console.log(`URLs legacy: ${legacyPaths.size} · recetas actuales: ${recipeSlugs.size} · categorías actuales: ${categorySlugs.size}`);
console.log(`redirects: ${redirects.length} (exactos ${stats.exact} · overrides ${stats.overrides} · categorías ${stats.categories} · estáticas ${stats.statics} · a home ${stats.home} · wildcards 4 · sin redirect ${stats.skipped})`);
if (unmatched.length) {
  console.log(`\nSin equivalente (a home) — revisar cuando lleguen los datos de GSC:`);
  for (const p of unmatched) console.log(`  ${p}`);
}

if (DRY) {
  console.log("\n[dry-run] nada escrito");
} else {
  writeFileSync(OUT_FILE, JSON.stringify(redirects, null, 2) + "\n", "utf8");
  console.log(`\nEscrito ${OUT_FILE.pathname}`);
}
