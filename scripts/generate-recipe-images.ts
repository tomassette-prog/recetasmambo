/**
 * Generate own branded images for every recipe — site identity, never
 * scraped photos. Composition per recipe:
 *
 *   - category art background (AI-generated, assets/own-art) with a
 *     deterministic per-recipe variation (crop position, saturation)
 *   - category chip (top-left)
 *   - brand watermark with the site address (bottom-right, on a gradient
 *     scrim that also gives contrast to the title the site overlays)
 *
 * Idempotent: existing outputs are skipped unless --force.
 * Updates data/recipes.json `imagen` to /images/own/{slug}.jpg.
 *
 * Usage: npx tsx scripts/generate-recipe-images.ts [--force] [--limit N]
 */

import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { seedRecipes } from "../src/lib/recipes-data";

const RECIPES_PATH = path.join(process.cwd(), "data", "recipes.json");
const ART_DIR = path.join(process.cwd(), "assets", "own-art");
const OUT_DIR = path.join(process.cwd(), "public", "images", "own");

const W = 1536;
const H = 1024;

// Design space of the brand overlay (chip + watermark + scrim): keeping the
// original 1200x800 coordinates in a viewBox preserves the exact brand look
// at the higher composition resolution.
const DW = 1200;
const DH = 800;

const CATEGORIES: Record<string, { nombre: string; color: string }> = {
  "sopas-y-cremas": { nombre: "Sopas y Cremas", color: "#F59E0B" },
  arroces: { nombre: "Arroces", color: "#EAB308" },
  carnes: { nombre: "Carnes", color: "#EF4444" },
  pescados: { nombre: "Pescados", color: "#06B6D4" },
  postres: { nombre: "Postres", color: "#EC4899" },
  salsas: { nombre: "Salsas", color: "#F59E0B" },
  "panes-masas": { nombre: "Panes y Masas", color: "#A16207" },
  verduras: { nombre: "Verduras", color: "#22C55E" },
  bebidas: { nombre: "Bebidas", color: "#3B82F6" },
  legumbres: { nombre: "Legumbres", color: "#A855F7" },
};

const POSITIONS = ["centre", "top", "bottom", "left", "right", "attention", "entropy"] as const;
const ZOOMS = [1, 1.4, 1.8];

// Featured seed recipes get a dedicated dish illustration instead of a
// category variant — they live on the front page.
const SLUG_ART: Record<string, string> = {
  "sofrito-base-mambo": "seed-sofrito-base-mambo.jpg",
  "arroz-con-leche-mambo": "seed-arroz-con-leche-mambo.jpg",
  "pure-de-patatas-mambo": "seed-pure-de-patatas-mambo.jpg",
  "cocido-madrileno-mambo": "seed-cocido-madrileno-mambo.jpg",
  "bizcocho-de-yogur-mambo": "seed-bizcocho-de-yogur-mambo.jpg",
  "guiso-de-carne-con-garbanzos-mambo": "seed-guiso-de-carne-con-garbanzos-mambo.jpg",
  "merluza-al-vapor-mambo": "seed-merluza-al-vapor-mambo.jpg",
  "sopa-de-ajo-mambo": "seed-sopa-de-ajo-mambo.jpg",
  "pesto-casero-mambo": "seed-pesto-casero-mambo.jpg",
  "lentejas-mambo": "seed-lentejas-mambo.jpg",
  "smoothie-de-frutas-rojas-mambo": "seed-smoothie-de-frutas-rojas-mambo.jpg",
  "pan-de-molde-mambo": "seed-pan-de-molde-mambo.jpg",
  "tarta-brownie-con-crema-de-queso": "gen-tarta-brownie-con-crema-de-queso.jpg",
  "bunuelos-de-viento": "gen-bunuelos-de-viento.jpg",
  "bunuelos-de-manzana": "gen-bunuelos-de-manzana.jpg",
  "potaje-de-vigilia": "gen-potaje-de-vigilia.jpg",
  panquemado: "gen-panquemado.jpg",
  "crema-de-calabaza": "gen-crema-de-calabaza.jpg",
  "fantasmitas-de-merengue": "gen-fantasmitas-de-merengue.jpg",
  "halloween-tarta-de-aranas": "gen-halloween-tarta-de-aranas.jpg",
  "coliflor-con-salchichas-y-salsa-de-queso": "gen-coliflor-con-salchichas-y-salsa-de-queso.jpg",
  brownie: "gen-brownie.jpg",
  "crema-de-calabacines": "gen-crema-de-calabacines.jpg",
  "tarta-de-arroz-con-leche": "gen-tarta-de-arroz-con-leche.jpg",
  "crema-de-espinacas": "gen-crema-de-espinacas.jpg",
  "bocaditos-de-nata": "gen-bocaditos-de-nata.jpg",
  "crema-catalana": "gen-crema-catalana.jpg",
  "graten-de-boniato": "gen-graten-de-boniato.jpg",
  "bizcocho-de-leche-desnatada": "gen-bizcocho-de-leche-desnatada.jpg",
  "pitufeando-una-tarta": "gen-pitufeando-una-tarta.jpg",
  "frapuccino-de-caramelo": "gen-frapuccino-de-caramelo.jpg",
  migas: "gen-migas.jpg",
  "caracolas-de-lubina-rellenas-con-salsa-de-cava-y-azafran": "gen-caracolas-de-lubina-rellenas-con-salsa-de-cava-y-azafran.jpg",
  "turron-de-chocolate-con-pistachos": "gen-turron-de-chocolate-con-pistachos.jpg",
  toffees: "gen-toffees.jpg",
  "galletas-de-navidad": "gen-galletas-de-navidad.jpg",
  "paletillas-de-lechal-en-el-varoma": "gen-paletillas-de-lechal-en-el-varoma.jpg",
  "crema-de-whisky-baileys": "gen-crema-de-whisky-baileys.jpg",
  "pastel-de-salmon": "gen-pastel-de-salmon.jpg",
  "tartaletas-de-champinones": "gen-tartaletas-de-champinones.jpg",
  marquesas: "gen-marquesas.jpg",
  "peras-al-vino-con-crema-de-queso": "gen-peras-al-vino-con-crema-de-queso.jpg",
  "besugo-con-guarnicion": "gen-besugo-con-guarnicion.jpg",
  "espaguetis-con-tomates-secos-gulas-y-queso-de-cabra": "gen-espaguetis-con-tomates-secos-gulas-y-queso-de-cabra.jpg",
  "nuggets-de-pavo": "gen-nuggets-de-pavo.jpg",
  "ensaladilla-rusa-ii": "gen-ensaladilla-rusa-ii.jpg",
  "empanadillas-de-queso": "gen-empanadillas-de-queso.jpg",
  "pizza-de-champinones-al-ajillo": "gen-pizza-de-champinones-al-ajillo.jpg",
  "pudin-parfait-de-navidad": "gen-pudin-parfait-de-navidad.jpg",
  "risotto-de-esparragos-y-gambas": "gen-risotto-de-esparragos-y-gambas.jpg",
  "cardo-de-navidad": "gen-cardo-de-navidad.jpg",
  "tronco-de-salmon-y-puerros": "gen-tronco-de-salmon-y-puerros.jpg",
  "lomo-de-cerdo-relleno": "gen-lomo-de-cerdo-relleno.jpg",
  "tarta-chocolate-con-nueces": "gen-tarta-chocolate-con-nueces.jpg",
  "crema-de-marisco-navidena": "gen-crema-de-marisco-navidena.jpg",
  "zumo-florida": "gen-zumo-florida.jpg",
  "tarta-de-queso-con-turron-de-chocolate": "gen-tarta-de-queso-con-turron-de-chocolate.jpg",
  "veloute-de-calabaza": "gen-veloute-de-calabaza.jpg",
  "huevos-de-codorniz-con-salsa-de-pesto": "gen-huevos-de-codorniz-con-salsa-de-pesto.jpg",
  "gulas-a-la-bilbaina": "gen-gulas-a-la-bilbaina.jpg",
  "espinacas-con-garbanzos": "gen-espinacas-con-garbanzos.jpg",
  mantequilla: "gen-mantequilla.jpg",
  "esparragos-verdes-con-parmesano": "gen-esparragos-verdes-con-parmesano.jpg",
  guacamole: "gen-guacamole.jpg",
  "leche-de-pantera": "gen-leche-de-pantera.jpg",
  "trenza-de-pan-brioche-rellena": "gen-trenza-de-pan-brioche-rellena.jpg",
  "muffins-de-arandanos": "gen-muffins-de-arandanos.jpg",
  "tagliatelle-con-pesto-economico-de-calabacin": "gen-tagliatelle-con-pesto-economico-de-calabacin.jpg",
  "tarta-de-limon": "gen-tarta-de-limon.jpg",
  "bacalao-a-la-livornesa": "gen-bacalao-a-la-livornesa.jpg",
  "merluza-con-salsa-de-naranja": "gen-merluza-con-salsa-de-naranja.jpg",
  "sopa-depurativa-verde-intenso": "gen-sopa-depurativa-verde-intenso.jpg",
  "rollo-de-carne-con-huevo-duro": "gen-rollo-de-carne-con-huevo-duro.jpg",
  "rulo-de-cabra-a-la-plancha-con-mermelada-de-tomate": "gen-rulo-de-cabra-a-la-plancha-con-mermelada-de-tomate.jpg",
  "lasana-de-acelgas-con-jamon-serrano": "gen-lasana-de-acelgas-con-jamon-serrano.jpg",
  "tarta-piruleta": "gen-tarta-piruleta.jpg",
  "crema-de-judias-verdes": "gen-crema-de-judias-verdes.jpg",
  "pasta-con-salsa-de-tomate-casera-esparragos-y-atun": "gen-pasta-con-salsa-de-tomate-casera-esparragos-y-atun.jpg",
  "plum-cake-de-manzanas-y-caramelo": "gen-plum-cake-de-manzanas-y-caramelo.jpg",
  "polea-espolea-o-gachas-dulces": "gen-polea-espolea-o-gachas-dulces.jpg",
  "pudin-de-bizcocho-genoves": "gen-pudin-de-bizcocho-genoves.jpg",
  "truchas-asalmonadas-con-patatas": "gen-truchas-asalmonadas-con-patatas.jpg",
  "mousse-de-yogur-griego-y-queso": "gen-mousse-de-yogur-griego-y-queso.jpg",
  "guisantes-con-jamon-y-tomate": "gen-guisantes-con-jamon-y-tomate.jpg",
  "potaje-de-lentejas-light": "gen-potaje-de-lentejas-light.jpg",
  "pastel-golosina-de-frutos-secos": "gen-pastel-golosina-de-frutos-secos.jpg",
  "salsa-china": "gen-salsa-china.jpg",
  "tomates-rellenos": "gen-tomates-rellenos.jpg",
  "risotto-al-limon-y-al-romero": "gen-risotto-al-limon-y-al-romero.jpg",
  "tartitas-de-manzana-con-natillas": "gen-tartitas-de-manzana-con-natillas.jpg",
  "macarrones-bolonesa-al-toque-turco": "gen-macarrones-bolonesa-al-toque-turco.jpg",
  "crema-de-cebolla-con-patata": "gen-crema-de-cebolla-con-patata.jpg",
  "flan-de-platano": "gen-flan-de-platano.jpg",
  "pastel-de-patata-y-verduras": "gen-pastel-de-patata-y-verduras.jpg",
  "risotto-afumicatto": "gen-risotto-afumicatto.jpg",
  "bistec-de-mesopotamia": "gen-bistec-de-mesopotamia.jpg",
  "crema-de-calabaza-y-manzana-con-queso": "gen-crema-de-calabaza-y-manzana-con-queso.jpg",
  dalky: "gen-dalky.jpg",
  "crema-de-zanahoria-y-mozzarella": "gen-crema-de-zanahoria-y-mozzarella.jpg",
  "guiso-de-pavo": "gen-guiso-de-pavo.jpg",
  "tartan-san-valentin": "gen-tartan-san-valentin.jpg",
  "coliflor-sorpresa": "gen-coliflor-sorpresa.jpg",
  "hojaldres-de-san-valentin": "gen-hojaldres-de-san-valentin.jpg",
  doowaps: "gen-doowaps.jpg",
  "pasta-ai-funghi": "gen-pasta-ai-funghi.jpg",
  "crema-de-guisantes": "gen-crema-de-guisantes.jpg",
  "pastel-de-galletas-con-crema-de-galletas": "gen-pastel-de-galletas-con-crema-de-galletas.jpg",
  "crema-de-coliflor": "gen-crema-de-coliflor.jpg",
  "flamenquines-con-guarnicion": "gen-flamenquines-con-guarnicion.jpg",
  "bizcocho-esponjoso-con-costra": "gen-bizcocho-esponjoso-con-costra.jpg",
  "costillar-de-cerdo-con-salsa-barbacoa": "gen-costillar-de-cerdo-con-salsa-barbacoa.jpg",
  "pasta-con-champinones": "gen-pasta-con-champinones.jpg",
  "tarta-melocoton": "gen-tarta-melocoton.jpg",
  "brocoli-y-calabaza-con-pure-de-patata": "gen-brocoli-y-calabaza-con-pure-de-patata.jpg",
  "bacalao-con-mantequilla-de-citricos": "gen-bacalao-con-mantequilla-de-citricos.jpg",
  "facilisima-tarta-de-manzana": "gen-facilisima-tarta-de-manzana.jpg",
  "palitos-de-cangrejo-en-su-salsa": "gen-palitos-de-cangrejo-en-su-salsa.jpg",
  ketchup: "gen-ketchup.jpg",
  "dalky-de-fresa-natural": "gen-dalky-de-fresa-natural.jpg",
  "merluza-con-salsa-de-almendras": "gen-merluza-con-salsa-de-almendras.jpg",
  "arroz-a-banda-con-ali-oli": "gen-arroz-a-banda-con-ali-oli.jpg",
  "estofado-de-cordero": "gen-estofado-de-cordero.jpg",
  "bizcocho-chocolate-y-pistachos": "gen-bizcocho-chocolate-y-pistachos.jpg",
  "merluza-en-salsa-de-piquillos": "gen-merluza-en-salsa-de-piquillos.jpg",
  "batido-de-naranja": "gen-batido-de-naranja.jpg",
  dorayakis: "gen-dorayakis.jpg",
  "albondigas-al-curry": "gen-albondigas-al-curry.jpg",
  "chinoise-de-crema-y-chocolate": "gen-chinoise-de-crema-y-chocolate.jpg",
  "peras-y-especias-a-la-naranja": "gen-peras-y-especias-a-la-naranja.jpg",
  "batido-de-fresas": "gen-batido-de-fresas.jpg",
  "tajine-de-kefta-marruecos": "gen-tajine-de-kefta-marruecos.jpg",
  "lentejas-con-morcilla-matachana": "gen-lentejas-con-morcilla-matachana.jpg",
  "trenza-de-pizza-rellena": "gen-trenza-de-pizza-rellena.jpg",
  "risotto-con-foie-y-setas": "gen-risotto-con-foie-y-setas.jpg",
  "patatas-rellenas-de-panceta": "gen-patatas-rellenas-de-panceta.jpg",
  "bizcocho-de-mascarpone-y-manzana": "gen-bizcocho-de-mascarpone-y-manzana.jpg",
  "curry-de-gambones": "gen-curry-de-gambones.jpg",
  "quiche-lorraine-versionada": "gen-quiche-lorraine-versionada.jpg",
  "zumo-de-naranja-especial": "gen-zumo-de-naranja-especial.jpg",
  "ensalada-templada-de-coliflor": "gen-ensalada-templada-de-coliflor.jpg",
  "flan-de-nata-y-fresas": "gen-flan-de-nata-y-fresas.jpg",
  "pollo-a-la-sal": "gen-pollo-a-la-sal.jpg",
  "zumo-de-pomelo-fresas-y-albahaca": "gen-zumo-de-pomelo-fresas-y-albahaca.jpg",
  "brownies-de-chocolate-blanco-con-pistachos": "gen-brownies-de-chocolate-blanco-con-pistachos.jpg",
  "muffins-con-jamon-y-vegetales": "gen-muffins-con-jamon-y-vegetales.jpg",
  "tarta-de-pina-al-reves": "gen-tarta-de-pina-al-reves.jpg",
  "canelones-canecositas": "gen-canelones-canecositas.jpg",
  "pasta-pesto": "gen-pasta-pesto.jpg",
  "roscos-fritos": "gen-roscos-fritos.jpg",
  "fideua-marinera": "gen-fideua-marinera.jpg",
  "alubias-pintas-con-vino-tinto": "gen-alubias-pintas-con-vino-tinto.jpg",
  "ensalada-de-granada-atun-y-vinagreta-de-fresas": "gen-ensalada-de-granada-atun-y-vinagreta-de-fresas.jpg",
  "patatas-guisadas-a-lo-pobre": "gen-patatas-guisadas-a-lo-pobre.jpg",
  "pastel-de-atun": "gen-pastel-de-atun.jpg",
  "coulant-de-carne": "gen-coulant-de-carne.jpg",
  "compota-de-fresas": "gen-compota-de-fresas.jpg",
  "tarta-rapida-de-gelatina": "gen-tarta-rapida-de-gelatina.jpg",
  "bacalao-a-la-dorada": "gen-bacalao-a-la-dorada.jpg",
  "bizcocho-de-yogurt": "gen-bizcocho-de-yogurt.jpg",
  "tallarines-picantes-con-tomates-y-aceitunas": "gen-tallarines-picantes-con-tomates-y-aceitunas.jpg",
  "zumo-especial-de-manzana": "gen-zumo-especial-de-manzana.jpg",
  "pastel-salado-tierra-mar": "gen-pastel-salado-tierra-mar.jpg",
  "lassi-de-mango-y-cardamomo": "gen-lassi-de-mango-y-cardamomo.jpg",
  "atun-marinado": "gen-atun-marinado.jpg",
  "bollo-campero": "gen-bollo-campero.jpg",
  "garbanzos-de-primavera": "gen-garbanzos-de-primavera.jpg",
  "pudin-de-sobaos-y-fresas": "gen-pudin-de-sobaos-y-fresas.jpg",
  "ensalada-de-arroz-y-yogur": "gen-ensalada-de-arroz-y-yogur.jpg",
  "hummus-de-garbanzos": "gen-hummus-de-garbanzos.jpg",
  "galletas-merceditas": "gen-galletas-merceditas.jpg",
  "nidos-de-judias-verdes": "gen-nidos-de-judias-verdes.jpg",
  "pure-de-patatas-italiano": "gen-pure-de-patatas-italiano.jpg",
  "lenguas-de-gato": "gen-lenguas-de-gato.jpg",
  "smoothie-de-platano": "gen-smoothie-de-platano.jpg",
  "potaje-de-garbanzos-light": "gen-potaje-de-garbanzos-light.jpg",
  "tarta-selva-negra": "gen-tarta-selva-negra.jpg",
  "flautas-de-espinacas": "gen-flautas-de-espinacas.jpg",
  "papa-alina": "gen-papa-alina.jpg",
  "ensalada-de-patata-y-jamon": "gen-ensalada-de-patata-y-jamon.jpg",
  "zumo-express-de-pomelo-y-mandarinas": "gen-zumo-express-de-pomelo-y-mandarinas.jpg",
  "arroz-con-verduras-al-vapor": "gen-arroz-con-verduras-al-vapor.jpg",
  "ensalada-marroqui-de-berenjenas": "gen-ensalada-marroqui-de-berenjenas.jpg",
  "tagliatelle-alla-carbonara": "gen-tagliatelle-alla-carbonara.jpg",
  "merluza-al-limon-con-cobertura": "gen-merluza-al-limon-con-cobertura.jpg",
  "zumo-de-naranja-y-mango-al-aroma-de-lima": "gen-zumo-de-naranja-y-mango-al-aroma-de-lima.jpg",
  "empanada-tradicional": "gen-empanada-tradicional.jpg",
  "fajitas-mejicanas": "gen-fajitas-mejicanas.jpg",
  "pavo-con-salsa-de-berenjena": "gen-pavo-con-salsa-de-berenjena.jpg",
  "magdalenas-de-naranja-con-chocolate": "gen-magdalenas-de-naranja-con-chocolate.jpg",
  "enrollados-de-calabacin": "gen-enrollados-de-calabacin.jpg",
  "grissini-o-palitos-de-pan": "gen-grissini-o-palitos-de-pan.jpg",
  "yogur-liquido-de-limon": "gen-yogur-liquido-de-limon.jpg",
  "brochetas-de-pollo-con-salsa-de-cacahuete": "gen-brochetas-de-pollo-con-salsa-de-cacahuete.jpg",
  "crema-ligera-de-calabacines": "gen-crema-ligera-de-calabacines.jpg",
  "estofado-de-frijoles": "gen-estofado-de-frijoles.jpg",
  "glaseado-de-mermelada-sirope": "gen-glaseado-de-mermelada-sirope.jpg",
  "cremoso-pate-de-huevo": "gen-cremoso-pate-de-huevo.jpg",
  "mollejas-de-cordero": "gen-mollejas-de-cordero.jpg",
  sobaos: "gen-sobaos.jpg",
  "galletas-crujientes-de-cacahuetes": "gen-galletas-crujientes-de-cacahuetes.jpg",
  "pastel-de-pescado-y-marisco": "gen-pastel-de-pescado-y-marisco.jpg",
  "delicia-de-pollo-con-mayonesa": "gen-delicia-de-pollo-con-mayonesa.jpg",
  "zumo-de-sandia-y-fresas": "gen-zumo-de-sandia-y-fresas.jpg",
  prenaos: "gen-prenaos.jpg",
  "calabacines-rellenos-de-carne-y-atun": "gen-calabacines-rellenos-de-carne-y-atun.jpg",
  "pasteles-cremosos-de-kiwi": "gen-pasteles-cremosos-de-kiwi.jpg",
  "bacalao-con-mayonesa-al-punto-de-naranja-y-pil-pil-de-patatas": "gen-bacalao-con-mayonesa-al-punto-de-naranja-y-pil-pil-de-patatas.jpg",
  "suave-mousse-de-chocolate-sin-nata": "gen-suave-mousse-de-chocolate-sin-nata.jpg",
  "habas-con-pimenton-de-la-vera": "gen-habas-con-pimenton-de-la-vera.jpg",
  "medallones-de-ave-con-salsa-de-mostaza-y-guarnicion-de-manzana": "gen-medallones-de-ave-con-salsa-de-mostaza-y-guarnicion-de-manzana.jpg",
  "pan-de-jamon": "gen-pan-de-jamon.jpg",
  "frittata-mediterranea": "gen-frittata-mediterranea.jpg",
  "bocaditos-de-espinacas": "gen-bocaditos-de-espinacas.jpg",
  "tacos-mexicanos": "gen-tacos-mexicanos.jpg",
  "sandwich-de-manzana-roquefort-y-nueces": "gen-sandwich-de-manzana-roquefort-y-nueces.jpg",
  "pan-de-molde-saludable": "gen-pan-de-molde-saludable.jpg",
  "copa-de-aguacate-y-fresas": "gen-copa-de-aguacate-y-fresas.jpg",
  "fondant-de-nubes": "gen-fondant-de-nubes.jpg",
  "bizcochitos-integrales-de-naranja": "gen-bizcochitos-integrales-de-naranja.jpg",
  "refresco-de-cerezas": "gen-refresco-de-cerezas.jpg",
  "cheesecake-con-mermelada-de-ciruelas-y-nueces": "gen-cheesecake-con-mermelada-de-ciruelas-y-nueces.jpg",
  "crema-de-verano-de-calabacin": "gen-crema-de-verano-de-calabacin.jpg",
  "hogaza-con-masa-de-pan-enriquecida": "gen-hogaza-con-masa-de-pan-enriquecida.jpg",
  "ensalada-de-verano-de-judias-blancas": "gen-ensalada-de-verano-de-judias-blancas.jpg",
  "hummus-de-remolacha-con-crujiente-de-parmesano": "gen-hummus-de-remolacha-con-crujiente-de-parmesano.jpg",
  "huevos-rellenos-de-mejillones": "gen-huevos-rellenos-de-mejillones.jpg",
  "natillas-de-vainilla-con-espuma-de-leche-y-polvo-de-naranja": "gen-natillas-de-vainilla-con-espuma-de-leche-y-polvo-de-naranja.jpg",
  "sopa-de-mayonesa-con-tortilla-de-patatas": "gen-sopa-de-mayonesa-con-tortilla-de-patatas.jpg",
  "gazpacho-con-cerezas": "gen-gazpacho-con-cerezas.jpg",
  "trenza-angelica": "gen-trenza-angelica.jpg",
  "pastel-de-verduras-my-way": "gen-pastel-de-verduras-my-way.jpg",
  "curry-de-pollo": "gen-curry-de-pollo.jpg",
  "patatas-especiadas": "gen-patatas-especiadas.jpg",
  "tortilla-de-calabacin": "gen-tortilla-de-calabacin.jpg",
  "hamburguesas-de-salmon-con-salsa-de-mango": "gen-hamburguesas-de-salmon-con-salsa-de-mango.jpg",
  "verduras-al-vapor-con-vinagreta-de-mostaza": "gen-verduras-al-vapor-con-vinagreta-de-mostaza.jpg",
  "migas-con-chorizo-y-uvas": "gen-migas-con-chorizo-y-uvas.jpg",
  "falafel-albondigas-vegetales-con-salsa-de-yogur": "gen-falafel-albondigas-vegetales-con-salsa-de-yogur.jpg",
  "pizza-naturale": "gen-pizza-naturale.jpg",
  "granizado-de-cafe-cremoso": "gen-granizado-de-cafe-cremoso.jpg",
  "galletas-de-jengibre": "gen-galletas-de-jengibre.jpg",
  "bavarois-de-gambas-y-langostinos": "gen-bavarois-de-gambas-y-langostinos.jpg",
  "coliflor-a-la-napolitana": "gen-coliflor-a-la-napolitana.jpg",
  "albondigas-al-vapor-con-salsa-de-pinones": "gen-albondigas-al-vapor-con-salsa-de-pinones.jpg",
  "crema-de-chocolate-blanco": "gen-crema-de-chocolate-blanco.jpg",
  "pina-colada": "gen-pina-colada.jpg",
  "sopa-fria-de-apio-y-tomate": "gen-sopa-fria-de-apio-y-tomate.jpg",
  "papillote-de-salmon-con-verduras": "gen-papillote-de-salmon-con-verduras.jpg",
  "tarta-infantil-con-regalos": "gen-tarta-infantil-con-regalos.jpg",
  "rape-al-vapor-con-salsa-de-tomate-y-hierbabuena": "gen-rape-al-vapor-con-salsa-de-tomate-y-hierbabuena.jpg",
  "ensalada-de-pasta-con-salsa-ligera-de-queso": "gen-ensalada-de-pasta-con-salsa-ligera-de-queso.jpg",
  "ensalada-de-garbanzos-con-alino-de-limon": "gen-ensalada-de-garbanzos-con-alino-de-limon.jpg",
  "brise-de-queso-con-brocoli-y-tomate": "gen-brise-de-queso-con-brocoli-y-tomate.jpg",
  panacota: "gen-panacota.jpg",
  "cocois-de-jamon-y-queso": "gen-cocois-de-jamon-y-queso.jpg",
  "salsa-picante-de-cerezas": "gen-salsa-picante-de-cerezas.jpg",
  "helado-de-leche-cacao-avellanas-y-azucar": "gen-helado-de-leche-cacao-avellanas-y-azucar.jpg",
  "ensalada-marroqui-de-zanahorias": "gen-ensalada-marroqui-de-zanahorias.jpg",
  "autentico-nestea": "gen-autentico-nestea.jpg",
  "vichyssoise-de-tomate-a-la-hierbabuena": "gen-vichyssoise-de-tomate-a-la-hierbabuena.jpg",
  "pollo-a-las-hierbas": "gen-pollo-a-las-hierbas.jpg",
  "crema-de-aguacate-y-menta": "gen-crema-de-aguacate-y-menta.jpg",
  "ensalada-de-pasta-con-salsa-raita": "gen-ensalada-de-pasta-con-salsa-raita.jpg",
  fartons: "gen-fartons.jpg",
  "tartaletas-de-morcilla-y-huevos-de-codorniz": "gen-tartaletas-de-morcilla-y-huevos-de-codorniz.jpg",
  "pastel-de-pina-invertido": "gen-pastel-de-pina-invertido.jpg",
  "minestrone-de-verano-con-pesto-a-la-genovesa": "gen-minestrone-de-verano-con-pesto-a-la-genovesa.jpg",
  "albondigas-de-cordero-rellenas-de-mozarella": "gen-albondigas-de-cordero-rellenas-de-mozarella.jpg",
  "macarrones-fussion": "gen-macarrones-fussion.jpg",
  "harina-tostada-de-garbanzos": "gen-harina-tostada-de-garbanzos.jpg",
  "tartaletas-de-frutas": "gen-tartaletas-de-frutas.jpg",
  "daiquiri-de-sandia": "gen-daiquiri-de-sandia.jpg",
  "arroz-al-horno-de-cocido-madrileno": "gen-arroz-al-horno-de-cocido-madrileno.jpg",
  "torta-de-harina-tostada-de-garbanzos": "gen-torta-de-harina-tostada-de-garbanzos.jpg",
  magdalenas: "gen-magdalenas.jpg",
  "migas-de-bacalao-confitado-sobre-mousse-de-berenjena-ahumada": "gen-migas-de-bacalao-confitado-sobre-mousse-de-berenjena-ahumada.jpg",
  "crema-de-queso": "gen-crema-de-queso.jpg",
  "guarnicion-de-ramilletes-de-coliflor-con-bechamel-y-jamon": "gen-guarnicion-de-ramilletes-de-coliflor-con-bechamel-y-jamon.jpg",
  "flan-de-queso": "gen-flan-de-queso.jpg",
  "pechuga-de-pollo-con-pimientos-del-piquillo": "gen-pechuga-de-pollo-con-pimientos-del-piquillo.jpg",
  "tarta-de-tomates-cebolla-caramelizada-y-queso-feta": "gen-tarta-de-tomates-cebolla-caramelizada-y-queso-feta.jpg",
  "arroz-de-verduras": "gen-arroz-de-verduras.jpg",
  "judias-verdes-con-jamon": "gen-judias-verdes-con-jamon.jpg",
  "mousse-de-alcachofas-y-anchoas": "gen-mousse-de-alcachofas-y-anchoas.jpg",
  "cintas-de-pasta-y-verduras-con-salsa-de-queso": "gen-cintas-de-pasta-y-verduras-con-salsa-de-queso.jpg",
  "rosas-de-pera-con-azucar-invertido-magdalenas": "gen-rosas-de-pera-con-azucar-invertido-magdalenas.jpg",
  "leche-con-canela-y-limon": "gen-leche-con-canela-y-limon.jpg",
  "espaguetis-con-tomate-natural-y-mozzarella": "gen-espaguetis-con-tomate-natural-y-mozzarella.jpg",
  "huevos-benedict-con-esparragos": "gen-huevos-benedict-con-esparragos.jpg",
  "mantequilla-aromatizada-con-cebollino": "gen-mantequilla-aromatizada-con-cebollino.jpg",
  "papilla-de-frutas": "gen-papilla-de-frutas.jpg",
  "revuelto-de-setas-bacon-y-queso": "gen-revuelto-de-setas-bacon-y-queso.jpg",
  "pollo-con-salsa-de-limon-y-guisantes-salteados": "gen-pollo-con-salsa-de-limon-y-guisantes-salteados.jpg",
  "amor-polenta-bizcocho-tipico-italiano": "gen-amor-polenta-bizcocho-tipico-italiano.jpg",
  "batido-de-horchata-y-kiwi": "gen-batido-de-horchata-y-kiwi.jpg",
  "calabacines-rellenos-al-cava-y-romero": "gen-calabacines-rellenos-al-cava-y-romero.jpg",
  "mayonesa-de-tofu": "gen-mayonesa-de-tofu.jpg",
  "pate-de-aceitunas-verdes-al-aroma-de-naranja": "gen-pate-de-aceitunas-verdes-al-aroma-de-naranja.jpg",
  "fusilli-con-verduras-y-frutos-secos": "gen-fusilli-con-verduras-y-frutos-secos.jpg",
  "calamares-rellenos-con-vinagreta-de-modena": "gen-calamares-rellenos-con-vinagreta-de-modena.jpg",
  "pesto-rojo": "gen-pesto-rojo.jpg",
  "tarta-de-requeson-o-ricota-y-peras": "gen-tarta-de-requeson-o-ricota-y-peras.jpg",
  "crema-picante-de-lentejas-indias": "gen-crema-picante-de-lentejas-indias.jpg",
  "coctel-de-langostinos-y-pera": "gen-coctel-de-langostinos-y-pera.jpg",
  "calzone-de-espinacas": "gen-calzone-de-espinacas.jpg",
  "zarangollo-revuelto-de-cebolla-huevos-y-calabacines": "gen-zarangollo-revuelto-de-cebolla-huevos-y-calabacines.jpg",
  "batido-de-proteinas-al-aroma-de-vainilla": "gen-batido-de-proteinas-al-aroma-de-vainilla.jpg",
  "consome-de-verduras": "gen-consome-de-verduras.jpg",
  "patatas-para-guarnicion": "gen-patatas-para-guarnicion.jpg",
  "pisto-de-caballa": "gen-pisto-de-caballa.jpg",
  "albondigas-morunas": "gen-albondigas-morunas.jpg",
  "cafe-irlandes": "gen-cafe-irlandes.jpg",
  "roscos-de-vino-y-aceite": "gen-roscos-de-vino-y-aceite.jpg",
  "pastel-de-puerros-setas-y-nueces-con-vinagreta-templada": "gen-pastel-de-puerros-setas-y-nueces-con-vinagreta-templada.jpg",
  "pure-de-judias-pintas": "gen-pure-de-judias-pintas.jpg",
  "pan-al-vapor": "gen-pan-al-vapor.jpg",
  "rompope-el-ponche-de-las-clarisas": "gen-rompope-el-ponche-de-las-clarisas.jpg",
  "brochetas-de-salmon-con-pesto-rojo": "gen-brochetas-de-salmon-con-pesto-rojo.jpg",
  "albondigas-de-merluza-con-salsa-verde": "gen-albondigas-de-merluza-con-salsa-verde.jpg",
  "petit-suisse-de-chocolate": "gen-petit-suisse-de-chocolate.jpg",
  "ossobuco-en-salsa-sobre-cama-de-patatas-paja": "gen-ossobuco-en-salsa-sobre-cama-de-patatas-paja.jpg",
  "crema-con-moras-y-pinones": "gen-crema-con-moras-y-pinones.jpg",
  "bizcochos-de-soletilla": "gen-bizcochos-de-soletilla.jpg",
  "albondigas-de-berenjena-y-parmesano": "gen-albondigas-de-berenjena-y-parmesano.jpg",
  "mini-hamburguesitas-gourmet": "gen-mini-hamburguesitas-gourmet.jpg",
  "penne-rigate-all-arrabbiata": "gen-penne-rigate-all-arrabbiata.jpg",
  "bomba-de-chocolate": "gen-bomba-de-chocolate.jpg",
  "crema-de-zanahoria-y-apio": "gen-crema-de-zanahoria-y-apio.jpg",
  "huevos-rellenos-arana": "gen-huevos-rellenos-arana.jpg",
  "tarta-salada-de-otono": "gen-tarta-salada-de-otono.jpg",
  "galletas-de-mantequilla-y-chocolate-con-forma-de-calabaza-para-halloween": "gen-galletas-de-mantequilla-y-chocolate-con-forma-de-calabaza-para-halloween.jpg",
  "bolitas-de-arroz-halloween": "gen-bolitas-de-arroz-halloween.jpg",
  "canelones-de-atun": "gen-canelones-de-atun.jpg",
  "mordiscos-de-dracula": "gen-mordiscos-de-dracula.jpg",
  "sombreros-de-bruja-de-chocolate": "gen-sombreros-de-bruja-de-chocolate.jpg",
  "tartar-de-salmon-ahumado": "gen-tartar-de-salmon-ahumado.jpg",
  "sopa-de-ojos-saltones": "gen-sopa-de-ojos-saltones.jpg",
  "tarta-sangrienta-de-frutos-rojos-para-halloween": "gen-tarta-sangrienta-de-frutos-rojos-para-halloween.jpg",
  "murcielagos-de-queso": "gen-murcielagos-de-queso.jpg",
  "sandwiches-tumba": "gen-sandwiches-tumba.jpg",
  "arroz-meloso-con-calabaza": "gen-arroz-meloso-con-calabaza.jpg",
  "plum-cake-de-platano-y-frutos-secos": "gen-plum-cake-de-platano-y-frutos-secos.jpg",
  "albondigas-de-la-huerta-con-un-toque-de-miel": "gen-albondigas-de-la-huerta-con-un-toque-de-miel.jpg",
  "guisantes-con-jamon-especiales": "gen-guisantes-con-jamon-especiales.jpg",
  "mejillones-al-azafran": "gen-mejillones-al-azafran.jpg",
  "carne-o-dulce-de-membrillo-con-azucar-moreno": "gen-carne-o-dulce-de-membrillo-con-azucar-moreno.jpg",
  "mousse-de-atun": "gen-mousse-de-atun.jpg",
  "crema-de-esparragos-blancos": "gen-crema-de-esparragos-blancos.jpg",
  "tortillas-de-cebolla": "gen-tortillas-de-cebolla.jpg",
  "tarta-salada-de-salchichas-y-guisantes": "gen-tarta-salada-de-salchichas-y-guisantes.jpg",
  "sopa-india-de-yogur-y-curcuma": "gen-sopa-india-de-yogur-y-curcuma.jpg",
  "filetes-rusos": "gen-filetes-rusos.jpg",
  "pollo-con-patatas-en-bolsa-de-asar": "gen-pollo-con-patatas-en-bolsa-de-asar.jpg",
  "crema-de-calabaza-con-jengibre-y-pasas": "gen-crema-de-calabaza-con-jengibre-y-pasas.jpg",
  "semifrio-de-parmesano": "gen-semifrio-de-parmesano.jpg",
  "mejillones-al-vapor-de-cerveza-en-escabeche-rojo": "gen-mejillones-al-vapor-de-cerveza-en-escabeche-rojo.jpg",
  "flanes-de-platano-y-canela": "gen-flanes-de-platano-y-canela.jpg",
  "ensalada-de-col-coleslaw": "gen-ensalada-de-col-coleslaw.jpg",
  "risotto-con-esparragos-trigueros-boletus-confitados-y-crujiente-de-jamon": "gen-risotto-con-esparragos-trigueros-boletus-confitados-y-crujiente-de-jamon.jpg",
  "macarrones-con-brocoli-y-queso-azul": "gen-macarrones-con-brocoli-y-queso-azul.jpg",
};
const ANCHORS: [number, number][] = [
  [0.5, 0.5],
  [0.2, 0.25],
  [0.8, 0.25],
  [0.2, 0.75],
  [0.8, 0.75],
];
const SCRIMS = ["bottom", "band", "diagonal"] as const;

type Recipe = {
  slug: string;
  titulo: string;
  categoria: string;
  imagen: string;
};

function hashBytes(slug: string, salt: string): Buffer {
  return createHash("sha256").update(`${slug}|${salt}`).digest();
}

function overlaySvg(
  categoryName: string,
  categoryColor: string,
  scrim: (typeof SCRIMS)[number],
  chipRight: boolean,
  soft = false
): Buffer {
  // Photos get lighter scrims: the dish must stay visible — the image IS the
  // product in this niche.
  const k = soft ? 0.55 : 1;
  const scrimDefs =
    scrim === "diagonal"
      ? `<linearGradient id="scrim" x1="0" y1="1" x2="1" y2="0">
           <stop offset="0.25" stop-color="#000000" stop-opacity="${(0.6 * k).toFixed(2)}"/>
           <stop offset="0.85" stop-color="#000000" stop-opacity="0"/>
         </linearGradient>`
      : scrim === "band"
        ? `<linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#000000" stop-opacity="${(0.3 * k).toFixed(2)}"/>
             <stop offset="0.35" stop-color="#000000" stop-opacity="0"/>
             <stop offset="0.6" stop-color="#000000" stop-opacity="0"/>
             <stop offset="1" stop-color="#000000" stop-opacity="${(0.72 * k).toFixed(2)}"/>
           </linearGradient>`
        : `<linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
             <stop offset="1" stop-color="#000000" stop-opacity="${(0.6 * k).toFixed(2)}"/>
           </linearGradient>`;

  const chipX = chipRight ? DW - 40 - (categoryName.length * 14.5 + 64) : 40;

  return Buffer.from(`
    <svg width="${W}" height="${H}" viewBox="0 0 ${DW} ${DH}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${scrimDefs}
        <linearGradient id="topshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#000000" stop-opacity="0.28"/>
          <stop offset="1" stop-color="#000000" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="${DW}" height="${DH}" fill="url(#scrim)"/>
      <rect width="${DW}" height="150" fill="url(#topshade)"/>

      <!-- category chip -->
      <g>
        <rect x="${chipX}" y="40" rx="22" ry="22" width="${categoryName.length * 14.5 + 64}" height="44"
              fill="${categoryColor}" fill-opacity="0.92"/>
        <text x="${chipX + 32}" y="${40 + 29}" font-family="Segoe UI, Arial, sans-serif" font-size="22"
              font-weight="600" fill="#FFFFFF">${categoryName}</text>
      </g>

      <!-- brand watermark with site address -->
      <g>
        <text x="${DW - 40}" y="${DH - 42}" text-anchor="end"
              font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700"
              letter-spacing="0.5" fill="#000000" fill-opacity="0.35">recetasmambo.com</text>
        <text x="${DW - 42}" y="${DH - 44}" text-anchor="end"
              font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700"
              letter-spacing="0.5" fill="#FFFFFF" fill-opacity="0.92">recetasmambo.com</text>
      </g>
    </svg>
  `);
}

async function generateOne(r: Recipe): Promise<void> {
  const meta = CATEGORIES[r.categoria] ?? { nombre: "Recetas Mambo", color: "#00AC46" };

  // Seed recipes keep their dedicated dish art; the rest use the rescued
  // source photo of the actual dish as the visual base — in recipe niches
  // the real plate beats generic art.
  // Auto-detect dedicated art generated outside SLUG_ART (cron pipeline):
  // assets/own-art/gen-{slug}.jpg wins over the photo/category fallbacks.
  const autoArt = `gen-${r.slug}.jpg`;
  const override = SLUG_ART[r.slug] ?? (fs.existsSync(path.join(ART_DIR, autoArt)) ? autoArt : undefined);
  const photo = findRescuedPhoto(r.slug);

  const [h1, h2, h3] = [
    hashBytes(r.slug, "framing"),
    hashBytes(r.slug, "tone"),
    hashBytes(r.slug, "layout"),
  ];
  const scrim = SCRIMS[h3[0] % SCRIMS.length];
  const chipRight = h3[1] % 2 === 1;
  const outPath = path.join(OUT_DIR, `${r.slug}.jpg`);

  if (!override && photo) {
    // Photo pipeline: real dish photo, light grade, brand overlay.
    // Source blogs burn a large watermark ("thermorecetas") into the top of
    // their photos (top ~28%, left or right corner). Drop the top 30% of the
    // source before composing: the watermark always lives there and the dish
    // stays intact. Fresh scraped photos get the same treatment automatically.
    const pm = await sharp(photo).metadata();
    const ph = pm.height ?? 0;
    const pw = pm.width ?? 0;
    const cropTop = Math.round(ph * 0.3);
    const src =
      cropTop > 0 && ph - cropTop > 100
        ? await sharp(photo).extract({ left: 0, top: cropTop, width: pw, height: ph - cropTop }).toBuffer()
        : photo;
    const saturation = 0.95 + (h2[0] / 255) * 0.15;
    const brightness = 0.97 + (h2[1] / 255) * 0.1;
    const zoom = 1 + (h1[0] / 255) * 0.12;
    const zw = Math.round(W * zoom);
    const zh = Math.round(H * zoom);
    const filled = await sharp(src)
      .resize(zw, zh, { fit: "cover", position: "centre" })
      .toBuffer();
    const m = await sharp(filled).metadata();
    const left = Math.max(0, Math.min((m.width ?? zw) - W, Math.round(((m.width ?? zw) - W) / 2)));
    const top = Math.max(0, Math.min((m.height ?? zh) - H, Math.round(((m.height ?? zh) - H) / 2)));
    const background = await sharp(filled)
      .extract({ left, top, width: W, height: H })
      .modulate({ saturation, brightness })
      .jpeg({ quality: 85 })
      .toBuffer();

    await sharp(background)
      .composite([
        { input: overlaySvg(meta.nombre, meta.color, scrim, chipRight, true), top: 0, left: 0 },
      ])
      .jpeg({ quality: 85 })
      .toFile(outPath);
    return;
  }

  // Art pipeline: dedicated seed art or category dish illustration.
  let artFile: string;
  if (override) {
    artFile = path.join(ART_DIR, override);
  } else {
    const variant = (hashBytes(r.slug, "art")[0] % 3) + 1;
    const base = r.categoria in CATEGORIES ? r.categoria : "postres";
    artFile =
      variant === 1
        ? path.join(ART_DIR, `${base}.jpg`)
        : path.join(ART_DIR, `${base}-${variant}.jpg`);
  }
  const art = fs.existsSync(artFile) ? artFile : path.join(ART_DIR, "postres.jpg");

  const zoom = ZOOMS[h1[0] % ZOOMS.length];
  const [ax, ay] = ANCHORS[h1[1] % ANCHORS.length];
  const saturation = 0.85 + (h2[0] / 255) * 0.35;
  const brightness = 0.9 + (h2[1] / 255) * 0.2;

  // Cover-fit into a zoomed box, then extract the W×H window at the anchor.
  const zw = Math.round(W * zoom);
  const zh = Math.round(H * zoom);
  const filled = await sharp(art).resize(zw, zh, { fit: "cover", position: "centre" }).toBuffer();
  const metaImg = await sharp(filled).metadata();
  const left = Math.max(0, Math.min((metaImg.width ?? zw) - W, Math.round((zw - W) * ax)));
  const top = Math.max(0, Math.min((metaImg.height ?? zh) - H, Math.round((zh - H) * ay)));

  const background = await sharp(filled)
    .extract({ left, top, width: W, height: H })
    .modulate({ saturation, brightness })
    .jpeg({ quality: 88 })
    .toBuffer();

  await sharp(background)
    .composite([
      { input: overlaySvg(meta.nombre, meta.color, scrim, chipRight), top: 0, left: 0 },
    ])
    .jpeg({ quality: 88 })
    .toFile(outPath);
}

/** The rescued source photo of the recipe's real dish, if it exists. */
function findRescuedPhoto(slug: string): string | null {
  const dir = path.join(process.cwd(), "public", "images", "recipes");
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const p = path.join(dir, `${slug}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function argPresent(flag: string): boolean {
  return process.argv.includes(flag);
}

function argValue(flag: string): number | undefined {
  const i = process.argv.indexOf(flag);
  const raw = i >= 0 ? process.argv[i + 1] : undefined;
  const n = raw !== undefined ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

async function main() {
  const force = argPresent("--force");
  const limit = argValue("--limit") ?? Number.POSITIVE_INFINITY;
  const recipes = JSON.parse(fs.readFileSync(RECIPES_PATH, "utf8")) as Recipe[];
  // Seed recipes live in source code, not in the JSON store.
  const seeds: Recipe[] = seedRecipes.map((s) => ({
    slug: s.slug,
    titulo: s.titulo,
    categoria: s.categoria,
    imagen: s.imagen,
  }));
  const worklist = [...recipes, ...seeds];
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const pending = worklist.filter(
    (r) => force || !fs.existsSync(path.join(OUT_DIR, `${r.slug}.jpg`))
  );
  const batch = pending.slice(0, limit);
  console.log(`Imágenes propias pendientes: ${pending.length} · generando ${batch.length}`);

  let generated = 0;
  for (const [i, r] of batch.entries()) {
    await generateOne(r);
    r.imagen = `/images/own/${r.slug}.jpg`;
    generated++;
    if ((i + 1) % 50 === 0) console.log(`${i + 1}/${batch.length}`);
  }

  // Point every recipe with a generated file at it (covers re-runs too).
  for (const r of recipes) {
    if (fs.existsSync(path.join(OUT_DIR, `${r.slug}.jpg`))) {
      r.imagen = `/images/own/${r.slug}.jpg`;
    }
  }

  fs.writeFileSync(RECIPES_PATH, JSON.stringify(recipes, null, 2));
  console.log(`\nListo: ${generated} imágenes generadas en public/images/own/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
