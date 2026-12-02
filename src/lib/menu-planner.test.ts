import { describe, expect, it } from "vitest";
import {
  buildListaCompra,
  estimateCoste,
  generateWeeklyMenu,
  type RecipeInput,
} from "./menu-planner";

function syntheticRecipes(n: number): RecipeInput[] {
  const cats = ["carnes", "pescados", "verduras", "legumbres", "postres"];
  return Array.from({ length: n }, (_, i) => ({
    slug: `receta-${i}`,
    titulo: `Receta ${i}`,
    categoria: cats[i % cats.length],
    ingredientes: ["250 g de harina", "3 huevos", "100 g de azúcar"],
    comensales: 4,
    imagen: `/images/own/receta-${i}.jpg`,
    tiempo_total_min: (i % 3) * 30,
  }));
}

describe("estimateCoste", () => {
  it("computes cost from the price table", () => {
    // 250 g azúcar (1.4 €/kg) + 3 huevos = 150 g (2.2 €/kg)
    const c = estimateCoste(["250 g de azúcar", "3 huevos"])!;
    expect(c.costeTotal).toBeCloseTo(0.68, 2);
    expect(c.conTabla).toBe(2);
    expect(c.conDefecto).toBe(0);
  });

  it("uses the rough fallback for unpriced foods and counts it", () => {
    const c = estimateCoste(["200 g de azúcar", "100 g de naranja confitada"])!;
    expect(c.conDefecto).toBe(1);
    expect(c.costeTotal).toBeGreaterThan(0);
  });

  it("returns undefined when nothing is quantifiable", () => {
    expect(estimateCoste(["al gusto", "esencia de flor de azahar"])).toBeUndefined();
  });
});

describe("generateWeeklyMenu", () => {
  it("fills 14 unique slots within budget and without consecutive categories", () => {
    const recipes = syntheticRecipes(20);
    const m = generateWeeklyMenu(recipes, { presupuestoSemanal: 60, comensales: 4, seed: 7 });

    expect(m.menu).toHaveLength(14);
    expect(new Set(m.menu.map((s) => s.slug)).size).toBe(14);
    expect(m.costeEstimado).toBeLessThanOrEqual(60);
    expect(m.avisos).toHaveLength(0);

    for (let i = 1; i < m.menu.length; i++) {
      expect(m.menu[i].categoria).not.toBe(m.menu[i - 1].categoria);
    }
    expect(m.lista.length).toBeGreaterThan(0);
  });

  it("is deterministic for the same seed", () => {
    const recipes = syntheticRecipes(20);
    const a = generateWeeklyMenu(recipes, { presupuestoSemanal: 60, comensales: 4, seed: 3 });
    const b = generateWeeklyMenu(recipes, { presupuestoSemanal: 60, comensales: 4, seed: 3 });
    expect(a.menu.map((s) => s.slug)).toEqual(b.menu.map((s) => s.slug));
  });

  it("warns instead of silently breaking a tight budget", () => {
    const recipes = syntheticRecipes(20);
    const m = generateWeeklyMenu(recipes, { presupuestoSemanal: 1, comensales: 4, seed: 1 });
    expect(m.avisos.length).toBeGreaterThan(0);
  });

  it("recommends real recipes with image, time, per-serving cost and alternatives", () => {
    const recipes = syntheticRecipes(20);
    const m = generateWeeklyMenu(recipes, { presupuestoSemanal: 60, comensales: 4, seed: 7 });

    for (const slot of m.menu) {
      expect(slot.imagen).toContain("/images/");
      expect(slot.costePorRacion).toBeCloseTo(slot.coste / 4, 1);
      expect(slot.alternativas.length).toBeGreaterThan(0);
      expect(slot.alternativas.map((a) => a.slug)).not.toContain(slot.slug);
    }
    expect(m.costePorRacion).toBeCloseTo(m.costeEstimado / 4, 1);
  });

  it("excludes recipes over the time limit", () => {
    const recipes = syntheticRecipes(20);
    const lentos = new Set(recipes.filter((r) => (r.tiempo_total_min ?? 0) > 30).map((r) => r.slug));
    const m = generateWeeklyMenu(recipes, {
      presupuestoSemanal: 60,
      comensales: 4,
      seed: 7,
      tiempoMaxMin: 30,
    });
    expect(m.menu).toHaveLength(14);
    for (const slot of m.menu) {
      expect(lentos.has(slot.slug)).toBe(false);
    }
  });

  it("plans only dinners when momentos is ['cena']", () => {
    const recipes = syntheticRecipes(20);
    const m = generateWeeklyMenu(recipes, {
      presupuestoSemanal: 30,
      comensales: 4,
      seed: 7,
      momentos: ["cena"],
    });
    expect(m.menu).toHaveLength(7);
    expect(m.menu.every((s) => s.momento === "cena")).toBe(true);
  });
});

describe("buildListaCompra", () => {
  it("aggregates and scales ingredients across recipes", () => {
    const recipes = syntheticRecipes(2);
    const { lista } = buildListaCompra(
      [
        { slug: "receta-0", factor: 1 },
        { slug: "receta-1", factor: 1 },
      ],
      recipes
    );
    // Both recipes share 250 g harina → 500 g aggregated
    const harina = lista.find((i) => i.ingrediente === "harina")!;
    expect(harina.gramos).toBe(500);
    expect(harina.seccion).toBe("Panadería y cereales");
  });
});
