import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '../../../test/renderWithProviders';
import { HoyScreen } from '../HoyScreen';
import { useWorkoutStore } from '../workoutStore';

const lunes = new Date(2026, 11, 21);
const sabado = new Date(2026, 11, 26);

describe('HoyScreen', () => {
  beforeEach(() => useWorkoutStore.setState({ day: '', done: {}, rest: null }));

  it('muestra la rutina del día', async () => {
    await renderWithProviders(<HoyScreen today={lunes} />);
    expect(screen.getByRole('header', { name: 'Pierna' })).toBeOnTheScreen();
    expect(screen.getByText('Sentadilla')).toBeOnTheScreen();
    expect(screen.getByText('Progreso: 0 de 10 series')).toBeOnTheScreen();
  });

  it('marca una serie y empieza el descanso', async () => {
    await renderWithProviders(<HoyScreen today={lunes} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar serie hecha de Sentadilla' }));

    expect(screen.getByText('Series hechas: 1 de 4')).toBeOnTheScreen();
    expect(screen.getByText('Descanso')).toBeOnTheScreen();
    expect(screen.getByText('Progreso: 1 de 10 series')).toBeOnTheScreen();
  });

  it('en fin de semana indica descanso', async () => {
    await renderWithProviders(<HoyScreen today={sabado} />);
    expect(screen.getByText('Hoy toca descansar. Mañana seguimos.')).toBeOnTheScreen();
  });
});
