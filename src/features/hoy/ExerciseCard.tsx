import { Text, View } from 'react-native';

import type { Exercise } from '../../domain/types';
import { Button, Card, Muted, styles } from '../../ui/components';
import { colors } from '../../ui/theme';

interface ExerciseCardProps {
  exercise: Exercise;
  done: number;
  onCompleteSet: () => void;
  onUndoSet: () => void;
}

export function ExerciseCard({ exercise, done, onCompleteSet, onUndoSet }: ExerciseCardProps) {
  const finished = done >= exercise.sets;

  return (
    <Card>
      <Text style={styles.title}>{exercise.name}</Text>
      <Muted>
        {exercise.sets} series × {exercise.reps} · descanso {exercise.restSeconds} s
      </Muted>
      <Text
        accessibilityLiveRegion="polite"
        style={{ fontSize: 16, color: finished ? colors.success : colors.text }}
      >
        {finished ? 'Ejercicio completo' : `Series hechas: ${done} de ${exercise.sets}`}
      </Text>
      <View style={styles.row}>
        <Button
          label="Serie hecha"
          accessibilityLabel={`Marcar serie hecha de ${exercise.name}`}
          disabled={finished}
          onPress={onCompleteSet}
        />
        <Button
          label="Deshacer"
          accessibilityLabel={`Deshacer última serie de ${exercise.name}`}
          variant="ghost"
          disabled={done === 0}
          onPress={onUndoSet}
        />
      </View>
    </Card>
  );
}
