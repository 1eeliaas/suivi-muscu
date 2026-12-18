const int = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const one = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const upTo1 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Plain spaces instead of narrow no-break spaces, so the text matches the mockup. */
const clean = (s: string) => s.replace(/[\u202f\u00a0]/g, " ");

export const fInt = (v: number) => clean(int.format(Math.round(v)));
export const fOne = (v: number) => clean(one.format(v));
export const fUpTo1 = (v: number) => clean(upTo1.format(v));
export const fK = (v: number) => (v >= 1000 ? fUpTo1(v / 1000) + "k" : fInt(v));
export const fSigned = (v: number, f: (n: number) => string = fInt) =>
  (v > 0 ? "+" : v < 0 ? "−" : "") + f(Math.abs(v));

/** Accepts "82,4" or "82.4". Returns null when empty or invalid. */
export function parseNum(s: string): number | null {
  const t = s.trim().replace(/\s/g, "").replace(",", ".");
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
