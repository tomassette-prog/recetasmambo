import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllRecipes } from "@/lib/store";
import { clasificaDieta } from "@/lib/diet";

export const metadata: Metadata = {
  title: "Recetas vegetarianas con Mambo — recetario para tu robot Cecotec",
  description:
    "Recetas vegetarianas y veganas para tu Cecotec Mambo, con tiempos, temperaturas y velocidades convertidas. Verduras, legumbres, cremas y postres sin carne ni pescado.",
};

function MiniRecipeCard({
  recipe,
}: {
  recipe: ReturnType<typeof getAllRecipes>[number];
}) {
  return (
    <Link
      href={`/recetas/${recipe.slug}`}
      className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative h-40 w-full">
        <Image
          src={recipe.imagen}
          alt={recipe.titulo}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="p-3">
        <p
          className="text-sm font-medium leading-snug group-hover:text-[#00AC46] transition-colors"
          style={{ color: "#23282A" }}
        >
          {recipe.titulo}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          ⏱ {recipe.tiempo_total_min} min · {recipe.dificultad}
        </p>
      </div>
    </Link>
  );
}

const BLOQUES = [
  { titulo: "Verduras y hortalizas", categoria: "verduras" },
  { titulo: "Cremas, sopas y potajes", categoria: "sopas-y-cremas" },
  { titulo: "Arroces", categoria: "arroces" },
  { titulo: "Legumbres", categoria: "legumbres" },
  { titulo: "Postres sin carne ni pescado", categoria: "postres" },
  { titulo: "Bebidas y batidos", categoria: "bebidas" },
];

export default function RecetasVegetarianasPage() {
  const all = getAllRecipes();
  const filtradas = all.map((r) => ({ r, d: clasificaDieta(r.ingredientes) }));
  const vegetarianas = filtradas.filter((x) => x.d.vegetariano);
  const veganas = filtradas.filter((x) => x.d.vegano);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">
          Inicio
        </Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Recetas vegetarianas</span>
      </nav>

      <h1
        className="text-3xl md:text-5xl mb-4"
        style={{ fontWeight: 600, color: "#23282A" }}
      >
        Recetas vegetarianas con Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-4">
        Un recetario completo para tu robot sin carne ni pescado:{" "}
        <strong>{vegetarianas.length} recetas vegetarianas</strong> (de las cuales{" "}
        <strong>{veganas.length} son veganas</strong>), todas con los ajustes ya convertidos para
        tu Cecotec Mambo — tiempo, temperatura, velocidad y accesorio por paso.
      </p>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-10">
        La clasificación se hace sobre los <strong>ingredientes reales</strong> de cada receta, no
        sobre etiquetas puestas a mano. Y si además eliminas lactosa o gluten, el planificador de
        menús lo tiene en cuenta para tu semana.
      </p>

      {BLOQUES.map((bloque) => {
        const recetas = vegetarianas
          .filter((x) => x.r.categoria === bloque.categoria)
          .slice(0, 4)
          .map((x) => x.r);
        if (recetas.length === 0) return null;
        return (
          <section key={bloque.titulo} className="mb-12">
            <h2
              className="text-2xl mb-5"
              style={{ fontWeight: 600, color: "#23282A" }}
            >
              {bloque.titulo}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recetas.map((r) => (
                <MiniRecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          </section>
        );
      })}

      <div className="rounded-2xl p-8 mb-10" style={{ background: "#e6f7ed" }}>
        <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
          Planifica tu semana vegetariana
        </h2>
        <p className="text-gray-600 mb-6 max-w-2xl">
          El planificador de menús puede organizar tu semana completa con presupuesto, solo
          recetas vegetarianas o veganas, y con la lista de la compra lista para el súper.
        </p>
        <Link
          href="/planificador?vegetariano=on&presupuesto=60&comensales=2"
          className="btn-primary inline-block rounded-lg px-6 py-3"
        >
          Generar mi menú vegetariano →
        </Link>
      </div>

      <Link
        href="/recetas"
        className="inline-block rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors"
      >
        Ver las {all.length} recetas del recetario
      </Link>
    </div>
  );
}
