import type { Data } from "./types";
import { addDays, isoDay, monthLabel, shortDay, today, weekStart } from "./date";

export type Period = "1M" | "3M" | "6M" | "1A";
export const PERIODS: Period[] = ["1M", "3M", "6M", "1A"];

export type Point = { title: string; value: number };
export type ChartData = { points: Point[]; axis: [string, string, string]; curve: boolean };

/* ---------- profile / calories ---------- */

export function latestWeight(data: Data): number | null {
  if (!data.poids.length) return data.profil.poids;
  const last = [...data.poids].sort((a, b) => a.date.localeCompare(b.date)).at(-1)!;
  return last.kg;
}

/** Mifflin-St Jeor, or Katch-McArdle when body fat is known. Same formula as the Sheet. */
export function computeBmr(p: {
  sexe: string;
  age: number | null;
  taille: number | null;
  poids: number | null;
  bf: number | null;
}): number | null {
  if (p.poids == null) return null;
  if (p.bf != null) return Math.round(370 + 21.6 * p.poids * (1 - p.bf / 100));
  if (!p.sexe || p.age == null || p.taille == null) return null;
  return Math.round(10 * p.poids + 6.25 * p.taille - 5 * p.age + (p.sexe === "F" ? -161 : 5));
}

export function eatenOn(data: Data, date: string): number {
  return data.repas.filter((r) => r.date === date).reduce((a, r) => a + r.kcal, 0);
}

export function stepsOn(data: Data, date: string): number | null {
  const rows = data.steps.filter((s) => s.date === date);
  return rows.length ? rows.reduce((a, s) => a + s.steps, 0) : null;
}

export function trainedOn(data: Data, date: string): boolean {
  return data.series.some((s) => s.date === date);
}

export function dayBalance(data: Data, date: string = today()) {
  const p = data.profil;
  const poids = latestWeight(data);
  const bmr = computeBmr({ ...p, poids }) ?? 0;
  const eaten = eatenOn(data, date);
  const steps = stepsOn(data, date) ?? 0;
  const kcalSteps = Math.round(steps * (poids ?? 0) * (p.kcalParPas ?? 0.0005));
  const kcalSeance = trainedOn(data, date) ? p.kcalSeance ?? 350 : 0;
  const digestion = Math.round(eaten * (p.digestion ?? 0.1));
  const depense = bmr + kcalSteps + kcalSeance + digestion;
  return { eaten, steps, bmr, kcalSteps, kcalSeance, digestion, depense, bilan: eaten - depense, hasBmr: bmr > 0 };
}

/* ---------- time series ---------- */

/** One value per day (several rows on the same day are summed or averaged). */
export function dailyMap(rows: { date: string; v: number }[], how: "sum" | "last"): Map<string, number> {
  const m = new Map<string, number>();
  for (const r of [...rows].sort((a, b) => a.date.localeCompare(b.date))) {
    m.set(r.date, how === "sum" ? (m.get(r.date) ?? 0) + r.v : r.v);
  }
  return m;
}

function mean(xs: number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

/** Average of the days that have a value, over the last `days` days (today included). */
export function windowAverage(m: Map<string, number>, days: number, end: Date = new Date()): number | null {
  const from = isoDay(addDays(end, -(days - 1)));
  const to = isoDay(end);
  const xs: number[] = [];
  m.forEach((v, d) => {
    if (d >= from && d <= to) xs.push(v);
  });
  return mean(xs);
}

export const AVG_WINDOWS: { label: string; days: number }[] = [
  { label: "7 j", days: 7 },
  { label: "14 j", days: 14 },
  { label: "1 mois", days: 30 },
  { label: "2 mois", days: 60 },
  { label: "3 mois", days: 90 },
];

/**
 * 1M: one point per day with data (last 31 days).
 * 3M: weekly averages (13 weeks). 6M: two-week averages. 1A: monthly averages.
 */
export function periodSeries(m: Map<string, number>, period: Period): ChartData {
  const end = new Date();
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const points: Point[] = [];
  let axis: [string, string, string];

  if (period === "1M") {
    const start = addDays(endDay, -30);
    for (let i = 0; i <= 30; i++) {
      const d = isoDay(addDays(start, i));
      const v = m.get(d);
      if (v != null) points.push({ title: shortDay(d), value: v });
    }
    axis = [shortDay(isoDay(start)), shortDay(isoDay(addDays(start, 15))), shortDay(isoDay(endDay))];
    return { points, axis, curve: false };
  }

  if (period === "1A") {
    for (let k = 11; k >= 0; k--) {
      const ms = new Date(endDay.getFullYear(), endDay.getMonth() - k, 1);
      const me = new Date(ms.getFullYear(), ms.getMonth() + 1, 0);
      const v = rangeMean(m, isoDay(ms), isoDay(me));
      if (v != null) points.push({ title: `${monthLabel(ms)} ${ms.getFullYear()}`, value: v });
    }
    const first = new Date(endDay.getFullYear(), endDay.getMonth() - 11, 1);
    const mid = new Date(endDay.getFullYear(), endDay.getMonth() - 5, 1);
    axis = [monthLabel(first, true), monthLabel(mid), monthLabel(endDay)];
    return { points, axis, curve: true };
  }

  const stepDays = period === "3M" ? 7 : 14;
  const buckets = 13;
  const lastStart = weekStart(endDay);
  const firstStart = addDays(lastStart, -stepDays * (buckets - 1));
  for (let k = 0; k < buckets; k++) {
    const s = addDays(firstStart, k * stepDays);
    const e = addDays(s, stepDays - 1);
    const v = rangeMean(m, isoDay(s), isoDay(e));
    if (v != null) points.push({ title: `Sem. du ${shortDay(isoDay(s))}`, value: v });
  }
  axis = [
    monthLabel(firstStart),
    monthLabel(addDays(firstStart, Math.round((stepDays * buckets) / 2))),
    monthLabel(endDay),
  ];
  return { points, axis, curve: true };
}

function rangeMean(m: Map<string, number>, from: string, to: string): number | null {
  const xs: number[] = [];
  m.forEach((v, d) => {
    if (d >= from && d <= to) xs.push(v);
  });
  return mean(xs);
}

/* ---------- workouts ---------- */

export const GROUPES_DEFAUT = ["Pecs", "Dos", "Jambes", "Épaules"];

export function groups(data: Data): string[] {
  const set = new Set<string>(GROUPES_DEFAUT);
  data.exercices.forEach((e) => e.groupe && set.add(e.groupe));
  data.series.forEach((s) => s.groupe && set.add(s.groupe));
  return [...set];
}

export function exercisesOf(data: Data, groupe: string): string[] {
  const set = new Set<string>();
  data.exercices.filter((e) => e.groupe === groupe).forEach((e) => set.add(e.exercice));
  data.series.filter((s) => s.groupe === groupe && s.exercice).forEach((s) => set.add(s.exercice));
  return [...set];
}

/** Weekly points over 12 weeks: group = volume in tonnes, exercise = heaviest load in kg. */
export function progressSeries(data: Data, groupe: string, exercice: string | null): Point[] {
  const endWeek = weekStart(new Date());
  const pts: Point[] = [];
  for (let k = 11; k >= 0; k--) {
    const s = addDays(endWeek, -7 * k);
    const from = isoDay(s);
    const to = isoDay(addDays(s, 6));
    const rows = data.series.filter(
      (r) => r.date >= from && r.date <= to && r.groupe === groupe && (!exercice || r.exercice === exercice),
    );
    if (!rows.length) continue;
    const value = exercice
      ? Math.max(...rows.map((r) => r.charge))
      : rows.reduce((a, r) => a + r.charge * r.reps, 0) / 1000;
    pts.push({ title: `Sem. du ${shortDay(from)}`, value });
  }
  return pts;
}

export function sessionsThisWeek(data: Data): number {
  const from = isoDay(weekStart(new Date()));
  return new Set(data.series.filter((s) => s.date >= from).map((s) => s.date)).size;
}

export function weekAverage(m: Map<string, number>): number | null {
  const from = isoDay(weekStart(new Date()));
  const xs: number[] = [];
  m.forEach((v, d) => {
    if (d >= from) xs.push(v);
  });
  return mean(xs);
}

/** "4 × 8 à 77,5 kg" style summary of the last session of an exercise before today. */
export function lastTime(data: Data, exercice: string, before: string = today()) {
  const past = data.series.filter((s) => s.exercice === exercice && s.date < before);
  if (!past.length) return null;
  const lastDate = past.map((s) => s.date).sort().at(-1)!;
  const sets = past.filter((s) => s.date === lastDate);
  const top = sets.reduce((a, b) => (b.charge > a.charge || (b.charge === a.charge && b.reps > a.reps) ? b : a));
  return { date: lastDate, count: sets.length, reps: top.reps, charge: top.charge };
}

export function todaysGroups(data: Data, date: string = today()): string[] {
  return [...new Set(data.series.filter((s) => s.date === date).map((s) => s.groupe).filter(Boolean))];
}

