"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 20;

type ServingsContextValue = {
  originalServings: number;
  currentServings: number;
  /** currentServings / originalServings. Always 1 when the recipe has no yield. */
  factor: number;
  adjustable: boolean;
  isModified: boolean;
  canDecrement: boolean;
  canIncrement: boolean;
  decrement: () => void;
  increment: () => void;
  reset: () => void;
};

const ServingsContext = createContext<ServingsContextValue | null>(null);

export function ServingsProvider({
  originalServings,
  children,
}: {
  originalServings: number;
  children: ReactNode;
}) {
  const [currentServings, setCurrentServings] = useState(originalServings);

  // Recipes scraped without a yield (comensales 0) can't be scaled honestly.
  const adjustable = originalServings > 0;
  const maxServings = Math.max(MAX_SERVINGS, originalServings);

  const value = useMemo<ServingsContextValue>(
    () => ({
      originalServings,
      currentServings,
      factor: adjustable ? currentServings / originalServings : 1,
      adjustable,
      isModified: currentServings !== originalServings,
      canDecrement: adjustable && currentServings > MIN_SERVINGS,
      canIncrement: adjustable && currentServings < maxServings,
      decrement: () => setCurrentServings((n) => Math.max(MIN_SERVINGS, n - 1)),
      increment: () => setCurrentServings((n) => Math.min(maxServings, n + 1)),
      reset: () => setCurrentServings(originalServings),
    }),
    [originalServings, currentServings, adjustable, maxServings]
  );

  return <ServingsContext.Provider value={value}>{children}</ServingsContext.Provider>;
}

export function useServings(): ServingsContextValue {
  const context = useContext(ServingsContext);
  if (!context) {
    throw new Error("useServings must be used within a ServingsProvider");
  }
  return context;
}
