import type { ActivityLevel, Profile, Sex } from './types';

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
};

const SEX_OFFSET: Record<Sex, number> = { hombre: 5, mujer: -161 };

const MIN_KCAL: Record<Sex, number> = { hombre: 1500, mujer: 1200 };

export const DAILY_DEFICIT = 500;

/** Metabolismo basal con la fórmula de Mifflin-St Jeor. */
export function basalMetabolicRate(profile: Profile): number {
  const { weightKg, heightCm, age, sex } = profile;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + SEX_OFFSET[sex];
}

export function maintenanceCalories(profile: Profile): number {
  return basalMetabolicRate(profile) * ACTIVITY_FACTOR[profile.activity];
}

/** Meta diaria con déficit, sin bajar del mínimo seguro según el sexo. */
export function dailyCalorieTarget(profile: Profile): number {
  const target = maintenanceCalories(profile) - DAILY_DEFICIT;
  return Math.round(Math.max(target, MIN_KCAL[profile.sex]));
}

export function remainingCalories(target: number, eaten: number): number {
  return target - eaten;
}
