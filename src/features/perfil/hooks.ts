import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useRepositories } from '../../data/RepositoriesContext';
import type { Profile } from '../../domain/types';

export const profileKey = ['profile'] as const;

export function useProfile() {
  const { profile } = useRepositories();
  return useQuery({ queryKey: profileKey, queryFn: () => profile.get() });
}

export function useSaveProfile() {
  const { profile } = useRepositories();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (value: Profile) => profile.save(value),
    onSuccess: () => client.invalidateQueries({ queryKey: profileKey }),
  });
}
