import { describe, expect, it } from "vitest";
import { parseLeadingQuantity, scaleIngredientLine } from "./servings";

describe("parseLeadingQuantity", () => {
  it("parses integers, decimals, fractions, mixed numbers and ranges", () => {
    expect(parseLeadingQuantity("250 g de chocolate fondant")).toMatchObject({
      from: { value: 250, style: "integer" },
      rest: " g de chocolate fondant",
    });
    expect(parseLeadingQuantity("1,5 litros de agua")).toMatchObject({ from: { value: 1.5 } });
    expect(parseLeadingQuantity("1/2 cucharadita de sal")).toMatchObject({
      from: { value: 0.5, style: "fraction" },
    });
    expect(parseLeadingQuantity("1 1/2 cucharadas de maicena")).toMatchObject({
      from: { value: 1.5, style: "mixed" },
    });
    expect(parseLeadingQuantity("6-8 lonchas de jamón")).toMatchObject({
      from: { value: 6 },
      to: { value: 8 },
    });
    expect(parseLeadingQuantity("2 a 3 dientes de ajo")).toMatchObject({
      from: { value: 2 },
      to: { value: 3 },
    });
  });

  it("reads dot groups as thousands, not decimals", () => {
    expect(parseLeadingQuantity("1.200 g de tomates")?.from.value).toBe(1200);
    expect(parseLeadingQuantity("0.25 g de azafrán")?.from.value).toBe(0.25);
  });

  it("never invents quantities for word numbers or 'al gusto' lines", () => {
    expect(parseLeadingQuantity("una cebolla")).toBeNull();
    expect(parseLeadingQuantity("orégano (al gusto)")).toBeNull();
    expect(parseLeadingQuantity("sal al gusto.")).toBeNull();
    expect(parseLeadingQuantity("queso cremoso.")).toBeNull();
    expect(parseLeadingQuantity("-Para el relleno:")).toBeNull();
  });
});

describe("scaleIngredientLine", () => {
  it("returns the line verbatim for factor 1", () => {
    expect(scaleIngredientLine("1.200 g de tomates", 1)).toBe("1.200 g de tomates");
    expect(scaleIngredientLine("una cebolla", 1)).toBe("una cebolla");
  });

  it("scales integer quantities and keeps the rest verbatim", () => {
    expect(scaleIngredientLine("4 huevos", 1.5)).toBe("6 huevos");
    expect(scaleIngredientLine("250 g de chocolate fondant", 1.5)).toBe("375 g de chocolate fondant");
  });

  it("scales decimal quantities written with Spanish comma", () => {
    expect(scaleIngredientLine("1,5 litros de agua", 2)).toBe("3 litros de agua");
    expect(scaleIngredientLine("1,5 g de cúrcuma en polvo", 2)).toBe("3 g de cúrcuma en polvo");
  });

  it("scales dot-grouped thousands", () => {
    expect(scaleIngredientLine("1.200 g de tomates", 1.5)).toBe("1800 g de tomates");
  });

  it("keeps fractions readable", () => {
    expect(scaleIngredientLine("1/2 kg de pan", 2)).toBe("1 kg de pan");
    expect(scaleIngredientLine("1/2 cucharadita de sal", 1.5)).toBe("3/4 cucharadita de sal");
    expect(scaleIngredientLine("1 1/2 cucharadas de postre de maicena", 2)).toBe(
      "3 cucharadas de postre de maicena"
    );
    expect(scaleIngredientLine("1 1/2 cucharadas de postre de maicena", 1.5)).toBe(
      "2 1/4 cucharadas de postre de maicena"
    );
    expect(scaleIngredientLine("½ cucharadita de pimienta", 2)).toBe("1 cucharadita de pimienta");
    expect(scaleIngredientLine("½ cebolla, en juliana", 1.5)).toBe("3/4 cebolla, en juliana");
  });

  it("scales both ends of a range and keeps whole-number ranges whole", () => {
    expect(scaleIngredientLine("2-3 dientes de ajo laminados", 1.5)).toBe(
      "3-5 dientes de ajo laminados"
    );
    expect(scaleIngredientLine("400-700 g merluza.", 2)).toBe("800-1400 g merluza.");
    expect(scaleIngredientLine("8-10 orejones", 1.25)).toBe("10-13 orejones");
  });

  it("rounds large scaled quantities to sensible precision", () => {
    // 200 g × 1.333 = 266.6 g -> whole grams at this magnitude
    expect(scaleIngredientLine("200 g de azúcar", 1.333)).toBe("267 g de azúcar");
    // 50 g × 4/3 = 66.67 g -> one decimal below 100 g
    expect(scaleIngredientLine("50 g de pasas de Corinto", 4 / 3)).toBe(
      "66,7 g de pasas de Corinto"
    );
  });

  it("keeps the bullet prefix of list-like lines", () => {
    expect(scaleIngredientLine("-100 g nata", 2)).toBe("-200 g nata");
  });

  it("leaves unparseable lines unchanged", () => {
    expect(scaleIngredientLine("una cebolla", 2)).toBe("una cebolla");
    expect(scaleIngredientLine("orégano (al gusto)", 2)).toBe("orégano (al gusto)");
    expect(scaleIngredientLine("sal al gusto.", 2)).toBe("sal al gusto.");
    expect(scaleIngredientLine("jamón york picado (cantidad a gusto)", 2)).toBe(
      "jamón york picado (cantidad a gusto)"
    );
  });

  it("keeps lines with out-of-range fractions verbatim instead of half-scaling", () => {
    expect(scaleIngredientLine("3/16 cucharadita de sal", 1.5)).toBe("3/16 cucharadita de sal");
    expect(scaleIngredientLine("2 1/13 tazas de leche", 2)).toBe("2 1/13 tazas de leche");
  });

  it("never renders scaled quantities as 0 when scaling down", () => {
    expect(scaleIngredientLine("1/4 cucharadita de sal", 1 / 20)).toBe("0,01 cucharadita de sal");
    expect(scaleIngredientLine("1-2 pellizcos de pimienta molida", 1 / 6)).toBe(
      "0,17-0,33 pellizcos de pimienta molida"
    );
    expect(scaleIngredientLine("2-3 dientes de ajo laminados", 1 / 6)).toBe(
      "0,33-0,5 dientes de ajo laminados"
    );
  });

  it("falls back to decimals when an integer range end would drop below the start", () => {
    expect(scaleIngredientLine("31-34 g de arroz", 0.1)).toBe("3,1-3,4 g de arroz");
  });
});
