import { Tabs } from 'expo-router/tabs';

import { FloatingDock } from '../../ui/FloatingDock';
import { colors } from '../../ui/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingDock {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="peso" options={{ title: 'Peso' }} />
      <Tabs.Screen name="comida" options={{ title: 'Comida' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
