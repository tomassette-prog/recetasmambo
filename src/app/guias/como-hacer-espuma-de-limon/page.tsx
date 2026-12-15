import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cómo hacer espuma de limón en la Mambo — Guías Mambo",
  description:
    "Cómo hacer espuma de limón en la Mambo paso a paso: crema de limón a 100 °C, nata montada con la Mariposa y trucos para que quede ligera. Con la receta y sus ajustes exactos.",
  alternates: { canonical: "https://recetasmambo.com/guias/como-hacer-espuma-de-limon" },
};

export default function EspumaDeLimonPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
      <nav className="breadcrumb mb-4 text-gray-500 text-sm">
        <Link href="/" className="hover:text-[#00AC46]">Inicio</Link>
        <span className="mx-1">›</span>
        <Link href="/guias" className="hover:text-[#00AC46]">Guías</Link>
        <span className="mx-1">›</span>
        <span className="text-gray-700">Espuma de limón</span>
      </nav>

      <h1 className="text-3xl md:text-4xl mb-6" style={{ fontWeight: 600, color: "#23282A" }}>
        Cómo hacer espuma de limón en la Mambo
      </h1>

      <p className="text-gray-600 leading-relaxed mb-8">
        La espuma de limón es un postre de dos texturas: una <strong>crema de limón</strong> densa y
        brillante, y una <strong>nata aireada</strong> que la aligera. Con la robot el proceso se
        reduce a tres programaciones y el resultado es el de una pastelería. Estos son los tres
        momentos donde se juega el éxito — con los ajustes exactos de la receta.
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        1 · La piel del limón, sin parte blanca
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        Lava y seca bien el limón y retira dos trozos de piel <strong>sin nada de la parte blanca</strong>,
        que es lo que amarga. Se pulveriza con el azúcar: <strong>15 segundos, velocidad 9</strong> con
        las cuchillas. Con el azúcar ya aromatizado, añade el zumo, los huevos y la maicena y mezcla
        <strong> 20 segundos a velocidad 4</strong>.
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        2 · La crema: 8 minutos, 100 °C, velocidad 2
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        Este es el paso que cuaja la crema sin cortarse. Programa{" "}
        <strong>8 minutos a 100 °C, velocidad 2</strong>: al terminar tendrás una crema densa con
        algo de cuerpo. Deja templar antes de mezclarla con la nata — si la mezclas muy caliente, la
        nata se desmonta.
      </p>

      <h2 className="text-2xl mb-3" style={{ fontWeight: 600, color: "#23282A" }}>
        3 · La nata, con la Mariposa y vigilando
      </h2>
      <p className="text-gray-600 leading-relaxed mb-6">
        Coloca la <strong>Mariposa</strong> en las cuchillas, vierte la nata y programa{" "}
        <strong>velocidad 4 sin tiempo</strong>: se monta en poco rato y conviene estar pendiente para
        que no se pase y acabe en mantequilla. Reserva una parte para decorar y mezcla el resto con la
        crema de limón templada.
      </p>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 mb-8">
        <p className="text-sm text-amber-800 leading-relaxed">
          <strong>Trucos que se notan:</strong> los huevos, a temperatura ambiente (se integran mejor
          con la crema); la nata, bien fría antes de montar; y las copas, en el frigorífico hasta el
          momento de servir — la espuma gana firmeza y el limón, frescor.
        </p>
      </div>

      <div className="rounded-xl p-6 mb-8" style={{ background: "#e6f7ed" }}>
        <p className="text-sm leading-relaxed" style={{ color: "#23282A" }}>
          <strong>La receta completa con todos los ajustes:</strong> ingredientes en gramos, los siete
          pasos con su tiempo, temperatura y velocidad, y las notas de conversión.{" "}
          <Link href="/recetas/espuma-de-limon" className="underline" style={{ color: "#00AC46" }}>
            Espuma de limón en la Mambo
          </Link>
          . Y si prefieres algo más fresco para el verano, también tienes el{" "}
          <Link href="/recetas/granizado-de-limon" className="underline" style={{ color: "#00AC46" }}>
            granizado de limón
          </Link>
          .
        </p>
      </div>

      <Link href="/recetas/espuma-de-limon" className="btn-primary inline-block rounded-lg px-6 py-3">
        Ver la receta de espuma de limón →
      </Link>
    </div>
  );
}
