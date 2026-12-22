import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pill, PillGhost, RingProgress } from '../../ui/components';
import { colors, spacing, type } from '../../ui/theme';

interface RestTimerProps {
  seconds: number;
  onFinish: () => void;
  /** "Siguiente: Sentadilla · serie 2 de 4". */
  next?: string;
}

const EXTRA_SECONDS = 15;
const RING_SIZE = 260;
const PAPER_SOFT = 'rgba(246,245,241,0.7)';
const PAPER_TRACK = 'rgba(246,245,241,0.14)';

export function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Descanso a pantalla completa con el tema invertido (fondo tinta, texto papel): anillo que se vacía, los segundos en
 * grande, lo que sigue y los botones "+15 s" y "Saltar".
 */
export function RestTimer({ seconds, onFinish, next }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [total, setTotal] = useState(seconds);

  useEffect(() => {
    const interval = setInterval(() => setRemaining((value) => Math.max(value - 1, 0)), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (remaining === 0) onFinish();
  }, [remaining, onFinish]);

  const addTime = () => {
    setRemaining((value) => value + EXTRA_SECONDS);
    setTotal((value) => value + EXTRA_SECONDS);
  };

  return (
    <Modal visible animationType="fade" onRequestClose={onFinish} statusBarTranslucent>
      <SafeAreaView style={styles.screen}>
        <Text accessibilityRole="header" style={[type.cardTitle, styles.label]}>
          Descanso
        </Text>
        <RingProgress
          progress={total > 0 ? remaining / total : 0}
          size={RING_SIZE}
          stroke={RING_SIZE * 0.06}
          color={colors.amber}
          track={PAPER_TRACK}
        >
          <Text
            accessibilityLiveRegion="polite"
            accessibilityLabel={`Quedan ${remaining} segundos de descanso`}
            style={[type.timer, styles.seconds]}
          >
            {formatSeconds(remaining)}
          </Text>
        </RingProgress>
        {next ? <Text style={[type.body, styles.next]}>{next}</Text> : null}
        <View style={styles.actions}>
          <Pill
            label={`+${EXTRA_SECONDS} s`}
            accessibilityLabel={`Sumar ${EXTRA_SECONDS} segundos`}
            inverted
            onPress={addTime}
          />
          <PillGhost label="Saltar" accessibilityLabel="Saltar descanso" inverted onPress={onFinish} />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
  },
  label: { color: PAPER_SOFT },
  seconds: { color: colors.background, fontSize: 64, lineHeight: 70 },
  next: { color: PAPER_SOFT, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: spacing.m, paddingTop: spacing.s },
});
