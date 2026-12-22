import { fireEvent, screen } from '@testing-library/react-native';

import type { Profile } from '../../../domain/types';
import { createFakeRepositories } from '../../../test/fakeRepositories';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { PesoScreen } from '../PesoScreen';

const profile: Profile = {
  name: 'José',
  sex: 'hombre',
  age: 26,
  heightCm: 175,
  weightKg: 80,
  goalWeightKg: 74,
  activity: 'ligero',
};

describe('PesoScreen', () => {
  it('muestra el ritmo y la proyección con dos registros o más', async () => {
    const weights = [
      { id: 'a', date: '2026-12-01', kg: 80 },
      { id: 'b', date: '2026-12-08', kg: 79 },
      { id: 'c', date: '2026-12-15', kg: 78 },
    ];
    await renderWithProviders(<PesoScreen />, createFakeRepositories({ profile, weights }));

    expect(await screen.findByText('-1,00')).toBeOnTheScreen();
    expect(screen.getByText('4,0 kg')).toBeOnTheScreen();
    expect(screen.getByText('~4 semanas')).toBeOnTheScreen();
    expect(screen.getByText('A este ritmo llegas a 74,0 kg en unas 4 semanas.')).toBeOnTheScreen();
  });

  it('guarda un peso nuevo en el historial', async () => {
    await renderWithProviders(<PesoScreen />);
    await fireEvent.changeText(await screen.findByLabelText('Peso de hoy (kg)'), '78,5');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar peso' }));

    expect(await screen.findByText(/· 78,5 kg$/)).toBeOnTheScreen();
    expect(screen.getByText('ÚLTIMO: 78,5 KG')).toBeOnTheScreen();
  });

  it('rechaza un peso fuera de rango', async () => {
    await renderWithProviders(<PesoScreen />);
    await fireEvent.changeText(await screen.findByLabelText('Peso de hoy (kg)'), '20');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar peso' }));

    expect(screen.getByText('El peso en kg debe estar entre 30 y 300.')).toBeOnTheScreen();
  });
});
