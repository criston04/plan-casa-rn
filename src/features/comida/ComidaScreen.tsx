import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { dailyCalorieTarget, remainingCalories } from '../../domain/calories';
import { formatLongDate, toDayKey } from '../../domain/dates';
import { formatInt } from '../../domain/format';
import type { Meal, Profile } from '../../domain/types';
import { parseKcal, parseMealName } from '../../domain/validation';
import { Card, Eyebrow, Field, Loading, Muted, Pill, Screen, styles as ui, Title } from '../../ui/components';
import { colors, MIN_TOUCH, radius, spacing, type } from '../../ui/theme';
import { useProfile } from '../perfil/hooks';
import { useAddMeal, useMeals, useRemoveMeal } from './hooks';

interface MealErrors {
  name?: string;
  kcal?: string;
}

function ProgressBar({ value, over }: { value: number; over: boolean }) {
  const width = `${Math.round(Math.min(Math.max(value, 0), 1) * 100)}%` as const;

  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width, backgroundColor: over ? colors.bad : colors.amber }]} />
    </View>
  );
}

function CalorieSummary({ profile, eaten }: { profile: Profile | null | undefined; eaten: number }) {
  if (!profile) {
    return (
      <Card tone="surface2">
        <Muted>Comiste {formatInt(eaten)} kcal hoy. Completa tu perfil para ver tu meta.</Muted>
      </Card>
    );
  }

  const target = dailyCalorieTarget(profile);
  const remaining = remainingCalories(target, eaten);
  const over = remaining < 0;

  return (
    <Card>
      <Eyebrow>Calorías de hoy</Eyebrow>
      <View style={styles.figureRow}>
        <Text style={[type.figure, styles.bigFigure]}>{formatInt(eaten)}</Text>
        <Text style={type.caption}>de {formatInt(target)} kcal</Text>
      </View>
      <ProgressBar value={target > 0 ? eaten / target : 0} over={over} />
      <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: over ? colors.bad : colors.okText }]}>
        {over ? `Te pasaste por ${formatInt(-remaining)} kcal` : `Te quedan ${formatInt(remaining)} kcal`}
      </Text>
    </Card>
  );
}

function MealRow({ meal, onRemove }: { meal: Meal; onRemove: () => void }) {
  return (
    <View style={ui.listItem}>
      <Text style={[type.body, styles.flex]}>
        {meal.name} · {formatInt(meal.kcal)} kcal
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Borrar ${meal.name}`}
        onPress={onRemove}
        style={styles.iconButton}
      >
        <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.muted} />
      </Pressable>
    </View>
  );
}

export function ComidaScreen() {
  const today = new Date();
  const date = toDayKey(today);
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [errors, setErrors] = useState<MealErrors>({});
  const meals = useMeals(date);
  const profile = useProfile();
  const addMeal = useAddMeal(date);
  const removeMeal = useRemoveMeal(date);

  const save = () => {
    const parsedName = parseMealName(name);
    const parsedKcal = parseKcal(kcal);
    if (!parsedName.ok || !parsedKcal.ok) {
      return setErrors({
        name: parsedName.ok ? undefined : parsedName.error,
        kcal: parsedKcal.ok ? undefined : parsedKcal.error,
      });
    }

    setErrors({});
    setName('');
    setKcal('');
    addMeal.mutate({ date, name: parsedName.value, kcal: parsedKcal.value });
  };

  if (meals.isPending) return <Loading />;

  const list = meals.data ?? [];
  const eaten = list.reduce((sum, meal) => sum + meal.kcal, 0);

  return (
    <Screen title="Comida" eyebrow={formatLongDate(today)}>
      <CalorieSummary profile={profile.data} eaten={eaten} />

      <Card>
        <Title>Agregar comida</Title>
        <Field label="¿Qué comiste?" value={name} onChangeText={setName} placeholder="Avena con plátano" error={errors.name} />
        <Field
          label="Calorías (kcal)"
          value={kcal}
          onChangeText={setKcal}
          keyboardType="number-pad"
          placeholder="350"
          error={errors.kcal}
        />
        <Pill label="Agregar" icon="plus" onPress={save} disabled={addMeal.isPending} />
      </Card>

      <Card>
        <Title>Comidas de hoy</Title>
        {list.length === 0 ? <Muted>Todavía no registras comidas.</Muted> : null}
        {list.map((meal, index) => (
          <View key={meal.id}>
            {index > 0 ? <View style={ui.divider} /> : null}
            <MealRow meal={meal} onRemove={() => removeMeal.mutate(meal.id)} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  figureRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.s },
  bigFigure: { fontSize: 40, lineHeight: 44 },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  iconButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
