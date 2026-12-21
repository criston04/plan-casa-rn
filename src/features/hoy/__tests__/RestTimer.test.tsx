import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { formatSeconds, RestTimer } from '../RestTimer';

describe('RestTimer', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('formatea minutos y segundos', () => {
    expect(formatSeconds(75)).toBe('1:15');
    expect(formatSeconds(9)).toBe('0:09');
  });

  it('cuenta hacia atrás y avisa al terminar', async () => {
    const onFinish = jest.fn();
    await render(<RestTimer seconds={3} onFinish={onFinish} />);
    expect(screen.getByText('0:03')).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText('0:02')).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTime(2000));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('suma 15 segundos', async () => {
    await render(<RestTimer seconds={10} onFinish={jest.fn()} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sumar 15 segundos' }));
    expect(screen.getByText('0:25')).toBeOnTheScreen();
  });

  it('permite saltar el descanso', async () => {
    const onFinish = jest.fn();
    await render(<RestTimer seconds={60} onFinish={onFinish} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Saltar descanso' }));
    expect(onFinish).toHaveBeenCalled();
  });
});
