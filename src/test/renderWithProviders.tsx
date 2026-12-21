import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import type { Repositories } from '../data/repositories';
import { RepositoriesProvider } from '../data/RepositoriesContext';
import { createFakeRepositories } from './fakeRepositories';

const SAFE_AREA_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

export function renderWithProviders(ui: ReactElement, repositories: Repositories = createFakeRepositories()) {
  // gcTime infinito: sin timers pendientes al terminar cada prueba.
  const options = { retry: false, gcTime: Infinity };
  const client = new QueryClient({ defaultOptions: { queries: options, mutations: options } });
  return render(
    <SafeAreaProvider initialMetrics={SAFE_AREA_METRICS}>
      <QueryClientProvider client={client}>
        <RepositoriesProvider value={repositories}>{ui}</RepositoriesProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}
