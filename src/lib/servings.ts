// Conservative ingredient quantity scaling for the servings adjuster.
//
// Stored ingredients are free-text Spanish lines ("250 g de chocolate",
// "1/2 cucharadita de sal", "6-8 lonchas de jamón"). We parse ONLY a leading
// quantity — integers, decimals, simple fractions, mixed numbers and ranges —
// and scale just that. Lines without a leading numeric quantity ("una cebolla",
// "orégano (al gusto)") are returned unchanged: never invent data.

export type QuantityStyle = "integer" | "decimal" | "fraction" | "mixed";

export type ParsedNumber = {
  value: number;
  style: QuantityStyle;
  /** Matched text length, used to split quantity from the rest of the line. */
  length: number;
};

export type ParsedQuantity = {
  /** Bullet prefix kept verbatim ("-100 g nata" -> "-"). */
  prefix: string;
  from: ParsedNumber;
  /** Second endpoint when the line has a range ("6-8 lonchas"). */
  to: ParsedNumber | null;
  /** Raw range separator kept verbatim ("-", "–", " a "). */
  rangeSeparator: string;
  /** Remainder of the line (unit + name), kept verbatim. */
  rest: string;
};

const BULLET_RE = /^(\s*[-–—•*·]\s*)/;
const MIXED_RE = /^(\d+)\s+(\d+)\s*\/\s*(\d+)/;
const MIXED_UNICODE_RE = /^(\d+)\s+([\u00BC-\u00BE\u2150-\u215E])/;
const UNICODE_FRACTION_RE = /^([\u00BC-\u00BE\u2150-\u215E])/;
const FRACTION_RE = /^(\d+)\s*\/\s*(\d+)/;
// Spanish convention: "." groups thousands ("1.200 g" = 1200 g).
const THOUSANDS_RE = /^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?/;
const DECIMAL_COMMA_RE = /^\d+,\d+/;
const DECIMAL_DOT_RE = /^\d+\.\d+/;
const INTEGER_RE = /^\d+/;
const RANGE_SEPARATOR_RE = /^(\s*(?:-|–|—|a)\s*)/;

const UNICODE_FRACTIONS: Record<string, { n: number; d: number }> = {
  "\u00BC": { n: 1, d: 4 },
  "\u00BD": { n: 1, d: 2 },
  "\u00BE": { n: 3, d: 4 },
  "\u2150": { n: 1, d: 7 },
  "\u2151": { n: 1, d: 9 },
  "\u2152": { n: 1, d: 10 },
  "\u2153": { n: 1, d: 3 },
  "\u2154": { n: 2, d: 3 },
  "\u2155": { n: 1, d: 5 },
  "\u2156": { n: 2, d: 5 },
  "\u2157": { n: 3, d: 5 },
  "\u2158": { n: 4, d: 5 },
  "\u2159": { n: 1, d: 6 },
  "\u215A": { n: 5, d: 6 },
  "\u215B": { n: 1, d: 8 },
  "\u215C": { n: 3, d: 8 },
  "\u215D": { n: 5, d: 8 },
  "\u215E": { n: 7, d: 8 },
};

const MIN_FRACTION_DENOMINATOR = 2;
const MAX_FRACTION_DENOMINATOR = 12;
/** Denominators kept when rendering scaled fractions ("3/4", "2 1/4"). */
const NICE_FRACTION_DENOMINATORS = [2, 3, 4, 8];
/** Snap scaled values that land within this margin of an integer. */
const INTEGER_SNAP_EPSILON = 0.02;

function parseFractionValue(numerator: number, denominator: number): number | null {
  if (denominator < MIN_FRACTION_DENOMINATOR || denominator > MAX_FRACTION_DENOMINATOR) {
    return null;
  }
  return numerator / denominator;
}

function parseNumberAt(text: string): ParsedNumber | null {
  let match = MIXED_RE.exec(text);
  if (match) {
    const value = parseFractionValue(Number(match[2]), Number(match[3]));
    // A fraction-shaped mixed number that fails to parse (e.g. "2 1/13")
    // leaves the line verbatim instead of half-scaling the integer part.
    if (value === null) return null;
    return { value: Number(match[1]) + value, style: "mixed", length: match[0].length };
  }

  match = MIXED_UNICODE_RE.exec(text);
  if (match) {
    const fraction = UNICODE_FRACTIONS[match[2]];
    return {
      value: Number(match[1]) + fraction.n / fraction.d,
      style: "mixed",
      length: match[0].length,
    };
  }

  match = UNICODE_FRACTION_RE.exec(text);
  if (match) {
    const fraction = UNICODE_FRACTIONS[match[1]];
    return { value: fraction.n / fraction.d, style: "fraction", length: 1 };
  }

  match = FRACTION_RE.exec(text);
  if (match) {
    const value = parseFractionValue(Number(match[1]), Number(match[2]));
    // Same contract as mixed numbers: an unparseable fraction ("3/16")
    // must not fall through to a bare-integer parse of its numerator.
    if (value === null) return null;
    return { value, style: "fraction", length: match[0].length };
  }

  match = THOUSANDS_RE.exec(text);
  if (match) {
    const numeric = match[0].replace(/\./g, "").replace(",", ".");
    return { value: Number(numeric), style: "decimal", length: match[0].length };
  }

  match = DECIMAL_COMMA_RE.exec(text);
  if (match) {
    return { value: Number(match[0].replace(",", ".")), style: "decimal", length: match[0].length };
  }

  match = DECIMAL_DOT_RE.exec(text);
  if (match) {
    return { value: Number(match[0]), style: "decimal", length: match[0].length };
  }

  match = INTEGER_RE.exec(text);
  if (match) {
    return { value: Number(match[0]), style: "integer", length: match[0].length };
  }

  return null;
}

export function parseLeadingQuantity(line: string): ParsedQuantity | null {
  const bulletMatch = BULLET_RE.exec(line);
  const prefix = bulletMatch?.[1] ?? "";
  const body = line.slice(prefix.length);

  const from = parseNumberAt(body);
  if (!from) return null;

  const rest = body.slice(from.length);
  const separatorMatch = RANGE_SEPARATOR_RE.exec(rest);
  if (separatorMatch) {
    const afterSeparator = rest.slice(separatorMatch[1].length);
    const to = parseNumberAt(afterSeparator);
    if (to) {
      return {
        prefix,
        from,
        to,
        rangeSeparator: separatorMatch[1],
        rest: afterSeparator.slice(to.length),
      };
    }
  }

  return { prefix, from, to: null, rangeSeparator: "", rest };
}

function quantize(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor + (value >= 0 ? 1e-9 : -1e-9)) / factor;
}

function formatInteger(value: number): string {
  const sign = value < 0 ? "-" : "";
  const digits = String(Math.abs(value));
  // Spanish typography: no separator for 4-digit numbers, dots beyond that.
  return sign + (digits.length <= 4 ? digits : digits.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
}

function formatDecimalValue(value: number): string {
  const decimals = Math.abs(value) < 10 ? 2 : Math.abs(value) < 100 ? 1 : 0;
  let rounded = quantize(value, decimals);
  // A non-zero quantity must never render as "0" (deep down-scaling).
  if (rounded === 0 && value !== 0) rounded = quantize(value, 4);
  if (Number.isInteger(rounded)) return formatInteger(rounded);
  const [integerPart, fractionPart] = String(rounded).split(".");
  return `${formatInteger(Number(integerPart))},${fractionPart}`;
}

/** Returns "3/4" / "2 1/4" when the value maps to a readable fraction, else null. */
function toNiceFraction(value: number): string | null {
  const whole = Math.floor(value);
  const fraction = value - whole;
  for (const denominator of NICE_FRACTION_DENOMINATORS) {
    const numerator = Math.round(fraction * denominator);
    if (
      numerator >= 1 &&
      numerator <= denominator - 1 &&
      Math.abs(fraction * denominator - numerator) < INTEGER_SNAP_EPSILON
    ) {
      return whole > 0 ? `${whole} ${numerator}/${denominator}` : `${numerator}/${denominator}`;
    }
  }
  return null;
}

function formatScaledNumber(
  original: ParsedNumber,
  scaled: number,
  rangeEnd: boolean,
  forceDecimal = false
): string {
  // Ranges are approximate by nature: whole-number endpoints stay whole.
  // Below 1, integer rounding would fabricate "0" or distort the endpoint,
  // so scaled values under 1 always keep decimal/fraction rendering.
  if (forceDecimal) return formatDecimalValue(scaled);
  if (rangeEnd && original.style === "integer" && scaled >= 1) {
    return formatInteger(Math.round(scaled));
  }
  const nearest = Math.round(scaled);
  if (nearest >= 1 && Math.abs(scaled - nearest) < INTEGER_SNAP_EPSILON) {
    return formatInteger(nearest);
  }
  if (original.style === "fraction" || original.style === "mixed") {
    const fraction = toNiceFraction(scaled);
    if (fraction) return fraction;
  }
  return formatDecimalValue(scaled);
}

/**
 * Scales the leading quantity of an ingredient line by `factor`.
 * Unparseable lines are returned unchanged; `factor === 1` always returns
 * the original line verbatim.
 */
export function scaleIngredientLine(line: string, factor: number): string {
  if (factor === 1) return line;
  const parsed = parseLeadingQuantity(line);
  if (!parsed) return line;

  const fromScaled = parsed.from.value * factor;
  const toScaled = parsed.to ? parsed.to.value * factor : null;

  // An integer range end rounded below the scaled start would render a
  // reversed range ("3,1-3"); fall back to decimals for both endpoints.
  const endRoundsBelowStart =
    toScaled !== null &&
    parsed.to !== null &&
    parsed.to.style === "integer" &&
    toScaled >= 1 &&
    Math.round(toScaled) < fromScaled;

  const from = formatScaledNumber(parsed.from, fromScaled, false, endRoundsBelowStart);
  const to =
    toScaled !== null && parsed.to !== null
      ? formatScaledNumber(parsed.to, toScaled, true, endRoundsBelowStart)
      : null;

  return `${parsed.prefix}${from}${to !== null ? parsed.rangeSeparator + to : ""}${parsed.rest}`;
}
