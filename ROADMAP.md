# Roadmap — Recetas Mambo (thermomix-a-mambo)

Estado y prioridades del proyecto. Actualizado por el agente; los puntos 📌 necesitan al propietario.

## Estado (2026-12-21)

- **Catálogo**: 850 recetas SSG, scraping diario (GitHub Actions `daily-scrape.yml`, 3:00 UTC) + deploy manual `vercel --prod` al final del workflow.
- **CTR**: plantilla de título "{X} en Mambo | Recetas Mambo" + descripciones en lenguaje de query. Reparación "tomate frito" aplicada (categorías corregidas a `salsas`).
- **Schema de ficha** (página perfecta, commit `eedffca`): `Recipe` completo (author, datePublished, isBasedOn a la fuente original, @id, imagen absoluta, `HowToStep` con name/url/image + anclas `#paso-N`), `BreadcrumbList`, `ItemList` limpio (los 3 `Product` inválidos de GSC eliminados), `aggregateRating` desde votos reales de Upstash (auto-aparece con el primer voto; nunca fabricar).
- **UX de ficha**: chips (tiempo, comensales, dificultad, categoría, kcal), grid de ajustes Mambo por paso (accesorio/velocidad/potencia/temperatura/tiempo), notas de conversión con grado de confianza, nutrición con badge "Estimado", rating en 1 clic, caja "Herramientas Mambo para esta receta" contextual (accesorios reales del paso), Pinterest share, guía relacionada, atribución de fuente visible.
- **P2 UX de la ficha (21/12)**: botón "Imprimir receta" con hoja de estilos de impresión (oculta nav/footer/chrome interactivo y aplana el hero; conserva título, chips, ingredientes y pasos), ajustador de raciones (± y reset) que recalcula ingredientes y chip de comensales — los ingredientes son texto libre, así que el escalado es conservador: solo toca cantidades iniciales parseables (enteros, decimales, fracciones tipo 1/2, mixtos 1 1/2, rangos 6-8) y deja intactas las líneas sin cantidad ("una cebolla", "al gusto") sin inventar datos —, y recetas relacionadas por categoría (fallback: últimas recetas si la categoría tiene <3 alternativas).
- **GSC** (20/12): 88 clics / 2,17K imp / CTR 4,1% / pos 21,2 (ventana corta). Landings por modelo rankeando ("recetas mambo cecotec 11090" pos 6,7).

## Lecciones que no se repiten

1. **`fetch` con `cache: "no-store"` en página SSG → SSR dinámico silencioso**, solo cuando el env del feature existe. Usar `next: { revalidate }`. Verificar siempre con build A/B con/sin env.
2. **El deploy es `vercel --prod` manual** (el CLI se auto-linka al proyecto MALO por nombre de carpeta; el link correcto es `thermomix-a-mambo` / scope `tomassette-progs-projects`).
3. `git push` choca con los commits diarios del bot → `git pull --rebase` antes.
4. `AccesorioMambo` incluye `"Ninguno"` y el alias `"Pala MamboMix"` → filtrar/normalizar antes de mostrar texto tipo "usarás:".
5. La resolución de env de Upstash debe ser idéntica en `src/app/api/ratings/route.ts` y `src/lib/ratings-schema.ts` (si difieren: schema emite rating sin widget visible).

## Siguientes pasos (orden propuesto)

1. **Crecimiento de ratings** — las estrellas de Google aparecen con votos reales; el widget está en 1 clic. Evaluar recordatorio suave post-receta (sin incentivos falsos).
2. **Quick wins GSC restantes** (enero, con datos de 28 días post-cambios):
   - Medir efecto de las reparaciones de CTR (títulos/descripciones + tomate frito).
   - "zumo de sandía" y clúster de zumos (pos 55-85): contenido Thermomix→Mambo.
   - Hacer inventario de queries con impresiones y CTR < posición esperada (patrón ya probado).
3. **Schema Product en esenciadebelleza**: la inspección GSC de recetasmambo mostraba el patrón; en esenciadebelleza hay 3 elementos no válidos detectados el 20/12 en la inspección de URL — revisar y aplicar el mismo fix (ItemList limpio).
4. 📌 **Alta de GSC** para brico-online.es y gatosmasperros.es (verificación de propiedad, solo puede hacerla el propietario).

Hecho: **P2 UX de la ficha** (21/12) — botón imprimir, ajustador de raciones, relacionadas por categoría.

## Benchmark de competencia (medido 2026-12-20)

| Competidor | Fuerte | Débil (explotado) |
|---|---|---|
| cocinandoconmambo.com | Afiliación Tradedoubler→Cecotec + Amazon, ~800 recetas | Widget de estrellas SIN schema (sin estrellas en Google), intros de relleno, comunidad con login, 3 banners gritando |
| thermorecetas.com | `aggregateRating` + autoría Person + breadcrumbs + chips | Erratas visibles, intro de 6 palabras, cookies de 305 partners, sin ángulo "en Mambo", sin vídeo/FAQ |
| directoalpaladar.com | `Recipe`+`Article`+video, marca grande | Genérico: pasos sin conversión Mambo, ratings de 5,0 con 1 voto |

**Nuestra ventaja estructural**: `pasos_mambo` con tiempo/temperatura/velocidad/accesorio convertidos por paso + ratings reales en schema + atribución honesta (`isBasedOn`). Nadie del nicho tiene los tres.
