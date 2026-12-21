import { daysBetween } from './dates';
import type { WeightEntry } from './types';

export interface Projection {
  kgPerWeek: number;
  weeksToGoal: number | null;
}

const byDate = (a: WeightEntry, b: WeightEntry) => a.date.localeCompare(b.date);

/** Pendiente de la recta de mínimos cuadrados, en kg por día. */
function slopePerDay(entries: WeightEntry[]): number {
  const first = entries[0].date;
  const xs = entries.map((entry) => daysBetween(first, entry.date));
  const ys = entries.map((entry) => entry.kg);
  const meanX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const meanY = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  const covariance = xs.reduce((sum, x, i) => sum + (x - meanX) * (ys[i] - meanY), 0);
  const variance = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
  return variance === 0 ? 0 : covariance / variance;
}

/** Ritmo semanal y semanas que faltan para la meta; null si no se avanza hacia ella. */
export function projectWeight(entries: WeightEntry[], goalKg: number): Projection | null {
  if (entries.length < 2) return null;

  const sorted = [...entries].sort(byDate);
  const kgPerWeek = slopePerDay(sorted) * 7;
  const current = sorted[sorted.length - 1].kg;
  const remaining = goalKg - current;
  const movingTowardGoal = kgPerWeek !== 0 && Math.sign(remaining) === Math.sign(kgPerWeek);

  if (!movingTowardGoal) return { kgPerWeek, weeksToGoal: null };
  return { kgPerWeek, weeksToGoal: Math.ceil(remaining / kgPerWeek) };
}
