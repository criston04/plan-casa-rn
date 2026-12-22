import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { IconName } from './components';
import { colors, layout, radius, spacing, type } from './theme';

interface DockTab {
  label: string;
  icon: IconName;
  selectedIcon: IconName;
}

/** Las pestañas del dock por nombre de ruta. */
export const DOCK_TABS: Record<string, DockTab> = {
  index: { label: 'Hoy', icon: 'calendar-today-outline', selectedIcon: 'calendar-today' },
  peso: { label: 'Peso', icon: 'scale-bathroom', selectedIcon: 'scale-bathroom' },
  comida: { label: 'Comida', icon: 'food-apple-outline', selectedIcon: 'food-apple' },
  perfil: { label: 'Perfil', icon: 'account-outline', selectedIcon: 'account' },
};

const IDLE = 'rgba(246,245,241,0.62)';
const GLOW = 'rgba(255,255,255,0.12)';

/**
 * Barra inferior flotante: píldora de tinta de 66 dp con sombra suave. La pestaña activa va en ámbar con su icono
 * relleno sobre un brillo blanco al 12 %; las demás, al 62 %.
 */
export function FloatingDock({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: layout.dockMargin + insets.bottom }]}
    >
      <View accessibilityRole="tablist" style={styles.dock}>
        {state.routes.map((route, index) => {
          const tab = DOCK_TABS[route.name];
          if (!tab) return null;

          const selected = index === state.index;
          const tint = selected ? colors.amber : IDLE;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => {
                if (!selected) navigateToTab(route.key);
              }}
              style={styles.tab}
            >
              <View style={[styles.glow, selected && { backgroundColor: GLOW }]}>
                <MaterialCommunityIcons name={selected ? tab.selectedIcon : tab.icon} size={22} color={tint} />
              </View>
              <Text style={[type.dockLabel, { color: tint }]} numberOfLines={1}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: layout.dockMargin, right: layout.dockMargin },
  dock: {
    height: layout.dockHeight,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s + spacing.xxs,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  tab: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center', gap: spacing.xxs },
  glow: { width: 52, height: 28, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
