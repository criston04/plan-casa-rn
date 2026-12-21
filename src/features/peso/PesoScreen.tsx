import { useState } from 'react';
import { Text, View } from 'react-native';

import { toDayKey } from '../../domain/dates';
import { projectWeight } from '../../domain/projection';
import { parseKg } from '../../domain/validation';
import { Button, Card, Field, Loading, Muted, Screen, styles, Title } from '../../ui/components';
import { useProfile } from '../perfil/hooks';
import { useAddWeight, useRemoveWeight, useWeights } from './hooks';

function ProjectionCard({ goalKg }: { goalKg: number }) {
  const { data: entries = [] } = useWeights();
  const projection = projectWeight(entries, goalKg);

  if (!projection) return <Muted>Registra al menos dos pesos para ver tu ritmo.</Muted>;

  const rate = `${projection.kgPerWeek.toFixed(2)} kg por semana`;
  const eta =
    projection.weeksToGoal === null
      ? 'Con este ritmo no te acercas a la meta.'
      : `A este ritmo llegas a ${goalKg} kg en unas ${projection.weeksToGoal} semanas.`;

  return (
    <View>
      <Text style={{ fontSize: 16 }}>Ritmo: {rate}</Text>
      <Muted>{eta}</Muted>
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

  const latestFirst = [...(weights.data ?? [])].reverse();

  return (
    <Screen>
      <Card>
        <Title>Registrar peso</Title>
        <Field label="Peso de hoy (kg)" value={text} onChangeText={setText} keyboardType="decimal-pad" error={error} />
        <Button label="Guardar peso" onPress={save} disabled={addWeight.isPending} />
      </Card>

      <Card>
        <Title>Meta</Title>
        {profile.data ? (
          <ProjectionCard goalKg={profile.data.goalWeightKg} />
        ) : (
          <Muted>Completa tu perfil para calcular la proyección.</Muted>
        )}
      </Card>

      <Card>
        <Title>Historial</Title>
        {latestFirst.length === 0 ? <Muted>Aún no hay registros.</Muted> : null}
        {latestFirst.map((entry) => (
          <View key={entry.id} style={styles.listItem}>
            <Text style={{ fontSize: 16 }}>
              {entry.date} · {entry.kg} kg
            </Text>
            <Button
              label="Borrar"
              accessibilityLabel={`Borrar el registro de ${entry.kg} kg del ${entry.date}`}
              variant="ghost"
              onPress={() => removeWeight.mutate(entry.id)}
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
