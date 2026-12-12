import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Equivalencias Thermomix → Mambo — Estándar Recetas Mambo",
  description:
    "Todas las equivalencias de conversión Thermomix → Cecotec Mambo Cooking Total Gourmet, definidas: velocidades, temperaturas, tiempos, accesorios y nomenclatura oficial de la Mambo.",
};

const EQUIVALENCIAS = [
  ["Velocidad 0-10", "Velocidad 0-10 (misma escala)", "Las dos jarras comparten escala 0-10."],
  ["«Velocidad cuchara»", "Cuchara MamboMix, velocidad 1", "Remueve sin cortar (función SlowMambo). La Cuchara MamboMix admite hasta velocidad 3."],
  ["«Velocidad Varoma»", "Cuchara MamboMix, velocidad 1", "Remover suave; la Mambo no tiene velocidad Varoma."],
  ["«Modo espiga» (amasar)", "Cuchara MamboMix, velocidad 3", "Amasado sin cortar; 3 es el máximo del accesorio."],
  ["«Giro a la izquierda»", "Cuchara MamboMix (función SlowMambo)", "La Mambo no tiene giro inverso: la Cuchara MamboMix remueve sin cortar, que es el efecto buscado."],
  ["«Velocidad máxima»", "Velocidad 10", "Máximo de la escala común 0-10."],
  ["«Temperatura Varoma» (≈115 °C)", "120 °C en la jarra, SIN accesorio", "La Mambo no tiene modo Varoma: 120 °C es su temperatura de referencia de hervor/vapor. La Vaporera solo se usa si la receta la sitúa («el Varoma», «al vapor»)."],
  ["Velocidades «y medio» (3 1/2…)", "Entero más cercano (4)", "La Mambo solo admite velocidades enteras; el texto conserva el original."],
  ["«Velocidad progresiva 5-7-9»", "Sube a mano 5 → 7 → 9", "La Mambo no programa rampas; te lo indicamos en cada paso."],
  ["«A la misma velocidad/temperatura»", "Repite la del paso anterior", "La Mambo no guarda la programación entre pasos."],
  ["«Hasta que esté en su punto»", "Sin tiempo fijo", "Cocina según el punto que describe el paso (montar, dorar, espesar…)."],
  ["«Con la espátula» (remover)", "Cuchara MamboMix", "La espátula de Thermomix no es compatible con la Mambo."],
];

const LIMITES = [
  ["Escala de velocidad", "0-10 (jarra Unique XL) · 0-15 (jarra Victory XL)"],
  ["Rango de temperatura", "37-180 °C"],
  ["Turbo", "Máximo 5 segundos por pulsación y solo con cuchillas"],
  ["Velocidad 1-7", "Máximo 1 hora continuada"],
  ["Velocidad 8 o superior", "Máximo 5 minutos continuados"],
  ["Cuchara MamboMix", "Hasta velocidad 3 · hasta 2000-2500 g de masa"],
  ["Mariposa", "Hasta velocidad 4"],
  ["Cestillo de hervir", "Hasta velocidad 3"],
  ["Vaporera de dos niveles", "Sin velocidad (solo cocción al vapor)"],
];

export default function EquivalenciasPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-4xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Equivalencias Thermomix → Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed mb-10">
        Todas nuestras recetas se adaptan con este mismo estándar, contrastado contra el manual
        oficial de la Mambo Cooking Total Gourmet. Si un paso de una receta dice «Cuchara MamboMix,
        velocidad 1», esto es exactamente lo que tienes que hacer en tu robot — sin dudas.
      </p>

      <h2 className="text-2xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo leer cada paso
      </h2>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-10">
        <p className="text-gray-700 leading-relaxed">
          Cada paso de nuestras recetas lleva su programación en fichas: <strong>Accesorio</strong> (qué
          colocar en la jarra), <strong>Velocidad</strong>, <strong>Temperatura</strong> y <strong>Tiempo</strong>.
          Si una ficha pone «—», ese parámetro no se programa en ese paso. La{" "}
          <strong>potencia calorífica</strong> se deja siempre en su configuración por defecto: la
          Mambo la ajusta sola según la temperatura.
        </p>
      </div>

      <h2 className="text-2xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Equivalencias de programación
      </h2>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm mb-10">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200" style={{ background: "#f8faf9" }}>
              <th className="px-4 py-3 font-semibold" style={{ color: "#23282A" }}>En la receta original (Thermomix)</th>
              <th className="px-4 py-3 font-semibold" style={{ color: "#23282A" }}>En tu Mambo</th>
              <th className="px-4 py-3 font-semibold" style={{ color: "#23282A" }}>Qué significa</th>
            </tr>
          </thead>
          <tbody>
            {EQUIVALENCIAS.map(([origen, mambo, nota]) => (
              <tr key={origen} className="border-b border-gray-100 align-top">
                <td className="px-4 py-3 text-gray-700">{origen}</td>
                <td className="px-4 py-3 font-medium" style={{ color: "#00AC46" }}>{mambo}</td>
                <td className="px-4 py-3 text-gray-600">{nota}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Límites de tu Mambo (manual oficial)
      </h2>
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm mb-10">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200" style={{ background: "#f8faf9" }}>
              <th className="px-4 py-3 font-semibold" style={{ color: "#23282A" }}>Parámetro</th>
              <th className="px-4 py-3 font-semibold" style={{ color: "#23282A" }}>Límite documentado</th>
            </tr>
          </thead>
          <tbody>
            {LIMITES.map(([param, limite]) => (
              <tr key={param} className="border-b border-gray-100">
                <td className="px-4 py-3 text-gray-700">{param}</td>
                <td className="px-4 py-3 text-gray-600">{limite}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="text-2xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Los accesorios, con su nombre oficial
      </h2>
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-10">
        <ul className="space-y-2 text-gray-700">
          <li><strong>Cuchillas</strong> — triturar, picar, emulsionar, sofreír removiendo.</li>
          <li><strong>Cuchara MamboMix</strong> — amasar y remover sin cortar (función SlowMambo).</li>
          <li><strong>Mariposa</strong> — montar claras o nata, mezclar suave.</li>
          <li><strong>Vaporera de dos niveles</strong> — cocinar al vapor sobre la jarra.</li>
          <li><strong>Cestillo de hervir</strong> — cocinar al vapor dentro de la jarra.</li>
          <li><strong>Vaso medidor</strong> — tapa de la jarra con abertura para verter.</li>
        </ul>
      </div>

      <div className="mt-10 rounded-xl p-6" style={{ background: "#e6f7ed" }}>
        <p className="text-sm" style={{ color: "#23282A" }}>
          ¿Quieres llevar tus propias recetas a la Mambo con estas mismas reglas?{" "}
          <Link href="/convertir" className="underline font-medium" style={{ color: "#00AC46" }}>
            Conviértelas aquí
          </Link>{" "}
          — cada paso sale con su programación y sus notas, igual que en nuestras recetas.
        </p>
      </div>
    </div>
  );
}
