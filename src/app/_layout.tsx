import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createRepositories } from '../data/createRepositories';
import type { Repositories } from '../data/repositories';
import { RepositoriesProvider } from '../data/RepositoriesContext';
import { Loading, styles } from '../ui/components';
import { colors } from '../ui/theme';

const queryClient = new QueryClient();

function useRepositoriesBootstrap() {
  const [repositories, setRepositories] = useState<Repositories>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    createRepositories()
      .then(setRepositories)
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : String(cause)));
  }, []);

  return { repositories, error };
}

export default function RootLayout() {
  const { repositories, error } = useRepositoriesBootstrap();

  if (error) {
    return (
      <Text accessibilityRole="alert" style={[styles.center, { color: colors.danger }]}>
        No se pudo iniciar el almacenamiento: {error}
      </Text>
    );
  }
  if (!repositories) return <Loading />;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <RepositoriesProvider value={repositories}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }} />
        </RepositoriesProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
