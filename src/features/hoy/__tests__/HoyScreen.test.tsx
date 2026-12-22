import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '../../../test/renderWithProviders';
import { HoyScreen } from '../HoyScreen';
import { useWorkoutStore } from '../workoutStore';

const lunes = new Date(2026, 11, 21);
const sabado = new Date(2026, 11, 26);

describe('HoyScreen', () => {
  beforeEach(() => useWorkoutStore.setState({ day: '', done: {}, rest: null }));

  it('muestra la fecha, la rutina del día y la sesión', async () => {
    await renderWithProviders(<HoyScreen today={lunes} />);
    expect(screen.getByText('LUNES 21 DE DICIEMBRE')).toBeOnTheScreen();
    expect(screen.getByRole('header', { name: 'Pierna' })).toBeOnTheScreen();
    expect(screen.getByText('3 ejercicios · 10 series · ~16 min')).toBeOnTheScreen();
    expect(screen.getByText('Sentadilla')).toBeOnTheScreen();
    expect(screen.getByText('0/10 series')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Empezar' })).toBeOnTheScreen();
  });

  it('marca una serie y empieza el descanso a pantalla completa', async () => {
    await renderWithProviders(<HoyScreen today={lunes} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar serie hecha de Sentadilla' }));

    expect(screen.getByLabelText('1 de 4 series')).toBeOnTheScreen();
    expect(screen.getByText('Descanso')).toBeOnTheScreen();
    expect(screen.getByText('Siguiente: Sentadilla · serie 2 de 4')).toBeOnTheScreen();
    expect(screen.getByText('1/10 series')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeOnTheScreen();
  });

  it('anuncia la sesión completa al terminar todas las series', async () => {
    useWorkoutStore.setState({ day: '2026-12-21', done: { sentadilla: 4, zancada: 3, puente: 3 }, rest: null });
    await renderWithProviders(<HoyScreen today={lunes} />);

    expect(screen.getByText('Sesión completa. Bien hecho.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sentadilla completo' })).toBeDisabled();
  });

  it('otro día se ve pero no se registra', async () => {
    await renderWithProviders(<HoyScreen today={lunes} />);
    await fireEvent.press(screen.getByRole('radio', { name: 'martes 22' }));

    expect(screen.getByRole('header', { name: 'Empuje' })).toBeOnTheScreen();
    expect(screen.getByText('Solo puedes registrar el día de hoy.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Marcar serie hecha de Flexiones' })).toBeDisabled();
  });

  it('en fin de semana indica descanso', async () => {
    await renderWithProviders(<HoyScreen today={sabado} />);
    expect(screen.getByText('Hoy toca descansar. Mañana seguimos.')).toBeOnTheScreen();
  });
});
