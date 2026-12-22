import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';

import { formatLongDate, fromDayKey, shortWeekday, toDayKey, weekdayName, weekOf } from '../../domain/dates';
import { estimatedMinutes, routineForDate, totalSets } from '../../domain/routine';
import type { RoutineDay } from '../../domain/types';
import { Card, Chip, Eyebrow, Note, Pill, RingProgress, Screen } from '../../ui/components';
import { colors, layout, spacing, type } from '../../ui/theme';
import { ExerciseCard } from './ExerciseCard';
import { RestTimer } from './RestTimer';
import { useWorkoutStore } from './workoutStore';

export const ONLY_TODAY = 'Solo puedes registrar el día de hoy.';
export const COMPLETE_TEXT = 'Sesión completa. Bien hecho.';
export const REST_TEXT = 'Hoy toca descansar. Mañana seguimos.';

/** "Empezar" sin series, "Continuar" a medias y "Ver ejercicios" con todo hecho o en otro día. */
export function startLabel(isToday: boolean, done: number, total: number): string {
  if (!isToday || done >= total) return 'Ver ejercicios';
  if (done === 0) return 'Empezar';
  return 'Continuar';
}

function summary(routine: RoutineDay): string {
  return `${routine.exercises.length} ejercicios · ${totalSets(routine)} series · ~${estimatedMinutes(routine)} min`;
}

function DayChips({ days, selected, onSelect }: { days: Date[]; selected: string; onSelect: (key: string) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipsBleed}
      contentContainerStyle={styles.chips}
      accessibilityRole="radiogroup"
      accessibilityLabel="Día de la semana"
    >
      {days.map((date) => {
        const key = toDayKey(date);
        return (
          <Chip
            key={key}
            label={`${shortWeekday(date)} ${date.getDate()}`}
            accessibilityLabel={`${weekdayName(date)} ${date.getDate()}`}
            selected={key === selected}
            onPress={() => onSelect(key)}
          />
        );
      })}
    </ScrollView>
  );
}

interface SessionCardProps {
  routine: RoutineDay;
  isToday: boolean;
  dayName: string;
  done: number;
  onStart: () => void;
}

function SessionCard({ routine, isToday, dayName, done, onStart }: SessionCardProps) {
  const total = totalSets(routine);
  const resting = routine.exercises.length === 0;

  return (
    <Card style={styles.session}>
      <View style={styles.sessionTop}>
        <View style={styles.sessionText}>
          <Eyebrow>{isToday ? 'Sesión de hoy' : `Sesión · ${dayName}`}</Eyebrow>
          <Text accessibilityRole="header" style={type.cardTitle}>
            {routine.title}
          </Text>
          <Text style={type.caption}>{resting ? REST_TEXT : summary(routine)}</Text>
        </View>
        {resting ? (
          <MaterialCommunityIcons name="sofa-outline" size={40} color={colors.muted} />
        ) : (
          <RingProgress progress={total > 0 ? done / total : 0}>
            <Text style={type.bodyStrong}>
              {done}/{total}
            </Text>
          </RingProgress>
        )}
      </View>
      {resting ? null : <Pill label={startLabel(isToday, done, total)} icon="arrow-right" onPress={onStart} style={styles.start} />}
    </Card>
  );
}

function CompleteBanner() {
  return (
    <Card borderColor={colors.ok} style={styles.complete}>
      <View accessibilityLiveRegion="polite" style={styles.completeRow}>
        <MaterialCommunityIcons name="check-circle" size={24} color={colors.ok} />
        <Text accessibilityRole="header" style={type.bodyStrong}>
          {COMPLETE_TEXT}
        </Text>
      </View>
    </Card>
  );
}

function ExercisesHeader({ done, total, onLayoutY }: { done: number; total: number; onLayoutY: (y: number) => void }) {
  return (
    <View style={styles.exercisesHeader} onLayout={(event) => onLayoutY(event.nativeEvent.layout.y)}>
      <Text accessibilityRole="header" style={[type.cardTitle, styles.flex]}>
        Ejercicios
      </Text>
      <Text style={type.bodyStrong}>
        <Text style={{ color: colors.okText }}>{done}</Text>/{total} series
      </Text>
    </View>
  );
}

export function HoyScreen({ today = new Date() }: { today?: Date }) {
  const todayKey = toDayKey(today);
  const [selected, setSelected] = useState(todayKey);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const exercisesY = useRef(0);
  const { done, rest, startDay, completeSet, undoSet, finishRest } = useWorkoutStore();

  useEffect(() => startDay(todayKey), [todayKey, startDay]);

  const selectedDate = fromDayKey(selected);
  const isToday = selected === todayKey;
  const routine = routineForDate(selectedDate);
  const doneFor = (id: string) => (isToday ? (done[id] ?? 0) : 0);
  const total = totalSets(routine);
  const doneSets = routine.exercises.reduce((sum, exercise) => sum + doneFor(exercise.id), 0);
  const complete = isToday && total > 0 && doneSets === total;

  const resting = rest ? routine.exercises.find((exercise) => exercise.id === rest.exerciseId) : undefined;
  const next = resting ? `Siguiente: ${resting.name} · serie ${doneFor(resting.id) + 1} de ${resting.sets}` : undefined;

  const goToExercises = () => scrollRef.current?.scrollTo({ y: exercisesY.current - spacing.s, animated: true });

  return (
    <Screen title="Hoy" eyebrow={formatLongDate(today)} scrollRef={scrollRef}>
      <DayChips days={weekOf(today)} selected={selected} onSelect={setSelected} />
      <SessionCard
        routine={routine}
        isToday={isToday}
        dayName={shortWeekday(selectedDate)}
        done={doneSets}
        onStart={goToExercises}
      />
      {complete ? <CompleteBanner /> : null}
      {isToday ? null : <Note>{ONLY_TODAY}</Note>}

      {routine.exercises.length > 0 ? (
        <ExercisesHeader done={doneSets} total={total} onLayoutY={(y) => (exercisesY.current = y)} />
      ) : null}
      {routine.exercises.map((exercise) => (
        <ExerciseCard
          key={exercise.id}
          exercise={exercise}
          done={doneFor(exercise.id)}
          enabled={isToday}
          onCompleteSet={() => completeSet(exercise.id, exercise.sets, exercise.restSeconds)}
          onUndoSet={() => undoSet(exercise.id)}
        />
      ))}

      {rest ? (
        <RestTimer key={`${rest.exerciseId}-${doneSets}`} seconds={rest.seconds} next={next} onFinish={finishRest} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chipsBleed: { marginHorizontal: -layout.page, flexGrow: 0 },
  chips: { paddingHorizontal: layout.page, gap: spacing.xs + spacing.xxs },
  session: { gap: spacing.m + spacing.xxs },
  sessionTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.m },
  sessionText: { flex: 1, gap: spacing.xs },
  start: { alignSelf: 'flex-start' },
  complete: { borderWidth: 1.5 },
  completeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.m },
  exercisesHeader: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.xs },
});
