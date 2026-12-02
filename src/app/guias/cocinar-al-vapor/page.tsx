import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cocinar al vapor con Mambo: Vaporera y Cestillo — Guías Mambo",
  description:
    "Cómo cocinar al vapor con tu Cecotec Mambo: Vaporera de dos niveles, Cestillo de hervir, temperaturas y cómo se traduce el «Varoma» de las recetas Thermomix.",
};

export default function CocinarAlVaporPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <Link href="/guias" className="hover:text-[#00AC46]">Guías</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Cocinar al vapor</span>
      </nav>

      <h1 className="text-3xl md:text-4xl mb-6" style={{ fontWeight: 600, color: "#23282A" }}>
        Cocinar al vapor con Mambo: Vaporera y Cestillo
      </h1>

      <p className="text-gray-600 leading-relaxed mb-8">
        El vapor es una de las cocciones donde una robot de cocina brilla: sin grasas añadidas,
        sin vigilancia y conservando nutrientes. Tu Mambo tiene <strong>dos accesorios oficiales</strong>
        para ello, y cada uno tiene su uso (manual pp. 66-68).
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Vaporera de dos niveles: el vapor «grande»
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        Se coloca sobre la jarra — con agua dentro de la jarra y los alimentos en la Vaporera — y
        cocina al vapor sin usar la velocidad de las cuchillas. Es el accesorio para verduras, pescado,
        pollo o arroces al vapor: dos niveles que permiten cocinar dos cosas a la vez (la de abajo
        se cuece antes que la de arriba, tenlo en cuenta al planificar).
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Cestillo de hervir: vapor dentro de la jarra
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        Cocina al vapor <strong>dentro de la jarra</strong>, con el agua por debajo. Dos reglas del
        manual que no debes saltarte: el Cestillo de hervir tiene un máximo de{" "}
        <strong>velocidad 3</strong>, y <strong>nunca se usa junto a la Cuchara MamboMix</strong>
        (manual p. 68).
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        ¿Y el «Varoma» de las recetas Thermomix?
      </h2>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 mb-8">
        <p className="text-sm text-amber-800 leading-relaxed">
          El término «Varoma» <strong>no existe en Mambo</strong> — es el recipiente de vapor de
          Thermomix. Cuando una receta dice «temperatura Varoma» (unos 115 °C), en tu Mambo el
          equivalente de trabajo es <strong>120 °C con la Vaporera de dos niveles</strong>, la
          temperatura de vapor de referencia del manual. No es una equivalencia oficial de
          catálogo, así que vigila el punto de cocción la primera vez.
        </p>
      </div>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Trucos de vapor que funcionan
      </h2>
      <ul className="space-y-2 mb-8 text-gray-600 leading-relaxed list-disc pl-5">
        <li>Salpica de sal el agua de la jarra: elimina olores entre cocciones.</li>
        <li>Corta los alimentos del mismo tamaño para que se cuezan parejos.</li>
        <li>La Vaporera no lleva velocidad: el agua de la jarra es la que hace el trabajo.</li>
        <li>Los límites de uso continuo también aplican: velocidades 1-7, máximo 1 hora.</li>
      </ul>

      <div className="rounded-xl p-6 mb-8" style={{ background: "#e6f7ed" }}>
        <p className="text-sm leading-relaxed" style={{ color: "#23282A" }}>
          <strong>En Recetas Mambo lo traducimos solo:</strong> cada receta que menciona «Varoma»
          viene ya escrita con el vocabulario de tu robot — «Vaporera de dos niveles», «jarra» en
          vez de «vaso», «Cuchara MamboMix» en vez de cuchara a secas. Tú solo programas lo que ves.
        </p>
      </div>

      <Link href="/recetas" className="btn-primary inline-block rounded-lg px-6 py-3">
        Ver recetas al vapor →
      </Link>
    </div>
  );
}
