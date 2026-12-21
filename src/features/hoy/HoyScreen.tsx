import { useEffect } from 'react';

import { toDayKey } from '../../domain/dates';
import { routineForDate } from '../../domain/routine';
import { Card, Muted, Screen, Title } from '../../ui/components';
import { ExerciseCard } from './ExerciseCard';
import { RestTimer } from './RestTimer';
import { useWorkoutStore } from './workoutStore';

export function HoyScreen({ today = new Date() }: { today?: Date }) {
  const day = toDayKey(today);
  const routine = routineForDate(today);
  const { done, rest, startDay, completeSet, undoSet, finishRest } = useWorkoutStore();

  useEffect(() => startDay(day), [day, startDay]);

  const totalSets = routine.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
  const doneSets = routine.exercises.reduce((sum, exercise) => sum + (done[exercise.id] ?? 0), 0);

  return (
    <Screen>
      <Card>
        <Title>{routine.title}</Title>
        <Muted>
          {routine.exercises.length === 0
            ? 'Hoy toca descansar. Mañana seguimos.'
            : `Progreso: ${doneSets} de ${totalSets} series`}
        </Muted>
      </Card>

      {rest ? <RestTimer key={`${rest.exerciseId}-${doneSets}`} seconds={rest.seconds} onFinish={finishRest} /> : null}

      {routine.exercises.map((exercise) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          done={done[exercise.id] ?? 0}
          onCompleteSet={() => completeSet(exercise.id, exercise.sets, exercise.restSeconds)}
          onUndoSet={() => undoSet(exercise.id)}
        />
      ))}
    </Screen>
  );
}
