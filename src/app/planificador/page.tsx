import type { Metadata } from "next";
import Link from "next/link";
import { getAllRecipes } from "@/lib/store";
import { generateWeeklyMenu, type RecipeInput } from "@/lib/menu-planner";
import type { PreferenciasDieta } from "@/lib/diet";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Planificador de menús semanales con Mambo — presupuesto y lista de compra",
  description:
    "Planifica tu menú semanal con tu robot Cecotec Mambo: fija presupuesto, elige dietas (vegetariano, vegano, sin gluten, sin lactosa, rico en proteínas) y recibe la lista de la compra con coste estimado.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] ?? "" : v ?? "";
}

export default async function PlanificadorPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const presupuesto = Number(one(sp.presupuesto)) || 60;
  const comensales = Math.min(Math.max(Number(one(sp.comensales)) || 2, 1), 12);
  const proteinasMinimas = Number(one(sp.proteinas)) || undefined;
  const seed = Number(one(sp.seed)) || 7;
  const excluir = one(sp.excluir)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const pref: PreferenciasDieta = {
    vegetariano: one(sp.vegetariano) === "on",
    vegano: one(sp.vegano) === "on",
    sinGluten: one(sp.sin_gluten) === "on",
    sinLactosa: one(sp.sin_lactosa) === "on",
    proteinasMinimas: proteinasMinimas && proteinasMinimas > 0 ? proteinasMinimas : undefined,
    excluir: excluir.length > 0 ? excluir : undefined,
  };
  const hayPreferencias = Object.values(pref).some(
    (v) => v !== undefined && v !== false && !(Array.isArray(v) && v.length === 0)
  );

  const all = getAllRecipes();
  const inputs: RecipeInput[] = all.map((r) => ({
    slug: r.slug,
    titulo: r.titulo,
    categoria: r.categoria,
    ingredientes: r.ingredientes,
    comensales: r.comensales,
  }));
  const nutricionPorSlug = Object.fromEntries(
    all.map((r) => [r.slug, { proteinas_g: r.nutricion?.proteinas_g }])
  );

  const plan = generateWeeklyMenu(inputs, {
    presupuestoSemanal: presupuesto,
    comensales,
    seed,
    preferencias: hayPreferencias ? pref : undefined,
    nutricionPorSlug,
  });

  const paramsOtroMenu = new URLSearchParams({
    presupuesto: String(presupuesto),
    comensales: String(comensales),
    seed: String(seed + 1),
  });
  if (pref.vegetariano) paramsOtroMenu.set("vegetariano", "on");
  if (pref.vegano) paramsOtroMenu.set("vegano", "on");
  if (pref.sinGluten) paramsOtroMenu.set("sin_gluten", "on");
  if (pref.sinLactosa) paramsOtroMenu.set("sin_lactosa", "on");
  if (pref.proteinasMinimas) paramsOtroMenu.set("proteinas", String(pref.proteinasMinimas));
  if (excluir.length > 0) paramsOtroMenu.set("excluir", excluir.join(", "));

  const porDia = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"].map(
    (dia) => ({
      dia,
      comidas: plan.menu.filter((m) => m.dia === dia),
    })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-5xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Tu menú semanal con Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-8">
        Fija tu presupuesto, tus preferencias y cuántos sois a comer: el planificador organiza la
        semana con recetas de tu robot y te da la lista de la compra con un coste estimado. Como
        dicen hasta en Whipp: <em>es una estimación cercana, no un tique exacto</em> — los precios
        reales varían por tienda y semana.
      </p>

      <form method="get" className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <label className="block">
            <span className="text-sm font-medium" style={{ color: "#23282A" }}>Presupuesto semanal (€)</span>
            <input
              type="number"
              name="presupuesto"
              defaultValue={presupuesto}
              min={10}
              className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium" style={{ color: "#23282A" }}>Comensales</span>
            <input
              type="number"
              name="comensales"
              defaultValue={comensales}
              min={1}
              max={12}
              className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium" style={{ color: "#23282A" }}>Proteínas mínimas / ración (g)</span>
            <input
              type="number"
              name="proteinas"
              defaultValue={proteinasMinimas ?? ""}
              min={0}
              placeholder="sin mínimo"
              className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-4 mb-4 text-sm" style={{ color: "#23282A" }}>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="vegetariano" defaultChecked={pref.vegetariano} /> Vegetariano
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="vegano" defaultChecked={pref.vegano} /> Vegano
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="sin_gluten" defaultChecked={pref.sinGluten} /> Sin gluten
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" name="sin_lactosa" defaultChecked={pref.sinLactosa} /> Sin lactosa
          </label>
        </div>

        <label className="block mb-5">
          <span className="text-sm font-medium" style={{ color: "#23282A" }}>
            Excluir ingredientes (separados por comas)
          </span>
          <input
            type="text"
            name="excluir"
            defaultValue={excluir.join(", ")}
            placeholder="cilantro, hígado…"
            className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2"
          />
        </label>

        <button type="submit" className="btn-primary rounded-lg px-6 py-3">
          Generar mi menú
        </button>
      </form>

      {plan.avisos.length > 0 && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-amber-800 mb-8">
          {plan.avisos.map((a, i) => (
            <p key={i}>{a}</p>
          ))}
        </div>
      )}

      {plan.menu.length > 0 && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
            <h2 className="text-2xl" style={{ fontWeight: 600, color: "#23282A" }}>
              Menú de la semana
            </h2>
            <p className="text-lg" style={{ color: "#23282A" }}>
              Coste estimado total:{" "}
              <strong>{plan.costeEstimado.toFixed(2).replace(".", ",")} €</strong> para {comensales}{" "}
              {comensales === 1 ? "persona" : "personas"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {porDia.map((d) => (
              <div key={d.dia} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <p className="font-semibold capitalize mb-3" style={{ color: "#23282A" }}>
                  {d.dia}
                </p>
                {d.comidas.map((m) => (
                  <div key={m.momento} className="mb-3">
                    <p className="text-[11px] text-gray-400 uppercase tracking-wide">{m.momento}</p>
                    <Link
                      href={`/recetas/${m.slug}`}
                      className="text-sm font-medium hover:text-[#00AC46] transition-colors"
                      style={{ color: "#23282A" }}
                    >
                      {m.titulo}
                    </Link>
                    <p className="text-xs text-gray-500">{m.coste.toFixed(2).replace(".", ",")} €</p>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-2xl" style={{ fontWeight: 600, color: "#23282A" }}>
              Lista de la compra
            </h2>
            <div className="flex flex-wrap gap-3">
              <PrintButton />
              <Link
                href={`/planificador?${paramsOtroMenu.toString()}`}
                className="rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors"
              >
                🎲 Proponer otro menú
              </Link>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-10">
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
              {plan.lista.map((i) => (
                <li key={i.ingrediente} className="flex items-baseline justify-between text-sm border-b border-gray-100 pb-1">
                  <span className="capitalize" style={{ color: "#23282A" }}>{i.ingrediente}</span>
                  <span className="text-gray-500">
                    {i.gramos} g · {i.coste.toFixed(2).replace(".", ",")} €
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-400 mt-4">
              Cantidades y precios estimados para {comensales}{" "}
              {comensales === 1 ? "persona" : "personas"}; consulta el precio de tu tienda.
            </p>
          </div>

          <Link
            href="/convertir"
            className="inline-block rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors"
          >
            Añadir tu propia receta con el conversor
          </Link>
        </>
      )}
    </div>
  );
}
