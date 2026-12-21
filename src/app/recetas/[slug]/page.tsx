import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllRecipes, getRecipeBySlug } from "@/lib/store";
import { clasificarPaso, etiquetaLugarPaso, formatTiempo } from "@/lib/convert";
import { categories } from "@/lib/recipes-data";
import { getAggregateRating } from "@/lib/ratings-schema";
import type { Recipe } from "@/lib/types";

// Guías relacionadas con una receta (enlazado interno receta ↔ guía).
const GUIA_RELACIONADA: Record<string, { href: string; titulo: string }> = {
  "espuma-de-limon": {
    href: "/guias/como-hacer-espuma-de-limon",
    titulo: "Cómo hacer espuma de limón en la Mambo",
  },
  "mollejas-de-cordero": {
    href: "/guias/molleja-de-cordero",
    titulo: "Molleja de cordero: qué es y cómo prepararla",
  },
};
import RecipeRating from "@/components/RecipeRating";
import AffiliateProducts from "@/components/AffiliateProducts";
import PinterestShare from "@/components/PinterestShare";
import PrintButton from "@/components/PrintButton";
import RelatedRecipes from "@/components/RelatedRecipes";
import { ServingsProvider } from "@/components/ServingsProvider";
import ServingsChip from "@/components/ServingsChip";
import ServingsIngredients from "@/components/ServingsIngredients";

type Props = { params: Promise<{ slug: string }> };

// Related recipes: same category first, padded with the latest recipes when
// the category has fewer than 3 alternatives (P2 recipe UX).
function selectRelatedRecipes(recipe: Recipe, all: Recipe[]) {
  const sameCategory = all.filter((r) => r.categoria === recipe.categoria && r.slug !== recipe.slug);
  const picked = sameCategory.slice(0, 4);
  if (picked.length < 3) {
    const seen = new Set(picked.map((r) => r.slug));
    const latest = all
      .filter((r) => r.slug !== recipe.slug && !seen.has(r.slug))
      .sort((a, b) => (a.creado_en < b.creado_en ? 1 : a.creado_en > b.creado_en ? -1 : 0));
    picked.push(...latest.slice(0, 4 - picked.length));
  }
  return { recipes: picked, sameCategoryCount: sameCategory.length };
}

export async function generateStaticParams() {
  return getAllRecipes().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) return { title: "Receta no encontrada" };
  // El lenguaje de búsqueda real es "X en Mambo" / "X mambo": ponerlo en el
  // title sube el CTR en las queries de cola larga (reparación CTR dic-2026).
  const tituloSeo = /mambo/i.test(recipe.titulo)
    ? `${recipe.titulo} | Recetas Mambo`
    : `${recipe.titulo} en Mambo | Recetas Mambo`;
  return {
    title: tituloSeo,
    description: recipe.descripcion,
    alternates: { canonical: `https://recetasmambo.com/recetas/${recipe.slug}` },
    openGraph: {
      title: tituloSeo,
      description: recipe.descripcion,
      images: [recipe.imagen],
    },
  };
}

export default async function RecipePage({ params }: Props) {
  const { slug } = await params;
  const recipe = getRecipeBySlug(slug);
  if (!recipe) return notFound();

  const cat = categories.find((c) => c.slug === recipe.categoria);

  const relacionadas = selectRelatedRecipes(recipe, getAllRecipes());
  const relacionadasPorCategoria = cat !== undefined && relacionadas.sameCategoryCount >= 3;

  const canonical = `https://recetasmambo.com/recetas/${recipe.slug}`;
  const imagenAbsoluta = recipe.imagen
    ? new URL(recipe.imagen, "https://recetasmambo.com").href
    : undefined;
  // Ratings REALES de Upstash: solo se emite aggregateRating si hay votos.
  const aggregateRating = await getAggregateRating(recipe.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    "@id": `${canonical}#recipe`,
    name: recipe.titulo,
    description: recipe.descripcion,
    image: imagenAbsoluta,
    url: canonical,
    author: {
      "@type": "Organization",
      name: "Recetas Mambo",
      url: "https://recetasmambo.com",
    },
    datePublished: recipe.creado_en,
    ...(recipe.fuente_url ? { isBasedOn: recipe.fuente_url } : {}),
    recipeCategory: cat?.nombre,
    recipeCuisine: "Española",
    keywords: `Mambo, Cooking Total Gourmet, ${recipe.titulo}`,
    recipeYield: `${recipe.comensales} personas`,
    totalTime: `PT${recipe.tiempo_total_min}M`,
    recipeIngredient: recipe.ingredientes,
    recipeInstructions: recipe.pasos_mambo.map((s) => ({
      "@type": "HowToStep",
      name: `Paso ${s.paso_numero}`,
      text: s.instruccion,
      url: `${canonical}#paso-${s.paso_numero}`,
      ...(imagenAbsoluta ? { image: imagenAbsoluta } : {}),
    })),
    ...(aggregateRating ? { aggregateRating } : {}),
    ...(recipe.nutricion
      ? {
          nutrition: {
            "@type": "NutritionInformation",
            ...(recipe.nutricion.kcal !== undefined
              ? { calories: `${recipe.nutricion.kcal} kcal` }
              : {}),
            ...(recipe.nutricion.proteinas_g !== undefined
              ? { proteinContent: `${recipe.nutricion.proteinas_g} g` }
              : {}),
            ...(recipe.nutricion.grasas_g !== undefined
              ? { fatContent: `${recipe.nutricion.grasas_g} g` }
              : {}),
            ...(recipe.nutricion.carbohidratos_g !== undefined
              ? { carbohydrateContent: `${recipe.nutricion.carbohidratos_g} g` }
              : {}),
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://recetasmambo.com" },
      { "@type": "ListItem", position: 2, name: "Recetas", item: "https://recetasmambo.com/recetas" },
      ...(cat
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: cat.nombre,
              item: `https://recetasmambo.com/categorias/${cat.slug}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: cat ? 4 : 3,
        name: recipe.titulo,
        item: canonical,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Hero image — full width */}
      <div className="hero-banner" style={{ height: 380 }}>
        {recipe.imagen ? (
          <Image
            src={recipe.imagen}
            alt={recipe.titulo}
            fill
            className="object-cover print:hidden"
            priority
            quality={90}
            sizes="(max-width: 1536px) 100vw, 1536px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-7xl print:hidden" style={{ background: "#f5f5f5" }}>{cat?.icono ?? "🍽️"}</div>
        )}
        <div className="hero-banner-content mx-auto max-w-7xl">
          {/* Breadcrumb */}
          <nav className="breadcrumb mb-3 text-white/70 print:hidden">
            <Link href="/" className="hover:text-white">Inicio</Link>
            <span className="separator mx-1">›</span>
            <Link href="/recetas" className="hover:text-white">Recetas</Link>
            {cat && (
              <>
                <span className="separator mx-1">›</span>
                <Link href={`/categorias/${cat.slug}`} className="hover:text-white">{cat.nombre}</Link>
              </>
            )}
          </nav>
          <h1 className="text-3xl md:text-4xl lg:text-5xl text-white mb-2" style={{ fontWeight: 400 }}>{recipe.titulo}</h1>
          <p className="text-sm text-white/80 max-w-2xl">{recipe.descripcion}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <ServingsProvider originalServings={recipe.comensales}>
        {/* Meta info bar — Cookidoo style */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
            🍳 Mambo Cooking Total Gourmet
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
            ⏱ {recipe.tiempo_total_min} min
          </span>
          <ServingsChip />
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
            {recipe.dificultad === "Fácil" ? "🟢" : recipe.dificultad === "Media" ? "🟡" : "🔴"} {recipe.dificultad}
          </span>
          {cat && (
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium" style={{ background: "#e6f7ed", color: "#00AC46" }}>
              {cat.icono} {cat.nombre}
            </span>
          )}
          {recipe.nutricion?.kcal !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
              🔥 {recipe.nutricion.kcal} kcal
            </span>
          )}
        </div>

        {/* Actions: rating + print */}
        <div className="flex flex-wrap items-center gap-3 mb-8 print:hidden">
          <RecipeRating slug={recipe.slug} />
          <PrintButton label="Imprimir receta" />
        </div>

        {/* Two-column: ingredients + steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Ingredients sidebar — Cookidoo style */}
          <div className="md:col-span-1">
            <div className="ingredients-sidebar sticky top-20">
              <h2 className="text-lg mb-4" style={{ fontWeight: 500, color: "#23282A" }}>Ingredientes</h2>
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <ServingsIngredients ingredientes={recipe.ingredientes} />
              </div>

              {recipe.nutricion && (
                <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm mt-4">
                  <h3 className="text-sm mb-1" style={{ fontWeight: 500, color: "#23282A" }}>
                    Inf. nutricional por ración
                    {recipe.nutricion.estimada && (
                      <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 align-middle">
                        Estimado
                      </span>
                    )}
                  </h3>
                  <p className="text-[11px] text-gray-400 mb-3">
                    {recipe.nutricion.estimada
                      ? "Estimación a partir de los ingredientes"
                      : "Datos publicados por la fuente original"}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {recipe.nutricion.kcal !== undefined && (
                      <div className="rounded bg-gray-50 p-2">
                        <div className="text-[11px] text-gray-400 uppercase tracking-wide">Calorías</div>
                        <div className="font-medium" style={{ color: "#23282A" }}>{recipe.nutricion.kcal} kcal</div>
                      </div>
                    )}
                    {recipe.nutricion.proteinas_g !== undefined && (
                      <div className="rounded bg-gray-50 p-2">
                        <div className="text-[11px] text-gray-400 uppercase tracking-wide">Proteínas</div>
                        <div className="font-medium" style={{ color: "#23282A" }}>{recipe.nutricion.proteinas_g} g</div>
                      </div>
                    )}
                    {recipe.nutricion.grasas_g !== undefined && (
                      <div className="rounded bg-gray-50 p-2">
                        <div className="text-[11px] text-gray-400 uppercase tracking-wide">Grasas</div>
                        <div className="font-medium" style={{ color: "#23282A" }}>{recipe.nutricion.grasas_g} g</div>
                      </div>
                    )}
                    {recipe.nutricion.carbohidratos_g !== undefined && (
                      <div className="rounded bg-gray-50 p-2">
                        <div className="text-[11px] text-gray-400 uppercase tracking-wide">Carbohidratos</div>
                        <div className="font-medium" style={{ color: "#23282A" }}>{recipe.nutricion.carbohidratos_g} g</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Steps — Cookidoo detailed format */}
          <div className="md:col-span-2">
            <h2 className="text-lg mb-5" style={{ fontWeight: 500, color: "#23282A" }}>Preparación</h2>
            <div className="space-y-6">
              {recipe.pasos_mambo.map((paso) => {
                const tipo = clasificarPaso(paso);
                const enMaquina = tipo === "robot";
                return (
                <div key={paso.paso_numero} id={`paso-${paso.paso_numero}`} className="scroll-mt-24 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm print:break-inside-avoid">
                  {/* Step header */}
                  <div className="flex items-center gap-4 px-5 py-4" style={{ background: "#f8faf8" }}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full text-white text-base font-bold" style={{ background: enMaquina ? "#00AC46" : "#d97706" }}>
                      {paso.paso_numero}
                    </span>
                    <div className="flex-1">
                      <p className="text-[15px] leading-relaxed" style={{ color: "#23282A", fontWeight: 500 }}>
                        {paso.instruccion}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${enMaquina ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}
                    >
                      {enMaquina ? "🔧" : "✋"} {etiquetaLugarPaso(tipo)}
                    </span>
                  </div>
                  {/* Mambo settings — clean grid like Cookidoo */}
                  {enMaquina && (
                  <div className="grid grid-cols-5 divide-x divide-gray-100 border-t border-gray-100">
                    <div className="px-3 py-3 text-center">
                      <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Accesorio</div>
                      <div className="text-sm font-medium" style={{ color: "#23282A" }}>
                        {paso.accesorio === "Cuchillas"
                          ? "🔪 Cuchillas"
                          : paso.accesorio === "Cuchara MamboMix" || paso.accesorio === "Pala MamboMix"
                            ? "🥄 Cuchara MamboMix"
                            : paso.accesorio === "Mariposa"
                              ? "🌀 Mariposa"
                              : paso.accesorio === "Vaporera"
                                ? "♨️ Vaporera"
                                : paso.accesorio === "Cestillo de hervir"
                                  ? "🧺 Cestillo"
                                  : "—"}
                      </div>
                    </div>
                    <div className="px-3 py-3 text-center">
                      <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Velocidad</div>
                      <div className="text-sm font-medium" style={{ color: "#23282A" }}>
                        {paso.velocidad_progresiva && paso.velocidad_progresiva.length > 0
                          ? paso.velocidad_progresiva.join(" → ")
                          : paso.velocidad === "Turbo"
                            ? "⚡ Turbo"
                            : paso.velocidad ?? "—"}
                      </div>
                    </div>
                    <div className="px-3 py-3 text-center">
                      <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Potencia</div>
                      <div className="text-sm font-medium" style={{ color: "#23282A" }}>
                        {paso.potencia_calorifica ?? "—"}
                      </div>
                    </div>
                    <div className="px-3 py-3 text-center">
                      <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Temperatura</div>
                      <div className="text-sm font-medium" style={{ color: "#23282A" }}>
                        {paso.temperatura_c ? `${paso.temperatura_c}°C` : "—"}
                      </div>
                    </div>
                    <div className="px-3 py-3 text-center">
                      <div className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">Tiempo</div>
                      <div className="text-sm font-medium" style={{ color: "#00AC46" }}>
                        {formatTiempo(paso.tiempo_minutos, paso.tiempo_max_minutos)}
                      </div>
                    </div>
                  </div>
                  )}
                  {(paso.sin_convertir || (paso.notas_conversion && paso.notas_conversion.length > 0)) && (
                    <div className="border-t border-gray-100 px-5 py-3 text-xs" style={{ color: "#8a6d3b", background: "#fffaf0" }}>
                      {paso.confianza && paso.confianza !== "alta" && (
                        <p className="font-semibold">Confianza de conversión: {paso.confianza}</p>
                      )}
                      {paso.sin_convertir && (
                        <p className="font-semibold">⚠️ Paso sin convertir del todo: revisar manualmente.</p>
                      )}
                      {paso.notas_conversion?.map((nota, i) => (
                        <p key={i}>• {nota}</p>
                      ))}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        </div>

        </ServingsProvider>

        {/* Affiliate sidebar at bottom */}
        <div className="mt-12 print:hidden">
          <AffiliateProducts
            compact
            accesorios={[
              ...new Set(
                recipe.pasos_mambo
                  .map((p) => p.accesorio)
                  // "Ninguno" no es una herramienta; "Pala MamboMix" es alias
                  // legado de "Cuchara MamboMix" (mismo criterio que la UI).
                  .filter((a) => a !== "Ninguno")
                  .map((a) => (a === "Pala MamboMix" ? "Cuchara MamboMix" : a)),
              ),
            ]}
          />
        </div>

        {GUIA_RELACIONADA[recipe.slug] && (
          <div className="mt-10 rounded-xl border border-gray-200 bg-white p-5 print:hidden">
            <p className="text-sm text-gray-600 leading-relaxed">
              ¿Quieres dominar la técnica? Te explicamos{" "}
              <Link
                href={GUIA_RELACIONADA[recipe.slug].href}
                className="underline"
                style={{ color: "#00AC46" }}
              >
                {GUIA_RELACIONADA[recipe.slug].titulo.toLowerCase()}
              </Link>{" "}
              paso a paso.
            </p>
          </div>
        )}

        <RelatedRecipes
          title={relacionadasPorCategoria ? `Más recetas de ${cat?.nombre}` : "También te pueden gustar"}
          moreHref={relacionadasPorCategoria ? `/categorias/${cat?.slug}` : "/recetas"}
          moreLabel={relacionadasPorCategoria ? "Ver todas" : "Ver todas las recetas"}
          recipes={relacionadas.recipes}
        />

        {/* Fuente */}
        {recipe.fuente_url && (
          <div className="mt-10 pt-6 border-t border-gray-200 text-sm text-gray-400">
            Receta original:{" "}
            <a href={recipe.fuente_url} target="_blank" rel="noopener noreferrer" style={{ color: "#00AC46" }} className="hover:underline">
              {recipe.fuente_url}
            </a>
          </div>
        )}
      </div>

      {/* Pinterest Share floating button */}
      <PinterestShare
        slug={recipe.slug}
        title={recipe.titulo}
        description={recipe.descripcion}
        imageUrl={recipe.imagen}
      />
    </>
  );
}
