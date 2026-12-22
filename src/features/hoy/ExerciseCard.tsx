import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Exercise } from '../../domain/types';
import { Card, Pill } from '../../ui/components';
import { colors, MIN_TOUCH, spacing, type } from '../../ui/theme';

interface ExerciseCardProps {
  exercise: Exercise;
  done: number;
  /** `false` en los días que no son hoy: todo se ve, nada se registra. */
  enabled?: boolean;
  onCompleteSet: () => void;
  onUndoSet: () => void;
}

/** Un punto por serie; se llena al marcarla. TalkBack lee solo la frase de al lado. */
function SetDots({ done, sets }: { done: number; sets: number }) {
  const description = `${done} de ${sets} series`;

  return (
    <View accessible accessibilityLabel={description} accessibilityLiveRegion="polite" style={styles.dots}>
      {Array.from({ length: sets }, (_, index) => (
        <View key={index} style={[styles.dot, index < done && styles.dotFilled]} />
      ))}
      <Text style={[type.caption, styles.dotsText]}>{description}</Text>
    </View>
  );
}

export function ExerciseCard({ exercise, done, enabled = true, onCompleteSet, onUndoSet }: ExerciseCardProps) {
  const finished = done >= exercise.sets;

  return (
    <Card borderColor={finished ? colors.ok : undefined} style={styles.card}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[type.itemTitle, styles.name]}>
          {exercise.name}
        </Text>
        <Text style={[type.label, styles.dose]}>
          {exercise.sets} × {exercise.reps}
        </Text>
      </View>
      <Text style={type.caption}>Descanso {exercise.restSeconds} s entre series</Text>

      <SetDots done={done} sets={exercise.sets} />

      <View style={styles.controls}>
        {enabled && done > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Deshacer última serie de ${exercise.name}`}
            onPress={onUndoSet}
            style={styles.undo}
          >
            <Text style={[type.body, styles.undoText]}>deshacer</Text>
          </Pressable>
        ) : null}
        <Pill
          label={finished ? 'Listo' : 'Serie hecha'}
          icon={finished ? 'check' : undefined}
          color={finished ? colors.ok : undefined}
          accessibilityLabel={finished ? `${exercise.name} completo` : `Marcar serie hecha de ${exercise.name}`}
          disabled={!enabled || finished}
          onPress={onCompleteSet}
          style={styles.main}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.m - spacing.xxs },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.m },
  name: { flex: 1 },
  dose: { paddingTop: spacing.xxs, fontSize: 14 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + spacing.xxs },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.ink },
  dotFilled: { backgroundColor: colors.ink },
  dotsText: { paddingLeft: spacing.xs },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  undo: { minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing.s },
  undoText: { color: colors.muted, textDecorationLine: 'underline' },
  main: { flex: 1 },
});
