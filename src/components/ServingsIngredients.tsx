"use client";

import { scaleIngredientLine } from "@/lib/servings";
import { useServings } from "./ServingsProvider";

function StepperButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-7 w-7 items-center justify-center rounded-full text-base font-bold transition-colors print:hidden disabled:opacity-30"
      style={{ background: "#e6f7ed", color: "#00AC46" }}
    >
      {children}
    </button>
  );
}

export default function ServingsIngredients({ ingredientes }: { ingredientes: string[] }) {
  const {
    originalServings,
    currentServings,
    factor,
    adjustable,
    isModified,
    canDecrement,
    canIncrement,
    decrement,
    increment,
    reset,
  } = useServings();

  if (!adjustable) {
    // No published yield: show the list exactly as stored, no fake control.
    return (
      <>
        <p className="text-xs text-gray-400 mb-3">Para {originalServings} comensales</p>
        <ul className="space-y-3">
          {ingredientes.map((ing, i) => (
            <li key={i} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: "#23282A" }}>
              <span className="mt-1.5 h-2 w-2 rounded-full flex-shrink-0" style={{ background: "#00AC46" }} />
              {ing}
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-xs text-gray-400">Para</span>
        <div className="flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-1.5 py-0.5">
          <StepperButton onClick={decrement} disabled={!canDecrement} label="Quitar un comensal">
            −
          </StepperButton>
          <span
            className="min-w-[1.75rem] text-center text-sm font-bold tabular-nums"
            style={{ color: "#23282A" }}
          >
            {currentServings}
          </span>
          <StepperButton onClick={increment} disabled={!canIncrement} label="Añadir un comensal">
            +
          </StepperButton>
        </div>
        <span className="text-xs text-gray-400">comensales</span>
        {isModified && (
          <>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
              style={{ background: "#e6f7ed", color: "#00AC46" }}
            >
              ×{String(Math.round(factor * 100) / 100).replace(".", ",")}
            </span>
            <button
              type="button"
              onClick={reset}
              className="text-xs font-medium text-gray-500 hover:text-gray-700 underline underline-offset-2 print:hidden"
            >
              ↺ Restablecer
            </button>
          </>
        )}
      </div>
      <ul className="space-y-3">
        {ingredientes.map((ing, i) => (
          <li key={i} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: "#23282A" }}>
            <span className="mt-1.5 h-2 w-2 rounded-full flex-shrink-0" style={{ background: "#00AC46" }} />
            {scaleIngredientLine(ing, factor)}
          </li>
        ))}
      </ul>
    </>
  );
}
