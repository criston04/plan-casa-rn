import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Meal, Profile, WeightEntry } from '../../domain/types';
import type { MealRepository, ProfileRepository, Repositories, WeightRepository } from '../repositories';

const KEYS = {
  profile: 'plan-casa/profile',
  weights: 'plan-casa/weights',
  meals: 'plan-casa/meals',
};

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  return raw === null ? fallback : (JSON.parse(raw) as T);
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

/** Lista guardada como un único arreglo JSON bajo una clave. */
function localCollection<T extends { id: string }>(key: string) {
  const list = () => readJson<T[]>(key, []);

  const add = async (item: Omit<T, 'id'>): Promise<T> => {
    const created = { ...item, id: newId() } as T;
    await writeJson(key, [...(await list()), created]);
    return created;
  };

  const remove = async (id: string): Promise<void> => {
    const items = await list();
    await writeJson(
      key,
      items.filter((item) => item.id !== id),
    );
  };

  return { list, add, remove };
}

function localProfileRepository(): ProfileRepository {
  return {
    get: () => readJson<Profile | null>(KEYS.profile, null),
    save: (profile) => writeJson(KEYS.profile, profile),
  };
}

function localWeightRepository(): WeightRepository {
  const collection = localCollection<WeightEntry>(KEYS.weights);
  return {
    list: async () => (await collection.list()).sort((a, b) => a.date.localeCompare(b.date)),
    add: collection.add,
    remove: collection.remove,
  };
}

function localMealRepository(): MealRepository {
  const collection = localCollection<Meal>(KEYS.meals);
  return {
    listByDate: async (date) => (await collection.list()).filter((meal) => meal.date === date),
    add: collection.add,
    remove: collection.remove,
  };
}

export function createLocalRepositories(): Repositories {
  return {
    kind: 'local',
    profile: localProfileRepository(),
    weights: localWeightRepository(),
    meals: localMealRepository(),
  };
}
