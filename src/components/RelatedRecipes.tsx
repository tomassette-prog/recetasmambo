import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/recipes-data";
import type { Recipe } from "@/lib/types";

type Props = {
  title: string;
  moreHref: string;
  moreLabel: string;
  recipes: Recipe[];
};

// Visual row of related recipes, using the same recipe-card style as the
// home and category grids. Hidden on print (navigation, not recipe content).
export default function RelatedRecipes({ title, moreHref, moreLabel, recipes }: Props) {
  if (recipes.length === 0) return null;

  return (
    <section className="mt-12 print:hidden">
      <div className="section-header">
        <h2 className="section-title">{title}</h2>
        <Link href={moreHref} className="section-link">
          {moreLabel} →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recipes.map((r) => {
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
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl" style={{ background: "#f5f5f5" }}>
                    {cat?.icono ?? "🍽️"}
                  </div>
                )}
                {cat && (
                  <span className="category-badge">
                    {cat.icono} {cat.nombre}
                  </span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-base mb-1 leading-snug" style={{ color: "#23282A", fontWeight: 700 }}>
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
  );
}
