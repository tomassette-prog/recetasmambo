// scripts/generate-recetario.mjs
//
// Genera public/recetario-mambo.pdf — "Recetario Mambo: 50 recetas esenciales",
// el PDF que la gente busca ("recetario cecotec", "recetas mambo pdf").
//
// Selección determinista y reejecutable: 5 recetas por categoría, las mejor
// dotadas (con nutrición y descripción completa). Cada paso se etiqueta como
// "En la Mambo" o "Fuera de la Mambo", igual que en la web.
//
// Uso: npm run recetario   (o node scripts/generate-recetario.mjs)

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import PDFDocument from "pdfkit";
import sharp from "sharp";

const raiz = path.join(import.meta.dirname, "..");
const recetas = JSON.parse(fs.readFileSync(path.join(raiz, "data", "recipes.json"), "utf8"));

const CATEGORIAS = {
  "sopas-y-cremas": "Sopas y cremas",
  arroces: "Arroces",
  carnes: "Carnes",
  pescados: "Pescados",
  postres: "Postres",
  salsas: "Salsas",
  "panes-masas": "Panes y masas",
  verduras: "Verduras",
  bebidas: "Bebidas",
  legumbres: "Legumbres",
};

const POR_CATEGORIA = 5;
const puntuacion = (r) => (r.nutricion ? 2 : 0) + Math.min((r.descripcion || "").length / 500, 2);

const seleccion = [];
for (const [slugCat, etiquetaCat] of Object.entries(CATEGORIAS)) {
  const deCategoria = recetas
    .filter((r) => r.categoria === slugCat)
    .sort((a, b) => puntuacion(b) - puntuacion(a) || a.titulo.localeCompare(b.titulo))
    .slice(0, POR_CATEGORIA);
  seleccion.push(...deCategoria.map((r) => ({ ...r, etiquetaCat })));
}

if (seleccion.length === 0) {
  console.error("No hay recetas para el recetario");
  process.exit(1);
}

// ── Imágenes reescaladas para incrustar ──────────────────────────────────────
// Las imágenes del catálogo pesan ~236 KB de media; a 900 px/q75 el PDF queda
// en unos pocos MB en vez de ~12 MB.
const carpetaTmp = fs.mkdtempSync(path.join(os.tmpdir(), "recetario-"));
const imagenes = new Map();
for (const r of seleccion) {
  const origen = path.join(raiz, "public", r.imagen.replace(/^\//, ""));
  if (!fs.existsSync(origen)) continue;
  const destino = path.join(carpetaTmp, `${r.slug}.jpg`);
  await sharp(origen).resize({ width: 900 }).jpeg({ quality: 75 }).toFile(destino);
  imagenes.set(r.slug, destino);
}

const salida = path.join(raiz, "public", "recetario-mambo.pdf");
const doc = new PDFDocument({ size: "A4", margin: 50, bufferPages: true, info: {
  Title: "Recetario Mambo: 50 recetas esenciales",
  Author: "Recetas Mambo (recetasmambo.com)",
  Subject: "Recetario para la Cecotec Mambo Cooking Total Gourmet",
} });
doc.pipe(fs.createWriteStream(salida));

const VERDE = "#00AC46";
const GRIS = "#23282A";

// ── Portada ──────────────────────────────────────────────────────────────────
doc.moveDown(6);
doc.fontSize(32).fillColor(GRIS).text("Recetario Mambo", { align: "center" });
doc.moveDown(0.5);
doc.fontSize(18).fillColor(VERDE).text(`${seleccion.length} recetas esenciales para tu Cecotec Mambo`, { align: "center" });
doc.moveDown(2);
doc.fontSize(11).fillColor("#666666").text(
  "Tiempos, temperaturas y velocidades convertidos para la Mambo Cooking Total Gourmet. " +
  "Cada paso indica si se programa en la robot o se hace fuera de ella.",
  { align: "center" }
);
doc.moveDown(3);
doc.fontSize(11).fillColor(GRIS).text("recetasmambo.com", { align: "center" });

// ── Índice ───────────────────────────────────────────────────────────────────
doc.addPage();
doc.fontSize(20).fillColor(GRIS).text("Índice", { underline: true });
doc.moveDown(1);
for (const [slugCat, etiquetaCat] of Object.entries(CATEGORIAS)) {
  const delGrupo = seleccion.filter((r) => r.categoria === slugCat);
  if (delGrupo.length === 0) continue;
  doc.fontSize(13).fillColor(VERDE).text(etiquetaCat);
  doc.moveDown(0.3);
  for (const r of delGrupo) {
    doc.fontSize(10).fillColor(GRIS).text(`${r.titulo}  ·  ${r.tiempo_total_min} min`, { continued: false });
  }
  doc.moveDown(0.6);
}

// ── Recetas ──────────────────────────────────────────────────────────────────
const ajustesDe = (p) => {
  const partes = [];
  if (p.velocidad != null && p.velocidad !== 0) partes.push(`velocidad ${p.velocidad === "Turbo" ? "Turbo" : p.velocidad}`);
  if (p.temperatura_c != null) partes.push(`${p.temperatura_c} °C`);
  if (p.tiempo_minutos != null) partes.push(`${p.tiempo_minutos} min`);
  if (p.accesorio && p.accesorio !== "Ninguno") partes.push(p.accesorio);
  return partes.join(", ");
};

for (const r of seleccion) {
  doc.addPage();
  doc.fontSize(9).fillColor(VERDE).text(r.etiquetaCat.toUpperCase());
  doc.moveDown(0.3);
  doc.fontSize(18).fillColor(GRIS).text(r.titulo);
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor("#666666").text(
    `Tiempo total: ${r.tiempo_total_min} min · ${r.comensales} raciones · Dificultad: ${r.dificultad}`
  );
  const img = imagenes.get(r.slug);
  if (img) {
    doc.moveDown(0.6);
    doc.image(img, { fit: [495, 230], align: "center" });
  }
  doc.moveDown(0.8);

  doc.fontSize(12).fillColor(GRIS).text("Ingredientes", { underline: true });
  doc.moveDown(0.3);
  doc.fontSize(10).fillColor(GRIS);
  for (const ing of r.ingredientes) {
    doc.text(`• ${ing.replace(/<[^>]*>/g, "")}`);
  }
  doc.moveDown(0.8);

  doc.fontSize(12).fillColor(GRIS).text("Preparación", { underline: true });
  doc.moveDown(0.3);
  for (const p of r.pasos_mambo) {
    const enMaquina = p.tipo_paso ? p.tipo_paso === "robot" : ajustesDe(p) !== "";
    const etiqueta = enMaquina ? "EN LA MAMBO" : "FUERA DE LA MAMBO";
    doc.fontSize(9).fillColor(enMaquina ? VERDE : "#b45309").text(etiqueta, { continued: true });
    doc.fontSize(10).fillColor(GRIS).text(`  Paso ${p.paso_numero} — ${p.instruccion.replace(/<[^>]*>/g, "")}`);
    const ajustes = enMaquina ? ajustesDe(p) : "";
    if (ajustes) {
      doc.fontSize(9).fillColor("#666666").text(`   Ajustes: ${ajustes}`);
    }
    doc.moveDown(0.4);
  }
}

// ── Pie con numeración ───────────────────────────────────────────────────────
const rango = doc.bufferedPageRange();
for (let i = 0; i < rango.count; i++) {
  doc.switchToPage(i);
  doc.fontSize(8).fillColor("#999999")
    .text("recetasmambo.com · Recetas para Cecotec Mambo Cooking Total Gourmet", 50, doc.page.height - 40, {
      width: doc.page.width - 100,
      align: "center",
    });
}

doc.end();
doc.on("end", () => {
  fs.rmSync(carpetaTmp, { recursive: true, force: true });
  const kb = Math.round(fs.statSync(salida).size / 1024);
  console.log(`Recetario generado: ${salida} (${seleccion.length} recetas, ${kb} KB)`);
  console.log("Selección:", seleccion.map((r) => r.slug).join(", "));
});
