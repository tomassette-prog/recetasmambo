import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Molleja de cordero: qué es y cómo prepararla — Guías Mambo",
  description:
    "Qué es la molleja de cordero y qué parte del animal es: cómo limpiarla, cocinarla en la Mambo con ajustes exactos y recetas para aprovecharla.",
  alternates: { canonical: "https://recetasmambo.com/guias/molleja-de-cordero" },
};

export default function MollejaDeCorderoPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <Link href="/guias" className="hover:text-[#00AC46]">Guías</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Molleja de cordero</span>
      </nav>

      <h1 className="text-3xl md:text-4xl mb-6" style={{ fontWeight: 600, color: "#23282A" }}>
        Molleja de cordero: qué es y cómo prepararla
      </h1>

      <p className="text-gray-600 leading-relaxed mb-8">
        Si te has preguntado <strong>qué parte del animal es la molleja</strong>, la respuesta corta:
        no es víscera ni sesos. La molleja es una <strong>glándula</strong> — concretamente el timo y
        el páncreas del cordero (o del ternero), situados en el cuello y el pecho. Tiene una textura
        fina, casi esponjosa, y un sabor suave que la convierte en una de las piezas más apreciadas de
        la cocina de aprovechamiento.
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo limpiar las mollejas
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        La limpieza es la mitad del plato. Retira las membranas y restos que las envuelven, lávalas
        bien bajo el grifo y sécalas antes de cortarlas <strong>por la mitad o en tres trozos</strong>,
        según el tamaño. Sécalas bien: si llevan agua, en la jarra pochan en vez de dorarse.
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo cocinarlas en la Mambo
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        En la robot el truco está en dos fases. Primero un <strong>sofrito de ajo y perejil</strong>{" "}
        (perejil triturado 5 segundos a velocidad 5, ajo 5 segundos a velocidad 6) y después las
        mollejas <strong>10 minutos a 120 °C, velocidad 1, con la Cuchara MamboMix</strong> para que
        se doren sin cortarse. El guiso termina añadiendo vino blanco y caldo y dejando que cojan el
        punto. Servirlas con pan para mojar no es opcional.
      </p>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 mb-8">
        <p className="text-sm text-amber-800 leading-relaxed">
          <strong>Consejo:</strong> si las encuentras enteras, pide al carnicero que te las limpie
          parcialmente — te ahorra media hora de trabajo y no cambia el resultado. Y no las salpimentes
          hasta justo antes de dorarlas, para que suelten menos agua.
        </p>
      </div>

      <div className="rounded-xl p-6 mb-8" style={{ background: "#e6f7ed" }}>
        <p className="text-sm leading-relaxed" style={{ color: "#23282A" }}>
          <strong>La receta completa:</strong> mollejas de cordero al ajillo con su salsa de vino
          blanco, con los siete pasos y sus ajustes exactos —{" "}
          <Link href="/recetas/mollejas-de-cordero" className="underline" style={{ color: "#00AC46" }}>
            Mollejas de cordero en la Mambo
          </Link>
          .
        </p>
      </div>

      <Link href="/recetas/mollejas-de-cordero" className="btn-primary inline-block rounded-lg px-6 py-3">
        Ver la receta de mollejas de cordero →
      </Link>
    </div>
  );
}
