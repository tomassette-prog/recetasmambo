"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { Recipe } from "@/lib/types";
import {
  getMisRecetasSnapshot,
  subscribeMisRecetas,
  deleteMiReceta,
} from "@/lib/mis-recetas";

export default function MisRecetasPage() {
  const snapshot = useSyncExternalStore(subscribeMisRecetas, getMisRecetasSnapshot, () => "");
  const recetas: Recipe[] = useMemo(
    () => (snapshot ? (JSON.parse(snapshot) as Recipe[]) : []),
    [snapshot]
  );
  const [abierta, setAbierta] = useState<string | null>(null);

  function descargar(r: Recipe) {
    const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${r.slug}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function eliminar(slug: string) {
    if (!confirm("¿Eliminar esta receta?")) return;
    deleteMiReceta(slug);
    setAbierta(null);
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-10 max-w-3xl">
        <h1 className="text-2xl font-bold text-gray-900">Mis recetas</h1>
        <p className="text-gray-600 text-sm mt-1">
          Tus recetas creadas o convertidas se alojan aquí, en tu navegador (localStorage). Puedes descargarlas en JSON
          para guardarlas o compartirlas. Pronto podrás sincronizarlas en la nube.
        </p>
        <div className="mt-4 flex gap-3">
          <a href="/crear-receta" className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-full text-sm font-semibold">
            + Crear receta
          </a>
          <a href="/convertir" className="px-4 py-2 border border-gray-300 text-gray-800 rounded-full text-sm font-semibold hover:bg-gray-100">
            Convertir una receta existente
          </a>
        </div>

        {recetas.length === 0 ? (
          <div className="bg-white border rounded-xl p-8 mt-8 text-center">
            <p className="text-gray-800 font-semibold">Todavía no tienes recetas guardadas</p>
            <p className="text-gray-600 text-sm mt-2">
              Crea una desde cero con el <a href="/crear-receta" className="underline text-orange-600">creador de recetas</a> o
              convierte una existente con el <a href="/convertir" className="underline text-orange-600">conversor</a>.
            </p>
          </div>
        ) : (
          <div className="space-y-3 mt-8">
            {recetas.map((r) => (
              <div key={r.slug} className="bg-white border rounded-xl">
                <button type="button" onClick={() => setAbierta(abierta === r.slug ? null : r.slug)}
                  className="w-full text-left px-5 py-4">
                  <h2 className="font-semibold text-gray-900">{r.titulo}</h2>
                  <p className="text-gray-600 text-sm mt-0.5">{r.descripcion}</p>
                  <div className="flex flex-wrap gap-2 text-xs text-gray-600 mt-2">
                    <span>⏱ {r.tiempo_total_min} min</span>
                    <span>👥 {r.comensales}</span>
                    <span>🔥 {r.dificultad}</span>
                    <span>{r.ingredientes.length} ingredientes</span>
                    <span>{r.pasos_mambo.length} pasos</span>
                  </div>
                </button>
                {abierta === r.slug && (
                  <div className="px-5 pb-5 border-t pt-4">
                    <h3 className="font-semibold text-gray-900 text-sm">Ingredientes</h3>
                    <ul className="text-sm text-gray-700 list-disc pl-5 mt-1 space-y-0.5">
                      {r.ingredientes.map((ing, i) => <li key={i}>{ing}</li>)}
                    </ul>
                    <h3 className="font-semibold text-gray-900 text-sm mt-4">Preparación (Mambo)</h3>
                    <ol className="text-sm text-gray-700 list-decimal pl-5 mt-1 space-y-2">
                      {r.pasos_mambo.map((p) => (
                        <li key={p.paso_numero}>
                          {p.instruccion}
                          <span className="block text-xs text-orange-600">
                            {[
                              p.tiempo_minutos != null && `${p.tiempo_minutos} min`,
                              p.temperatura_c != null && `${p.temperatura_c}°C`,
                              p.velocidad != null && (p.velocidad === "Turbo" ? "Turbo" : `Vel. ${p.velocidad}`),
                              p.accesorio !== "Ninguno" && p.accesorio,
                            ].filter(Boolean).join(" / ") || "Paso manual"}
                          </span>
                        </li>
                      ))}
                    </ol>
                    <div className="flex gap-3 mt-5">
                      <button type="button" onClick={() => descargar(r)}
                        className="px-4 py-2 border border-gray-300 text-gray-800 rounded-full text-xs font-semibold hover:bg-gray-100">
                        Descargar JSON
                      </button>
                      <button type="button" onClick={() => eliminar(r.slug)}
                        className="px-4 py-2 border border-red-200 text-red-600 rounded-full text-xs font-semibold hover:bg-red-50">
                        Eliminar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
