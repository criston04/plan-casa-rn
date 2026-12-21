import type { Meal, Profile, WeightEntry } from '../domain/types';

export type NewWeightEntry = Omit<WeightEntry, 'id'>;
export type NewMeal = Omit<Meal, 'id'>;

export interface ProfileRepository {
  get(): Promise<Profile | null>;
  save(profile: Profile): Promise<void>;
}

export interface WeightRepository {
  list(): Promise<WeightEntry[]>;
  add(entry: NewWeightEntry): Promise<WeightEntry>;
  remove(id: string): Promise<void>;
}

export interface MealRepository {
  listByDate(date: string): Promise<Meal[]>;
  add(meal: NewMeal): Promise<Meal>;
  remove(id: string): Promise<void>;
}

export type StorageKind = 'firebase' | 'local';

export interface Repositories {
  kind: StorageKind;
  profile: ProfileRepository;
  weights: WeightRepository;
  meals: MealRepository;
}
