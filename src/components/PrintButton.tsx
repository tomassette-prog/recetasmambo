"use client";

export default function PrintButton({ label = "Imprimir lista" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg border border-gray-300 px-6 py-3 text-gray-700 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors print:hidden"
    >
      🖨 {label}
    </button>
  );
}
