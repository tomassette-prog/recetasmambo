import type { Metadata } from "next";
import Link from "next/link";
import { getAllRecipes } from "@/lib/store";

export const metadata: Metadata = {
  title: "Recetas para todos los modelos Mambo — Recetas Mambo",
  description:
    "Recetas para Mambo Touch, Mambo 12090, 11090 y las Mambo clásicas (6090, 7090, 8090, 8590, 9090, 9590, 10070, 10090). Miles de recetas con ajustes exactos para tu robot Cecotec.",
};

const MODELOS = [
  {
    href: "/modelos/mambo-touch",
    nombre: "Mambo Touch",
    detalle: "Modelo con pantalla y recetas guiadas. Control desde la app Mambo Touch.",
  },
  {
    href: "/modelos/mambo-12090",
    nombre: "Mambo 12090 y 12090 Habana",
    detalle: "Generación conectada, gestionable desde la app Mambo Touch.",
  },
  {
    href: "/modelos/mambo-11090",
    nombre: "Mambo 11090",
    detalle: "Generación conectada, control desde la app Mambo Touch.",
  },
  {
    href: "/modelos/mambo-8590",
    nombre: "Mambo 8590",
    detalle: "Modelo clásico sin app: se programa con los mandos. Recetas y recetario en PDF.",
  },
  {
    href: "/modelos/mambo-10090",
    nombre: "Mambo 10090",
    detalle: "Modelo clásico sin app: se programa con los mandos. Recetas y recetario en PDF.",
  },
  {
    href: "/modelos/mambo-clasica",
    nombre: "Mambo clásica: 6090 · 7090 · 8090 · 8590 · 9090 · 9590 · 10070 · 10090",
    detalle: "Los modelos sin conexión de la gama. Se programan igual de bien paso a paso.",
  },
];

export default function ModelosPage() {
  const total = getAllRecipes().length;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-4xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Recetas para tu modelo de Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed mb-8">
        Nuestras {total} recetas están convertidas a los ajustes estándar de la gama Mambo — tiempo,
        temperatura, velocidad y accesorio — así que funcionan en cualquier modelo. Elige el tuyo para
        ver las recetas destacadas y las particularidades de tu robot.
      </p>

      <div className="space-y-4">
        {MODELOS.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-[#00AC46] transition-all"
          >
            <p className="text-lg font-semibold" style={{ color: "#23282A" }}>
              Recetas para {m.nombre}
            </p>
            <p className="text-sm text-gray-600 mt-1">{m.detalle}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl p-6" style={{ background: "#e6f7ed" }}>
        <p className="text-sm" style={{ color: "#23282A" }}>
          ¿No sabes qué modelo tienes? El número aparece en la base del robot. Y si tienes dudas con un
          paso concreto, usa el <Link href="/convertir" className="underline font-medium" style={{ color: "#00AC46" }}>conversor de recetas</Link> o
          escríbenos desde el pie de página.
        </p>
      </div>
    </div>
  );
}
