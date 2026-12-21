export type Sex = 'hombre' | 'mujer';

export type ActivityLevel = 'sedentario' | 'ligero' | 'moderado';

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  activity: ActivityLevel;
}

export interface WeightEntry {
  id: string;
  date: string;
  kg: number;
}

export interface Meal {
  id: string;
  date: string;
  name: string;
  kcal: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
}

export interface RoutineDay {
  title: string;
  exercises: Exercise[];
}
