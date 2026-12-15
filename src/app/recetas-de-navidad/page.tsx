import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAllRecipes } from "@/lib/store";
import { categories } from "@/lib/recipes-data";

// Selección manual de recetas navideñas del catálogo. El scraping diario hace
// crecer data/recipes.json; si un slug desaparece, el hub lo ignora sin romperse.
const GRUPOS: Array<{ titulo: string; intro: string; slugs: string[] }> = [
  {
    titulo: "Entrantes y sopas de Navidad",
    intro: "Para abrir el menú de fiestas sin pasar horas en la cocina:",
    slugs: [
      "coctel-de-langostinos-y-pera",
      "volovanes-rellenos-de-revuelto-de-gambas-y-angurinas",
      "mejillones-en-vinagreta-especial-navidad",
      "bavarois-de-gambas-y-langostinos",
      "crema-de-marisco-navidena",
      "sopa-de-navidad-con-pasta-rellena-de-crema-de-quesos",
    ],
  },
  {
    titulo: "Platos principales para las fiestas",
    intro: "Los platos fuertes de Nochebuena, Nochevieja y Reyes, con los tiempos exactos de la Mambo:",
    slugs: [
      "albondigas-de-navidad",
      "pan-de-jamon",
      "cardo-de-navidad",
      "canelones-canecositas",
      "canelones-de-atun",
      "tronco-de-salmon-y-puerros",
      "caracolas-de-lubina-rellenas-con-salsa-de-cava-y-azafran",
      "truchas-asalmonadas-con-patatas",
      "risotto-con-foie-y-setas",
      "solomillos-con-quenelles-de-patata-y-salsa-de-chocolate",
    ],
  },
  {
    titulo: "Postres y dulces de Navidad",
    intro: "Turrón, panettone y dulces de fiesta hechos en la robot:",
    slugs: [
      "turron-de-chocolate-con-pistachos",
      "tarta-de-queso-con-turron-de-chocolate",
      "panettone",
      "galletas-de-navidad",
      "pudin-parfait-de-navidad",
      "sobaos",
      "pudin-de-sobaos-y-fresas",
      "natillas-de-vainilla-con-espuma-de-leche-y-polvo-de-naranja",
      "bizcocho-chocolate-y-pistachos",
      "trufas-de-chocolate-y-nubes",
      "chinoise-de-crema-y-chocolate",
      "crema-de-whisky-baileys",
      "leche-merengada",
      "sorbete-de-cava-y-pomelo",
    ],
  },
];

export const metadata: Metadata = {
  title: "Recetas de Navidad en Mambo | Menús y postres para las fiestas",
  description:
    "Recetas de Navidad en Mambo: turrón, panettone, pan de jamón, canelones y postres de fiestas con tiempos, temperaturas y velocidades exactas para tu Cecotec Mambo.",
  alternates: { canonical: "https://recetasmambo.com/recetas-de-navidad" },
  openGraph: {
    title: "Recetas de Navidad en Mambo",
    description:
      "Menú de Navidad completo en la Mambo: entrantes, platos principales y dulces de fiesta con tiempos, temperaturas y velocidades exactas.",
  },
};

export default function RecetasDeNavidadPage() {
  const porSlug = new Map(getAllRecipes().map((r) => [r.slug, r]));
  const grupos = GRUPOS.map((g) => ({
    ...g,
    recetas: g.slugs.flatMap((s) => {
      const r = porSlug.get(s);
      return r ? [r] : [];
    }),
  }));
  const todas = grupos.flatMap((g) => g.recetas);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Recetas de Navidad en Mambo",
    description: metadata.description as string,
    itemListElement: todas.map((r, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: r.titulo,
      url: `https://recetasmambo.com/recetas/${r.slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <h1 className="text-3xl mb-3" style={{ fontWeight: 400 }}>
        Recetas de Navidad en Mambo
      </h1>
      <p className="text-gray-500 mb-2 max-w-3xl leading-relaxed">
        {todas.length} recetas para montar el menú de fiestas completo con tu robot: entrantes,
        platos principales y dulces de Navidad, todos con los tiempos, temperaturas y velocidades
        convertidos para la Mambo Cooking Total Gourmet. Cada receta indica qué pasos se hacen en la
        robot y cuáles, fuera de ella.
      </p>
      <p className="text-gray-500 mb-8 max-w-3xl leading-relaxed">
        ¿Tienes una receta de Thermomix de la familia? Pégala en el{" "}
        <Link href="/convertir" style={{ color: "#00AC46" }} className="hover:underline">
          convertidor a Mambo
        </Link>{" "}
        y la adaptamos al instante.
      </p>

      {grupos.map((g) => (
        <section key={g.titulo} className="mb-12">
          <h2 className="text-xl mb-1" style={{ fontWeight: 500, color: "#23282A" }}>
            {g.titulo}
          </h2>
          <p className="text-gray-500 mb-5">{g.intro}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {g.recetas.map((r) => {
              const cat = categories.find((c) => c.slug === r.categoria);
              return (
                <Link key={r.id} href={`/recetas/${r.slug}`} className="recipe-card block">
                  <div className="card-image bg-gray-100">
                    {r.imagen ? (
                      <Image
                        src={r.imagen}
                        alt={r.titulo}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : null}
                    {cat && (
                      <span className="category-badge">
                        {cat.icono} {cat.nombre}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-base mb-1 leading-snug" style={{ fontWeight: 700, color: "#23282A" }}>
                      {r.titulo}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">{r.descripcion}</p>
                  </div>
                  <div className="card-meta">
                    <span>⏱ {r.tiempo_total_min} min</span>
                    <span>👥 {r.comensales} pax</span>
                    <span>📊 {r.dificultad}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg mb-2" style={{ fontWeight: 500, color: "#23282A" }}>
          Más recetas para tu Mambo
        </h2>
        <p className="text-gray-500 mb-4 leading-relaxed">
          Cuando pasen las fiestas, sigue cocinando con las{" "}
          <Link href="/recetas" style={{ color: "#00AC46" }} className="hover:underline">
            {getAllRecipes().length} recetas del recetario
          </Link>
          , las{" "}
          <Link href="/batch-cooking" style={{ color: "#00AC46" }} className="hover:underline">
            recetas de batch cooking
          </Link>{" "}
          o las{" "}
          <Link href="/modelos" style={{ color: "#00AC46" }} className="hover:underline">
            guías por modelo de Mambo
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
