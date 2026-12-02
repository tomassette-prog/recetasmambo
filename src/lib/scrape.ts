/* eslint-disable @typescript-eslint/no-explicit-any -- JSON-LD scraped from arbitrary external pages is inherently untyped */
import type { NutricionRacion } from "./types";

export type ScrapedRecipe = {
  title: string;
  ingredients: string[];
  servings?: string;
  time?: string;
  instructions: string[];
  /** Real source image URL (JSON-LD recipe.image), when the source publishes one. */
  image?: string;
  /** True when the source hides the steps behind a login/subscription wall. */
  stepsGated?: boolean;
  /** Per-serving nutrition from the source's JSON-LD, when published. */
  nutrition?: NutricionRacion;
};

/** Parse "399 kcal" / "6,5 g" style quantities; undefined when absent. */
function numFrom(value: unknown): number | undefined {
  const n = parseFloat(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : undefined;
}

function extractJsonLdBlocks(html: string): string[] {
  const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    blocks.push(match[1]);
  }

  return blocks;
}

function parseJsonLdRecipe(html: string): ScrapedRecipe | null {
  const blocks = extractJsonLdBlocks(html);

  for (const raw of blocks) {
    try {
      const parsed = JSON.parse(raw);
      const nodes: any[] = Array.isArray(parsed) ? parsed : [parsed];

      for (const node of nodes) {
        const graph: any[] = node?.["@graph"] ?? [];
        const candidates = [node, ...graph];

        const recipe = candidates.find(
          (c: any) =>
            c?.["@type"] === "Recipe" ||
            (Array.isArray(c?.["@type"]) && c["@type"].includes("Recipe"))
        );

        if (!recipe) continue;

        const title: string = recipe.name ?? "";
        const time: string | undefined =
          recipe.totalTime ?? recipe.cookTime ?? undefined;

        const servings: string | undefined = recipe.recipeYield
          ? Array.isArray(recipe.recipeYield)
            ? recipe.recipeYield[0]
            : String(recipe.recipeYield)
          : undefined;

        const ingredients: string[] = Array.isArray(recipe.recipeIngredient)
          ? recipe.recipeIngredient.map((i: any) => String(i))
          : [];

        const instructions: string[] = Array.isArray(recipe.recipeInstructions)
          ? recipe.recipeInstructions
              .map((i: any) => {
                if (typeof i === "string") return i;
                if (i?.["@type"] === "HowToStep")
                  return String(i.text ?? i.name ?? "");
                if (i?.itemListElement) {
                  return (i.itemListElement as any[])
                    .map((s: any) => String(s?.text ?? s?.name ?? ""))
                    .filter(Boolean)
                    .join("\n");
                }
                return "";
              })
              .map((s: string) => s.trim())
              .filter(Boolean)
          : [];

        const imageRaw: any = Array.isArray(recipe.image)
          ? recipe.image[0]
          : recipe.image;
        const image: string | undefined =
          typeof imageRaw === "string"
            ? imageRaw
            : typeof imageRaw?.url === "string"
              ? imageRaw.url
              : undefined;

        const nutritionRaw: any = recipe.nutrition;
        const nutrition: NutricionRacion | undefined = nutritionRaw
          ? {
              kcal: numFrom(nutritionRaw.calories),
              proteinas_g: numFrom(nutritionRaw.proteinContent),
              grasas_g: numFrom(nutritionRaw.fatContent),
              carbohidratos_g: numFrom(nutritionRaw.carbohydrateContent),
            }
          : undefined;
        const hasNutrition = Object.values(nutrition ?? {}).some((v) => v !== undefined);

        return {
          title,
          ingredients,
          servings,
          time,
          instructions,
          image,
          ...(hasNutrition ? { nutrition } : {}),
        };
      }
    } catch {
      // ignore malformed blocks
    }
  }

  return null;
}

function between(html: string, startRe: RegExp, endRe: RegExp): string | null {
  const s = startRe.exec(html);
  if (!s) return null;
  const rest = html.slice(s.index);
  const e = endRe.exec(rest);
  return e ? rest.slice(0, e.index + e[0].length) : rest;
}

function extractListItems(section: string): string[] {
  const items: string[] = [];
  const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m: RegExpExecArray | null;

  while ((m = liRe.exec(section)) !== null) {
    const text = m[1]
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (text) items.push(text);
  }

  return items;
}

function extractH1(html: string): string {
  const m = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  return m
    ? m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
    : "";
}

// Section markers shared by ingredient and instruction extraction. Besides
// "preparación", cut at difficulty/nutrition/notes headings: sources like
// Cookidoo never publish a preparation section, and without an end marker the
// slice would swallow the whole page (footer lists included).
const FIN_INGREDIENTES =
  /preparaci[oó]n|instructions|pasos|steps|dificultad|difficulty|nutrici|nutrition|notas|notes|recetas relacionadas/i;
const FIN_INSTRUCCIONES = /notas|notes|recetas relacionadas/i;

// Cookidoo-style alternative ingredients ("100 g de mantequilla" as a
// substitute for oil) live in dedicated spans and are dropped by JSON-LD.
// Render them inline as "(o ...)" before stripping tags.
const SPAN_ALTERNATIVA =
  /<(?:span|div)[^>]*class=["'][^"']*alternative[^"']*["'][^>]*>([\s\S]*?)<\/(?:span|div)>/gi;

// Scripts, styles and head metadata never hold recipe lists, but they do hold
// false section anchors ("recipeInstructions" JSON-LD keys, "en 5 pasos" meta
// text). Extract list content from the body only.
function contenidoHtml(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/^[\s\S]*?<body[^>]*>/i, " ");
}

// Heading whose text contains the section name, tolerating inline tags
// (<h2><span>Ingredientes</span></h2>) but never crossing the heading close.
const headingRe = (palabras: string) =>
  new RegExp(`<h[1-6][^>]*>(?:(?!<\\/h[1-6]>)[\\s\\S]){0,300}?(?:${palabras})`, "i");

export function extractHtmlIngredients(html: string, allowTextFallback = false): string[] {
  // Prefer the section anchor/heading: the first "ingredientes" text in the
  // page is often a nav link (e.g. Cookidoo's scrollspy menu) and cutting
  // there yields an empty or junk slice. The naive text match is only safe
  // when there is no JSON-LD to protect (legacy fallback path).
  const content = contenidoHtml(html);
  const candidates = [
    between(content, /id=["'][^"']*ingredient[^"']*["']/i, FIN_INGREDIENTES),
    between(content, headingRe("ingredientes|ingredients"), FIN_INGREDIENTES),
  ];
  if (allowTextFallback) {
    candidates.push(between(content, /ingredientes|ingredients/i, FIN_INGREDIENTES));
  }

  for (const section of candidates) {
    if (!section) continue;
    const items = extractListItems(section.replace(SPAN_ALTERNATIVA, (_m, alt: string) => ` (o ${alt.trim()})`));
    if (items.length > 0) return items;
  }

  return [];
}

function extractHtmlInstructions(html: string, allowTextFallback = false): string[] {
  const content = contenidoHtml(html);
  const candidates = [
    between(content, /id=["'][^"']*(?:prepar|instruction|step)[^"']*["']/i, FIN_INSTRUCCIONES),
    between(content, headingRe("preparaci[oó]n|instructions|pasos|steps"), FIN_INSTRUCCIONES),
  ];
  if (allowTextFallback) {
    candidates.push(
      between(content, /preparaci[oó]n|instructions|pasos|steps/i, FIN_INSTRUCCIONES)
    );
  }

  for (const section of candidates) {
    if (!section) continue;
    const items = extractListItems(section);
    if (items.length > 0) return items;
  }

  return [];
}

function normalizeForCompare(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** True when both items refer to the same ingredient (one contains the other). */
function sameIngredient(a: string, b: string): boolean {
  const na = normalizeForCompare(a);
  const nb = normalizeForCompare(b);
  return na === nb || na.includes(nb) || nb.includes(na);
}

/**
 * Merge two ingredient lists for the same recipe (JSON-LD and rendered HTML).
 * JSON-LD is the base order; secondary items that match an existing ingredient
 * replace it with the richer (longer) form, and new ones are inserted in their
 * source position. Sources like Cookidoo publish truncated names in JSON-LD
 * ("1 naranja de zumo") and omit items entirely ("100 g de mantequilla").
 */
export function mergeIngredients(primary: string[], secondary: string[]): string[] {
  const result = primary
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  let insertAt = 0;

  for (const raw of secondary) {
    const item = raw.replace(/\s+/g, " ").trim();
    if (!item) continue;

    // Exact (normalized) match: same ingredient, keep the primary form.
    const normalized = normalizeForCompare(item);
    const exactIdx = result.findIndex((p) => normalizeForCompare(p) === normalized);
    if (exactIdx >= 0) {
      insertAt = exactIdx + 1;
      continue;
    }

    // Containment fallback only when the secondary form is RICHER (longer):
    // e.g. JSON-LD "250 g de azúcar" vs HTML "250 g de azúcar (y un poco más…)".
    // Pick the longest candidate so "250 g de harina" cannot overwrite
    // "250 g de harina integral" and duplicate it.
    let best = -1;
    for (let i = 0; i < result.length; i++) {
      if (sameIngredient(result[i], item) && (best < 0 || result[i].length > result[best].length)) {
        best = i;
      }
    }

    if (best >= 0 && item.length > result[best].length) {
      result[best] = item;
      insertAt = best + 1;
    } else {
      result.splice(insertAt, 0, item);
      insertAt += 1;
    }
  }

  return result;
}

const MURO_REGISTRO =
  /reg[ií]strate|prueba gratuita|inicia sesi[oó]n|s[oó]lo para (?:miembros|suscriptores)|suscr[ií]bete/i;

/** Pure HTML → ScrapedRecipe pipeline (shared by scrapeRecipe and tests). */
export function parseRecipeHtml(html: string): ScrapedRecipe {
  const jsonLd = parseJsonLdRecipe(html);
  // Without JSON-LD there is nothing to protect, so the naive text cut (the
  // historical fallback) is allowed. With JSON-LD, only anchored/heading
  // sections may enrich it — never nav lists found by a loose text match.
  const allowTextFallback = !jsonLd;
  const htmlIngredients = extractHtmlIngredients(html, allowTextFallback);
  const htmlInstructions = extractHtmlInstructions(html, allowTextFallback);

  const instructions = jsonLd?.instructions?.length ? jsonLd.instructions : htmlInstructions;
  const ingredients = jsonLd
    ? mergeIngredients(jsonLd.ingredients, htmlIngredients)
    : htmlIngredients;

  return {
    title: jsonLd?.title || extractH1(html),
    ingredients,
    servings: jsonLd?.servings,
    time: jsonLd?.time,
    instructions,
    image: jsonLd?.image,
    nutrition: jsonLd?.nutrition,
    stepsGated: instructions.length === 0 && MURO_REGISTRO.test(html),
  };
}

export async function scrapeRecipe(url: string): Promise<ScrapedRecipe> {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });

  if (!res.ok) {
    throw new Error(`No se pudo obtener la URL: ${res.status}`);
  }

  const html = await res.text();
  return parseRecipeHtml(html);
}
