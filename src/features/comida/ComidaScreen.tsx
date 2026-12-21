import { useState } from 'react';
import { Text, View } from 'react-native';

import { dailyCalorieTarget, remainingCalories } from '../../domain/calories';
import { toDayKey } from '../../domain/dates';
import type { Profile } from '../../domain/types';
import { parseKcal, parseMealName } from '../../domain/validation';
import { Button, Card, Field, Loading, Muted, Screen, styles, Title } from '../../ui/components';
import { colors } from '../../ui/theme';
import { useProfile } from '../perfil/hooks';
import { useAddMeal, useMeals, useRemoveMeal } from './hooks';

interface MealErrors {
  name?: string;
  kcal?: string;
}

function CalorieSummary({ profile, eaten }: { profile: Profile | null | undefined; eaten: number }) {
  if (!profile) return <Muted>Comiste {eaten} kcal hoy. Completa tu perfil para ver tu meta.</Muted>;

  const target = dailyCalorieTarget(profile);
  const remaining = remainingCalories(target, eaten);
  const overTarget = remaining < 0;

  return (
    <View>
      <Text style={styles.big}>{eaten} kcal</Text>
      <Muted>Meta del día: {target} kcal</Muted>
      <Text accessibilityLiveRegion="polite" style={{ fontSize: 16, color: overTarget ? colors.danger : colors.success }}>
        {overTarget ? `Te pasaste por ${-remaining} kcal` : `Te quedan ${remaining} kcal`}
      </Text>
    </View>
  );
}

export function ComidaScreen() {
  const date = toDayKey(new Date());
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
    <Screen>
      <Card>
        <Title>Calorías de hoy</Title>
        <CalorieSummary profile={profile.data} eaten={eaten} />
      </Card>

      <Card>
        <Title>Agregar comida</Title>
        <Field label="¿Qué comiste?" value={name} onChangeText={setName} error={errors.name} />
        <Field label="Calorías (kcal)" value={kcal} onChangeText={setKcal} keyboardType="number-pad" error={errors.kcal} />
        <Button label="Agregar" onPress={save} disabled={addMeal.isPending} />
      </Card>

      <Card>
        <Title>Comidas de hoy</Title>
        {list.length === 0 ? <Muted>Todavía no registras comidas.</Muted> : null}
        {list.map((meal) => (
          <View key={meal.id} style={styles.listItem}>
            <Text style={{ fontSize: 16, flexShrink: 1 }}>
              {meal.name} · {meal.kcal} kcal
            </Text>
            <Button
              label="Borrar"
              accessibilityLabel={`Borrar ${meal.name}`}
              variant="ghost"
              onPress={() => removeMeal.mutate(meal.id)}
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
