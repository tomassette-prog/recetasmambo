import type { MetadataRoute } from "next";
import { getAllRecipes } from "@/lib/store";
import { categories } from "@/lib/recipes-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://recetasmambo.com";

  const recipes = getAllRecipes().map((r) => ({
    url: `${base}/recetas/${r.slug}`,
    lastModified: new Date(r.creado_en),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const cats = categories.map((c) => ({
    url: `${base}/categorias/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/recetas`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/libro-de-recetas`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/planificador`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/crear-receta`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/batch-cooking`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/recetas-vegetarianas`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/recetas-de-navidad`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/guias`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/guias/velocidad-progresiva`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/guias/cocinar-al-vapor`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/guias/como-hacer-espuma-de-limon`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/guias/molleja-de-cordero`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/modelos`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-touch`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-12090`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-11090`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-8590`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-10090`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/modelos/mambo-clasica`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/categorias`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/convertir`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/aviso-legal`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/cookies`, changeFrequency: "yearly", priority: 0.2 },
    ...cats,
    ...recipes,
  ];
}
