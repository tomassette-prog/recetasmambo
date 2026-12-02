import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Velocidad progresiva en Mambo: cómo hacerla a mano — Guías Mambo",
  description:
    "¿Tu receta pide velocidad progresiva 5-7-9 y tu Mambo no la programa? Te explicamos qué es, por qué la Mambo no la tiene y cómo ajustarla a mano en segundos.",
};

export default function VelocidadProgresivaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <Link href="/guias" className="hover:text-[#00AC46]">Guías</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Velocidad progresiva</span>
      </nav>

      <h1 className="text-3xl md:text-4xl mb-6" style={{ fontWeight: 600, color: "#23282A" }}>
        Velocidad progresiva en Mambo: cómo hacerla a mano
      </h1>

      <p className="text-gray-600 leading-relaxed mb-4">
        Si vienes de recetas Thermomix habrás visto instrucciones del tipo «programamos 5 minutos,
        velocidad progresiva 5-7-9». Es una <strong>rampa de velocidad</strong>: empezar batiendo
        a velocidad 5, subir a 7 pasados unos segundos y terminar en 9. Se usa para montar claras
        y nata, emulsionar salsas o dar volumen a masas sin cortar la mezcla.
      </p>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 mb-8">
        <p className="text-sm text-amber-800 leading-relaxed">
          <strong>La realidad en tu Mambo:</strong> la Mambo Cooking Total Gourmet no tiene
          velocidad progresiva programable — no figura en el manual oficial. Lo que sí tiene es un
          mando perfecto para hacerla a mano, y es más fácil de lo que parece.
        </p>
      </div>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo ajustarla a mano, paso a paso
      </h2>
      <ol className="space-y-3 mb-8 text-gray-600 leading-relaxed">
        <li>
          <strong style={{ color: "#23282A" }}>1 · Programa el tiempo y la temperatura</strong> del
          paso como indica la receta, y coloca el accesorio que pida (Mariposa para batir, Cuchara
          MamboMix para remover).
        </li>
        <li>
          <strong style={{ color: "#23282A" }}>2 · Empieza en la velocidad inicial</strong> de la
          rampa (en el ejemplo, 5) y deja unos segundos que la mezcla se asiente.
        </li>
        <li>
          <strong style={{ color: "#23282A" }}>3 · Sube a tramos</strong> hasta la velocidad final:
          pasa a 7 pasados unos segundos y luego a 9. El truco está en no saltarte escalones — la
          rampa gradual es lo que incorpora aire sin romper la mezcla.
        </li>
      </ol>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Límites que debes respetar (del manual oficial)
      </h2>
      <ul className="space-y-2 mb-8 text-gray-600 leading-relaxed list-disc pl-5">
        <li>Con la <strong>Mariposa</strong> (batir claras o nata): no pasar de <strong>velocidad 4</strong>.</li>
        <li>Con la <strong>Cuchara MamboMix</strong> (remover, amasar): no pasar de <strong>velocidad 3</strong>.</li>
        <li>Las velocidades 8-15 admiten un máximo de <strong>5 minutos</strong> de uso continuo; velocidades 1-7, hasta 1 hora (manual p. 63).</li>
      </ul>

      <div className="rounded-xl p-6 mb-8" style={{ background: "#e6f7ed" }}>
        <p className="text-sm leading-relaxed" style={{ color: "#23282A" }}>
          <strong>Truco de nuestro conversor:</strong> cuando conviertes una receta con rampa en
          Recetas Mambo, el paso te sale con su rampa intacta («subiendo la velocidad de forma
          progresiva 5, 7 y 9 — ajústala a mano…») y una nota de conversión que te recuerda
          ajustarla. Nada de pasos convertidos a la mitad en silencio.
        </p>
      </div>

      <Link href="/convertir" className="btn-primary inline-block rounded-lg px-6 py-3">
        Convertir una receta con rampa →
      </Link>
    </div>
  );
}
