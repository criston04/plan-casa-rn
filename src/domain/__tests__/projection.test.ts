import { projectWeight } from '../projection';
import type { WeightEntry } from '../types';

const entry = (date: string, kg: number): WeightEntry => ({ id: date, date, kg });

describe('proyección del peso', () => {
  it('necesita al menos dos registros', () => {
    expect(projectWeight([], 70)).toBeNull();
    expect(projectWeight([entry('2026-12-01', 80)], 70)).toBeNull();
  });

  it('calcula el ritmo semanal y las semanas a la meta', () => {
    const entries = [entry('2026-12-01', 80), entry('2026-12-08', 79), entry('2026-12-15', 78)];
    const projection = projectWeight(entries, 74);
    expect(projection?.kgPerWeek).toBeCloseTo(-1);
    expect(projection?.weeksToGoal).toBe(4);
  });

  it('ordena los registros por fecha antes de calcular', () => {
    const entries = [entry('2026-12-15', 78), entry('2026-12-01', 80), entry('2026-12-08', 79)];
    expect(projectWeight(entries, 74)?.weeksToGoal).toBe(4);
  });

  it('no da fecha si el peso se aleja de la meta', () => {
    const entries = [entry('2026-12-01', 78), entry('2026-12-08', 79)];
    expect(projectWeight(entries, 74)).toEqual({ kgPerWeek: expect.closeTo(1), weeksToGoal: null });
  });

  it('no da fecha si el peso no cambia', () => {
    const entries = [entry('2026-12-01', 78), entry('2026-12-08', 78)];
    expect(projectWeight(entries, 74)?.weeksToGoal).toBeNull();
  });

  it('también sirve para subir de peso', () => {
    const entries = [entry('2026-12-01', 60), entry('2026-12-08', 60.5)];
    expect(projectWeight(entries, 62)?.weeksToGoal).toBe(3);
  });
});
