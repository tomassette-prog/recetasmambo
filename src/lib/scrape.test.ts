import { describe, expect, it } from "vitest";
import { extractHtmlIngredients, mergeIngredients, parseRecipeHtml } from "./scrape";

// Real Cookidoo shape (cookidoo.es/recipes/recipe/es/r55712, "Bizcocho de
// naranja"): JSON-LD truncates ingredient names and drops alternative
// ingredients ("100 g de mantequilla" replaces oil); the rendered HTML list
// keeps them in recipe-ingredient__alternative spans; steps are gated.

const COOKIDOO_HTML = `
<html><head>
<script type="application/ld+json">{"@context":"http://schema.org/","@type":"Recipe","name":"Bizcocho de naranja","image":"https://assets.tmecosys.com/img/recipe/abc.jpg","totalTime":"PT1H","recipeYield":"8 raciones","recipeIngredient":["250 g de azúcar","1 naranja de zumo","3 huevos","100 g de aceite de girasol","1 yogur natural","250 g de harina de repostería","1 sobre de polvo de hornear","1 pellizco de sal"],"nutrition":{"@type":"NutritionInformation","calories":"399 kcal","carbohydrateContent":"59,5 g","fatContent":"15.8 g","proteinContent":"6.5 g"}}</script>
</head><body>
<nav><a href="#ingredients-section">Ingredientes</a> <a href="#difficulty-section">Dificultad</a></nav>
<h1>Bizcocho de naranja</h1>
<div id="ingredients-section"><h4>Ingredientes</h4>
<ul>
  <li><recipe-ingredient><span class="recipe-ingredient__name">250 g de azúcar</span><span class="recipe-ingredient__description">(y un poco más para espolvorear)</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">1 naranja de zumo</span><span class="recipe-ingredient__description">sin pelar cortada en cuartos</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">3 huevos</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">100 g de aceite de girasol</span><span class="recipe-ingredient__alternative"> 100 g de mantequilla </span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">1 yogur natural</span><span class="recipe-ingredient__alternative">130 g de nata líquida</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">250 g de harina de repostería</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">1 sobre de polvo de hornear</span><span class="recipe-ingredient__description">Royal®</span></recipe-ingredient></li>
  <li><recipe-ingredient><span class="recipe-ingredient__name">1 pellizco de sal</span></recipe-ingredient></li>
</ul></div>
<p>¿Te gusta lo que ves? Regístrate en nuestra prueba gratuita de 30 días.</p>
<h4>Dificultad</h4>
<p>fácil</p>
<footer><ul><li>Política de privacidad</li><li>Contacto</li></ul></footer>
</body></html>
`;

const BLOG_HTML = `
<html><head>
<script type="application/ld+json">{"@context":"http://schema.org/","@type":"Recipe","name":"Tarta de queso","recipeIngredient":["200 g de queso crema","3 huevos"],"recipeInstructions":["Batir el queso con los huevos.","Hornear 50 minutos a 200°C."]}</script>
</head><body>
<h1>Tarta de queso</h1>
</body></html>
`;

describe("mergeIngredients", () => {
  it("fills missing items in source order and keeps richer forms", () => {
    const jsonLd = [
      "250 g de azúcar",
      "1 naranja de zumo",
      "3 huevos",
      "100 g de aceite de girasol",
    ];
    const html = [
      "250 g de azúcar (y un poco más para espolvorear)",
      "1 naranja de zumo sin pelar cortada en cuartos",
      "3 huevos",
      "100 g de aceite de girasol",
      "100 g de mantequilla",
      "1 yogur natural",
    ];

    expect(mergeIngredients(jsonLd, html)).toEqual([
      "250 g de azúcar (y un poco más para espolvorear)",
      "1 naranja de zumo sin pelar cortada en cuartos",
      "3 huevos",
      "100 g de aceite de girasol",
      "100 g de mantequilla",
      "1 yogur natural",
    ]);
  });

  it("does not duplicate items that only differ in whitespace or case", () => {
    expect(mergeIngredients(["3 Huevos"], ["3  huevos"])).toEqual(["3 Huevos"]);
  });

  it("keeps primary items the secondary does not mention", () => {
    expect(mergeIngredients(["sal", "pimienta"], ["sal"])).toEqual(["sal", "pimienta"]);
  });

  it("keeps both items when names contain one another", () => {
    expect(
      mergeIngredients(
        ["250 g de harina", "250 g de harina integral"],
        ["250 g de harina", "250 g de harina integral"]
      )
    ).toEqual(["250 g de harina", "250 g de harina integral"]);

    expect(
      mergeIngredients(["250 g de harina integral"], ["250 g de harina"])
    ).toEqual(["250 g de harina", "250 g de harina integral"]);
  });
});

describe("parseRecipeHtml (Cookidoo, gated steps)", () => {
  it("recovers the full ingredient list with alternative ingredients inline", () => {
    const parsed = parseRecipeHtml(COOKIDOO_HTML);
    expect(parsed.ingredients).toEqual([
      "250 g de azúcar (y un poco más para espolvorear)",
      "1 naranja de zumo sin pelar cortada en cuartos",
      "3 huevos",
      "100 g de aceite de girasol (o 100 g de mantequilla)",
      "1 yogur natural (o 130 g de nata líquida)",
      "250 g de harina de repostería",
      "1 sobre de polvo de hornear Royal®",
      "1 pellizco de sal",
    ]);
  });

  it("takes the real image from JSON-LD", () => {
    expect(parseRecipeHtml(COOKIDOO_HTML).image).toBe(
      "https://assets.tmecosys.com/img/recipe/abc.jpg"
    );
  });

  it("takes per-serving nutrition from the source data, never estimating", () => {
    expect(parseRecipeHtml(COOKIDOO_HTML).nutrition).toEqual({
      kcal: 399,
      proteinas_g: 6.5,
      grasas_g: 15.8,
      carbohidratos_g: 59.5,
    });
  });

  it("flags the registration wall instead of pretending steps exist", () => {
    const parsed = parseRecipeHtml(COOKIDOO_HTML);
    expect(parsed.instructions).toEqual([]);
    expect(parsed.stepsGated).toBe(true);
  });

  it("does not leak footer list items into ingredients", () => {
    const parsed = parseRecipeHtml(COOKIDOO_HTML);
    expect(parsed.ingredients.some((i) => /privacidad|Contacto/i.test(i))).toBe(false);
  });
});

describe("parseRecipeHtml (blog with JSON-LD steps)", () => {
  it("uses JSON-LD instructions and does not flag a gate", () => {
    const parsed = parseRecipeHtml(BLOG_HTML);
    expect(parsed.instructions).toHaveLength(2);
    expect(parsed.stepsGated).toBe(false);
    expect(parsed.ingredients).toEqual(["200 g de queso crema", "3 huevos"]);
    expect(parsed.nutrition).toBeUndefined();
  });
});

describe("extractHtmlIngredients", () => {
  it("returns nothing when the page has no ingredients section", () => {
    expect(extractHtmlIngredients("<html><body><p>hola</p></body></html>")).toEqual([]);
  });
});

describe("parseRecipeHtml hardening (review findings)", () => {
  it("never backfills empty JSON-LD instructions with nav junk", () => {
    // The "recipeInstructions" key and meta text are false anchors inside
    // <head>; nav <li>s must not become steps (that would bypass needs_steps).
    const html = `<html><head>
      <meta name="description" content="Receta en 5 pasos fáciles">
      <script type="application/ld+json">{"@type":"Recipe","name":"Tarta","recipeIngredient":["3 huevos"],"recipeInstructions":[]}</script>
      </head><body>
      <ul><li><a href="/recetas">Recetas</a></li><li>Contacto</li></ul>
      <h2>Ingredientes</h2><ul><li>3 huevos</li></ul>
      <p>Regístrate en nuestra prueba gratuita</p>
      </body></html>`;
    const parsed = parseRecipeHtml(html);
    expect(parsed.instructions).toEqual([]);
    expect(parsed.stepsGated).toBe(true);
    expect(parsed.ingredients).toEqual(["3 huevos"]);
  });

  it("finds the ingredients heading with inline tags without leaking nav items", () => {
    const html = `<html><head>
      <script type="application/ld+json">{"@type":"Recipe","name":"Tarta","recipeIngredient":["200 g de queso crema","3 huevos"]}</script>
      </head><body>
      <ul><li><a href="/recetas">Recetas</a></li><li>Contacto</li></ul>
      <h2><span>Ingredientes</span></h2><ul><li>200 g de queso crema</li><li>3 huevos</li></ul>
      </body></html>`;
    const parsed = parseRecipeHtml(html);
    expect(parsed.ingredients).toEqual(["200 g de queso crema", "3 huevos"]);
  });

  it("resolves image arrays of ImageObjects", () => {
    const html = `<html><head>
      <script type="application/ld+json">{"@type":"Recipe","name":"Tarta","image":[{"@type":"ImageObject","url":"https://x/img.jpg"}]}</script>
      </head><body></body></html>`;
    expect(parseRecipeHtml(html).image).toBe("https://x/img.jpg");
  });
});
