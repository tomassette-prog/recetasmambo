// Dietary preferences and allergen exclusions for the menu planner.
// Classification is driven by the shared ingredient resolver (canonical food
// keys), so it follows the same parsing rules as nutrition and cost.

import { resuelveIngrediente } from "./nutrition";

export type PreferenciasDieta = {
  vegetariano?: boolean;
  vegano?: boolean;
  sinGluten?: boolean;
  sinLactosa?: boolean;
  /** Per-serving protein threshold (g) using the recipe's nutrition data. */
  proteinasMinimas?: number;
  /** Food names (or canonical keys) the user never wants to see. */
  excluir?: string[];
};

export type EtiquetasDieta = {
  vegetariano: boolean;
  vegano: boolean;
  sinGluten: boolean;
  sinLactosa: boolean;
};

const CARNE =
  /pollo|ternera|cerdo|cordero|carne|jamon|chorizo|chistorra|morcilla|salchich|bacon|lomo|costilla|pavo|albondig|jam[oó]n|cerdo|entrecot|ternera/i;
const PESCADO =
  /merluza|salmon|atun|bacalao|gamba|langostino|calamar|pulpo|mejillon|almeja|sardina|surimi|anchoa|pescado|marisco|bonito|lubina|besugo|rodaballo|rape|gamba/i;
const HUEVO = /huevo|yema|clara/i;
const LACTEO =
  /leche|mantequilla|nata|yogur|queso|requeson|margarina|nata|leche condensada|leche evaporada/i;
const GLUTEN =
  /harina|pan|pasta|espagueti|macarrones|cuscus|galleta|avena|pan rallado|bollo|hojaldre|tarta|bizcocho/i;
// Gluten-free flours must not trigger the gluten rule.
const SIN_GLUTEN_OK = /harina de maiz|harina de arroz|harina de almendra|maicena|fecula/i;

function etiquetasPara(clave: string): {
  carne: boolean;
  pescado: boolean;
  huevo: boolean;
  lacteo: boolean;
  gluten: boolean;
} {
  // Accent-free matching: canonical keys keep accents ("albóndigas").
  const k = clave
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return {
    carne: CARNE.test(k),
    pescado: PESCADO.test(k),
    huevo: HUEVO.test(k),
    lacteo: LACTEO.test(k),
    gluten: GLUTEN.test(k) && !SIN_GLUTEN_OK.test(k),
  };
}

/** Classify one recipe's dietary profile from its ingredient lines. */
export function clasificaDieta(ingredientes: string[]): EtiquetasDieta {
  let vegetariano = true;
  let vegano = true;
  let sinGluten = true;
  let sinLactosa = true;

  for (const ing of ingredientes) {
    const r = resuelveIngrediente(ing);
    // Unresolved lines are checked against the raw text — an unknown line is
    // never assumed to be free of allergens.
    const clave = r ? r.clave : ing;
    const t = etiquetasPara(clave);
    if (t.carne || t.pescado) {
      vegetariano = false;
      vegano = false;
    }
    if (t.huevo || t.lacteo) vegano = false;
    if (t.gluten) sinGluten = false;
    if (t.lacteo) sinLactosa = false;
  }

  return { vegetariano, vegano, sinGluten, sinLactosa };
}

/** True when the recipe satisfies every active preference. */
export function cumplePreferencias(
  ingredientes: string[],
  nutricion: { proteinas_g?: number } | undefined,
  pref: PreferenciasDieta
): boolean {
  const e = clasificaDieta(ingredientes);
  if (pref.vegano && !e.vegano) return false;
  if (pref.vegetariano && !e.vegetariano) return false;
  if (pref.sinGluten && !e.sinGluten) return false;
  if (pref.sinLactosa && !e.sinLactosa) return false;
  if (
    pref.proteinasMinimas !== undefined &&
    (nutricion?.proteinas_g ?? 0) < pref.proteinasMinimas
  ) {
    return false;
  }
  if (pref.excluir && pref.excluir.length > 0) {
    const texto = ingredientes
      .join(" ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
    for (const ex of pref.excluir) {
      const e2 = ex
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");
      if (e2 && texto.includes(e2)) return false;
    }
  }
  return true;
}
