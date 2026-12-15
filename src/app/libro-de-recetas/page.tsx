import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Newsletter from "@/components/Newsletter";
import { getAllRecipes } from "@/lib/store";
import { categories } from "@/lib/recipes-data";

export const metadata: Metadata = {
  title: "Libro de recetas Mambo: recetario en PDF gratis | Recetas Mambo",
  description:
    "El recetario de la Cecotec Mambo en PDF: 50 recetas esenciales para descargar gratis y más de 750 recetas organizadas por categoría, con tiempo, temperatura y velocidad para tu robot de cocina.",
};

export default function LibroRecetasPage() {
  const all = getAllRecipes();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Libro de recetas</span>
      </nav>

      <h1 className="text-3xl md:text-5xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        El libro de recetas Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-4">
        Estás buscando el libro de recetas para tu Cecotec Mambo — y aquí lo tienes, vivo y creciendo
        cada día. Más de {all.length} recetas probadas, organizadas por categoría y con los ajustes
        ya convertidos para tu robot de cocina: <strong>tiempo, temperatura, velocidad y accesorio</strong>,
        paso a paso.
      </p>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-10">
        A diferencia de un libro en papel, este recetario se actualiza solo: cada día entran recetas
        nuevas adaptadas de las recetas Thermomix más populares, con imágenes propias y valor nutricional.
        Y si prefieres algo en papel, también puedes{" "}
        <a href="/recetario-mambo.pdf" className="underline" style={{ color: "#00AC46" }}>
          descargar el recetario en PDF gratis
        </a>
        .
      </p>

      <div className="rounded-2xl p-8 mb-12" style={{ background: "#f8faf8" }}>
        <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
          Descarga el recetario en PDF (gratis)
        </h2>
        <p className="text-gray-600 mb-4 max-w-2xl">
          <strong>Recetario Mambo: 50 recetas esenciales</strong>, una selección de imprescindibles por
          categoría con los ajustes de cada paso y su etiqueta de{" "}
          <strong>«En la Mambo» o «Fuera de la Mambo»</strong>. Listo para imprimir y tenerlo en la cocina.
        </p>
        <a href="/recetario-mambo.pdf" className="btn-primary inline-block rounded-lg px-6 py-3">
          Descargar el PDF (50 recetas) →
        </a>
      </div>

      <h2 className="text-2xl mb-5" style={{ fontWeight: 600, color: "#23282A" }}>
        Explora el libro por categorías
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {categories.map((cat) => {
          const recetas = all.filter((r) => r.categoria === cat.slug);
          const muestra = recetas.slice(0, 3);
          return (
            <div key={cat.slug} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-lg font-semibold mb-1" style={{ color: "#23282A" }}>
                <Link href={`/categorias/${cat.slug}`} className="hover:text-[#00AC46] transition-colors">
                  {cat.icono} Recetas de {cat.nombre.toLowerCase()}
                </Link>
              </p>
              <p className="text-xs text-gray-500 mb-3">{recetas.length} recetas</p>
              <div className="space-y-2">
                {muestra.map((r) => (
                  <Link key={r.id} href={`/recetas/${r.slug}`} className="flex items-center gap-3 group">
                    <span className="relative h-10 w-10 rounded-full overflow-hidden flex-shrink-0">
                      <Image src={r.imagen} alt={r.titulo} fill className="object-cover" sizes="40px" />
                    </span>
                    <span className="text-sm text-gray-600 group-hover:text-[#00AC46] transition-colors leading-snug">
                      {r.titulo}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="text-2xl mb-5" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo usar este libro de recetas con tu robot
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="font-semibold mb-2" style={{ color: "#23282A" }}>1 · Elige la receta</p>
          <p className="text-sm text-gray-600">Busca por categoría o usa el buscador. Cada receta indica raciones, tiempo total y dificultad.</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="font-semibold mb-2" style={{ color: "#23282A" }}>2 · Programa los pasos</p>
          <p className="text-sm text-gray-600">Cada paso trae sus ajustes Mambo: tiempo, temperatura, velocidad y accesorio. Se programan igual en toda la gama.</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="font-semibold mb-2" style={{ color: "#23282A" }}>3 · Añade tus propias recetas</p>
          <p className="text-sm text-gray-600">¿Tienes una receta Thermomix favorita? <Link href="/convertir" className="underline" style={{ color: "#00AC46" }}>Conviértela</Link> en segundos y cuéntanos qué tal salió.</p>
        </div>
      </div>

      <div className="rounded-2xl p-8" style={{ background: "#f8faf8" }}>
        <h2 className="text-2xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>
          Recibe recetas nuevas cada semana
        </h2>
        <p className="text-gray-600 mb-6 max-w-2xl">
          Te mandamos las recetas nuevas del libro, organizadas por temporada, directamente a tu correo.
        </p>
        <Newsletter />
      </div>

      <div className="mt-10">
        <Link href="/recetas" className="btn-primary inline-block rounded-lg px-6 py-3">
          Ver las {all.length} recetas del libro →
        </Link>
      </div>
    </div>
  );
}
