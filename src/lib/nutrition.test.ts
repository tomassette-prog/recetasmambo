import { describe, expect, it } from "vitest";
import { estimateNutrition } from "./nutrition";
import { convertScrapedRecipe } from "./convert";

describe("estimateNutrition", () => {
  it("sums grams and counted pieces per serving", () => {
    const n = estimateNutrition(["250 g de azúcar", "3 huevos"], 4)!;
    // azúcar 250 g = 1000 kcal; 3 huevos = 3×50 g = 214.5 kcal → 1214.5 / 4
    expect(n.kcal).toBe(304);
    expect(n.proteinas_g).toBeCloseTo(4.7, 1);
    expect(n.grasas_g).toBeCloseTo(3.6, 1);
    expect(n.carbohidratos_g).toBeCloseTo(62.8, 1);
    expect(n.estimada).toBe(true);
  });

  it("understands plural units", () => {
    const n = estimateNutrition(["2 cucharadas de aceite de oliva"], 1)!;
    expect(n.kcal).toBe(265); // 2×15 g = 30 g of oil
    expect(n.grasas_g).toBe(30);
  });

  it("does not confuse unit letters with words ('3 limones' is not 3 litres)", () => {
    const n = estimateNutrition(["3 limones"], 1)!;
    expect(n.kcal).toBe(52); // 3×60 g ≈ 180 g of lemon, not 3000 ml
  });

  it("does not invent grams for counted wording ('8 tiras de piel de limón')", () => {
    const withTiras = estimateNutrition(
      ["8 - 10 tiras de piel de limón", "250 g de harina"],
      8
    )!;
    // Only the flour counts: 250 g = 910 kcal → 114 per serving
    expect(withTiras.kcal).toBe(114);
  });

  it("prefers the explicit weight over the leading count", () => {
    const n = estimateNutrition(["1 cola de merluza de aproximadamente 700 g"], 4)!;
    // 700 g of hake, not "1 piece" guessed from the leading number
    expect(n.kcal).toBe(140); // 700 g × 80 kcal / 4
  });

  it("refuses absurd per-serving totals (bad source shapes)", () => {
    const duplicated = [
      "680 g de harina",
      "680 g de harina",
      "270 g de huevos",
      "270 g de huevos",
      "150 g de mantequilla",
      "150 g de mantequilla",
    ];
    expect(estimateNutrition(duplicated, 1)).toBeUndefined();
  });

  it("returns undefined when coverage is too thin to be meaningful", () => {
    expect(estimateNutrition(["esencia de flor de azahar"], 4)).toBeUndefined();
    expect(estimateNutrition([], 4)).toBeUndefined();
    // More unknown than known ingredients → refuse the estimate
    expect(
      estimateNutrition(["250 g de harina", "misterio", "otro misterio"], 4)
    ).toBeUndefined();
  });

  it("counts zero-calorie seasonings as covered but weightless", () => {
    const n = estimateNutrition(["250 g de azúcar", "1 pellizco de sal"], 4)!;
    expect(n.kcal).toBe(250); // only the sugar
  });
});

describe("nutrition source precedence (convertScrapedRecipe)", () => {
  it("source nutrition always wins and keeps its unflagged state", () => {
    const out = convertScrapedRecipe({
      title: "Bizcocho de naranja",
      ingredients: ["250 g de azúcar", "3 huevos"],
      servings: "4 raciones",
      instructions: ["Mezclar."],
      nutrition: { kcal: 399, proteinas_g: 6.5, grasas_g: 15.8, carbohidratos_g: 59.5 },
    });
    expect(out.nutricion).toEqual({
      kcal: 399,
      proteinas_g: 6.5,
      grasas_g: 15.8,
      carbohidratos_g: 59.5,
    });
  });

  it("falls back to a flagged estimate when the source publishes none", () => {
    const out = convertScrapedRecipe({
      title: "Bizcocho de naranja",
      ingredients: ["250 g de azúcar", "3 huevos"],
      servings: "4 raciones",
      instructions: ["Mezclar."],
    });
    expect(out.nutricion?.estimada).toBe(true);
    expect(out.nutricion?.kcal).toBe(304);
  });
});
