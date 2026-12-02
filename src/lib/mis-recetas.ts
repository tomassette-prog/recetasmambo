// Client-side storage for user-created recipes ("Mis recetas").
// v1 lives in the visitor's browser (localStorage) plus JSON export; the
// sync layer to cloud storage plugs in here later (Upstash), same pattern
// as the ratings.

import type { Recipe } from "./types";

const KEY = "mambo-mis-recetas";
const EVENTO = "mis-recetas-changed";

function notify() {
  try {
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    /* SSR */
  }
}

/** Stable snapshot string for useSyncExternalStore (empty on the server). */
export function getMisRecetasSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function subscribeMisRecetas(callback: () => void): () => void {
  window.addEventListener(EVENTO, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENTO, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getMisRecetas(): Recipe[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Recipe[]) : [];
  } catch {
    return [];
  }
}

export function saveMiReceta(recipe: Recipe): void {
  const all = getMisRecetas().filter((r) => r.slug !== recipe.slug);
  all.unshift(recipe);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
    notify();
  } catch {
    /* storage full or unavailable */
  }
}

export function deleteMiReceta(slug: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(getMisRecetas().filter((r) => r.slug !== slug)));
    notify();
  } catch {
    /* ignore */
  }
}

export function getMiReceta(slug: string): Recipe | undefined {
  return getMisRecetas().find((r) => r.slug === slug);
}

export function slugFromTitulo(titulo: string): string {
  return (
    titulo
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `receta-${Date.now()}`
  );
}
