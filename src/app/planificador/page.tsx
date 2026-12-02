import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllRecipes } from "@/lib/store";
import { generateWeeklyMenu, type RecipeInput, type MenuSlot } from "@/lib/menu-planner";
import type { PreferenciasDieta } from "@/lib/diet";
import PrintButton from "@/components/PrintButton";

export const metadata: Metadata = {
  title: "Planificador de menús semanales con Mambo — presupuesto y lista de compra",
  description:
    "Planifica tu menú semanal con recetas de tu robot Cecotec Mambo: fija presupuesto, comensales, tiempo máximo y dietas (vegetariano, vegano, sin gluten, sin lactosa, rico en proteínas) y recibe la lista de la compra con coste estimado.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] ?? "" : v ?? "";
}

function euros(n: number): string {
  return `${n.toFixed(2).replace(".", ",")} €`;
}

function TarjetaPlato({ m }: { m: MenuSlot }) {
  return (
    <div className="flex gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
      <Link href={`/recetas/${m.slug}`} className="relative h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {m.imagen && (
          <Image src={m.imagen} alt={m.titulo} fill sizes="112px" className="object-cover" />
        )}
      </Link>
      <div className="min-w-0">
        <Link
          href={`/recetas/${m.slug}`}
          className="text-sm font-semibold leading-snug hover:text-[#00AC46] transition-colors block"
          style={{ color: "#23282A" }}
        >
          {m.titulo}
        </Link>
        <p className="text-xs text-gray-500 mt-1">
          {m.tiempo_total_min ? `⏱ ${m.tiempo_total_min} min · ` : ""}
          {euros(m.costePorRacion)}/ración
        </p>
        {m.alternativas.length > 0 && (
          <p className="text-[11px] text-gray-500 mt-1 leading-snug">
            <span className="font-semibold">Otras ideas:</span>{" "}
            {m.alternativas.map((a, i) => (
              <span key={a.slug}>
                {i > 0 && ", "}
                <Link href={`/recetas/${a.slug}`} className="underline hover:text-[#00AC46]">
                  {a.titulo}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

export default async function PlanificadorPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const presupuesto = Number(one(sp.presupuesto)) || 60;
  const comensales = Math.min(Math.max(Number(one(sp.comensales)) || 2, 1), 12);
  const proteinasMinimas = Number(one(sp.proteinas)) || undefined;
  const seed = Number(one(sp.seed)) || 7;
  const tiempoMax = Number(one(sp.tiempo)) || undefined;
  const soloCenas = one(sp.solo_cena) === "on";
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
    imagen: r.imagen,
    tiempo_total_min: r.tiempo_total_min,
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
    tiempoMaxMin: tiempoMax,
    momentos: soloCenas ? ["cena"] : ["comida", "cena"],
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
  if (tiempoMax) paramsOtroMenu.set("tiempo", String(tiempoMax));
  if (soloCenas) paramsOtroMenu.set("solo_cena", "on");

  const porDia = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"].map(
    (dia) => ({
      dia,
      comidas: plan.menu.filter((m) => m.dia === dia),
    })
  );

  const porSeccion = new Map<string, { total: number; items: typeof plan.lista }>();
  for (const item of plan.lista) {
    const grupo = porSeccion.get(item.seccion) ?? { total: 0, items: [] };
    grupo.total += item.coste;
    grupo.items.push(item);
    porSeccion.set(item.seccion, grupo);
  }

  const pctPresupuesto = plan.costeEstimado > 0
    ? Math.min(Math.round((plan.costeEstimado / presupuesto) * 100), 100)
    : 0;
  const dentroPresupuesto = plan.costeEstimado <= presupuesto;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-5xl mb-4" style={{ fontWeight: 600, color: "#23282A" }}>
        Tu menú semanal con Mambo
      </h1>
      <p className="text-gray-600 leading-relaxed max-w-3xl mb-8">
        Fija tu presupuesto, tus preferencias y cuántos sois a comer: el planificador elige{" "}
        <strong>recetas reales de nuestra colección</strong> para cada día, con foto, tiempo y coste
        por ración, y te da la lista de la compra organizada por secciones. Como dicen hasta en
        Whipp: <em>es una estimación cercana, no un tique exacto</em> — los precios reales varían
        por tienda y semana.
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <label className="block">
            <span className="text-sm font-medium" style={{ color: "#23282A" }}>Tiempo máximo por plato</span>
            <select
              name="tiempo"
              defaultValue={tiempoMax ?? ""}
              className="mt-1 w-full rounded-lg border border-gray-400 px-3 py-2 bg-white"
            >
              <option value="">El que sea</option>
              <option value="30">Hasta 30 min</option>
              <option value="60">Hasta 1 hora</option>
              <option value="90">Hasta 1 h 30</option>
            </select>
          </label>
          <div className="flex flex-col justify-end pb-1">
            <div className="flex flex-wrap gap-4 text-sm" style={{ color: "#23282A" }}>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" name="solo_cena" defaultChecked={soloCenas} /> Solo cenas
              </label>
            </div>
          </div>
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
          {/* Budget meter */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm mb-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl" style={{ fontWeight: 600, color: "#23282A" }}>
                Menú de la semana
              </h2>
              <p className="text-lg" style={{ color: "#23282A" }}>
                Coste estimado: <strong>{euros(plan.costeEstimado)}</strong> de{" "}
                {euros(presupuesto)} · {euros(plan.costePorRacion)}/ración · {comensales}{" "}
                {comensales === 1 ? "persona" : "personas"}
              </p>
            </div>
            <div className="mt-3 h-3 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${dentroPresupuesto ? "bg-[#00AC46]" : "bg-amber-500"}`}
                style={{ width: `${pctPresupuesto}%` }}
              />
            </div>
            <p className={`mt-2 text-sm ${dentroPresupuesto ? "text-[#00AC46]" : "text-amber-700"}`}>
              {dentroPresupuesto
                ? `✅ Dentro de tu presupuesto (${euros(presupuesto - plan.costeEstimado)} de margen)`
                : `⚠️ ${euros(plan.costeEstimado - presupuesto)} por encima de tu presupuesto — prueba a subir el presupuesto o pulsa "Proponer otro menú"`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-12">
            {porDia.map((d) => (
              <div key={d.dia}>
                <p className="font-semibold capitalize mb-3" style={{ color: "#23282A" }}>
                  {d.dia}
                </p>
                <div className="space-y-3">
                  {d.comidas.map((m) => (
                    <div key={m.momento}>
                      <p className="text-[11px] text-gray-400 uppercase tracking-wide mb-1">{m.momento}</p>
                      <TarjetaPlato m={m} />
                    </div>
                  ))}
                </div>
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

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm mb-12">
            {[...porSeccion.entries()].map(([seccion, grupo]) => (
              <div key={seccion} className="mb-6 last:mb-0">
                <div className="flex items-baseline justify-between border-b border-gray-100 pb-2">
                  <h3 className="font-semibold" style={{ color: "#23282A" }}>{seccion}</h3>
                  <p className="text-sm text-gray-600">{euros(grupo.total)}</p>
                </div>
                <ul className="mt-2 space-y-1">
                  {grupo.items.map((item) => (
                    <li key={item.ingrediente} className="flex items-baseline justify-between text-sm">
                      <span className="text-gray-700">
                        <span className="font-medium capitalize">{item.ingrediente}</span>{" "}
                        <span className="text-gray-500">
                          {item.gramos >= 1000
                            ? `${(item.gramos / 1000).toFixed(1).replace(".", ",")} kg`
                            : `${item.gramos} g`}
                        </span>
                      </span>
                      <span className="text-gray-600">{euros(item.coste)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-xs text-gray-500 mt-4">
              Precios orientativos («precio medio de mercado»). Es una estimación cercana, no un
              tique exacto: varía según tienda y semana.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
