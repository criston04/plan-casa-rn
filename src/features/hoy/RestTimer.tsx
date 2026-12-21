import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Card, Muted, styles } from '../../ui/components';

interface RestTimerProps {
  seconds: number;
  onFinish: () => void;
}

const EXTRA_SECONDS = 15;

export function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function RestTimer({ seconds, onFinish }: RestTimerProps) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    const interval = setInterval(() => setRemaining((value) => Math.max(value - 1, 0)), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (remaining === 0) onFinish();
  }, [remaining, onFinish]);

  return (
    <Card>
      <Muted>Descanso</Muted>
      <Text
        accessibilityLiveRegion="polite"
        accessibilityLabel={`Quedan ${remaining} segundos de descanso`}
        style={styles.big}
      >
        {formatSeconds(remaining)}
      </Text>
      <View style={styles.row}>
        <Button
          label={`+${EXTRA_SECONDS} s`}
          accessibilityLabel={`Sumar ${EXTRA_SECONDS} segundos`}
          variant="ghost"
          onPress={() => setRemaining((value) => value + EXTRA_SECONDS)}
        />
        <Button label="Saltar" accessibilityLabel="Saltar descanso" variant="ghost" onPress={onFinish} />
      </View>
    </Card>
  );
}
