import AsyncStorage from '@react-native-async-storage/async-storage';

import { createRepositories } from '../createRepositories';
import { createLocalRepositories } from '../local/localRepositories';

describe('repositorios locales (AsyncStorage)', () => {
  beforeEach(() => AsyncStorage.clear());

  it('guarda y lee el perfil', async () => {
    const { profile } = createLocalRepositories();
    expect(await profile.get()).toBeNull();

    const value = {
      name: 'José',
      sex: 'hombre' as const,
      age: 26,
      heightCm: 175,
      weightKg: 80,
      goalWeightKg: 72,
      activity: 'ligero' as const,
    };
    await profile.save(value);
    expect(await profile.get()).toEqual(value);
  });

  it('lista los pesos ordenados por fecha y los borra', async () => {
    const { weights } = createLocalRepositories();
    const later = await weights.add({ date: '2026-12-20', kg: 79 });
    await weights.add({ date: '2026-12-13', kg: 80 });

    expect((await weights.list()).map((entry) => entry.date)).toEqual(['2026-12-13', '2026-12-20']);

    await weights.remove(later.id);
    expect(await weights.list()).toHaveLength(1);
  });

  it('filtra las comidas por día', async () => {
    const { meals } = createLocalRepositories();
    await meals.add({ date: '2026-12-21', name: 'Avena', kcal: 300 });
    await meals.add({ date: '2026-12-20', name: 'Pollo', kcal: 450 });

    const today = await meals.listByDate('2026-12-21');
    expect(today.map((meal) => meal.name)).toEqual(['Avena']);
  });

  it('los datos persisten entre instancias', async () => {
    await createLocalRepositories().weights.add({ date: '2026-12-21', kg: 78 });
    expect(await createLocalRepositories().weights.list()).toHaveLength(1);
  });

  it('sin configuración de Firebase usa el adaptador local', async () => {
    const repositories = await createRepositories();
    expect(repositories.kind).toBe('local');
  });
});
