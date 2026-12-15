import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllRecipes } from "@/lib/store";

// Model facts kept strictly to what is known: the Mambo Touch app covers the
// connected models (Mambo Cooking, 11090, Touch, Habana, 12090); the 6090-10090
// range predates the connected ecosystem. No invented specs.
const MODELOS: Record<
  string,
  {
    nombre: string;
    tituloSeo: string;
    descripcion: string;
    intro: string[];
    conectada: boolean;
    alias?: string[];
    offset: number;
  }
> = {
  "mambo-touch": {
    nombre: "Mambo Touch",
    tituloSeo: "Recetas para Mambo Touch",
    descripcion:
      "Recetas para Mambo Touch: miles de recetas con tiempo, temperatura, velocidad y accesorio listos para programar en tu robot.",
    intro: [
      "La Mambo Touch es el modelo con pantalla de la gama Cecotec: recetas guiadas y control desde la app Mambo Touch. Nuestras recetas van un paso más allá de lo que trae la app — están adaptadas de las recetas Thermomix más populares y convertidas a los ajustes exactos de tu robot.",
      "Cada paso te dice directamente qué programar: tiempo, temperatura, velocidad y accesorio. Sin traducir, sin adivinar.",
    ],
    conectada: true,
    offset: 0,
  },
  "mambo-12090": {
    nombre: "Mambo 12090",
    tituloSeo: "Recetas para Mambo 12090",
    descripcion:
      "Recetas para Mambo 12090 y 12090 Habana: recetario convertido a los ajustes de tu robot Cecotec, con tiempos, temperaturas y velocidades exactas.",
    intro: [
      "La Mambo 12090 (y su edición 12090 Habana) es uno de los modelos conectados de Cecotec: se gestiona desde la app Mambo Touch. Nuestras recetas están convertidas para programar en ella en segundos — cada paso trae tiempo, temperatura, velocidad y accesorio.",
      "Funcionan igual en la edición Habana: es el mismo robot con otro acabado.",
    ],
    conectada: true,
    alias: ["Mambo 12090 Habana"],
    offset: 15,
  },
  "mambo-11090": {
    nombre: "Mambo 11090",
    tituloSeo: "Recetas para Mambo 11090",
    descripcion:
      "Recetas para Mambo 11090: miles de recetas convertidas a los ajustes de tu robot Cecotec, con tiempo, temperatura, velocidad y accesorio por paso.",
    intro: [
      "La Mambo 11090 forma parte de la generación conectada de Cecotec y se controla desde la app Mambo Touch. Nuestro recetario aprovecha esa potencia: recetas de Thermomix traducidas a los ajustes exactos de tu robot.",
      "Abre la receta, sigue el paso y programa lo que ves: tiempo, temperatura, velocidad y accesorio.",
    ],
    conectada: true,
    offset: 30,
  },
  "mambo-8590": {
    nombre: "Mambo 8590",
    tituloSeo: "Recetas para Cecotec Mambo 8590",
    descripcion:
      "Recetas para Cecotec Mambo 8590: recetario convertido a los ajustes de tu robot, con tiempo, temperatura, velocidad y accesorio en cada paso.",
    intro: [
      "La Mambo 8590 es uno de los modelos clásicos de la gama Cecotec: se programa con los mandos del robot, sin app. Nuestro recetario aprovecha ese formato: recetas convertidas a los ajustes exactos que necesitas, paso a paso.",
      "Cada paso indica si se hace en la robot o fuera de ella, con los ajustes listos para programar. Y si prefieres papel, descarga el recetario en PDF gratis desde la página del libro de recetas.",
    ],
    conectada: false,
    offset: 60,
  },
  "mambo-10090": {
    nombre: "Mambo 10090",
    tituloSeo: "Recetas para Mambo 10090",
    descripcion:
      "Recetas para Mambo 10090 y recetario en PDF: recetas convertidas a los ajustes de tu robot Cecotec, con tiempo, temperatura, velocidad y accesorio por paso.",
    intro: [
      "La Mambo 10090 cierra la generación clásica de la gama Cecotec: se programa con los mandos del robot, sin app. Nuestras recetas están convertidas a sus ajustes para que solo tengas que seguir el paso y programar.",
      "Cada paso indica si se hace en la robot o fuera de ella. Si buscas el recetario de la Mambo 10090 en PDF, también lo tienes: 50 recetas esenciales para descargar gratis.",
    ],
    conectada: false,
    offset: 75,
  },
  "mambo-clasica": {
    nombre: "Mambo clásica (6090–10090)",
    tituloSeo: "Recetas para Mambo clásica (6090, 7090, 8090, 9090, 9590, 10090)",
    descripcion:
      "Recetas para las Mambo clásicas: 6090, 7090, 8090, 8590, 9090, 9590, 10070 y 10090. Recetario convertido a los ajustes estándar de la gama.",
    intro: [
      "Si tu Mambo es una 6090, 7090, 8090, 8590, 9090, 9590, 10070 o 10090, este recetario es para ti. Son los modelos sin conexión de la gama — y eso no les resta nada: las recetas se programan igual, paso a paso, con los mandos del robot.",
      "Todas las recetas indican tiempo, temperatura, velocidad y accesorio, que es lo único que necesitas para cocinar con cualquier Mambo de la casa.",
    ],
    conectada: false,
    offset: 45,
  },
};

type Props = { params: Promise<{ model: string }> };

export function generateStaticParams() {
  return Object.keys(MODELOS).map((model) => ({ model }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { model } = await params;
  const cfg = MODELOS[model];
  if (!cfg) return { title: "Modelo no encontrado" };
  return {
    title: `${cfg.tituloSeo} — Recetas Mambo`,
    description: cfg.descripcion,
  };
}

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

export default async function ModelPage({ params }: Props) {
  const { model } = await params;
  const cfg = MODELOS[model];
  if (!cfg) notFound();

  const all = getAllRecipes();
  const destacadas = [...all.slice(cfg.offset), ...all.slice(0, cfg.offset)].slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <Link href="/modelos" className="hover:text-[#00AC46]">Modelos Mambo</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">{cfg.nombre}</span>
      </nav>

      <h1 className="text-3xl md:text-4xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Recetas para tu {cfg.nombre}
      </h1>

      <div className="max-w-3xl space-y-4 mb-8">
        {cfg.intro.map((p, i) => (
          <p key={i} className="text-gray-600 leading-relaxed">{p}</p>
        ))}
        {cfg.alias && (
          <p className="text-gray-600 leading-relaxed">
            <strong style={{ color: "#23282A" }}>También vale para:</strong> {cfg.alias.join(", ")}.
          </p>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 mb-10 max-w-3xl">
        <h2 className="text-lg mb-2" style={{ fontWeight: 500, color: "#23282A" }}>
          ¿Estas recetas funcionan en mi {cfg.nombre}?
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed">
          Sí. Todas las recetas de Recetas Mambo están convertidas a los ajustes estándar de la gama Mambo:
          cada paso indica <strong>tiempo, temperatura, velocidad y accesorio</strong>, que es exactamente lo
          que se programa en tu robot{cfg.conectada ? " (también desde la app Mambo Touch)" : ""}. Si un paso
          requiere una función muy concreta de otro modelo, lo avisamos en las notas del paso.
        </p>
      </div>

      <h2 className="text-2xl mb-5" style={{ fontWeight: 600, color: "#23282A" }}>
        Recetas destacadas para {cfg.nombre}
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {destacadas.map((r) => (
          <MiniRecipeCard key={r.id} recipe={r} />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/recetas" className="btn-primary rounded-lg px-6 py-3">
          Ver todas las recetas ({all.length})
        </Link>
        <Link href="/convertir" className="rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors">
          Convertir otra receta
        </Link>
        <a href="/recetario-mambo.pdf" className="rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors">
          Descargar recetario PDF
        </a>
      </div>
    </div>
  );
}
