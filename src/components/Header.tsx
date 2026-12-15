"use client";

import { useState } from "react";
import Link from "next/link";
import { categories } from "@/lib/recipes-data";

const NAV_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/recetas", label: "Recetas" },
  { href: "/categorias", label: "Categorías" },
  { href: "/planificador", label: "Planificador de menús" },
  { href: "/convertir", label: "Convertir Receta" },
  { href: "/crear-receta", label: "Creador de recetas" },
  { href: "/mis-recetas", label: "Mis recetas" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 py-3">
          {/* Left: Menu button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#00AC46] transition-colors"
            aria-label="Abrir menú"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <span className="hidden sm:inline">Menú</span>
          </button>

          {/* Center: Brand */}
          <Link href="/" className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
            <span className="text-xl leading-none mb-0.5">🍳</span>
            <span className="text-base sm:text-lg font-bold tracking-tight leading-tight" style={{ color: "#23282A" }}>
              Mambo Cooking Total Gourmet
            </span>
            <span className="text-[10px] sm:text-xs text-gray-600 font-medium tracking-wide">
              Recetas Thermomix adaptadas
            </span>
          </Link>

          {/* Right: creator + converter CTAs */}
          <div className="flex items-center gap-2">
            <Link href="/convertir" className="hidden sm:inline-flex rounded-full border border-gray-300 text-xs sm:text-sm px-3 sm:px-4 py-2 font-semibold text-gray-800 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors">
              Convertir
            </Link>
            <Link href="/crear-receta" className="btn-primary text-xs sm:text-sm px-3 sm:px-5 py-2">
              Crear receta
            </Link>
          </div>
        </div>

        {/* Main navigation — always visible on desktop */}
        <nav className="hidden lg:block border-t border-gray-100">
          <div className="mx-auto max-w-7xl flex items-center justify-center gap-6 px-6 py-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-gray-700 hover:text-[#00AC46] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* Category strip — always visible */}
        <div className="border-t border-gray-100 overflow-x-auto">
          <div className="mx-auto max-w-7xl flex items-center gap-1 px-4 sm:px-6 py-2 whitespace-nowrap">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/categorias/${c.slug}`}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-[#00AC46] transition-colors"
              >
                <span>{c.icono}</span>
                {c.nombre}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Sidebar overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-[100]">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />
          {/* Sidebar */}
          <nav className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <span className="font-bold text-[#23282A]">Menú</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="text-gray-400 hover:text-gray-700"
                aria-label="Cerrar menú"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="flex-1 py-2 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-5 py-3 text-[15px] text-[#23282A] hover:bg-gray-50 hover:text-[#00AC46] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <div className="border-t border-gray-100 mt-2 px-5 pt-3 pb-2">
                <span className="text-xs font-bold uppercase tracking-wide text-gray-400">Categorías</span>
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/categorias/${c.slug}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-1.5 px-2 py-2 text-sm text-[#23282A] hover:bg-gray-50 hover:text-[#00AC46] rounded transition-colors"
                    >
                      <span>{c.icono}</span>
                      {c.nombre}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-gray-100 px-5 py-4 space-y-2">
              <Link
                href="/crear-receta"
                onClick={() => setMenuOpen(false)}
                className="btn-primary block text-center text-sm py-2.5"
              >
                Creador de recetas
              </Link>
              <Link
                href="/convertir"
                onClick={() => setMenuOpen(false)}
                className="block text-center text-sm py-2.5 rounded-full border border-gray-300 text-gray-800 hover:border-[#00AC46] hover:text-[#00AC46] transition-colors"
              >
                Convertir Receta Thermomix → Mambo
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
