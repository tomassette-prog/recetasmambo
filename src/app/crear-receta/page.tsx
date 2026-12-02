"use client";

import { useState } from "react";
import type { Recipe, MamboStep, AccesorioMambo, Category } from "@/lib/types";
import { categories } from "@/lib/recipes-data";
import { saveMiReceta, slugFromTitulo } from "@/lib/mis-recetas";

type PasoDraft = {
  instruccion: string;
  tiempo_minutos: string;
  temperatura_c: string;
  velocidad: string;
  accesorio: AccesorioMambo;
};

const EMPTY_PASO: PasoDraft = {
  instruccion: "",
  tiempo_minutos: "",
  temperatura_c: "",
  velocidad: "",
  accesorio: "Cuchillas",
};

const ACCESORIOS: AccesorioMambo[] = [
  "Cuchillas",
  "Cuchara MamboMix",
  "Mariposa",
  "Vaporera",
  "Cestillo de hervir",
  "Ninguno",
];

export default function CrearRecetaPage() {
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState<string>("platos-principales");
  const [comensales, setComensales] = useState(4);
  const [tiempoTotal, setTiempoTotal] = useState(30);
  const [dificultad, setDificultad] = useState<"Fácil" | "Media" | "Difícil">("Fácil");
  const [descripcion, setDescripcion] = useState("");
  const [ingredientes, setIngredientes] = useState("");
  const [pasos, setPasos] = useState<PasoDraft[]>([{ ...EMPTY_PASO }]);
  const [guardada, setGuardada] = useState<string | null>(null);

  function buildRecipe(): Recipe | null {
    if (!titulo.trim()) return null;
    const ings = ingredientes.split("\n").map((s) => s.trim()).filter(Boolean);
    const steps: MamboStep[] = pasos
      .filter((p) => p.instruccion.trim())
      .map((p, i) => ({
        paso_numero: i + 1,
        instruccion: p.instruccion.trim(),
        accesorio: p.accesorio,
        velocidad: p.velocidad.trim() === "" ? null : p.velocidad.trim() === "Turbo" ? "Turbo" : Number(p.velocidad),
        temperatura_c: p.temperatura_c.trim() === "" ? null : Number(p.temperatura_c),
        potencia_calorifica: null,
        tiempo_minutos: p.tiempo_minutos.trim() === "" ? null : Number(p.tiempo_minutos),
      }));
    return {
      id: `local-${Date.now()}`,
      slug: slugFromTitulo(titulo),
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || "Receta creada en recetasmambo.com",
      imagen: "/images/own/creador-recetas.svg",
      categoria,
      tiempo_total_min: tiempoTotal,
      comensales,
      dificultad,
      ingredientes: ings,
      pasos_mambo: steps,
      creado_en: new Date().toISOString().slice(0, 10),
      fuente_url: "https://recetasmambo.com/crear-receta",
    };
  }

  function guardar() {
    const recipe = buildRecipe();
    if (!recipe) return;
    saveMiReceta(recipe);
    setGuardada(recipe.slug);
  }

  function descargar() {
    const recipe = buildRecipe();
    if (!recipe) return;
    const blob = new Blob([JSON.stringify(recipe, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${recipe.slug}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function setPaso(idx: number, patch: Partial<PasoDraft>) {
    setPasos(pasos.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-10 max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900">Creador de recetas</h1>
        <p className="text-gray-600 text-sm mt-1">
          Crea tu receta con los parámetros de la Mambo (tiempo, temperatura, velocidad, accesorio) y guárdala en{" "}
          <strong>Mis recetas</strong> — se aloja en tu navegador y la puedes descargar en JSON. Pronto: sincronización
          en la nube.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Título *</label>
              <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Migas de mi abuela"
                className="w-full border rounded-md px-3 py-2 text-sm text-gray-900" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1">Categoría</label>
                <select value={categoria} onChange={(e) => setCategoria(e.target.value)}
                  className="w-full border rounded-md px-3 py-2 text-sm text-gray-900 bg-white">
                  {categories.map((c: Category) => <option key={c.slug} value={c.slug}>{c.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1">Dificultad</label>
                <select value={dificultad} onChange={(e) => setDificultad(e.target.value as "Fácil" | "Media" | "Difícil")}
                  className="w-full border rounded-md px-3 py-2 text-sm text-gray-900 bg-white">
                  <option>Fácil</option>
                  <option>Media</option>
                  <option>Difícil</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1">Comensales</label>
                <input type="number" min={1} value={comensales} onChange={(e) => setComensales(Number(e.target.value) || 1)}
                  className="w-full border rounded-md px-3 py-2 text-sm text-gray-900" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-1">Tiempo total (min)</label>
                <input type="number" min={1} value={tiempoTotal} onChange={(e) => setTiempoTotal(Number(e.target.value) || 1)}
                  className="w-full border rounded-md px-3 py-2 text-sm text-gray-900" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Descripción breve</label>
              <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej: Un clásico de casa, fácil y de aprovechamiento"
                className="w-full border rounded-md px-3 py-2 text-sm text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Ingredientes (uno por línea)</label>
              <textarea value={ingredientes} onChange={(e) => setIngredientes(e.target.value)} rows={5}
                placeholder={"200 g de harina\n2 huevos\n100 g de azúcar"}
                className="w-full border rounded-md px-3 py-2 text-sm text-gray-900 font-mono" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-1">Pasos con parámetros Mambo</label>
              <div className="space-y-3">
                {pasos.map((p, i) => (
                  <div key={i} className="border rounded-md p-3 bg-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-orange-600">PASO {i + 1}</span>
                      {pasos.length > 1 && (
                        <button type="button" onClick={() => setPasos(pasos.filter((_, j) => j !== i))}
                          className="text-xs text-red-600 hover:underline">Quitar</button>
                      )}
                    </div>
                    <textarea value={p.instruccion} onChange={(e) => setPaso(i, { instruccion: e.target.value })} rows={2}
                      placeholder="Ej: Tritura los ingredientes hasta obtener una pasta fina"
                      className="w-full border rounded-md px-2 py-1.5 text-sm text-gray-900" />
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      <input value={p.tiempo_minutos} onChange={(e) => setPaso(i, { tiempo_minutos: e.target.value })}
                        placeholder="Tiempo (min)" className="border rounded-md px-2 py-1 text-xs text-gray-900" />
                      <input value={p.temperatura_c} onChange={(e) => setPaso(i, { temperatura_c: e.target.value })}
                        placeholder="Temp (°C)" className="border rounded-md px-2 py-1 text-xs text-gray-900" />
                      <input value={p.velocidad} onChange={(e) => setPaso(i, { velocidad: e.target.value })}
                        placeholder="Vel (o Turbo)" className="border rounded-md px-2 py-1 text-xs text-gray-900" />
                      <select value={p.accesorio} onChange={(e) => setPaso(i, { accesorio: e.target.value as AccesorioMambo })}
                        className="border rounded-md px-1 py-1 text-xs text-gray-900 bg-white">
                        {ACCESORIOS.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setPasos([...pasos, { ...EMPTY_PASO }])}
                  className="text-sm text-orange-600 font-semibold hover:underline">+ Añadir paso</button>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={guardar} disabled={!titulo.trim()}
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-semibold disabled:opacity-50">
                Guardar en Mis recetas
              </button>
              <button type="button" onClick={descargar} disabled={!titulo.trim()}
                className="px-5 py-2.5 border border-gray-300 text-gray-800 rounded-full text-sm font-semibold hover:bg-gray-100 disabled:opacity-50">
                Descargar JSON
              </button>
            </div>
            {guardada && (
              <p className="text-sm text-green-700">
                ✅ Receta guardada. <a href="/mis-recetas" className="underline font-semibold">Ver Mis recetas →</a>
              </p>
            )}
          </div>

          {/* Preview */}
          <div className="lg:sticky lg:top-8 h-fit">
            <p className="text-xs font-bold text-gray-500 mb-2">VISTA PREVIA</p>
            <div className="bg-white border rounded-xl p-5 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900">{titulo || "Tu receta"}</h2>
              <p className="text-gray-600 text-sm mt-1">{descripcion || "Aquí aparecerá la descripción"}</p>
              <div className="flex flex-wrap gap-2 text-xs text-gray-600 mt-3">
                <span className="bg-gray-100 rounded-full px-2.5 py-1">⏱ {tiempoTotal} min</span>
                <span className="bg-gray-100 rounded-full px-2.5 py-1">👥 {comensales} comensales</span>
                <span className="bg-gray-100 rounded-full px-2.5 py-1">🔥 {dificultad}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mt-4 text-sm">Ingredientes</h3>
              <ul className="text-sm text-gray-700 list-disc pl-5 mt-1 space-y-0.5">
                {ingredientes.split("\n").map((s) => s.trim()).filter(Boolean).map((ing, i) => <li key={i}>{ing}</li>)}
              </ul>
              <h3 className="font-semibold text-gray-900 mt-4 text-sm">Preparación</h3>
              <ol className="text-sm text-gray-700 list-decimal pl-5 mt-1 space-y-1.5">
                {pasos.filter((p) => p.instruccion.trim()).map((p, i) => (
                  <li key={i}>
                    {p.instruccion}
                    {(p.tiempo_minutos || p.temperatura_c || p.velocidad) && (
                      <span className="block text-xs text-orange-600">
                        {[
                          p.tiempo_minutos && `${p.tiempo_minutos} min`,
                          p.temperatura_c && `${p.temperatura_c}°C`,
                          p.velocidad && (p.velocidad === "Turbo" ? "Turbo" : `Vel. ${p.velocidad}`),
                          p.accesorio !== "Ninguno" && p.accesorio,
                        ].filter(Boolean).join(" / ")}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
