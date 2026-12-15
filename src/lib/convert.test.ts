import { describe, expect, it } from "vitest";
import {
  cleanText,
  clasificarPaso,
  convertScrapedRecipe,
  convertStep,
  convertToMambo,
  etiquetaLugarPaso,
  fixMojibake,
  formatTiempo,
  generarDescripcion,
  parseDurationToMinutes,
  parseSpeed,
  parseStepTime,
  parseTemperature,
  rewriteToMambo,
  splitPastedSteps,
  sumarTiempos,
  normalizaMarcaRobot,
} from "./convert";
import { seedRecipes } from "./recipes-data";
import persistedJson from "../../data/recipes.json";
import type { Recipe } from "./types";

// Real broken examples from data/recipes.json ("Tarta brownie con crema de queso")
// before the engine rewrite, plus additional patterns.

describe("parseStepTime", () => {
  it("parses seconds as fractional minutes", () => {
    expect(parseStepTime("batimos a velocidad 4, durante 20 segundos").minutos).toBeCloseTo(
      20 / 60,
      2
    );
  });

  it("parses plain minutes and hours", () => {
    expect(parseStepTime("programamos 4 minutos").minutos).toBe(4);
    expect(parseStepTime("programamos 1 hora y 30 minutos").minutos).toBe(90);
    expect(parseStepTime("PT1H30M").minutos).toBe(90);
    expect(parseStepTime("media hora").minutos).toBe(30);
  });

  it("parses time ranges", () => {
    const r = parseStepTime("sofreímos 2-3 minutos");
    expect(r.minutos).toBe(2);
    expect(r.maxMinutos).toBe(3);

    const r2 = parseStepTime("dejamos entre 20 y 25 minutos");
    expect(r2.minutos).toBe(20);
    expect(r2.maxMinutos).toBe(25);
  });

  it("flags unquantified time instead of guessing", () => {
    expect(parseStepTime("dejamos unos minutos").sinParsear).toBe(true);
    expect(parseStepTime("reservamos").sinParsear).toBe(false);
  });

  it("does not confuse speeds or ingredients with time", () => {
    expect(parseStepTime("velocidad progresiva 5-7-9").minutos).toBeNull();
    expect(parseStepTime("1 sobre de levadura").minutos).toBeNull();
    expect(parseStepTime("180º").minutos).toBeNull();
  });

  it("parses ranges with «o» and digits glued to words (source typos)", () => {
    const r = parseStepTime("calentamos en el microondas durante 4 o 5 minutos");
    expect(r.minutos).toBe(4);
    expect(r.maxMinutos).toBe(5);
    expect(parseStepTime("Bate durante3 minutos, velocidad 3").minutos).toBe(3);
    expect(parseStepTime("En 3 segundas estará totalmente picada").minutos).toBeCloseTo(0.05, 2);
  });

  it("maps «un par de» as an approximate quantity with a note", () => {
    const r = parseStepTime("Dejamos reposar en la nevera un par de horas");
    expect(r.minutos).toBe(120);
    expect(r.aproximado).toBe(true);
    expect(r.nota).toContain("aproximado");
  });
});

describe("parseSpeed", () => {
  it("keeps progressive ramps as a progression", () => {
    const s = parseSpeed("rallamos 10 segundos, a velocidad progresiva 5-7-9");
    expect(s.progresiva).toEqual([5, 7, 9]);
    expect(s.velocidad).toBe(9);
  });

  it("parses single progressive ramps", () => {
    const s = parseSpeed("programamos 10 segundos, velocidad progresiva 5");
    expect(s.progresiva).toEqual([5]);
    expect(s.velocidad).toBe(5);
  });

  it("parses Thermomix half speeds and rounds to nearest integer", () => {
    const s = parseSpeed("montamos la nata a velocidad 3 1/2");
    expect(s.velocidad).toBe(4);
    expect(s.aproximada).toBe(true);

    const s2 = parseSpeed("mezclamos a velocidad 1/2");
    expect(s2.velocidad).toBe(1);
    expect(s2.aproximada).toBe(true);
  });

  it("maps special Thermomix speeds", () => {
    expect(parseSpeed("batimos a velocidad turbo").velocidad).toBe("Turbo");
    expect(parseSpeed("removemos a velocidad cuchara").velocidad).toBe(1);
    expect(parseSpeed("amasamos en modo espiga").velocidad).toBe(3);
  });

  it("treats bare dash ramps as progressive ramps, not as the first speed", () => {
    const s = parseSpeed("Pulverizar el azúcar 20 segundos a velocidad 5-7-9 progresiva.");
    expect(s.progresiva).toEqual([5, 7, 9]);
    expect(s.velocidad).toBe(9);

    const s2 = parseSpeed("Mezclar a velocidad 3-5-7.");
    expect(s2.progresiva).toEqual([3, 5, 7]);
    expect(s2.velocidad).toBe(7);

    const s3 = parseSpeed("programa 5 minutos, velocidad 6-7 progresivo.");
    expect(s3.progresiva).toEqual([6, 7]);
    expect(s3.velocidad).toBe(7);
  });

  it("rounds «velocidad N y medio» to the nearest integer and flags it", () => {
    const s = parseSpeed("Programamos velocidad 4 y medio y vamos vertiendo el aceite.");
    expect(s.velocidad).toBe(5);
    expect(s.aproximada).toBe(true);
  });

  it("maps «velocidad máxima» to the top of the shared scale, not «a máxima velocidad»", () => {
    const s = parseSpeed("rallamos a velocidad máxima durante unos segundos");
    expect(s.velocidad).toBe(10);
    expect(s.especial).toBe(true);
    // "a máxima velocidad" often refers to another appliance (microwave): do not guess
    expect(parseSpeed("calentar en el microondas 30 segundos a máxima velocidad").sinParsear).toBe(true);
  });

  it("re-reads its own rewritten forms keeping the special-speed flags", () => {
    expect(parseSpeed("Removemos la crema Cuchara MamboMix, velocidad 1, 5 minutos.").especial).toBe(true);
    expect(parseSpeed("Amasamos 3 minutos, Cuchara MamboMix, velocidad 3.").velocidad).toBe(3);
  });

  it("flags speeds it cannot understand instead of guessing", () => {
    expect(parseSpeed("batimos a velocidad media").sinParsear).toBe(true);
    expect(parseSpeed("sin velocidad").velocidad).toBe(0);
    expect(parseSpeed("sin mover las cuchillas").velocidad).toBe(0);
  });
});

describe("parseTemperature", () => {
  it("understands both º and ° degree signs", () => {
    expect(parseTemperature("batimos 4 minutos, temperatura 37º y velocidad 5").temperatura).toBe(37);
    expect(parseTemperature("programamos 5 minutos, 100º, velocidad 2").temperatura).toBe(100);
    expect(parseTemperature("precalentamos el horno a 180º").temperatura).toBe(180);
  });

  it("treats «sin temperatura» as no heat", () => {
    const t = parseTemperature("3 minutos, velocidad 5 y sin temperatura");
    expect(t.sinCalor).toBe(true);
    expect(t.temperatura).toBeNull();
  });

  it("does not read «a temperatura ambiente» as robot heat", () => {
    const t = parseTemperature("echamos la mantequilla a temperatura ambiente");
    expect(t.sinCalor).toBe(true);
    expect(t.temperatura).toBeNull();
  });

  it("maps Thermomix Varoma to 120 °C with a documented note", () => {
    const t = parseTemperature("programamos 15 minutos, temperatura Varoma, velocidad 1");
    expect(t.temperatura).toBe(120);
    expect(t.nota).toContain("Varoma");
  });

  it("flags temperatures outside the documented Mambo range", () => {
    expect(parseTemperature("programamos 200º").fueraDeRango).toBe(true);
  });
});

describe("cleanText / fixMojibake", () => {
  it("decodes double-encoded HTML entities", () => {
    expect(cleanText("la crema&amp;#8230;¡ya está")).toBe("la crema…¡ya está");
  });

  it("repairs UTF-8 read as Latin-1 (mojibake)", () => {
    expect(fixMojibake("DifÃ­cil")).toBe("Difícil");
    expect(cleanText("BuÃ±uelos de viento")).toBe("Buñuelos de viento");
    expect(cleanText("Dificultad: DifÃ­cil")).toBe("Dificultad: Difícil");
  });
});

describe("convertStep (before/after audit cases)", () => {
  it("«temperatura 37º» is 37 °C, not 100 °C (º vs ° bug)", () => {
    const p = convertStep(
      "Ponemos los huevos y el azúcar en el vaso y batimos 4 minutos, temperatura 37º y velocidad 5.",
      0
    );
    expect(p.temperatura_c).toBe(37);
    expect(p.velocidad).toBe(5);
    expect(p.tiempo_minutos).toBe(4);
    expect(p.accesorio).toBe("Cuchillas");
    expect(p.confianza).toBe("alta");
    expect(p.instruccion).toContain("jarra");
    expect(p.instruccion).not.toContain("vaso");
    expect(p.instruccion).toContain("37 °C");
  });

  it("«sin temperatura» means no heat at all", () => {
    const p = convertStep(
      "Una vez terminado ponemos otros 3 minutos, velocidad 5 y sin temperatura.",
      0
    );
    expect(p.temperatura_c).toBeNull();
    expect(p.potencia_calorifica).toBeNull();
    expect(p.velocidad).toBe(5);
    expect(p.tiempo_minutos).toBe(3);
    expect(p.notas_conversion?.join(" ")).toContain("Sin calor");
  });

  it("«20 segundos» is 20 s, not 10 minutes", () => {
    const p = convertStep(
      "Echamos la mantequilla a temperatura ambiente y batimos a velocidad 4, durante 20 segundos.",
      0
    );
    expect(p.tiempo_minutos).toBeCloseTo(20 / 60, 2);
    expect(p.temperatura_c).toBeNull(); // "temperatura ambiente" = the butter, not the robot
    expect(p.velocidad).toBe(4);
  });

  it("«velocidad progresiva 5-7-9» keeps the progression instead of speed 1", () => {
    const p = convertStep(
      "Rallamos el chocolate durante 10 segundos, a velocidad progresiva 5-7-9 y reservamos.",
      0
    );
    expect(p.velocidad_progresiva).toEqual([5, 7, 9]);
    expect(p.velocidad).toBe(9);
    expect(p.tiempo_minutos).toBeCloseTo(10 / 60, 2);
    expect(p.confianza).toBe("media");
    expect(p.instruccion).toContain("progresiva");
    expect(p.notas_conversion?.join(" ")).toContain("a mano");
  });

  it("oven preheat is an oven step with no robot heat", () => {
    const p = convertStep(
      "Para el bizcocho:Precalentamos el horno a 180º, engrasamos y enharinamos el molde con un poco de mantequilla. Reservamos.",
      0
    );
    expect(p.tipo_paso).toBe("horno");
    expect(p.temperatura_c).toBeNull();
    expect(p.velocidad).toBeNull();
    expect(p.tiempo_minutos).toBeNull();
    expect(p.notas_conversion?.join(" ")).toContain("Horno a 180 °C");
  });

  it("oven bakes keep their real time and stay out of the robot", () => {
    const p = convertStep(
      "Vertemos la masa en el molde y lo introducimos en el horno a la misma temperatura durante 40 minutos o hasta que al pincharlo el palito salga limpio.",
      0
    );
    expect(p.tipo_paso).toBe("horno");
    expect(p.tiempo_minutos).toBe(40);
    expect(p.temperatura_c).toBeNull();
    expect(p.notas_conversion?.join(" ")).toContain("misma temperatura");
  });

  it("«velocidad 3 1/2» is an approximation, flagged as media confidence", () => {
    const p = convertStep(
      "Luego montamos la nata, bien fría, a velocidad 3 1/2. Hay que mirar por el bocal hasta que veamos que esté montada y reservamos.",
      0
    );
    expect(p.velocidad).toBe(4);
    expect(p.confianza).toBe("media");
    expect(p.accesorio).toBe("Mariposa"); // manual: "Montar… gracias a su mariposa"
    expect(p.notas_conversion?.join(" ")).toContain("enteras");
    expect(p.instruccion).toContain("abertura de la tapa");
  });

  it("«velocidad cuchara» maps to Cuchara MamboMix, not to a numeric guess", () => {
    const p = convertStep("Removemos la crema a velocidad cuchara, 5 minutos, 90º.", 0);
    expect(p.velocidad).toBe(1);
    expect(p.accesorio).toBe("Cuchara MamboMix");
    expect(p.instruccion).toContain("Cuchara MamboMix, velocidad 1");
  });

  it("«giro a la izquierda» maps to Cuchara MamboMix (SlowMambo)", () => {
    const p = convertStep("Sofreímos 5 minutos, 120º, velocidad 2 y giro a la izquierda.", 0);
    expect(p.accesorio).toBe("Cuchara MamboMix");
    expect(p.instruccion).toContain("SlowMambo");
  });

  it("manual steps get no invented machine parameters", () => {
    const p = convertStep("Vertemos la masa en el molde que tenemos preparado.", 0);
    expect(p.tipo_paso).toBe("manual");
    expect(p.velocidad).toBeNull();
    expect(p.temperatura_c).toBeNull();
    expect(p.tiempo_minutos).toBeNull();
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("alta");
  });

  it("robot steps with missing parameters get guided notes, not flags", () => {
    const p = convertStep("Batimos la nata.", 0);
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.tiempo_minutos).toBeNull();
    expect(p.velocidad).toBeNull();
    expect(p.notas_conversion?.join(" ")).toContain("ajústala según el punto");
    expect(p.notas_conversion?.join(" ")).toContain("Sin tiempo fijo");
  });

  it("«sin tiempo» is an open-time run, not a missing parameter", () => {
    const p = convertStep(
      "Ponemos la Mariposa en las cuchillas y la montamos a velocidad 4, sin programar tiempo.",
      0
    );
    expect(p.velocidad).toBe(4);
    expect(p.tiempo_minutos).toBeNull();
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("Sin tiempo fijo");
  });

  it("«unos segundos hasta que…» is an open-time run guided by the point", () => {
    const p = convertStep("Trituramos a velocidad 2 unos segundos hasta que se integre bien.", 0);
    expect(p.velocidad).toBe(2);
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("Sin tiempo fijo");
  });

  it("«golpes de turbo» is the documented pulse usage, complete without a time", () => {
    const p = convertStep("Añadir la patata y las espinacas. Si están congeladas darle un golpe de turbo.", 0);
    expect(p.velocidad).toBe("Turbo");
    expect(p.accesorio).toBe("Cuchillas");
    expect(p.tiempo_minutos).toBeNull();
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("pulsaciones de Turbo");
  });

  it("«un par de horas» is a real (approximate) time, flagged as media", () => {
    const p = convertStep("Dejamos reposar en la nevera un par de horas.", 0);
    expect(p.tipo_paso).toBe("manual");
    expect(p.tiempo_minutos).toBe(120);
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("aproximado");
  });

  it("kitchen-prep contexts are manual steps, not robot steps without parameters", () => {
    const p = convertStep("Mientras, en un bol, batimos ligeramente los huevos.", 0);
    expect(p.tipo_paso).toBe("manual");
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("alta");

    const p2 = convertStep("Humedecemos un paño de cocina y lo extendemos sobre la mesa.", 0);
    expect(p2.tipo_paso).toBe("manual");
    expect(p2.sin_convertir).toBeFalsy();
  });

  it("«papel de horno» is not an oven step", () => {
    const p = convertStep("Forramos el molde con papel de horno y dejamos reposar la masa 10 minutos.", 0);
    expect(p.tipo_paso).toBe("manual");
    expect(p.tiempo_minutos).toBe(10);
    expect(p.sin_convertir).toBeFalsy();
    expect(p.notas_conversion?.join(" ")).not.toContain("Paso de horno");
  });

  it("«la misma velocidad» becomes a guided cross-reference to the previous step", () => {
    const p = convertStep(
      "Comprobar que los tomates no hayan soltado mucha agua. Si veis que está muy aguado alargar la cocción otros 5 minutos a la misma temperatura y velocidad.",
      0
    );
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("misma velocidad");
    expect(p.notas_conversion?.join(" ")).toContain("paso anterior");
  });

  it("«el tiempo indicado en el paquete» gets a specific guidance note", () => {
    const p = convertStep(
      "Agregamos la pasta y programamos el tiempo indicado en el paquete, 100 °C, Cuchara MamboMix, velocidad 1.",
      0
    );
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("media");
    expect(p.notas_conversion?.join(" ")).toContain("paquete");
    expect(p.notas_conversion?.join(" ")).toContain("envase");
  });

  it("standard equivalences survive re-conversion without floating caveats", () => {
    const cuchara1 = convertStep("Removemos la crema a velocidad cuchara, 5 minutos, 90º.", 0);
    const cuchara2 = convertStep(cuchara1.instruccion, 0);
    expect(cuchara2.confianza).toBe("alta");
    expect(cuchara2.notas_conversion?.join(" ")).toContain("Estándar Recetas Mambo");
    expect(cuchara2.velocidad).toBe(1);

    const varoma1 = convertStep("Programamos 15 minutos, temperatura Varoma, velocidad 1.", 0);
    const varoma2 = convertStep(varoma1.instruccion, 0);
    expect(varoma2.confianza).toBe("alta");
    expect(varoma2.temperatura_c).toBe(120);
    expect(varoma2.notas_conversion?.join(" ") ?? "").not.toContain("NO VERIFICADA");

    const giro1 = convertStep("Sofreímos 5 minutos, 120º, velocidad 2 y giro a la izquierda.", 0);
    const giro2 = convertStep(giro1.instruccion, 0);
    expect(giro2.confianza).toBe("alta");
    expect(giro2.notas_conversion?.join(" ")).toContain("Estándar Recetas Mambo");

    const media1 = convertStep("Montamos la nata, bien fría, 3 minutos, a velocidad 3 1/2.", 0);
    const media2 = convertStep(media1.instruccion, 0);
    expect(media2.confianza).toBe("media");
    expect(media2.velocidad).toBe(4);

    const rampa1 = convertStep("Pulverizar el azúcar 20 segundos a velocidad 5-7-9 progresiva.", 0);
    const rampa2 = convertStep(rampa1.instruccion, 0);
    expect(rampa2.confianza).toBe("media");
    expect(rampa2.velocidad_progresiva).toEqual([5, 7, 9]);
  });

  it("flags Turbo beyond the documented 5 s pulse limit", () => {
    const p = convertStep("Trituramos 10 segundos a velocidad Turbo.", 0);
    expect(p.velocidad).toBe("Turbo");
    expect(p.notas_conversion?.join(" ")).toContain("5 s");
  });

  it("flags speeds above the documented accessory limit", () => {
    const p = convertStep("Amasamos 10 minutos, velocidad 6.", 0);
    expect(p.accesorio).toBe("Cuchara MamboMix");
    expect(p.confianza).toBe("baja");
    expect(p.notas_conversion?.join(" ")).toContain("máximo documentado");
  });

  it("flags continuous runs above the documented speed 8-15 time limit", () => {
    const p = convertStep("Trituramos 10 minutos, velocidad 9.", 0);
    expect(p.confianza).toBe("baja");
    expect(p.notas_conversion?.join(" ")).toContain("5 minutos");
  });

  it("rewrites Thermomix vocabulary into native Mambo wording", () => {
    const p = convertStep(
      "Ponemos el agua en el vaso y colocamos el Varoma, 20 minutos, temperatura Varoma, velocidad 1.",
      0
    );
    expect(p.instruccion).toContain("la Vaporera de dos niveles");
    expect(p.instruccion).not.toContain("Varoma");
    expect(p.instruccion).not.toContain("vaso");
    expect(p.accesorio).toBe("Vaporera");
    expect(p.temperatura_c).toBe(120);
  });

  it("mentions of the steamer without machine parameters stay manual", () => {
    const p = convertStep(
      "Mientras, vamos separando la coliflor en ramilletes y los colocamos en el recipiente varoma.",
      0
    );
    expect(p.tipo_paso).toBe("manual");
    expect(p.sin_convertir).toBeFalsy();
    expect(p.confianza).toBe("alta");
  });

  it("resting/cooling times stay manual but still count towards the total", () => {
    const p = convertStep("Dejamos reposar la masa otros 5 minutos, dentro del vaso.", 0);
    expect(p.tipo_paso).toBe("manual");
    expect(p.tiempo_minutos).toBe(5);
    expect(p.sin_convertir).toBeFalsy();
  });

  it("stovetop cooking is not a robot step", () => {
    const p = convertStep(
      "Echamos abundante aceite de girasol en una sartén y la ponemos a calentar, a fuego medio.",
      0
    );
    expect(p.tipo_paso).toBe("manual");
    expect(p.sin_convertir).toBeFalsy();
  });

  it("«horneamos» is an oven step with its time range", () => {
    const p = convertStep("Ponemos papel vegetal en el molde y horneamos entre 30 y 35 minutos.", 0);
    expect(p.tipo_paso).toBe("horno");
    expect(p.tiempo_minutos).toBe(30);
    expect(p.tiempo_max_minutos).toBe(35);
    expect(p.sin_convertir).toBeFalsy();
    expect(p.notas_conversion?.join(" ")).toContain("horno");
  });

  it("does not cap speeds for the steamer (no accessory limit is documented)", () => {
    const p = convertStep(
      "Cocinamos al Varoma 20 minutos, temperatura Varoma, velocidad 1.",
      0
    );
    expect(p.accesorio).toBe("Vaporera");
    expect(p.velocidad).toBe(1);
    expect(p.confianza).toBe("alta"); // defined standard equivalence, not a limit violation
    expect(p.notas_conversion?.join(" ")).not.toContain("máximo documentado");
    expect(p.instruccion).toContain("la Vaporera de dos niveles");
  });

  it("a Varoma-temperature sauté does not attach the steamer (temperature ≠ accessory)", () => {
    const p = convertStep(
      "Añade el aceite y sofríe 10 minutos, temperatura Varoma, velocidad cuchara.",
      0
    );
    expect(p.accesorio).toBe("Cuchara MamboMix");
    expect(p.temperatura_c).toBe(120);
    expect(p.instruccion).not.toContain("Vaporera");
    expect(p.instruccion).toContain("120 °C");
    expect(p.notas_conversion?.join(" ")).toContain("Estándar Recetas Mambo");
    expect(p.confianza).toBe("alta");
  });

  it("is idempotent: re-converting rewritten text keeps the same machine parameters", () => {
    const originals = [
      "Ponemos los huevos y el azúcar en el vaso y batimos 4 minutos, temperatura 37º y velocidad 5.",
      "Una vez terminado ponemos otros 3 minutos, velocidad 5 y sin temperatura.",
      "Rallamos el chocolate durante 10 segundos, a velocidad progresiva 5-7-9 y reservamos.",
      "Precalentamos el horno a 180º, engrasamos y enharinamos el molde.",
      "Montamos la nata, bien fría, a velocidad 3 1/2.",
      "Programamos 15 minutos, temperatura Varoma, velocidad 1.",
      "Programamos 10 segundos, velocidad progresiva 5.",
      "Colocamos los ramilletes en el recipiente varoma.",
      "Mezclar a velocidad 3-5-7.",
      "Programamos velocidad 4 y medio, sin tiempo y vamos vertiendo el aceite por la abertura de la tapa.",
      "Pulverizar el azúcar 20 segundos a velocidad 5-7-9 progresiva.",
    ];
    for (const text of originals) {
      const primero = convertStep(text, 0);
      const segundo = convertStep(primero.instruccion, 0);
      expect(segundo.velocidad, text).toEqual(primero.velocidad);
      expect(segundo.temperatura_c, text).toEqual(primero.temperatura_c);
      if (primero.tiempo_minutos === null) {
        expect(segundo.tiempo_minutos, text).toBeNull();
      } else {
        expect(segundo.tiempo_minutos, text).toBeCloseTo(primero.tiempo_minutos, 2);
      }
      expect(segundo.accesorio, text).toEqual(primero.accesorio);
    }
  });
});

describe("convertToMambo (recipe level)", () => {
  it("computes tiempo_total_min from real step times including oven bakes", () => {
    const result = convertToMambo({
      title: "Tarta brownie con crema de queso",
      ingredients: ["250 g de chocolate"],
      instructions: [
        "Precalentamos el horno a 180º, engrasamos el molde. Reservamos.",
        "Batimos 4 minutos, temperatura 37º y velocidad 5.",
        "Horneamos 40 minutos a la misma temperatura.",
        "Echamos la mantequilla y batimos a velocidad 4, durante 20 segundos.",
      ],
    });
    // 4 + 40 + 0.33 ≈ 44 min (preheat has no stated time and is not invented)
    expect(result.tiempo_total_min).toBe(Math.round(4 + 40 + 20 / 60));
    expect(result.pasos_mambo).toHaveLength(4);
    expect(result.modelo_destino).toBe("Mambo Cooking Total Gourmet");
  });

  it("cleans titles and ingredients", () => {
    const result = convertToMambo({
      title: "BuÃ±uelos de viento",
      ingredients: ["250 g de harina&amp;#8230;"],
      instructions: ["Reservamos."],
    });
    expect(result.titulo).toBe("Buñuelos de viento");
    expect(result.ingredientes[0]).toBe("250 g de harina…");
  });

  it("sums step times helper handles ranges with the upper bound", () => {
    const pasos = [
      convertStep("Sofreímos 2-3 minutos, velocidad 1, 120º.", 0),
      convertStep("Cocinamos 5 minutos, velocidad 1, 100º.", 1),
    ];
    expect(sumarTiempos(pasos)).toBe(8);
  });
});

describe("helpers", () => {
  it("parseDurationToMinutes handles ISO and Spanish formats", () => {
    expect(parseDurationToMinutes("PT45M")).toBe(45);
    expect(parseDurationToMinutes("1 h 30 min")).toBe(90);
    expect(parseDurationToMinutes("20 segundos")).toBeCloseTo(0.33, 2);
  });

  it("formatTiempo renders seconds, minutes and hours", () => {
    expect(formatTiempo(0.33)).toBe("20 s");
    expect(formatTiempo(4)).toBe("4 min");
    expect(formatTiempo(1.5)).toBe("1.5 min");
    expect(formatTiempo(90)).toBe("1 h 30 min");
    expect(formatTiempo(2, 3)).toBe("2 min-3 min");
    expect(formatTiempo(null)).toBe("—");
  });

  it("rewriteToMambo is pure terminology (keeps machine-parseable parameters)", () => {
    const out = rewriteToMambo("Programamos 5 minutos, 100º, velocidad 2 en el vaso.");
    expect(out).toBe("Programamos 5 minutos, 100 °C, velocidad 2 en la jarra.");
  });
});

describe("incomplete recipes (source hides the steps)", () => {
  it("never claims '0 pasos' are adapted", () => {
    const desc = generarDescripcion("Bizcocho de naranja", "postres", 60, 8, ["250 g de azúcar"], 0);
    expect(desc).not.toMatch(/0 pasos/);
    expect(desc).toMatch(/incompleta/);
  });

  it("keeps the normal wording when steps exist", () => {
    const desc = generarDescripcion("Bizcocho", "postres", 60, 8, ["250 g de azúcar"], 6);
    expect(desc).toContain("Los 6 pasos están adaptados");
  });

  it("flags a stepless conversion as incompleta", () => {
    const out = convertScrapedRecipe({
      title: "Bizcocho de naranja",
      ingredients: ["250 g de azúcar"],
      servings: "8 raciones",
      time: "PT1H",
      instructions: [],
    });
    expect(out.incompleta).toBe(true);
    expect(out.pasos_mambo).toEqual([]);
    expect(out.tiempo_total_min).toBe(60);
    expect(out.descripcion).not.toMatch(/0 pasos/);
  });

  it("does not mark complete recipes", () => {
    const out = convertScrapedRecipe({
      title: "Bizcocho de naranja",
      ingredients: ["250 g de azúcar"],
      instructions: ["Mezclar todo 10 segundos a velocidad 5."],
    });
    expect(out.incompleta).toBeUndefined();
    expect(out.pasos_mambo).toHaveLength(1);
  });

  it("passes source nutrition through unchanged", () => {
    const nutricion = { kcal: 399, proteinas_g: 6.5, grasas_g: 15.8, carbohidratos_g: 59.5 };
    const out = convertScrapedRecipe({
      title: "Bizcocho de naranja",
      ingredients: ["250 g de azúcar"],
      instructions: ["Mezclar todo 10 segundos a velocidad 5."],
      nutrition: nutricion,
    });
    expect(out.nutricion).toEqual(nutricion);

    const sinFuente = convertScrapedRecipe({
      title: "Bizcocho",
      ingredients: ["250 g de azúcar"],
      instructions: ["Mezclar todo."],
    });
    // No source data → ingredient-based estimate, always flagged as such.
    expect(sinFuente.nutricion?.estimada).toBe(true);
  });
});

describe("splitPastedSteps", () => {
  it("splits numbered steps and merges continuation lines", () => {
    const text = [
      "1. Precalienta el horno a 180°C.",
      "2. Introduce la naranja en el vaso y tritura",
      "30 segundos a velocidad 8.",
      "3. Añade el resto de ingredientes y mezcla 10 segundos a velocidad 5.",
    ].join("\n");

    expect(splitPastedSteps(text)).toEqual([
      "Precalienta el horno a 180°C.",
      "Introduce la naranja en el vaso y tritura 30 segundos a velocidad 8.",
      "Añade el resto de ingredientes y mezcla 10 segundos a velocidad 5.",
    ]);
  });

  it("accepts bullets and unnumbered lines", () => {
    expect(splitPastedSteps("• Mezclar\nBatir 5 segundos\n\n• Hornear 50 minutos")).toEqual([
      "Mezclar",
      "Batir 5 segundos",
      "Hornear 50 minutos",
    ]);
  });

  it("returns empty for blank input", () => {
    expect(splitPastedSteps("  \n\n ")).toEqual([]);
  });

  it("does not corrupt decimal quantities at step start", () => {
    expect(splitPastedSteps("Mezclar bien.\n\n1.5 dl de leche en el vaso")).toEqual([
      "Mezclar bien.",
      "1.5 dl de leche en el vaso",
    ]);
    expect(splitPastedSteps("0.5 cucharaditas de sal\nmezclar")).toEqual([
      "0.5 cucharaditas de sal mezclar",
    ]);
  });

  it("detects numbered steps without space after the marker", () => {
    expect(splitPastedSteps("1.Precalienta el horno.\n2.Introduce la naranja.")).toEqual([
      "Precalienta el horno.",
      "Introduce la naranja.",
    ]);
  });
});

describe("normalizaMarcaRobot", () => {
  it("rewrites device mentions with their articles", () => {
    expect(normalizaMarcaRobot("Ponemos la calabaza en la jarra de la thermomix")).toBe(
      "Ponemos la calabaza en la jarra de la Mambo"
    );
    expect(normalizaMarcaRobot("Sin lavar la jarra de la Thermomix, añadimos la nata")).toBe(
      "Sin lavar la jarra de la Mambo, añadimos la nata"
    );
  });

  it("adds the article for bare en/con mentions", () => {
    expect(normalizaMarcaRobot("Lubina con patatas en Thermomix")).toBe(
      "Lubina con patatas en la Mambo"
    );
    expect(normalizaMarcaRobot("Yogur de limón con Thermomix y yogurtera")).toBe(
      "Yogur de limón con la Mambo y yogurtera"
    );
  });

  it("handles possessives and any leftover bare mention", () => {
    expect(normalizaMarcaRobot("podéis prepararla con vuestra Thermomix")).toBe(
      "podéis prepararla con vuestra Mambo"
    );
    expect(normalizaMarcaRobot("receta hecha en Thermomix, probada con Thermomix")).toBe(
      "receta hecha en la Mambo, probada con la Mambo"
    );
    expect(normalizaMarcaRobot("Tarta Thermomix express")).toBe("Tarta Mambo express");
  });

  it("is idempotent", () => {
    const once = normalizaMarcaRobot("Trituramos en la thermomix 20 segundos");
    expect(normalizaMarcaRobot(once)).toBe(once);
  });
});

// ── Content rules ────────────────────────────────────────────────────────────
// Un paso que se programa en la máquina no puede hablar de cocina tradicional
// ("Programar a fuego lento"): suena absurdo en una receta de robot. El texto
// heredado de fuentes de cocina clásica vive en los pasos tipo manual/horno.
describe("machine steps stay in machine language", () => {
  // Cero vocabulario de cocina tradicional en un paso programado en la máquina:
  // el texto de fogón pertenece a los pasos tipo manual/horno.
  const FOGON = /\bfuego\b|\bcacerola\b|\bcazo\b|\bsart[ée]n\b|\bfog[óo]n\b|vitrocer/i;

  it("has no stove wording in steps programmed on the machine", () => {
    const catalogo = persistedJson as unknown as Recipe[];
    const fuentes = [
      ...seedRecipes.map((r) => ({ fuente: "recipes-data.ts", r })),
      ...catalogo.map((r) => ({ fuente: "data/recipes.json", r })),
    ];

    const casos: string[] = [];
    for (const { fuente, r } of fuentes) {
      for (const p of r.pasos_mambo ?? []) {
        const programado =
          p.velocidad != null || p.temperatura_c != null || p.tiempo_minutos != null;
        const fueraDeLaMaquina = p.tipo_paso === "manual" || p.tipo_paso === "horno";
        if (programado && !fueraDeLaMaquina && FOGON.test(p.instruccion ?? "")) {
          casos.push(`${fuente} › ${r.slug} › paso ${p.paso_numero}: ${p.instruccion}`);
        }
      }
    }
    expect(casos).toEqual([]);
  });
});

// El lector siempre debe saber si un paso se hace en la Mambo o fuera de ella.
describe("clasificarPaso", () => {
  it("respects explicit tipo_paso", () => {
    expect(clasificarPaso({ tipo_paso: "horno", velocidad: null, temperatura_c: null })).toBe("horno");
    expect(clasificarPaso({ tipo_paso: "manual", velocidad: 3, temperatura_c: null })).toBe("manual");
  });

  it("deduces machine steps from their params when tipo_paso is missing", () => {
    expect(clasificarPaso({ velocidad: 4, temperatura_c: null })).toBe("robot");
    expect(clasificarPaso({ velocidad: "Turbo", temperatura_c: null })).toBe("robot");
    expect(clasificarPaso({ velocidad: 0, temperatura_c: 120 })).toBe("robot");
  });

  it("treats param-less steps as done by hand", () => {
    expect(clasificarPaso({ velocidad: 0, temperatura_c: null })).toBe("manual");
    expect(clasificarPaso({ velocidad: null, temperatura_c: null })).toBe("manual");
    expect(etiquetaLugarPaso("robot")).toBe("En la Mambo");
    expect(etiquetaLugarPaso("manual")).toContain("Fuera de la Mambo");
    expect(etiquetaLugarPaso("horno")).toContain("Fuera de la Mambo");
  });
});
