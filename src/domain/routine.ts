import type { Exercise, RoutineDay } from './types';

const exercise = (id: string, name: string, sets: number, reps: string, restSeconds = 60): Exercise => ({
  id,
  name,
  sets,
  reps,
  restSeconds,
});

/** Rutina fija de 5 días en casa, sin equipo. Índice 0 = lunes. */
export const WEEKLY_ROUTINE: RoutineDay[] = [
  {
    title: 'Pierna',
    exercises: [
      exercise('sentadilla', 'Sentadilla', 4, '15'),
      exercise('zancada', 'Zancada alterna', 3, '12 por pierna'),
      exercise('puente', 'Puente de glúteo', 3, '15', 45),
    ],
  },
  {
    title: 'Empuje',
    exercises: [
      exercise('flexion', 'Flexiones', 4, '10'),
      exercise('fondo-silla', 'Fondos en silla', 3, '12'),
      exercise('pike', 'Flexión pike', 3, '8'),
    ],
  },
  {
    title: 'Core',
    exercises: [
      exercise('plancha', 'Plancha', 3, '40 s', 45),
      exercise('escalador', 'Escaladores', 3, '30 s', 45),
      exercise('bicho-muerto', 'Bicho muerto', 3, '10 por lado', 45),
    ],
  },
  {
    title: 'Espalda',
    exercises: [
      exercise('superman', 'Superman', 3, '15', 45),
      exercise('remo-toalla', 'Remo con toalla en puerta', 4, '12'),
      exercise('ye-te', 'Y-T en el suelo', 3, '10', 45),
    ],
  },
  {
    title: 'Cuerpo completo',
    exercises: [
      exercise('burpee', 'Burpees', 4, '10', 90),
      exercise('sentadilla-salto', 'Sentadilla con salto', 3, '12', 90),
      exercise('flexion-rodillas', 'Flexiones con rodillas', 3, '12'),
    ],
  },
];

export const REST_DAY: RoutineDay = { title: 'Descanso', exercises: [] };

/** Lunes a viernes entrenamiento; sábado y domingo descanso. */
export function routineForDate(date: Date): RoutineDay {
  const mondayBased = (date.getDay() + 6) % 7;
  return WEEKLY_ROUTINE[mondayBased] ?? REST_DAY;
}

/** Segundos de trabajo que se calculan por serie para estimar la duración. */
const WORK_SECONDS_PER_SET = 40;

export function totalSets(day: RoutineDay): number {
  return day.exercises.reduce((sum, e) => sum + e.sets, 0);
}

/** Minutos aproximados de la sesión: cada serie con su trabajo y su descanso. */
export function estimatedMinutes(day: RoutineDay): number {
  const seconds = day.exercises.reduce((sum, e) => sum + e.sets * (WORK_SECONDS_PER_SET + e.restSeconds), 0);
  return Math.round(seconds / 60);
}
