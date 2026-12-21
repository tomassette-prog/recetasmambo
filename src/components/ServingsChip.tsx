"use client";

import { useServings } from "./ServingsProvider";

export default function ServingsChip() {
  const { currentServings } = useServings();
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
      👥 {currentServings} comensales
    </span>
  );
}
