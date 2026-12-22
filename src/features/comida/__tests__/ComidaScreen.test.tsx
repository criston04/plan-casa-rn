import { fireEvent, screen } from '@testing-library/react-native';

import { dailyCalorieTarget } from '../../../domain/calories';
import { formatInt } from '../../../domain/format';
import type { Profile } from '../../../domain/types';
import { createFakeRepositories } from '../../../test/fakeRepositories';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { ComidaScreen } from '../ComidaScreen';

const profile: Profile = {
  name: 'José',
  sex: 'hombre',
  age: 26,
  heightCm: 175,
  weightKg: 80,
  goalWeightKg: 72,
  activity: 'ligero',
};

describe('ComidaScreen', () => {
  it('agrega una comida y descuenta sus calorías de la meta', async () => {
    await renderWithProviders(<ComidaScreen />, createFakeRepositories({ profile }));
    const target = dailyCalorieTarget(profile);

    expect(await screen.findByText(`Te quedan ${formatInt(target)} kcal`)).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('¿Qué comiste?'), 'Avena con plátano');
    await fireEvent.changeText(screen.getByLabelText('Calorías (kcal)'), '350');
    await fireEvent.press(screen.getByRole('button', { name: 'Agregar' }));

    expect(await screen.findByText('Avena con plátano · 350 kcal')).toBeOnTheScreen();
    expect(screen.getByText(`Te quedan ${formatInt(target - 350)} kcal`)).toBeOnTheScreen();
    expect(screen.getByText('350')).toBeOnTheScreen();
  });

  it('muestra los errores de validación', async () => {
    await renderWithProviders(<ComidaScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Agregar' }));

    expect(screen.getByText('Ingresa qué comiste.')).toBeOnTheScreen();
    expect(screen.getByText('Ingresa las calorías.')).toBeOnTheScreen();
  });

  it('sin perfil pide completarlo', async () => {
    await renderWithProviders(<ComidaScreen />);
    expect(await screen.findByText('Comiste 0 kcal hoy. Completa tu perfil para ver tu meta.')).toBeOnTheScreen();
  });
});
