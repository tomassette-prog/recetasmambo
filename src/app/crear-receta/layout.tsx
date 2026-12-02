import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Creador de recetas para Mambo Cooking Total — crea y guarda tus recetas",
  description:
    "Crea tus propias recetas con los parámetros de tu robot Mambo (tiempo, temperatura, velocidad y accesorio): vista previa, guardado en Mis recetas y descarga en JSON. Gratis y sin registro.",
  alternates: { canonical: "https://recetasmambo.com/crear-receta" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
