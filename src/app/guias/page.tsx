import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Guías Mambo — cómo sacarle el jugo a tu robot Cecotec",
  description:
    "Guías prácticas para tu Cecotec Mambo: velocidad progresiva, cocinar al vapor, accesorios y trucos verificados contra el manual oficial.",
};

const GUIAS = [
  {
    href: "/guias/equivalencias",
    titulo: "Equivalencias Thermomix → Mambo",
    resumen: "El estándar completo de conversión: velocidades, temperaturas, tiempos, accesorios y nomenclatura oficial. Así se lee cada paso de nuestras recetas.",
  },
  {
    href: "/guias/velocidad-progresiva",
    titulo: "Velocidad progresiva en Mambo",
    resumen: "La Mambo no la programa — pero se hace a mano en 10 segundos. Te explicamos cómo, y nuestras recetas ya te marcan la rampa.",
  },
  {
    href: "/guias/cocinar-al-vapor",
    titulo: "Cocinar al vapor con Mambo",
    resumen: "Vaporera de dos niveles y Cestillo de hervir: qué accesorio usar, a qué temperatura, y cómo se traduce el «Varoma» de las recetas Thermomix.",
  },
  {
    href: "/guias/como-hacer-espuma-de-limon",
    titulo: "Cómo hacer espuma de limón en la Mambo",
    resumen: "Los tres momentos clave del postre — piel, crema a 100 °C y nata con la Mariposa — con los ajustes exactos y trucos para que quede aireada.",
  },
  {
    href: "/guias/molleja-de-cordero",
    titulo: "Molleja de cordero: qué es y cómo prepararla",
    resumen: "Qué parte del animal es la molleja, cómo limpiarla y cómo cocinarla en la Mambo en dos fases: sofrito de ajo y perejil y dorado con la Cuchara MamboMix.",
  },
];

export default function GuiasPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-4xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Guías Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed mb-10">
        Todo lo que el manual oficial dice — y lo que no dice — explicado para cocinar de verdad
        con tu robot. Sin inventar cifras: cada consejo está contrastado contra el manual de la
        Mambo Cooking Total Gourmet.
      </p>

      <div className="space-y-4">
        {GUIAS.map((g) => (
          <Link
            key={g.href}
            href={g.href}
            className="block rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-[#00AC46] transition-all"
          >
            <p className="text-xl font-semibold" style={{ color: "#23282A" }}>{g.titulo}</p>
            <p className="text-sm text-gray-600 mt-2">{g.resumen}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-xl p-6" style={{ background: "#e6f7ed" }}>
        <p className="text-sm" style={{ color: "#23282A" }}>
          ¿Una receta tuya tiene un paso que no sabes programar? <Link href="/convertir" className="underline font-medium" style={{ color: "#00AC46" }}>Conviértela</Link> y
          el motor te marca cada aproximación con su nota de confianza.
        </p>
      </div>
    </div>
  );
}
