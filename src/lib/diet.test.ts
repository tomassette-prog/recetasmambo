import { describe, expect, it } from "vitest";
import { clasificaDieta, cumplePreferencias } from "./diet";

describe("clasificaDieta", () => {
  it("classifies meat, fish and dairy profiles", () => {
    expect(clasificaDieta(["250 g de harina", "3 huevos", "1 vaso de leche"])).toEqual({
      vegetariano: true,
      vegano: false,
      sinGluten: false,
      sinLactosa: false,
    });

    expect(clasificaDieta(["500 g de pechuga de pollo", "2 patatas"])).toEqual({
      vegetariano: false,
      vegano: false,
      sinGluten: true,
      sinLactosa: true,
    });

    expect(clasificaDieta(["300 g de merluza", "100 g de garbanzos"])).toEqual({
      vegetariano: false,
      vegano: false,
      sinGluten: true,
      sinLactosa: true,
    });
  });

  it("classifies a vegan and gluten-free dish", () => {
    expect(clasificaDieta(["200 g de arroz", "100 g de aceite de oliva", "1 cebolla"])).toEqual({
      vegetariano: true,
      vegano: true,
      sinGluten: true,
      sinLactosa: true,
    });
  });

  it("matches accent-insensitively (albóndigas counts as meat)", () => {
    expect(clasificaDieta(["250 g de albóndigas", "salsa de tomate"]).vegetariano).toBe(false);
    expect(clasificaDieta(["200 g de queso de cabra"]).sinLactosa).toBe(false);
    expect(clasificaDieta(["2 rebanadas de pan"]).sinGluten).toBe(false);
  });

  it("keeps gluten-free flours out of the gluten rule", () => {
    expect(clasificaDieta(["200 g de harina de maíz"]).sinGluten).toBe(true);
  });
});

describe("cumplePreferencias", () => {
  const recetaPollo = ["500 g de pollo", "200 g de arroz"];
  const recetaVerdura = ["200 g de garbanzos", "1 calabaza", "1 cebolla"];

  it("filters by diet and protein threshold", () => {
    expect(cumplePreferencias(recetaPollo, { proteinas_g: 25 }, { vegetariano: true })).toBe(false);
    expect(cumplePreferencias(recetaVerdura, { proteinas_g: 9 }, { vegetariano: true })).toBe(true);
    expect(cumplePreferencias(recetaPollo, { proteinas_g: 25 }, { proteinasMinimas: 20 })).toBe(true);
    expect(cumplePreferencias(recetaVerdura, { proteinas_g: 9 }, { proteinasMinimas: 20 })).toBe(false);
  });

  it("honours ingredient exclusions like 'cilantro te sabe a jabón'", () => {
    expect(
      cumplePreferencias(["1 manojo de cilantro", "250 g de arroz"], undefined, {
        excluir: ["cilantro"],
      })
    ).toBe(false);
    expect(
      cumplePreferencias(["250 g de arroz", "1 cebolla"], undefined, { excluir: ["cilantro"] })
    ).toBe(true);
  });
});
