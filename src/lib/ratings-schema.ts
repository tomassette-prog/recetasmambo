// AggregateRating real para el JSON-LD de recetas.
//
// Los votos viven en Upstash Redis (HASH `ratings:{slug}`, un voto por
// navegador — ver app/api/ratings/route.ts). Solo se emite aggregateRating
// cuando existen votos reales: nunca se fabrica un promedio ni un conteo.
//
// La caché en memoria evita pedidos repetidos dentro de un mismo build
// (generateMetadata + render de página); cada worker del build hace su propia
// llamada, que es aceptable (REST de Upstash, una llamada por slug).

export interface AggregateRatingLd {
  "@type": "AggregateRating";
  ratingValue: string;
  ratingCount: number;
  bestRating: number;
  worstRating: number;
}

// Resolución de env UNIFICADA con app/api/ratings/route.ts: schema y widget
// deben opinar igual sobre si el almacén existe (si no, el schema emitiría
// aggregateRating sin widget visible — markup sin contraparte visible).
const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL ??
  process.env.UPSTASH_REDIS_KV_REST_API_URL ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN ??
  process.env.UPSTASH_REDIS_KV_REST_API_TOKEN ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN;

const cache = new Map<string, Promise<AggregateRatingLd | undefined>>();

async function fetchRating(slug: string): Promise<AggregateRatingLd | undefined> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return undefined;
  try {
    const res = await fetch(UPSTASH_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(["HGETALL", `ratings:${slug}`]),
      // ISR horario: la página sigue prerenderizada (NO usar no-store, que
      // convertiría toda la sección de recetas en SSR dinámico) y los ratings
      // del schema se refrescan cada hora sin redeploy.
      next: { revalidate: 3600 },
    });
    if (!res.ok) return undefined;
    const json = (await res.json()) as { result?: (string | number)[] };
    const flat = json.result ?? [];
    const stars: number[] = [];
    for (let i = 0; i + 1 < flat.length; i += 2) {
      const value = Number(flat[i + 1]);
      if (Number.isFinite(value) && value >= 1 && value <= 5) stars.push(value);
    }
    if (stars.length === 0) return undefined;
    const average = stars.reduce((a, b) => a + b, 0) / stars.length;
    return {
      "@type": "AggregateRating",
      ratingValue: average.toFixed(1),
      ratingCount: stars.length,
      bestRating: 5,
      worstRating: 1,
    };
  } catch {
    // Sin Upstash o con red caída, el schema sigue siendo válido sin rating.
    return undefined;
  }
}

export function getAggregateRating(slug: string): Promise<AggregateRatingLd | undefined> {
  let pending = cache.get(slug);
  if (!pending) {
    pending = fetchRating(slug);
    cache.set(slug, pending);
  }
  return pending;
}
