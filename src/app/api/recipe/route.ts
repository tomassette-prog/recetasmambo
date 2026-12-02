import { scrapeRecipe } from "@/lib/scrape";
import { convertScrapedRecipe, splitPastedSteps } from "@/lib/convert";
import { addRecipe } from "@/lib/store";
import type { Recipe } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const url = typeof body?.url === "string" ? body.url.trim() : "";

    if (!url) {
      return Response.json({ ok: false, error: "Falta la URL." }, { status: 400 });
    }

    const scraped = await scrapeRecipe(url);

    // Steps pasted by the user override the scraped ones (sources that hide
    // their preparation behind a login wall, e.g. Cookidoo).
    const manualSteps =
      typeof body?.steps === "string" ? splitPastedSteps(body.steps) : [];
    if (manualSteps.length > 0) {
      scraped.instructions = manualSteps;
    }

    const converted = convertScrapedRecipe(scraped);

    const newRecipe: Recipe = {
      id: crypto.randomUUID(),
      ...converted,
      slug: converted.slug || crypto.randomUUID().slice(0, 8),
      imagen:
        converted.imagen ||
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800",
      fuente_url: url,
      creado_en: new Date().toISOString().slice(0, 10),
    };

    if (converted.pasos_mambo.length === 0) {
      // Never save or present a stepless recipe as converted. Return the
      // partial result so the caller can supply the missing steps.
      return Response.json({
        ok: true,
        needs_steps: true,
        result: newRecipe,
        warnings: [
          scraped.stepsGated
            ? "Los pasos de esta receta están protegidos (la fuente los muestra solo a usuarios registrados). Pégalos manualmente para completar la conversión."
            : "No se encontraron los pasos de preparación en la fuente. Pégalos manualmente para completar la conversión.",
        ],
      });
    }

    addRecipe(newRecipe);

    return Response.json({ ok: true, result: newRecipe });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
