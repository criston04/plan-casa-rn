import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRepositories } from '../../data/RepositoriesContext';
import type { NewMeal } from '../../data/repositories';

export const mealsKey = (date: string) => ['meals', date] as const;

export function useMeals(date: string) {
  const { meals } = useRepositories();
  return useQuery({ queryKey: mealsKey(date), queryFn: () => meals.listByDate(date) });
}

export function useAddMeal(date: string) {
  const { meals } = useRepositories();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (meal: NewMeal) => meals.add(meal),
    onSuccess: () => client.invalidateQueries({ queryKey: mealsKey(date) }),
  });
}

export function useRemoveMeal(date: string) {
  const { meals } = useRepositories();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => meals.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: mealsKey(date) }),
  });
}
