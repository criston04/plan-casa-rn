import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRepositories } from '../../data/RepositoriesContext';
import type { NewWeightEntry } from '../../data/repositories';

export const weightsKey = ['weights'] as const;

export function useWeights() {
  const { weights } = useRepositories();
  return useQuery({ queryKey: weightsKey, queryFn: () => weights.list() });
}

export function useAddWeight() {
  const { weights } = useRepositories();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (entry: NewWeightEntry) => weights.add(entry),
    onSuccess: () => client.invalidateQueries({ queryKey: weightsKey }),
  });
}

export function useRemoveWeight() {
  const { weights } = useRepositories();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => weights.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: weightsKey }),
  });
}
