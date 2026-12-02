"use client";

import { useEffect, useState } from "react";

type Aggregate = {
  configured: boolean;
  count: number;
  average: number | null;
};

function voterId(): string {
  try {
    const key = "mambo-voter";
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return "anonymous";
  }
}

function Star({ filled, onClick, onHover }: { filled: boolean; onClick: () => void; onHover: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onHover}
      aria-label="Puntuar"
      className="text-2xl leading-none transition-transform hover:scale-110"
      style={{ color: filled ? "#F59E0B" : "#D1D5DB" }}
    >
      ★
    </button>
  );
}

export default function RecipeRating({ slug }: { slug: string }) {
  const [agg, setAgg] = useState<Aggregate | null>(null);
  const [myStars, setMyStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/ratings?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((json: Aggregate & { ok?: boolean }) => {
        if (!cancelled && json?.configured) setAgg(json);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function vote(stars: number) {
    if (busy) return;
    setBusy(true);
    setMyStars(stars);
    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, stars, voterId: voterId() }),
      });
      const json = await res.json();
      if (json?.ok) {
        setAgg(json);
        setThanks(true);
      } else {
        setMyStars(0);
      }
    } catch {
      setMyStars(0);
    } finally {
      setBusy(false);
    }
  }

  // Silent until storage is configured — one dashboard click turns it on.
  if (!agg) return null;

  const shown = hover || myStars;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <span className="text-sm font-medium" style={{ color: "#23282A" }}>
        ¿Qué te ha parecido?
      </span>
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            filled={n <= shown}
            onClick={() => vote(n)}
            onHover={() => setHover(n)}
          />
        ))}
      </div>
      {agg.count > 0 && (
        <span className="text-sm text-gray-600">
          <strong style={{ color: "#23282A" }}>{String(agg.average).replace(".", ",")}</strong> ★ ·{" "}
          {agg.count} {agg.count === 1 ? "puntuación" : "puntuaciones"}
        </span>
      )}
      {thanks && <span className="text-sm text-green-700 font-medium">¡Gracias por puntuar!</span>}
    </div>
  );
}
