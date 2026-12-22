import { BricolageGrotesque_600SemiBold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Karla_400Regular, Karla_500Medium, Karla_700Bold, useFonts } from '@expo-google-fonts/karla';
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
import { colors, type } from '../ui/theme';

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
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_800ExtraBold,
    Karla_400Regular,
    Karla_500Medium,
    Karla_700Bold,
  });

  if (error) {
    return (
      <Text accessibilityRole="alert" style={[styles.center, type.body, { color: colors.bad }]}>
        No se pudo iniciar el almacenamiento: {error}
      </Text>
    );
  }
  if (!repositories) return <Loading />;
  if (!fontsLoaded && !fontError) return <Loading />;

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
