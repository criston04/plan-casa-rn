import { estimatedMinutes, REST_DAY, routineForDate, totalSets, WEEKLY_ROUTINE } from '../routine';

// 21/12/2026 es lunes.
const day = (date: number) => new Date(2026, 11, date);

describe('rutina semanal', () => {
  it('tiene 5 días de entrenamiento', () => {
    expect(WEEKLY_ROUTINE).toHaveLength(5);
  });

  it('el lunes toca pierna y el viernes cuerpo completo', () => {
    expect(routineForDate(day(21)).title).toBe('Pierna');
    expect(routineForDate(day(25)).title).toBe('Cuerpo completo');
  });

  it('sábado y domingo son descanso', () => {
    expect(routineForDate(day(26))).toBe(REST_DAY);
    expect(routineForDate(day(27))).toBe(REST_DAY);
  });

  it('cada ejercicio tiene un id único', () => {
    const ids = WEEKLY_ROUTINE.flatMap((routine) => routine.exercises.map((exercise) => exercise.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('suma las series y estima los minutos de la sesión', () => {
    const pierna = WEEKLY_ROUTINE[0];
    expect(totalSets(pierna)).toBe(10);
    expect(estimatedMinutes(pierna)).toBe(16);
    expect(estimatedMinutes(REST_DAY)).toBe(0);
  });
});
