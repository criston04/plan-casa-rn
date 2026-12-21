import { basalMetabolicRate, dailyCalorieTarget, maintenanceCalories, remainingCalories } from '../calories';
import type { Profile } from '../types';

const hombre: Profile = {
  name: 'José',
  sex: 'hombre',
  age: 26,
  heightCm: 175,
  weightKg: 80,
  goalWeightKg: 72,
  activity: 'ligero',
};

describe('calorías', () => {
  it('calcula el metabolismo basal con Mifflin-St Jeor', () => {
    expect(basalMetabolicRate(hombre)).toBe(10 * 80 + 6.25 * 175 - 5 * 26 + 5);
  });

  it('usa -161 como ajuste para mujeres', () => {
    const mujer = { ...hombre, sex: 'mujer' as const };
    expect(basalMetabolicRate(hombre) - basalMetabolicRate(mujer)).toBe(166);
  });

  it('multiplica por el factor de actividad', () => {
    expect(maintenanceCalories(hombre)).toBeCloseTo(basalMetabolicRate(hombre) * 1.375);
  });

  it('resta 500 kcal de déficit y redondea', () => {
    expect(dailyCalorieTarget(hombre)).toBe(Math.round(maintenanceCalories(hombre) - 500));
  });

  it('no baja del mínimo seguro', () => {
    const pequeña: Profile = { ...hombre, sex: 'mujer', weightKg: 45, heightCm: 150, age: 60, activity: 'sedentario' };
    expect(dailyCalorieTarget(pequeña)).toBe(1200);
  });

  it('calcula lo que queda o lo que se pasó', () => {
    expect(remainingCalories(2000, 1500)).toBe(500);
    expect(remainingCalories(2000, 2300)).toBe(-300);
  });
});
