// Per-serving nutrition estimated from ingredients. Used only when the source
// publishes no nutrition data — estimates are always flagged `estimada: true`
// so the UI can label them honestly.
//
// Values are per 100 g, Spanish food-table averages (BEDCA-like). Precision
// is deliberately approximate: this is a labeled estimate, not lab data.

import type { NutricionRacion } from "./types";

export type Alimento = {
  kcal: number;
  proteinas_g: number;
  grasas_g: number;
  carbohidratos_g: number;
  /** Grams per counted unit ("3 huevos" → 3 × unidad_g). */
  unidad_g?: number;
  /** Zero-calorie item (matches coverage, adds nothing). */
  insignificante?: boolean;
};

// Longest keys win, so "harina de repostería" is preferred over "harina".
const ALIMENTOS: Record<string, Alimento> = {
  // Basic baking
  "harina de repostería": { kcal: 364, proteinas_g: 10, grasas_g: 1, carbohidratos_g: 76 },
  "harina integral": { kcal: 340, proteinas_g: 13, grasas_g: 2, carbohidratos_g: 72 },
  "harina de maíz": { kcal: 363, proteinas_g: 7, grasas_g: 4, carbohidratos_g: 77 },
  "harina de centeno": { kcal: 325, proteinas_g: 10, grasas_g: 1.5, carbohidratos_g: 69 },
  harina: { kcal: 364, proteinas_g: 10, grasas_g: 1, carbohidratos_g: 76 },
  "azúcar glas": { kcal: 400, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 100 },
  "azúcar moreno": { kcal: 380, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 98 },
  azúcar: { kcal: 400, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 100 },
  "polvo de hornear": { kcal: 97, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 24 },
  levadura: { kcal: 80, proteinas_g: 8, grasas_g: 2, carbohidratos_g: 8 },
  "bicarbonato": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  maicena: { kcal: 350, proteinas_g: 0.3, grasas_g: 0.1, carbohidratos_g: 85 },
  "fécula de maíz": { kcal: 350, proteinas_g: 0.3, grasas_g: 0.1, carbohidratos_g: 85 },
  "chocolate fondant": { kcal: 546, proteinas_g: 5, grasas_g: 35, carbohidratos_g: 52 },
  "chocolate negro": { kcal: 546, proteinas_g: 5, grasas_g: 35, carbohidratos_g: 52 },
  "chocolate con leche": { kcal: 535, proteinas_g: 7, grasas_g: 30, carbohidratos_g: 59 },
  chocolate: { kcal: 540, proteinas_g: 5, grasas_g: 33, carbohidratos_g: 55 },
  "cacao en polvo": { kcal: 220, proteinas_g: 20, grasas_g: 12, carbohidratos_g: 55 },
  "gelatina neutra": { kcal: 335, proteinas_g: 85, grasas_g: 0, carbohidratos_g: 0 },
  "vainilla": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  galletas: { kcal: 450, proteinas_g: 6, grasas_g: 16, carbohidratos_g: 70 },
  "pan rallado": { kcal: 350, proteinas_g: 10, grasas_g: 4, carbohidratos_g: 68 },
  "pan de molde": { kcal: 265, proteinas_g: 8, grasas_g: 3.2, carbohidratos_g: 50 },
  pan: { kcal: 265, proteinas_g: 8, grasas_g: 3.2, carbohidratos_g: 50 },
  "mermelada": { kcal: 250, proteinas_g: 0.4, grasas_g: 0.1, carbohidratos_g: 65 },
  miel: { kcal: 304, proteinas_g: 0.3, grasas_g: 0, carbohidratos_g: 82 },

  // Dairy & eggs
  huevo: { kcal: 143, proteinas_g: 12.6, grasas_g: 9.5, carbohidratos_g: 0.7, unidad_g: 50 },
  "leche condensada": { kcal: 320, proteinas_g: 7, grasas_g: 8, carbohidratos_g: 55 },
  "leche evaporada": { kcal: 135, proteinas_g: 7, grasas_g: 8, carbohidratos_g: 10 },
  "leche de coco": { kcal: 230, proteinas_g: 2, grasas_g: 24, carbohidratos_g: 6 },
  leche: { kcal: 61, proteinas_g: 3.2, grasas_g: 3.3, carbohidratos_g: 4.8 },
  mantequilla: { kcal: 717, proteinas_g: 0.7, grasas_g: 81, carbohidratos_g: 0.9 },
  "nata líquida": { kcal: 300, proteinas_g: 2.5, grasas_g: 30, carbohidratos_g: 3.5 },
  "nata montada": { kcal: 350, proteinas_g: 2, grasas_g: 35, carbohidratos_g: 3.5 },
  nata: { kcal: 300, proteinas_g: 2.5, grasas_g: 30, carbohidratos_g: 3.5 },
  "yogur natural": { kcal: 61, proteinas_g: 3.5, grasas_g: 3.3, carbohidratos_g: 4.7, unidad_g: 125 },
  "yogur griego": { kcal: 97, proteinas_g: 9, grasas_g: 5, carbohidratos_g: 4, unidad_g: 125 },
  yogur: { kcal: 61, proteinas_g: 3.5, grasas_g: 3.3, carbohidratos_g: 4.7, unidad_g: 125 },
  "queso crema": { kcal: 342, proteinas_g: 6, grasas_g: 34, carbohidratos_g: 4 },
  requesón: { kcal: 98, proteinas_g: 11, grasas_g: 4.3, carbohidratos_g: 3.4 },
  "queso rallado": { kcal: 350, proteinas_g: 25, grasas_g: 27, carbohidratos_g: 2 },
  "queso azul": { kcal: 353, proteinas_g: 21, grasas_g: 29, carbohidratos_g: 2 },
  "queso de cabra": { kcal: 364, proteinas_g: 22, grasas_g: 30, carbohidratos_g: 2 },
  mozzarella: { kcal: 280, proteinas_g: 22, grasas_g: 22, carbohidratos_g: 2 },
  queso: { kcal: 350, proteinas_g: 25, grasas_g: 27, carbohidratos_g: 2 },

  // Fats
  "aceite de oliva": { kcal: 884, proteinas_g: 0, grasas_g: 100, carbohidratos_g: 0 },
  "aceite de girasol": { kcal: 884, proteinas_g: 0, grasas_g: 100, carbohidratos_g: 0 },
  "aceite de coco": { kcal: 862, proteinas_g: 0, grasas_g: 100, carbohidratos_g: 0 },
  aceite: { kcal: 884, proteinas_g: 0, grasas_g: 100, carbohidratos_g: 0 },
  "margarina": { kcal: 720, proteinas_g: 0.5, grasas_g: 80, carbohidratos_g: 1 },
  mayonesa: { kcal: 680, proteinas_g: 1, grasas_g: 75, carbohidratos_g: 4 },
  manteca: { kcal: 900, proteinas_g: 0, grasas_g: 100, carbohidratos_g: 0 },

  // Meat & fish
  "jamón serrano": { kcal: 250, proteinas_g: 30, grasas_g: 15, carbohidratos_g: 0 },
  "jamón cocido": { kcal: 130, proteinas_g: 20, grasas_g: 5, carbohidratos_g: 1 },
  "pavo": { kcal: 110, proteinas_g: 22, grasas_g: 1.5, carbohidratos_g: 0 },
  "pechuga de pollo": { kcal: 110, proteinas_g: 23, grasas_g: 1.5, carbohidratos_g: 0 },
  pollo: { kcal: 120, proteinas_g: 20, grasas_g: 4, carbohidratos_g: 0 },
  ternera: { kcal: 150, proteinas_g: 20, grasas_g: 8, carbohidratos_g: 0 },
  cerdo: { kcal: 180, proteinas_g: 20, grasas_g: 10, carbohidratos_g: 0 },
  cordero: { kcal: 200, proteinas_g: 19, grasas_g: 13, carbohidratos_g: 0 },
  "carne picada": { kcal: 200, proteinas_g: 18, grasas_g: 14, carbohidratos_g: 0 },
  "costilla": { kcal: 220, proteinas_g: 18, grasas_g: 16, carbohidratos_g: 0 },
  "chistorra": { kcal: 350, proteinas_g: 15, grasas_g: 31, carbohidratos_g: 2 },
  chorizo: { kcal: 380, proteinas_g: 18, grasas_g: 33, carbohidratos_g: 2 },
  morcilla: { kcal: 300, proteinas_g: 12, grasas_g: 22, carbohidratos_g: 8 },
  salchicha: { kcal: 300, proteinas_g: 15, grasas_g: 25, carbohidratos_g: 2 },
  "bacón|bacon": { kcal: 400, proteinas_g: 12, grasas_g: 38, carbohidratos_g: 1 },
  "lomo": { kcal: 150, proteinas_g: 22, grasas_g: 7, carbohidratos_g: 0 },
  "albóndigas": { kcal: 200, proteinas_g: 15, grasas_g: 12, carbohidratos_g: 5 },
  merluza: { kcal: 80, proteinas_g: 17, grasas_g: 1, carbohidratos_g: 0 },
  "pescado blanco": { kcal: 80, proteinas_g: 17, grasas_g: 1, carbohidratos_g: 0 },
  salmón: { kcal: 200, proteinas_g: 20, grasas_g: 13, carbohidratos_g: 0 },
  atún: { kcal: 160, proteinas_g: 26, grasas_g: 6, carbohidratos_g: 0 },
  bacalao: { kcal: 80, proteinas_g: 18, grasas_g: 0.7, carbohidratos_g: 0 },
  gambas: { kcal: 90, proteinas_g: 18, grasas_g: 1.5, carbohidratos_g: 0 },
  langostinos: { kcal: 90, proteinas_g: 18, grasas_g: 1.5, carbohidratos_g: 0 },
  "gambas al ajillo": { kcal: 90, proteinas_g: 18, grasas_g: 1.5, carbohidratos_g: 0 },
  calamar: { kcal: 85, proteinas_g: 15, grasas_g: 1.5, carbohidratos_g: 0 },
  pulpo: { kcal: 82, proteinas_g: 15, grasas_g: 1.3, carbohidratos_g: 0 },
  mejillones: { kcal: 70, proteinas_g: 12, grasas_g: 1.5, carbohidratos_g: 3 },
  "almejas": { kcal: 70, proteinas_g: 11, grasas_g: 1, carbohidratos_g: 3 },
  sardinas: { kcal: 135, proteinas_g: 18, grasas_g: 7, carbohidratos_g: 0 },
  "surimi": { kcal: 95, proteinas_g: 12, grasas_g: 1, carbohidratos_g: 9 },
  "anchoas": { kcal: 130, proteinas_g: 20, grasas_g: 5, carbohidratos_g: 0 },

  // Legumes & cereals
  "arroz": { kcal: 350, proteinas_g: 7, grasas_g: 0.6, carbohidratos_g: 78 },
  pasta: { kcal: 360, proteinas_g: 12, grasas_g: 1.5, carbohidratos_g: 72 },
  "espaguetis": { kcal: 360, proteinas_g: 12, grasas_g: 1.5, carbohidratos_g: 72 },
  "garbanzos": { kcal: 164, proteinas_g: 8.9, grasas_g: 2.6, carbohidratos_g: 27 },
  lentejas: { kcal: 116, proteinas_g: 9, grasas_g: 0.4, carbohidratos_g: 20 },
  "judías blancas": { kcal: 139, proteinas_g: 9.7, grasas_g: 0.4, carbohidratos_g: 25 },
  alubias: { kcal: 139, proteinas_g: 9.7, grasas_g: 0.4, carbohidratos_g: 25 },
  "guisantes": { kcal: 81, proteinas_g: 5, grasas_g: 0.4, carbohidratos_g: 15 },
  "maíz": { kcal: 86, proteinas_g: 3.3, grasas_g: 1.4, carbohidratos_g: 19 },
  "cuscús": { kcal: 350, proteinas_g: 12, grasas_g: 0.5, carbohidratos_g: 72 },
  quinoa: { kcal: 368, proteinas_g: 14, grasas_g: 6, carbohidratos_g: 64 },
  avena: { kcal: 389, proteinas_g: 17, grasas_g: 7, carbohidratos_g: 66 },

  // Vegetables
  patata: { kcal: 77, proteinas_g: 2, grasas_g: 0.1, carbohidratos_g: 17, unidad_g: 150 },
  "boniato": { kcal: 86, proteinas_g: 1.6, grasas_g: 0.1, carbohidratos_g: 20, unidad_g: 200 },
  calabaza: { kcal: 26, proteinas_g: 1, grasas_g: 0.1, carbohidratos_g: 6 },
  calabacín: { kcal: 17, proteinas_g: 1.2, grasas_g: 0.3, carbohidratos_g: 3 },
  zanahoria: { kcal: 41, proteinas_g: 0.9, grasas_g: 0.2, carbohidratos_g: 10, unidad_g: 80 },
  tomate: { kcal: 18, proteinas_g: 0.9, grasas_g: 0.2, carbohidratos_g: 3.9, unidad_g: 120 },
  "tomate triturado": { kcal: 24, proteinas_g: 1, grasas_g: 0.2, carbohidratos_g: 5 },
  "tomate frito": { kcal: 60, proteinas_g: 1.2, grasas_g: 3, carbohidratos_g: 7 },
  cebolla: { kcal: 40, proteinas_g: 1.1, grasas_g: 0.1, carbohidratos_g: 9, unidad_g: 110 },
  ajo: { kcal: 149, proteinas_g: 6.4, grasas_g: 0.5, carbohidratos_g: 33 },
  pimiento: { kcal: 26, proteinas_g: 1, grasas_g: 0.2, carbohidratos_g: 6, unidad_g: 150 },
  "pimiento rojo": { kcal: 26, proteinas_g: 1, grasas_g: 0.2, carbohidratos_g: 6, unidad_g: 150 },
  "pimiento verde": { kcal: 20, proteinas_g: 0.9, grasas_g: 0.2, carbohidratos_g: 4.6, unidad_g: 100 },
  espinacas: { kcal: 23, proteinas_g: 2.9, grasas_g: 0.4, carbohidratos_g: 3.6 },
  "acelgas": { kcal: 20, proteinas_g: 1.8, grasas_g: 0.2, carbohidratos_g: 3.7 },
  champiñones: { kcal: 22, proteinas_g: 3.1, grasas_g: 0.3, carbohidratos_g: 3.3 },
  setas: { kcal: 22, proteinas_g: 3.1, grasas_g: 0.3, carbohidratos_g: 3.3 },
  coliflor: { kcal: 25, proteinas_g: 2, grasas_g: 0.3, carbohidratos_g: 5 },
  "brócoli|brocoli": { kcal: 34, proteinas_g: 2.8, grasas_g: 0.4, carbohidratos_g: 7 },
  "judías verdes": { kcal: 31, proteinas_g: 1.8, grasas_g: 0.1, carbohidratos_g: 7 },
  "espárragos": { kcal: 20, proteinas_g: 2.2, grasas_g: 0.1, carbohidratos_g: 3.9 },
  "alcachofas": { kcal: 47, proteinas_g: 3.3, grasas_g: 0.2, carbohidratos_g: 10 },
  puerro: { kcal: 61, proteinas_g: 1.5, grasas_g: 0.3, carbohidratos_g: 14 },
  pepino: { kcal: 15, proteinas_g: 0.7, grasas_g: 0.1, carbohidratos_g: 3.6 },
  lechuga: { kcal: 15, proteinas_g: 1.4, grasas_g: 0.2, carbohidratos_g: 2.9 },
  "col": { kcal: 25, proteinas_g: 1.3, grasas_g: 0.1, carbohidratos_g: 6 },
  "remolacha": { kcal: 43, proteinas_g: 1.6, grasas_g: 0.2, carbohidratos_g: 10 },
  apio: { kcal: 16, proteinas_g: 0.7, grasas_g: 0.2, carbohidratos_g: 3 },
  "berenjena": { kcal: 25, proteinas_g: 1, grasas_g: 0.2, carbohidratos_g: 6 },
  "champiñón laminado": { kcal: 22, proteinas_g: 3.1, grasas_g: 0.3, carbohidratos_g: 3.3 },
  "palitos de surimi": { kcal: 95, proteinas_g: 12, grasas_g: 1, carbohidratos_g: 9 },

  // Fruit
  manzana: { kcal: 52, proteinas_g: 0.3, grasas_g: 0.2, carbohidratos_g: 14, unidad_g: 150 },
  plátano: { kcal: 89, proteinas_g: 1.1, grasas_g: 0.3, carbohidratos_g: 23, unidad_g: 120 },
  "banana": { kcal: 89, proteinas_g: 1.1, grasas_g: 0.3, carbohidratos_g: 23, unidad_g: 120 },
  naranja: { kcal: 47, proteinas_g: 0.9, grasas_g: 0.1, carbohidratos_g: 12, unidad_g: 130 },
  limón: { kcal: 29, proteinas_g: 1.1, grasas_g: 0.3, carbohidratos_g: 9, unidad_g: 60 },
  fresa: { kcal: 32, proteinas_g: 0.7, grasas_g: 0.3, carbohidratos_g: 8 },
  fresas: { kcal: 32, proteinas_g: 0.7, grasas_g: 0.3, carbohidratos_g: 8 },
  "melocotón": { kcal: 39, proteinas_g: 0.9, grasas_g: 0.3, carbohidratos_g: 10, unidad_g: 130 },
  melón: { kcal: 34, proteinas_g: 0.8, grasas_g: 0.2, carbohidratos_g: 8 },
  sandía: { kcal: 30, proteinas_g: 0.6, grasas_g: 0.2, carbohidratos_g: 8 },
  piña: { kcal: 50, proteinas_g: 0.5, grasas_g: 0.1, carbohidratos_g: 13 },
  uva: { kcal: 69, proteinas_g: 0.7, grasas_g: 0.2, carbohidratos_g: 18 },
  cerezas: { kcal: 50, proteinas_g: 1, grasas_g: 0.3, carbohidratos_g: 12 },
  aguacate: { kcal: 160, proteinas_g: 2, grasas_g: 15, carbohidratos_g: 9, unidad_g: 200 },
  frambuesa: { kcal: 52, proteinas_g: 1.2, grasas_g: 0.7, carbohidratos_g: 12 },
  arándanos: { kcal: 57, proteinas_g: 0.7, grasas_g: 0.3, carbohidratos_g: 14 },
  mango: { kcal: 60, proteinas_g: 0.8, grasas_g: 0.4, carbohidratos_g: 15 },
  kiwi: { kcal: 61, proteinas_g: 1.1, grasas_g: 0.5, carbohidratos_g: 15, unidad_g: 75 },
  granada: { kcal: 83, proteinas_g: 1.7, grasas_g: 1.2, carbohidratos_g: 19 },
  higo: { kcal: 74, proteinas_g: 0.8, grasas_g: 0.3, carbohidratos_g: 19 },
  "zumo de naranja": { kcal: 45, proteinas_g: 0.7, grasas_g: 0.2, carbohidratos_g: 10 },
  "zumo de limón": { kcal: 22, proteinas_g: 0.4, grasas_g: 0.2, carbohidratos_g: 6.5 },
  pera: { kcal: 52, proteinas_g: 0.3, grasas_g: 0.2, carbohidratos_g: 14, unidad_g: 150 },
  papaya: { kcal: 43, proteinas_g: 0.5, grasas_g: 0.1, carbohidratos_g: 11 },
  mandarina: { kcal: 53, proteinas_g: 0.8, grasas_g: 0.2, carbohidratos_g: 13 },
  pomelo: { kcal: 42, proteinas_g: 0.8, grasas_g: 0.1, carbohidratos_g: 11 },
  nectarina: { kcal: 44, proteinas_g: 1.1, grasas_g: 0.3, carbohidratos_g: 11 },
  albaricoque: { kcal: 48, proteinas_g: 1.4, grasas_g: 0.4, carbohidratos_g: 11 },
  ciruela: { kcal: 46, proteinas_g: 0.7, grasas_g: 0.3, carbohidratos_g: 11 },
  caqui: { kcal: 70, proteinas_g: 0.8, grasas_g: 0.2, carbohidratos_g: 18 },
  chirimoya: { kcal: 75, proteinas_g: 1.6, grasas_g: 0.6, carbohidratos_g: 18 },
  guayaba: { kcal: 68, proteinas_g: 2.6, grasas_g: 1, carbohidratos_g: 14 },
  lima: { kcal: 30, proteinas_g: 0.7, grasas_g: 0.2, carbohidratos_g: 11 },
  "fruta confitada": { kcal: 320, proteinas_g: 0.5, grasas_g: 0.2, carbohidratos_g: 80 },
  "naranja confitada": { kcal: 320, proteinas_g: 0.5, grasas_g: 0.2, carbohidratos_g: 80 },
  cidra: { kcal: 320, proteinas_g: 0.5, grasas_g: 0.2, carbohidratos_g: 80 },
  yema: { kcal: 322, proteinas_g: 15.8, grasas_g: 26.5, carbohidratos_g: 3.6 },
  clara: { kcal: 48, proteinas_g: 10.6, grasas_g: 0.2, carbohidratos_g: 0.7 },
  "edulcorante": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },

  // Dried fruit & nuts
  pasas: { kcal: 299, proteinas_g: 3, grasas_g: 0.5, carbohidratos_g: 79 },
  "dátil|datil": { kcal: 282, proteinas_g: 2, grasas_g: 0.4, carbohidratos_g: 75 },
  "orejones": { kcal: 240, proteinas_g: 3, grasas_g: 0.4, carbohidratos_g: 62 },
  almendras: { kcal: 579, proteinas_g: 21, grasas_g: 50, carbohidratos_g: 21 },
  nueces: { kcal: 654, proteinas_g: 15, grasas_g: 65, carbohidratos_g: 14 },
  avellanas: { kcal: 628, proteinas_g: 15, grasas_g: 61, carbohidratos_g: 17 },
  pistachos: { kcal: 560, proteinas_g: 20, grasas_g: 45, carbohidratos_g: 28 },
  cacahuetes: { kcal: 567, proteinas_g: 26, grasas_g: 49, carbohidratos_g: 16 },
  "piñones": { kcal: 673, proteinas_g: 14, grasas_g: 68, carbohidratos_g: 13 },
  "frutos secos": { kcal: 550, proteinas_g: 15, grasas_g: 45, carbohidratos_g: 25 },
  "coco rallado": { kcal: 354, proteinas_g: 3, grasas_g: 33, carbohidratos_g: 15 },
  coco: { kcal: 354, proteinas_g: 3, grasas_g: 33, carbohidratos_g: 15 },
  "semillas de sésamo": { kcal: 573, proteinas_g: 18, grasas_g: 50, carbohidratos_g: 23 },
  "pipas": { kcal: 570, proteinas_g: 20, grasas_g: 49, carbohidratos_g: 15 },

  // Pantry & drinks
  "aceitunas": { kcal: 115, proteinas_g: 0.8, grasas_g: 11, carbohidratos_g: 6 },
  "vinagre": { kcal: 20, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 4 },
  "salsa de soja": { kcal: 53, proteinas_g: 8, grasas_g: 0, carbohidratos_g: 5 },
  "mostaza": { kcal: 66, proteinas_g: 4, grasas_g: 4, carbohidratos_g: 6 },
  "kétchup|ketchup": { kcal: 100, proteinas_g: 1, grasas_g: 0.5, carbohidratos_g: 25 },
  "caldo de pollo": { kcal: 15, proteinas_g: 1, grasas_g: 0.5, carbohidratos_g: 1.5 },
  "caldo de verduras": { kcal: 10, proteinas_g: 0.5, grasas_g: 0.2, carbohidratos_g: 1.5 },
  "caldo de pescado": { kcal: 10, proteinas_g: 1, grasas_g: 0.2, carbohidratos_g: 1 },
  "pastilla de caldo": { kcal: 150, proteinas_g: 15, grasas_g: 5, carbohidratos_g: 15 },
  "vino blanco": { kcal: 82, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 2.6 },
  "vino tinto": { kcal: 85, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 2.6 },
  "ron": { kcal: 231, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0 },
  "coñac|brandy": { kcal: 231, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0 },
  "vodka|ginebra|whisky|whiskey": { kcal: 231, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0 },
  "licor": { kcal: 250, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 30 },
  "vermut": { kcal: 140, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 12 },
  "cava|champán|champan": { kcal: 75, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 2 },
  "cerveza": { kcal: 43, proteinas_g: 0.5, grasas_g: 0, carbohidratos_g: 3.6 },
  "café": { kcal: 2, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "hielo": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "agua": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "agua de coco": { kcal: 19, proteinas_g: 0.7, grasas_g: 0.2, carbohidratos_g: 3.7 },
  "refresco": { kcal: 42, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 10.5 },
  "zumo": { kcal: 45, proteinas_g: 0.5, grasas_g: 0.1, carbohidratos_g: 10 },
  "limonada": { kcal: 40, proteinas_g: 0.1, grasas_g: 0, carbohidratos_g: 10 },

  // Zero-calorie seasonings (coverage only)
  sal: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  pimienta: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  azafrán: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  canela: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "clavo": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  comino: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  orégano: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  perejil: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  menta: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  albahaca: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  laurel: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "cáscara de limón": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "cáscara de naranja": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "aroma de vainilla": { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  colorante: { kcal: 0, proteinas_g: 0, grasas_g: 0, carbohidratos_g: 0, insignificante: true },
  "salsa de tomate": { kcal: 60, proteinas_g: 1.2, grasas_g: 0.2, carbohidratos_g: 12 },
};

// Key list built with normalized variants (accents stripped, plurals
// tolerated, "|" alternates expanded), sorted longest-first so specific
// foods beat generic ones.
type Entrada = { clave: string; variantes: string[]; primeraPalabra: string; alimento: Alimento };

const ENTRADAS: Entrada[] = Object.entries(ALIMENTOS)
  .map(([clave, alimento]) => {
    const variantes = clave
      .split("|")
      .map((v) => normalize(v))
      .filter(Boolean);
    return { clave, variantes, primeraPalabra: variantes[0]?.split(" ")[0] ?? "", alimento };
  })
  .sort(
    (a, b) =>
      Math.max(...b.variantes.map((v) => v.length)) -
      Math.max(...a.variantes.map((v) => v.length))
  );

const UNIDAD_G: Record<string, number> = {
  cucharada: 15,
  cda: 15,
  cucharadita: 5,
  cdta: 5,
  taza: 240,
  copa: 120,
  diente: 5,
  pellizco: 1,
  pizca: 1,
  loncha: 20,
  rebanada: 25,
  rama: 2,
  hoja: 2,
  sobre: 16,
};

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumero(raw: string): number {
  const t = raw.trim();
  const fracciones: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75 };
  if (fracciones[t] !== undefined) return fracciones[t];
  if (t.includes("/")) {
    const [a, b] = t.split("/");
    const na = Number(a.replace(",", "."));
    const nb = Number(b.replace(",", "."));
    if (nb) return na / nb;
  }
  return Number(t.replace(",", ".")) || 0;
}

const RE_NUM = /(½|¼|¾|\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(kg|g|gr|grs|ml|cl|l|cucharadas?|cdas?|cucharaditas?|cdtas?|tazas?|copas?|sobres?|dientes?|pellizcos?|pizcas?|unidades?|uds?|lonchas?|rebanadas?|ramas?|hojas?)?(?![a-z])/i;

// Explicit mass anywhere in the line ("1 cola de merluza de 700 g") beats a
// leading count — the weight is the truth even when it appears late.
const RE_MASA = /(½|¼|¾|\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(kg|g|gr|grs|ml|cl|l)(?![a-z])/i;

function matchAlimento(texto: string): Entrada | null {
  for (const entrada of ENTRADAS) {
    for (const variante of entrada.variantes) {
      // Spanish plurals: "huevo"→"huevos", "limón"→"limones" (-s / -es).
      const re = new RegExp(`(^| )${variante}(?:es|s)?( |$)`);
      if (re.test(texto)) return entrada;
    }
  }
  return null;
}

/**
 * Estimate per-serving nutrition from ingredient strings. Returns undefined
 * when coverage is too poor to be meaningful — never publish a number built
 * from thin data.
 */
export type IngredienteResuelto = {
  /** Matched food-table key (as written in ALIMENTOS). */
  clave: string;
  /** Quantified grams; 0 when the item matched but could not be quantified. */
  gramos: number;
  insignificante: boolean;
};

/**
 * Resolve one ingredient line to its food-table entry and grams: explicit
 * weight first ("1 cola de merluza de 700 g"), then household units and
 * counted pieces with word checks. Shared by nutrition and cost estimation.
 */
export function resuelveIngrediente(ing: string): IngredienteResuelto | null {
  const texto = normalize(ing);
  const match = matchAlimento(texto);
  if (!match) return null;
  if (match.alimento.insignificante) {
    return { clave: match.clave, gramos: 0, insignificante: true };
  }

  let gramos = 0;

  // 1) Explicit mass anywhere in the line wins ("1 cola de merluza de 700 g").
  const masa = RE_MASA.exec(texto);
  if (masa) {
    const cantidad = parseNumero(masa[1]);
    const unidad = masa[2].toLowerCase();
    if (unidad === "kg") gramos = cantidad * 1000;
    else if (unidad === "g" || unidad === "gr" || unidad === "grs") gramos = cantidad;
    else if (unidad === "l") gramos = cantidad * 1000;
    else if (unidad === "ml") gramos = cantidad;
    else if (unidad === "cl") gramos = cantidad * 10;
  }

  // 2) Otherwise: leading quantity + household units / counted pieces.
  if (gramos <= 0) {
    const m = RE_NUM.exec(texto);
    if (m) {
      const cantidad = parseNumero(m[1]);
      const unidad = (m[2] ?? "").toLowerCase();
      const unidadG = UNIDAD_G[unidad] ?? UNIDAD_G[unidad.replace(/s$/, "")];
      const esPiezaContada =
        !unidad ||
        unidad === "u" ||
        unidad === "ud" ||
        unidad === "uds" ||
        unidad === "unidad" ||
        unidad === "unidades";
      if (unidad === "kg") gramos = cantidad * 1000;
      else if (unidad === "g" || unidad === "gr" || unidad === "grs") gramos = cantidad;
      else if (unidad === "l") gramos = cantidad * 1000;
      else if (unidad === "ml") gramos = cantidad;
      else if (unidad === "cl") gramos = cantidad * 10;
      else if (unidadG !== undefined) gramos = cantidad * unidadG;
      else if (esPiezaContada && match.alimento.unidad_g && cantidad > 0 && cantidad <= 6) {
        // Counted pieces ("3 huevos", "1 naranja"): the word after the number
        // must be the food itself. Unknown unit words with a count
        // ("8 tiras de piel de limón") are not pieces — skip, never guess.
        const resto = texto.slice(m.index + m[0].length).trim();
        if (resto.split(" ")[0].startsWith(match.primeraPalabra)) {
          gramos = cantidad * match.alimento.unidad_g;
        }
      }
    }
  }

  return { clave: match.clave, gramos, insignificante: false };
}

export function estimateNutrition(
  ingredientes: string[],
  comensales: number
): NutricionRacion | undefined {
  const total = ingredientes.length;
  if (total === 0 || comensales <= 0) return undefined;

  let kcal = 0;
  let proteinas = 0;
  let grasas = 0;
  let carbohidratos = 0;
  let matched = 0;

  for (const ing of ingredientes) {
    const r = resuelveIngrediente(ing);
    if (!r) continue;
    if (r.insignificante) {
      matched++;
      continue;
    }
    if (r.gramos <= 0) continue;
    matched++;
    const a = ALIMENTOS[r.clave];
    const f = r.gramos / 100;
    kcal += a.kcal * f;
    proteinas += a.proteinas_g * f;
    grasas += a.grasas_g * f;
    carbohidratos += a.carbohidratos_g * f;
  }

  // Meaningful only when at least half the ingredients informed the sum.
  if (matched === 0 || matched / total < 0.5 || kcal <= 0) return undefined;

  // Plausibility ceiling: absurd per-serving totals (bad source shapes, e.g.
  // duplicated ingredient blocks with a wrong yield) must not be published.
  if (kcal / comensales > 3000) return undefined;

  const r = (n: number) => Math.round(n * 10) / 10;
  return {
    kcal: Math.round(kcal / comensales),
    proteinas_g: r(proteinas / comensales),
    grasas_g: r(grasas / comensales),
    carbohidratos_g: r(carbohidratos / comensales),
    estimada: true,
  };
}
