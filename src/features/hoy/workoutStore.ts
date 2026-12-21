import { create } from 'zustand';

interface Rest {
  exerciseId: string;
  seconds: number;
}

interface WorkoutState {
  day: string;
  done: Record<string, number>;
  rest: Rest | null;
  startDay: (day: string) => void;
  completeSet: (exerciseId: string, totalSets: number, restSeconds: number) => void;
  undoSet: (exerciseId: string) => void;
  finishRest: () => void;
}

/** Estado de la sesión de hoy: series hechas por ejercicio y descanso en curso. */
export const useWorkoutStore = create<WorkoutState>((set, get) => ({
  day: '',
  done: {},
  rest: null,

  startDay: (day) => {
    if (get().day === day) return;
    set({ day, done: {}, rest: null });
  },

  completeSet: (exerciseId, totalSets, restSeconds) => {
    const current = get().done[exerciseId] ?? 0;
    if (current >= totalSets) return;

    const done = { ...get().done, [exerciseId]: current + 1 };
    const isLastSet = current + 1 === totalSets;
    set({ done, rest: isLastSet ? null : { exerciseId, seconds: restSeconds } });
  },

  undoSet: (exerciseId) => {
    const current = get().done[exerciseId] ?? 0;
    if (current === 0) return;
    set({ done: { ...get().done, [exerciseId]: current - 1 }, rest: null });
  },

  finishRest: () => set({ rest: null }),
}));
