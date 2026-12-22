import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useRepositories } from '../../data/RepositoriesContext';
import { dailyCalorieTarget } from '../../domain/calories';
import { formatInt } from '../../domain/format';
import type { ActivityLevel, Profile, Sex } from '../../domain/types';
import { parseProfile, type ProfileErrors, type ProfileForm } from '../../domain/validation';
import { Card, Choice, Field, Loading, Note, Pill, Screen, StatTile, Title } from '../../ui/components';
import { colors, spacing, type } from '../../ui/theme';
import { useProfile, useSaveProfile } from './hooks';

const SEXES: readonly Sex[] = ['hombre', 'mujer'];
const ACTIVITIES: readonly ActivityLevel[] = ['sedentario', 'ligero', 'moderado'];

const EMPTY_FORM: ProfileForm = {
  name: '',
  sex: 'hombre',
  age: '',
  heightCm: '',
  weightKg: '',
  goalWeightKg: '',
  activity: 'ligero',
};

function toForm(profile: Profile): ProfileForm {
  return {
    ...profile,
    age: String(profile.age),
    heightCm: String(profile.heightCm),
    weightKg: String(profile.weightKg),
    goalWeightKg: String(profile.goalWeightKg),
  };
}

function ProfileFormCard({ initial }: { initial: Profile | null }) {
  const saveProfile = useSaveProfile();
  const [form, setForm] = useState<ProfileForm>(initial ? toForm(initial) : EMPTY_FORM);
  const [errors, setErrors] = useState<ProfileErrors>({});

  const update = (key: keyof ProfileForm) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const save = () => {
    const result = parseProfile(form);
    if ('errors' in result) return setErrors(result.errors);

    setErrors({});
    saveProfile.mutate(result.profile);
  };

  return (
    <Card>
      <Title>Tus datos</Title>
      <Field label="Nombre" value={form.name} onChangeText={update('name')} error={errors.name} />
      <Choice label="Sexo" options={SEXES} value={form.sex} onChange={update('sex')} />
      <Field label="Edad" value={form.age} onChangeText={update('age')} keyboardType="number-pad" error={errors.age} />
      <Field
        label="Talla (cm)"
        value={form.heightCm}
        onChangeText={update('heightCm')}
        keyboardType="number-pad"
        error={errors.heightCm}
      />
      <Field
        label="Peso actual (kg)"
        value={form.weightKg}
        onChangeText={update('weightKg')}
        keyboardType="decimal-pad"
        error={errors.weightKg}
      />
      <Field
        label="Peso meta (kg)"
        value={form.goalWeightKg}
        onChangeText={update('goalWeightKg')}
        keyboardType="decimal-pad"
        error={errors.goalWeightKg}
      />
      <Choice label="Actividad" options={ACTIVITIES} value={form.activity} onChange={update('activity')} />
      <Pill label="Guardar perfil" onPress={save} disabled={saveProfile.isPending} />
      {saveProfile.isSuccess ? (
        <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: colors.okText }]}>
          Perfil guardado.
        </Text>
      ) : null}
    </Card>
  );
}

export function PerfilScreen() {
  const { kind } = useRepositories();
  const profile = useProfile();

  if (profile.isPending) return <Loading />;

  const storage = kind === 'firebase' ? 'Tus datos se guardan en Firebase.' : 'Tus datos se guardan en este teléfono.';

  return (
    <Screen title="Perfil" eyebrow={profile.data ? profile.data.name : 'Completa tus datos'}>
      {profile.data ? (
        <View style={styles.stats}>
          <StatTile eyebrow="Meta diaria" value={formatInt(dailyCalorieTarget(profile.data))} label="kcal" highlighted />
          <StatTile eyebrow="Meta" value={`${profile.data.goalWeightKg} kg`} label={`hoy ${profile.data.weightKg} kg`} />
        </View>
      ) : null}
      <Note>{storage}</Note>
      <ProfileFormCard initial={profile.data ?? null} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: spacing.s },
});
