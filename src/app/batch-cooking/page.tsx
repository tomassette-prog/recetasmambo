import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Newsletter from "@/components/Newsletter";
import { getAllRecipes } from "@/lib/store";

export const metadata: Metadata = {
  title: "Batch cooking con Mambo — cocina una vez y come toda la semana",
  description:
    "Batch cooking con tu robot Cecotec Mambo: recetas que aguantan y congelan bien, organizadas para cocinar de una vez y comer toda la semana. Guisos, legumbres, salsas y más.",
};

// Curated by honest criteria: stews, legumes, sauces and bakes keep (or
// freeze) well — the classic batch-cooking families.
const BLOQUES: { titulo: string; texto: string; categoria: string }[] = [
  {
    titulo: "Cazuelas y guisos que mejoran al día siguiente",
    texto: "Estofados, guisos de carne y pescado en salsa: el clásico del batch cooking. Se conservan de lujo en la nevera 3-4 días y casi todos congelan perfectos.",
    categoria: "carnes",
  },
  {
    titulo: "Legumbres: la base de la semana",
    texto: "Una olla de lentejas o garbanzos te resuelve comidas enteras. Aguantan hasta 4 días en la nevera y congelan en raciones.",
    categoria: "legumbres",
  },
  {
    titulo: "Salsas y bases para improvisar",
    texto: "Sofritos, salsas de tomate, pestos… tener una base hecha en la nevera es la diferencia entre cocinar y pedir a domicilio.",
    categoria: "salsas",
  },
  {
    titulo: "Cremas y potajes para el tupper",
    texto: "Sopas y cremas que se calientan en un momento: el almuerzo de oficina por excelencia.",
    categoria: "sopas-y-cremas",
  },
  {
    titulo: "Dulces que aguantan la semana",
    texto: "Bizcochos y postres de cazo: se mantienen tiernos varios días y son el premio del domingo de batch cooking.",
    categoria: "postres",
  },
];

function MiniRecipeCard({ recipe }: { recipe: ReturnType<typeof getAllRecipes>[number] }) {
  return (
    <Link
      href={`/recetas/${recipe.slug}`}
      className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative h-40 w-full">
        <Image src={recipe.imagen} alt={recipe.titulo} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
      </div>
      <div className="p-3">
        <p className="text-sm font-medium leading-snug group-hover:text-[#00AC46] transition-colors" style={{ color: "#23282A" }}>
          {recipe.titulo}
        </p>
        <p className="text-xs text-gray-500 mt-1">⏱ {recipe.tiempo_total_min} min · {recipe.dificultad}</p>
      </div>
    </Link>
  );
}

export default function BatchCookingPage() {
  const all = getAllRecipes();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Batch cooking</span>
      </nav>

      <h1 className="text-3xl md:text-5xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Batch cooking con Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-4">
        Cocinar una vez y comer toda la semana: eso es batch cooking, y tu Cecotec Mambo es la
        herramienta perfecta para ello — ollas grandes, guisos sin vigilancia y cocciones que
        trabajan mientras tú haces otra cosa. Aquí tienes las recetas que mejor aguantan y
        congelan, organizadas para planificar tu semana.
      </p>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-10">
        Consejo de cocina: prepara los <strong>domingos de batch cooking</strong> con dos cazuelas
        y una base de sofrito — con las recetas de esta página tienes 4-5 días de comidas resueltos.
      </p>

      {BLOQUES.map((bloque) => {
        const recetas = all.filter((r) => r.categoria === bloque.categoria).slice(0, 4);
        return (
          <section key={bloque.titulo} className="mb-12">
            <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
              {bloque.titulo}
            </h2>
            <p className="text-gray-600 max-w-3xl mb-5">{bloque.texto}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recetas.map((r) => (
                <MiniRecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          </section>
        );
      })}

      <div className="rounded-2xl p-8 mb-10" style={{ background: "#f8faf8" }}>
        <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
          ¿Tienes tu propia receta de batch cooking?
        </h2>
        <p className="text-gray-600 mb-6 max-w-2xl">
          Si cocinas con recetas de Thermomix, conviértelas a los ajustes de tu Mambo y añádelas a tu planificación semanal.
        </p>
        <Link href="/convertir" className="btn-primary inline-block rounded-lg px-6 py-3">
          Convertir mi receta
        </Link>
      </div>

      <div className="rounded-2xl p-8" style={{ background: "#e6f7ed" }}>
        <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
          Plan de batch cooking en tu correo
        </h2>
        <p className="text-gray-600 mb-6 max-w-2xl">
          Ideas de batch cooking con Mambo, organizadas por temporada, una vez por semana.
        </p>
        <Newsletter />
      </div>
    </div>
  );
}
