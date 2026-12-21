import { useWorkoutStore } from '../workoutStore';

const store = () => useWorkoutStore.getState();

describe('estado del entrenamiento', () => {
  beforeEach(() => useWorkoutStore.setState({ day: '', done: {}, rest: null }));

  it('suma una serie y arranca el descanso', () => {
    store().completeSet('sentadilla', 3, 60);
    expect(store().done.sentadilla).toBe(1);
    expect(store().rest).toEqual({ exerciseId: 'sentadilla', seconds: 60 });
  });

  it('no descansa después de la última serie ni pasa del total', () => {
    store().completeSet('plancha', 2, 45);
    store().completeSet('plancha', 2, 45);
    expect(store().rest).toBeNull();

    store().completeSet('plancha', 2, 45);
    expect(store().done.plancha).toBe(2);
  });

  it('deshace una serie y corta el descanso', () => {
    store().completeSet('flexion', 4, 60);
    store().undoSet('flexion');
    expect(store().done.flexion).toBe(0);
    expect(store().rest).toBeNull();
  });

  it('reinicia el progreso cuando cambia el día', () => {
    store().startDay('2026-12-21');
    store().completeSet('sentadilla', 4, 60);
    store().startDay('2026-12-21');
    expect(store().done.sentadilla).toBe(1);

    store().startDay('2026-12-22');
    expect(store().done).toEqual({});
  });
});
