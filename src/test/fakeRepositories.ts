import type { Repositories } from '../data/repositories';
import type { Meal, Profile, WeightEntry } from '../domain/types';

/** Repositorios en memoria para probar pantallas sin AsyncStorage ni Firebase. */
export function createFakeRepositories(initial: { profile?: Profile; weights?: WeightEntry[]; meals?: Meal[] } = {}) {
  let profile = initial.profile ?? null;
  let weights = [...(initial.weights ?? [])];
  let meals = [...(initial.meals ?? [])];
  let sequence = 0;
  const nextId = () => `fake-${++sequence}`;

  const repositories: Repositories = {
    kind: 'local',
    profile: {
      get: async () => profile,
      save: async (value) => {
        profile = value;
      },
    },
    weights: {
      list: async () => [...weights].sort((a, b) => a.date.localeCompare(b.date)),
      add: async (entry) => {
        const created = { ...entry, id: nextId() };
        weights = [...weights, created];
        return created;
      },
      remove: async (id) => {
        weights = weights.filter((entry) => entry.id !== id);
      },
    },
    meals: {
      listByDate: async (date) => meals.filter((meal) => meal.date === date),
      add: async (meal) => {
        const created = { ...meal, id: nextId() };
        meals = [...meals, created];
        return created;
      },
      remove: async (id) => {
        meals = meals.filter((meal) => meal.id !== id);
      },
    },
  };

  return repositories;
}
