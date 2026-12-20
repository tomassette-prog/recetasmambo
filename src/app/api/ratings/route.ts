// Recipe ratings stored in Upstash Redis (REST, no SDK dependency).
// One vote per browser per recipe (client-generated voter id); votes can be
// changed. Degrades gracefully when storage env vars are not configured.
//
// Redis layout: HASH `ratings:{slug}` — field: voterId, value: stars (1..5).

const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL ??
  process.env.UPSTASH_REDIS_KV_REST_API_URL ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_URL;
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN ??
  process.env.UPSTASH_REDIS_KV_REST_API_TOKEN ??
  process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN;

function storageConfigured(): boolean {
  return Boolean(UPSTASH_URL && UPSTASH_TOKEN);
}

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(UPSTASH_URL!, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${UPSTASH_TOKEN}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  const json = await res.json();
  return json.result;
}

function validSlug(slug: string): boolean {
  return /^[a-z0-9-]{1,200}$/.test(slug);
}

function validVoter(voterId: string): boolean {
  return /^[a-zA-Z0-9-]{1,64}$/.test(voterId);
}

export function aggregate(raw: (string | number)[] | (string | number)[][]): {
  count: number;
  average: number | null;
} {
  // Upstash REST returns HGETALL as a flat [field, value, ...] array; accept
  // pre-chunked pairs as well.
  const flat = raw.length > 0 && !Array.isArray(raw[0]);
  const entries: (string | number)[][] = [];
  if (flat) {
    const src = raw as (string | number)[];
    for (let i = 0; i + 1 < src.length; i += 2) entries.push([src[i], src[i + 1]]);
  } else {
    entries.push(...(raw as (string | number)[][]));
  }
  const stars = entries
    .map(([, v]) => Number(v))
    .filter((n) => Number.isFinite(n) && n >= 1 && n <= 5);
  if (stars.length === 0) return { count: 0, average: null };
  const sum = stars.reduce((a, b) => a + b, 0);
  return { count: stars.length, average: Math.round((sum / stars.length) * 10) / 10 };
}

export async function GET(request: Request): Promise<Response> {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  if (!validSlug(slug)) {
    return Response.json({ ok: false, error: "Slug inválido." }, { status: 400 });
  }
  if (!storageConfigured()) {
    return Response.json({ ok: true, configured: false, count: 0, average: null });
  }
  try {
    const entries = ((await redis(["HGETALL", `ratings:${slug}`])) as (string | number)[]) ?? [];
    return Response.json({ ok: true, configured: true, ...aggregate(entries) });
  } catch {
    return Response.json({ ok: false, error: "Storage no disponible." }, { status: 502 });
  }
}

export async function POST(request: Request): Promise<Response> {
  let body: { slug?: string; stars?: number; voterId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const slug = String(body.slug ?? "");
  const voterId = String(body.voterId ?? "");
  const stars = Number(body.stars);

  if (!validSlug(slug) || !validVoter(voterId)) {
    return Response.json({ ok: false, error: "Datos inválidos." }, { status: 400 });
  }
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return Response.json({ ok: false, error: "La puntuación debe ser 1-5." }, { status: 400 });
  }
  if (!storageConfigured()) {
    return Response.json(
      { ok: false, configured: false, error: "Puntuaciones no disponibles aún." },
      { status: 503 }
    );
  }

  try {
    await redis(["HSET", `ratings:${slug}`, voterId, stars]);
    const entries = ((await redis(["HGETALL", `ratings:${slug}`])) as (string | number)[]) ?? [];
    return Response.json({ ok: true, configured: true, ...aggregate(entries) });
  } catch {
    return Response.json({ ok: false, error: "Storage no disponible." }, { status: 502 });
  }
}
