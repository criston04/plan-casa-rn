import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatShortDate, fromDayKey, toDayKey } from '../../domain/dates';
import { formatDecimal } from '../../domain/format';
import { projectWeight } from '../../domain/projection';
import type { WeightEntry } from '../../domain/types';
import { parseKg } from '../../domain/validation';
import { Card, Field, Loading, Muted, Pill, Screen, StatTile, styles as ui, Title } from '../../ui/components';
import { colors, MIN_TOUCH, spacing, type } from '../../ui/theme';
import { useProfile } from '../perfil/hooks';
import { useAddWeight, useRemoveWeight, useWeights } from './hooks';

const DAYS_PER_WEEK = 7;

function arrivalDate(weeks: number): string {
  const today = new Date();
  return formatShortDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + weeks * DAYS_PER_WEEK));
}

interface GoalStatsProps {
  entries: WeightEntry[];
  goalKg: number;
  /** El peso del perfil, si aún no hay registros. */
  profileKg: number;
}

function GoalStats({ entries, goalKg, profileKg }: GoalStatsProps) {
  const currentKg = entries[entries.length - 1]?.kg ?? profileKg;
  const projection = projectWeight(entries, goalKg);
  const left = Math.abs(currentKg - goalKg);

  return (
    <View style={styles.stack}>
      <View style={styles.stats}>
        <StatTile
          eyebrow="Faltan"
          value={`${formatDecimal(left)} kg`}
          label={`meta ${formatDecimal(goalKg)}`}
          highlighted
        />
        <StatTile
          eyebrow="Ritmo"
          value={projection ? formatDecimal(projection.kgPerWeek, 2) : '—'}
          label="kg / semana"
        />
        <StatTile
          eyebrow="Llegada"
          value={projection?.weeksToGoal != null ? arrivalDate(projection.weeksToGoal) : '—'}
          label={projection?.weeksToGoal != null ? `~${projection.weeksToGoal} semanas` : 'sin fecha'}
        />
      </View>
      <ProjectionNote projection={projection} goalKg={goalKg} />
    </View>
  );
}

function ProjectionNote({ projection, goalKg }: { projection: ReturnType<typeof projectWeight>; goalKg: number }) {
  if (!projection) return <Muted>Registra al menos dos pesos para ver tu ritmo.</Muted>;
  if (projection.weeksToGoal === null) return <Muted>Con este ritmo no te acercas a la meta.</Muted>;

  return (
    <Muted>
      A este ritmo llegas a {formatDecimal(goalKg)} kg en unas {projection.weeksToGoal} semanas.
    </Muted>
  );
}

function HistoryRow({ entry, onRemove }: { entry: WeightEntry; onRemove: () => void }) {
  const date = formatShortDate(fromDayKey(entry.date));

  return (
    <View style={ui.listItem}>
      <Text style={[type.body, styles.flex]}>
        {date} · {formatDecimal(entry.kg)} kg
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Borrar el registro de ${formatDecimal(entry.kg)} kg del ${date}`}
        onPress={onRemove}
        style={styles.iconButton}
      >
        <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.muted} />
      </Pressable>
    </View>
  );
}

export function PesoScreen() {
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const weights = useWeights();
  const profile = useProfile();
  const addWeight = useAddWeight();
  const removeWeight = useRemoveWeight();

  const save = () => {
    const parsed = parseKg(text);
    if (!parsed.ok) return setError(parsed.error);

    setError(undefined);
    setText('');
    addWeight.mutate({ date: toDayKey(new Date()), kg: parsed.value });
  };

  if (weights.isPending) return <Loading />;

  const entries = weights.data ?? [];
  const latest = entries[entries.length - 1];
  const eyebrow = latest ? `Último: ${formatDecimal(latest.kg)} kg` : 'Sin registros';

  return (
    <Screen title="Peso" eyebrow={eyebrow}>
      {profile.data ? (
        <GoalStats entries={entries} goalKg={profile.data.goalWeightKg} profileKg={profile.data.weightKg} />
      ) : (
        <Card tone="surface2">
          <Muted>Completa tu perfil para calcular la proyección.</Muted>
        </Card>
      )}

      <Card>
        <Title>Registrar peso</Title>
        <Field
          label="Peso de hoy (kg)"
          value={text}
          onChangeText={setText}
          keyboardType="decimal-pad"
          placeholder="78,5"
          error={error}
        />
        <Pill label="Guardar peso" onPress={save} disabled={addWeight.isPending} />
      </Card>

      <Card>
        <Title>Historial</Title>
        {entries.length === 0 ? <Muted>Aún no hay registros.</Muted> : null}
        {[...entries].reverse().map((entry, index) => (
          <View key={entry.id}>
            {index > 0 ? <View style={ui.divider} /> : null}
            <HistoryRow entry={entry} onRemove={() => removeWeight.mutate(entry.id)} />
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  stack: { gap: spacing.s },
  stats: { flexDirection: 'row', gap: spacing.s },
  iconButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});
