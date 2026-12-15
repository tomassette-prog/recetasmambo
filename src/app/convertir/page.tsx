"use client";

import { useState } from "react";
import Link from "next/link";
import { clasificarPaso, etiquetaLugarPaso, formatTiempo } from "@/lib/convert";
import { saveMiReceta } from "@/lib/mis-recetas";
import type { Recipe } from "@/lib/types";

type MamboStep = {
  paso_numero: number;
  instruccion: string;
  accesorio: string;
  velocidad: number | string | null;
  temperatura_c: number | null;
  potencia_calorifica: number | null;
  tiempo_minutos: number | null;
  tiempo_max_minutos?: number | null;
  velocidad_progresiva?: number[];
  confianza?: string;
  sin_convertir?: boolean;
  notas_conversion?: string[];
};

type ConvertedRecipe = {
  id: string;
  slug: string;
  titulo: string;
  ingredientes: string[];
  pasos_mambo: MamboStep[];
  fuente_url?: string;
  nutricion?: {
    kcal?: number;
    proteinas_g?: number;
    grasas_g?: number;
    carbohidratos_g?: number;
    estimada?: boolean;
  };
};

export default function ConvertPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConvertedRecipe | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [needsSteps, setNeedsSteps] = useState(false);
  const [stepsText, setStepsText] = useState("");

  async function handleSubmit(e: React.FormEvent, steps?: string) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setWarnings([]);

    try {
      const res = await fetch("/api/recipe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(
          steps !== undefined ? { url, steps } : { url }
        ),
      });

      const json = await res.json();

      if (!json?.ok) {
        throw new Error(json?.error ?? "Error al convertir la receta.");
      }

      setResult(json.result);
      setWarnings(Array.isArray(json.warnings) ? json.warnings : []);
      setNeedsSteps(Boolean(json.needs_steps));
      // Converted recipes have no public /recetas page (catalog pages are
      // built at deploy time), so they live in "Mis recetas" in the browser.
      if (!json.needs_steps && json.result?.slug) {
        saveMiReceta(json.result as Recipe);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function downloadJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${result.titulo.replace(/\s+/g, "_")}.json`;
    a.click();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl mb-2" style={{ fontWeight: 600, color: "#23282A" }}>Convertir Receta</h1>
      <p className="text-gray-600 mb-8">
        Pega la URL de cualquier receta de Thermomix y la convertiremos automáticamente a los ajustes de tu <strong>Mambo Cooking Total Gourmet</strong>.
      </p>

      <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
        <input
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://www.thermorecetas.com/receta-ejemplo/"
          className="flex-1 rounded-lg border border-gray-400 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#00AC46]"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-primary rounded-lg px-6 py-3"
        >
          {loading ? "Convirtiendo..." : "Convertir"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700 mb-8">
          {error}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 text-amber-800 mb-8">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      {needsSteps && result && (
        <div className="rounded-lg border border-gray-200 p-4 mb-8">
          <h3 className="font-semibold mb-2">Pega los pasos de preparación</h3>
          <p className="text-sm text-gray-500 mb-3">
            Abre la receta en su web de origen y copia aquí los pasos tal cual aparecen.
            Nosotros los convertimos a los ajustes de tu Mambo.
          </p>
          <textarea
            value={stepsText}
            onChange={(e) => setStepsText(e.target.value)}
            rows={6}
            placeholder={"1. Precalienta el horno a 180°C...\n2. Introduce la naranja en el vaso..."}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#00AC46]"
          />
          <button
            onClick={(e) => handleSubmit(e, stepsText)}
            disabled={loading || stepsText.trim().length === 0}
            className="btn-primary rounded-lg px-6 py-3 mt-3"
          >
            {loading ? "Convirtiendo..." : "Convertir con estos pasos"}
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              {result.titulo}
              {needsSteps && (
                <span className="ml-3 align-middle rounded bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                  Incompleta — faltan pasos
                </span>
              )}
            </h2>
            {!needsSteps && (
              <div className="flex gap-2">
                <button
                  onClick={downloadJson}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200 transition-colors"
                >
                  📥 Descargar JSON
                </button>
                <Link
                  href="/mis-recetas"
                  className="btn-primary rounded-lg px-4 py-2 text-sm"
                >
                  Ver en Mis recetas →
                </Link>
              </div>
            )}
          </div>

          <div>
            <h3 className="font-semibold mb-2">Ingredientes</h3>
            <ul className="space-y-1">
              {result.ingredientes.map((ing, i) => (
                <li key={i} className="text-sm text-gray-600">• {ing}</li>
              ))}
            </ul>
            {result.nutricion && (
              <div className="mt-3 rounded bg-gray-50 p-3 text-xs text-gray-600">
                <span className="font-semibold">
                  Nutrición por ración ({result.nutricion.estimada
                    ? "estimado a partir de los ingredientes"
                    : "dato de la fuente"}):
                </span>{" "}
                {result.nutricion.kcal !== undefined && `${result.nutricion.kcal} kcal`}
                {result.nutricion.proteinas_g !== undefined && ` · Proteínas ${result.nutricion.proteinas_g} g`}
                {result.nutricion.grasas_g !== undefined && ` · Grasas ${result.nutricion.grasas_g} g`}
                {result.nutricion.carbohidratos_g !== undefined && ` · Carbohidratos ${result.nutricion.carbohidratos_g} g`}
              </div>
            )}
          </div>

          {result.pasos_mambo.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Pasos adaptados a Mambo</h3>
              <div className="space-y-4">
              {result.pasos_mambo.map((paso) => {
                const tipo = clasificarPaso(paso);
                const enMaquina = tipo === "robot";
                return (
                <div key={paso.paso_numero} className="rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full text-white text-xs font-bold" style={{ background: enMaquina ? "#00AC46" : "#d97706" }}>
                      {paso.paso_numero}
                    </span>
                    <span className="text-sm font-medium">Paso {paso.paso_numero}</span>
                    <span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-semibold ${enMaquina ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                      {enMaquina ? "🔧" : "✋"} {etiquetaLugarPaso(tipo)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-3">{paso.instruccion}</p>
                  {enMaquina && (
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div className="rounded bg-gray-50 p-2 text-center">
                      <div className="text-gray-400">Accesorio</div>
                      <div className="font-medium">{paso.accesorio}</div>
                    </div>
                    <div className="rounded bg-gray-50 p-2 text-center">
                      <div className="text-gray-400">Velocidad</div>
                      <div className="font-medium">
                        {paso.velocidad_progresiva && paso.velocidad_progresiva.length > 0
                          ? paso.velocidad_progresiva.join(" → ")
                          : paso.velocidad ?? "—"}
                      </div>
                    </div>
                    <div className="rounded bg-gray-50 p-2 text-center">
                      <div className="text-gray-400">Potencia</div>
                      <div className="font-medium">{paso.potencia_calorifica ?? "—"}</div>
                    </div>
                    <div className="rounded bg-gray-50 p-2 text-center">
                      <div className="text-gray-400">Tiempo</div>
                      <div className="font-medium">{formatTiempo(paso.tiempo_minutos, paso.tiempo_max_minutos)}</div>
                    </div>
                  </div>
                  )}
                  {(paso.sin_convertir || (paso.notas_conversion && paso.notas_conversion.length > 0)) && (
                    <div className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-800">
                      {paso.confianza && paso.confianza !== "alta" && (
                        <p className="font-semibold">Confianza de conversión: {paso.confianza}</p>
                      )}
                      {paso.sin_convertir && (
                        <p className="font-semibold">⚠️ Paso sin convertir del todo: revisar manualmente.</p>
                      )}
                      {paso.notas_conversion?.map((nota, i) => (
                        <p key={i}>• {nota}</p>
                      ))}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
          )}
        </div>
      )}
    </div>
  );
}
