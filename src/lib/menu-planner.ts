// Weekly menu planner: budget-constrained meal selection over the recipe
// catalog, aggregated shopping list and cost estimation.
//
// Costs are ORIENTATIVE estimates ("precio medio de mercado" per kg), the
// honest equivalent of the nutrition estimate: labelled as estimates, never
// presented as store prices. Real store prices need per-retail integration.

import { resuelveIngrediente } from "./nutrition";
import { cumplePreferencias, type PreferenciasDieta } from "./diet";

// €/kg orientative averages (ES retail, main pantry items). Keys follow the
// ALIMENTOS table in nutrition.ts so the same resolver feeds both.
export const PRECIOS_EUR_KG: Record<string, number> = {
  "harina de repostería": 1.1,
  "harina integral": 1.4,
  "harina de maíz": 2.2,
  "harina de centeno": 1.6,
  harina: 1.1,
  "azúcar glas": 1.8,
  "azúcar moreno": 1.9,
  azúcar: 1.4,
  "polvo de hornear": 12,
  levadura: 9,
  maicena: 2.6,
  "fécula de maíz": 2.6,
  "chocolate fondant": 9,
  "chocolate negro": 9,
  "chocolate con leche": 8,
  chocolate: 8.5,
  "cacao en polvo": 10,
  galletas: 4.5,
  "pan rallado": 1.9,
  "pan de molde": 1.8,
  pan: 1.7,
  mermelada: 4.2,
  miel: 8,
  huevo: 2.2,
  "leche condensada": 3.6,
  "leche evaporada": 2.4,
  "leche de coco": 3,
  leche: 1.05,
  mantequilla: 9.2,
  "nata líquida": 4.5,
  "nata montada": 5,
  nata: 4.5,
  "yogur natural": 1.5,
  "yogur griego": 2.6,
  yogur: 1.5,
  "queso crema": 6.5,
  requesón: 4.4,
  "queso rallado": 10.5,
  "queso azul": 14,
  "queso de cabra": 13,
  mozzarella: 9.5,
  queso: 10.5,
  "aceite de oliva": 9,
  "aceite de girasol": 2.4,
  "aceite de coco": 12,
  aceite: 6,
  margarina: 5.5,
  mayonesa: 4.8,
  manteca: 7,
  "jamón serrano": 22,
  "jamón cocido": 9.5,
  pavo: 9,
  "pechuga de pollo": 7,
  pollo: 6.2,
  ternera: 12.5,
  cerdo: 7.2,
  cordero: 13.5,
  "carne picada": 9,
  costilla: 8.5,
  chistorra: 11,
  chorizo: 11,
  morcilla: 8,
  salchicha: 7.5,
  "bacón|bacon": 11,
  lomo: 9.5,
  "albóndigas": 8,
  merluza: 11.5,
  "pescado blanco": 10,
  salmón: 13,
  atún: 11,
  bacalao: 12,
  gambas: 12,
  langostinos: 13,
  calamar: 9.5,
  pulpo: 12,
  mejillones: 5,
  almejas: 7.5,
  sardinas: 6,
  surimi: 6.5,
  anchoas: 14,
  arroz: 1.9,
  pasta: 1.7,
  espaguetis: 1.7,
  garbanzos: 2.3,
  lentejas: 2.2,
  "judías blancas": 2.4,
  alubias: 2.4,
  guisantes: 2.6,
  "maíz": 1.9,
  "cuscús": 2.8,
  quinoa: 5.5,
  avena: 1.8,
  patata: 1.25,
  boniato: 2,
  calabaza: 1.5,
  calabacín: 1.8,
  zanahoria: 1.15,
  tomate: 2.1,
  "tomate triturado": 1.5,
  "tomate frito": 2.2,
  cebolla: 1.2,
  ajo: 5,
  pimiento: 2.4,
  "pimiento rojo": 2.6,
  "pimiento verde": 2.2,
  espinacas: 2.6,
  "acelgas": 1.8,
  champiñones: 2.4,
  setas: 5,
  coliflor: 1.9,
  "brócoli|brocoli": 2.3,
  "judías verdes": 2.6,
  "espárragos": 4.5,
  "alcachofas": 2.8,
  puerro: 1.9,
  pepino: 1.6,
  lechuga: 1.5,
  "col": 1.3,
  "remolacha": 1.5,
  apio: 1.8,
  "berenjena": 2,
  manzana: 1.9,
  plátano: 1.6,
  "banana": 1.6,
  naranja: 1.5,
  limón: 2.2,
  fresa: 3.2,
  fresas: 3.2,
  "melocotón": 2.2,
  melón: 1.6,
  sandía: 1.3,
  piña: 2.1,
  uva: 2.4,
  cerezas: 5,
  aguacate: 2.4,
  frambuesa: 8,
  arándanos: 7,
  mango: 3,
  kiwi: 2.6,
  granada: 3,
  higo: 4.5,
  pera: 1.9,
  papaya: 3,
  mandarina: 1.6,
  pomelo: 1.9,
  nectarina: 2.3,
  albaricoque: 2.6,
  ciruela: 2.4,
  "zumo de naranja": 1.8,
  "zumo de limón": 2.5,
  pasas: 4.2,
  "dátil|datil": 5,
  "orejones": 5,
  almendras: 13,
  nueces: 12,
  avellanas: 12,
  pistachos: 18,
  cacahuetes: 4.5,
  "piñones": 22,
  "frutos secos": 11,
  "coco rallado": 5.5,
  coco: 5.5,
  aceitunas: 3.5,
  "salsa de soja": 3,
  mostaza: 4,
  "kétchup|ketchup": 2.8,
  "caldo de pollo": 1.2,
  "caldo de verduras": 1.2,
  "caldo de pescado": 1.5,
  "vino blanco": 3.5,
  "vino tinto": 4,
};

/** Rough fallback for priced-table misses (orientative, labelled as such). */
export const PRECIO_DEFECTO = 4;

export type CosteReceta = {
  costeTotal: number;
  /** Items resolved against the price table vs the rough fallback. */
  conTabla: number;
  conDefecto: number;
};

/** Estimate the ingredient cost of a recipe as written (for its servings). */
export function estimateCoste(ingredientes: string[]): CosteReceta | undefined {
  let total = 0;
  let conTabla = 0;
  let conDefecto = 0;

  for (const ing of ingredientes) {
    const r = resuelveIngrediente(ing);
    if (!r || r.insignificante || r.gramos <= 0) continue;
    const precio = PRECIOS_EUR_KG[r.clave];
    if (precio !== undefined) conTabla++;
    else conDefecto++;
    total += (r.gramos / 1000) * (precio ?? PRECIO_DEFECTO);
  }

  if (conTabla + conDefecto === 0) return undefined;
  return {
    costeTotal: Math.round(total * 100) / 100,
    conTabla,
    conDefecto,
  };
}

export type RecipeInput = {
  slug: string;
  titulo: string;
  categoria: string;
  ingredientes: string[];
  comensales: number;
  imagen?: string;
  tiempo_total_min?: number;
};

export type AlternativaSlot = {
  slug: string;
  titulo: string;
};

export type MenuSlot = {
  dia: string;
  momento: "comida" | "cena";
  slug: string;
  titulo: string;
  categoria: string;
  coste: number;
  /** Cost scaled to the requested diners, divided among them. */
  costePorRacion: number;
  imagen?: string;
  tiempo_total_min?: number;
  /** Other catalog recipes that also fit this slot — the planner as a recommender. */
  alternativas: AlternativaSlot[];
};

export type ItemCompra = {
  ingrediente: string;
  gramos: number;
  coste: number;
  seccion: string;
};

export type MenuSemanal = {
  menu: MenuSlot[];
  lista: ItemCompra[];
  costeEstimado: number;
  costePorRacion: number;
  avisos: string[];
};

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];

// Aisle sections for the shopping list (supermarket-style grouping).
const SECCIONES: { seccion: string; claves: RegExp }[] = [
  { seccion: "Frutas y verduras", claves: /tomate|cebolla|ajo|patata|zanahoria|calabac|pimiento|espinaca|acelga|berenjena|lechuga|pepino|coliflor|brócoli|brocoli|champiñ|seta|judía|judia|guisante|maíz|maiz|arveja|apio|puerro|remolacha|calabaza|col |coles|espárrag|esparrag|limón|limon|naranja|manzana|plátano|platano|pera|uva|fresa|fresón|freson|melocot|sandía|sandia|melón|melon|piña|pina|aguacate|lima|pomelo|arándano|arandano|mango|papaya|kiwi|frambuesa|mora|cereza|granada|higo|champiñón/i },
  { seccion: "Carne y pescado", claves: /pollo|pavo|ternera|cerdo|cordero|jamón|jamon|bacón|bacon|salchicha|chorizo|morcilla|chistorra|lomo|costilla|carne|albóndiga|albondiga|merluza|salmón|salmon|atún|atun|bonito|bacalao|gamba|gambas|langostino|calamar|pulpo|mejillón|mejillon|vieira|sepia|anchoa|sardina|caballa|lubina|rodaballo|dorada|rape|pescado|marisco|mejillon/i },
  { seccion: "Lácteos y huevos", claves: /leche|nata|yogur|yoghur|queso|requesón|requeson|mantequilla|ghee|huevo|huevos|kefir|nata|mozzarella|parmesano|gorgonzola|ricotta|mascarpone/i },
  { seccion: "Panadería y cereales", claves: /harina|pan |pan$|pan rallado|pan de|azúcar|azucar|avena|copos|cereal|galleta|levadura|polvo de hornear|maicena|fécula|fecula|pasta|espaguet|macarr|ñudo|nudo|fideo|arroz|cuscús|cuscus|quinoa|centeno|tortilla de|cous/i },
];

export function seccionCompra(clave: string): string {
  for (const s of SECCIONES) {
    if (s.claves.test(clave)) return s.seccion;
  }
  return "Despensa";
}

// Deterministic PRNG so the same seed yields the same menu.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Build a 7-day menu (lunch + dinner) within a weekly budget, balancing
 * categories and never repeating a recipe. Cost estimates scale to the
 * requested number of diners.
 */
export function generateWeeklyMenu(
  recipes: RecipeInput[],
  opciones: {
    presupuestoSemanal: number;
    comensales: number;
    seed?: number;
    preferencias?: PreferenciasDieta;
    nutricionPorSlug?: Record<string, { proteinas_g?: number }>;
    /** Exclude recipes whose total time exceeds this (minutes). */
    tiempoMaxMin?: number;
    /** Which meals to plan. Defaults to lunch + dinner. */
    momentos?: ("comida" | "cena")[];
  }
): MenuSemanal {
  const {
    presupuestoSemanal,
    comensales,
    seed = 42,
    preferencias,
    nutricionPorSlug,
    tiempoMaxMin,
    momentos = ["comida", "cena"],
  } = opciones;
  const rand = mulberry32(seed);
  const avisos: string[] = [];

  const totalPlatos = DIAS.length * momentos.length;

  const candidates = recipes
    .filter((r) => r.comensales > 0 && r.ingredientes.length > 0)
    .filter((r) => !tiempoMaxMin || !r.tiempo_total_min || r.tiempo_total_min <= tiempoMaxMin)
    .filter(
      (r) =>
        !preferencias ||
        cumplePreferencias(r.ingredientes, nutricionPorSlug?.[r.slug], preferencias)
    )
    .map((r) => {
      const c = estimateCoste(r.ingredientes);
      if (!c) return null;
      const factor = comensales / r.comensales;
      return { ...r, coste: Math.round(c.costeTotal * factor * 100) / 100 };
    })
    .filter((r): r is RecipeInput & { coste: number } => r !== null);

  if (candidates.length < totalPlatos) {
    avisos.push(`Catálogo insuficiente para un menú de ${totalPlatos} platos con coste estimable.`);
    return { menu: [], lista: [], costeEstimado: 0, costePorRacion: 0, avisos };
  }

  const shuffled = [...candidates].sort(() => rand() - 0.5);
  const menu: MenuSlot[] = [];
  const usados = new Set<string>();
  let gasto = 0;

  for (let dia = 0; dia < DIAS.length; dia++) {
    for (const momento of momentos) {
      const restantes = totalPlatos - menu.length;
      const porPlato = (presupuestoSemanal - gasto) / restantes;
      const previa = menu[menu.length - 1]?.categoria;

      const validos = shuffled
        .filter((r) => !usados.has(r.slug) && r.categoria !== previa && r.coste <= porPlato * 1.35)
        .sort((a, b) => Math.abs(a.coste - porPlato) - Math.abs(b.coste - porPlato));

      let elegido = validos[0];
      const alternativas = validos.slice(1, 3).map((r) => ({ slug: r.slug, titulo: r.titulo }));
      if (!elegido) {
        // Tight budget: cheapest unused recipe, any category.
        const baratos = shuffled
          .filter((r) => !usados.has(r.slug))
          .sort((a, b) => a.coste - b.coste);
        elegido = baratos[0];
        alternativas.push(...baratos.slice(1, 3).map((r) => ({ slug: r.slug, titulo: r.titulo })));
        if (elegido) {
          avisos.push(
            `Presupuesto ajustado: "${elegido.titulo}" (${elegido.coste.toFixed(2)} €) se sale de lo previsto para ${DIAS[dia]} ${momento}.`
          );
        }
      }
      if (!elegido) continue;

      usados.add(elegido.slug);
      gasto += elegido.coste;
      menu.push({
        dia: DIAS[dia],
        momento,
        slug: elegido.slug,
        titulo: elegido.titulo,
        categoria: elegido.categoria,
        coste: elegido.coste,
        costePorRacion: Math.round((elegido.coste / comensales) * 100) / 100,
        imagen: elegido.imagen,
        tiempo_total_min: elegido.tiempo_total_min,
        alternativas,
      });
    }
  }

  const { lista, coste } = buildListaCompra(
    menu.map((m) => ({ slug: m.slug, factor: comensales / (candidates.find((c) => c.slug === m.slug)?.comensales ?? comensales) })),
    recipes
  );

  return {
    menu,
    lista,
    costeEstimado: Math.round(coste * 100) / 100,
    costePorRacion: Math.round((coste / comensales) * 100) / 100,
    avisos,
  };
}

/** Aggregate the shopping list for the selected menu, scaled per diner. */
export function buildListaCompra(
  seleccion: { slug: string; factor: number }[],
  recipes: RecipeInput[]
): { lista: ItemCompra[]; coste: number } {
  const porClave = new Map<string, { ingrediente: string; gramos: number; coste: number }>();

  for (const sel of seleccion) {
    const receta = recipes.find((r) => r.slug === sel.slug);
    if (!receta) continue;
    for (const ing of receta.ingredientes) {
      const r = resuelveIngrediente(ing);
      if (!r || r.insignificante || r.gramos <= 0) continue;
      const gramos = r.gramos * sel.factor;
      const precio = PRECIOS_EUR_KG[r.clave] ?? PRECIO_DEFECTO;
      const previo = porClave.get(r.clave) ?? { ingrediente: r.clave, gramos: 0, coste: 0 };
      previo.gramos += gramos;
      previo.coste += (gramos / 1000) * precio;
      porClave.set(r.clave, previo);
    }
  }

  const lista = [...porClave.values()]
    .map((i) => ({
      ingrediente: i.ingrediente,
      gramos: Math.round(i.gramos),
      coste: Math.round(i.coste * 100) / 100,
      seccion: seccionCompra(i.ingrediente),
    }))
    .sort((a, b) => a.seccion.localeCompare(b.seccion) || b.coste - a.coste);

  return {
    lista,
    coste: lista.reduce((s, i) => s + i.coste, 0),
  };
}
