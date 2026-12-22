import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode, Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { colors, layout, MIN_TOUCH, radius, spacing, type } from './theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export const eyebrowText = (text: string) => text.toLocaleUpperCase('es-PE');

interface ScreenProps {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
}

/** Pantalla de una pestaña: cabecera con eyebrow y título, contenido con scroll y hueco bajo el dock flotante. */
export function Screen({ title, eyebrow, children, scrollRef }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.screen, { paddingBottom: layout.underDock + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <TopBar title={title} eyebrow={eyebrow} />
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function TopBar({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return (
    <View style={styles.topBar}>
      {eyebrow ? <Text style={type.eyebrow}>{eyebrowText(eyebrow)}</Text> : null}
      <Text accessibilityRole="header" style={type.screenTitle} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

type CardTone = 'surface' | 'surface2' | 'ink';

interface CardProps {
  children: ReactNode;
  tone?: CardTone;
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
}

const CARD_TONES: Record<CardTone, ViewStyle> = {
  surface: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  surface2: { backgroundColor: colors.surface2 },
  ink: { backgroundColor: colors.ink },
};

export function Card({ children, tone = 'surface', borderColor, style }: CardProps) {
  return <View style={[styles.card, CARD_TONES[tone], borderColor ? { borderColor } : null, style]}>{children}</View>;
}

export function Eyebrow({ children, color = colors.muted }: { children: string; color?: string }) {
  return <Text style={[type.eyebrow, { color }]}>{eyebrowText(children)}</Text>;
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={type.cardTitle}>
      {children}
    </Text>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={[type.cardTitle, styles.sectionTitle]}>
      {children}
    </Text>
  );
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={[type.body, { color: colors.muted }]}>{children}</Text>;
}

interface PillProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  accessibilityLabel?: string;
  /** Sobre un fondo de tinta (el temporizador): la píldora pasa a papel. */
  inverted?: boolean;
  /** Fondo propio, p. ej. el verde de "Listo". */
  color?: string;
  style?: StyleProp<ViewStyle>;
}

function pillColors(inverted?: boolean, color?: string) {
  if (color) return { background: color, content: colors.white };
  if (inverted) return { background: colors.background, content: colors.ink };
  return { background: colors.ink, content: colors.background };
}

/** El CTA: píldora de tinta de 48 dp con el texto del color del fondo. Un solo CTA por pantalla. */
export function Pill({ label, onPress, disabled = false, icon, accessibilityLabel, inverted, color, style }: PillProps) {
  const { background, content } = pillColors(inverted, color);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: background },
        disabled && !color && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      <PillContent label={label} icon={icon} color={content} />
    </Pressable>
  );
}

/** El botón secundario: píldora con borde de línea. */
export function PillGhost({ label, onPress, disabled = false, icon, accessibilityLabel, inverted, style }: PillProps) {
  const content = inverted ? colors.background : colors.ink;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        styles.ghost,
        inverted && styles.ghostInverted,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}
    >
      <PillContent label={label} icon={icon} color={content} />
    </Pressable>
  );
}

function PillContent({ label, icon, color }: { label: string; icon?: IconName; color: string }) {
  return (
    <View style={styles.pillContent}>
      {icon === 'check' ? <MaterialCommunityIcons name={icon} size={16} color={color} /> : null}
      <Text style={[type.bodyStrong, { color }]}>{label}</Text>
      {icon && icon !== 'check' ? <MaterialCommunityIcons name={icon} size={16} color={color} /> : null}
    </View>
  );
}

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  role?: 'radio' | 'tab';
}

/** Chip de 44 dp (48 al tacto); el elegido en tinta. */
export function Chip({ label, selected, onPress, accessibilityLabel, role = 'radio' }: ChipProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={role === 'radio' ? { checked: selected } : { selected }}
      onPress={onPress}
      hitSlop={2}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
    >
      <Text style={[type.label, { color: selected ? colors.background : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

interface StatTileProps {
  value: string;
  label?: string;
  eyebrow?: string;
  highlighted?: boolean;
}

/** Una cifra con su etiqueta; la resaltada va en tinta con la cifra en ámbar. */
export function StatTile({ value, label, eyebrow, highlighted = false }: StatTileProps) {
  const secondary = highlighted ? 'rgba(246,245,241,0.75)' : colors.muted;

  return (
    <View style={[styles.stat, highlighted && styles.statHighlighted]}>
      {eyebrow ? <Eyebrow color={secondary}>{eyebrow}</Eyebrow> : null}
      <Text style={[type.figure, highlighted && { color: colors.amber }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {label ? <Text style={[type.caption, { color: secondary }]}>{label}</Text> : null}
    </View>
  );
}

type NoteTone = 'neutral' | 'ok' | 'bad';

const NOTE_ACCENTS: Record<NoteTone, string> = { neutral: colors.amber, ok: colors.ok, bad: colors.bad };

/** Nota de superficie 2 con una barra de acento a la izquierda. */
export function Note({ children, tone = 'neutral' }: { children: ReactNode; tone?: NoteTone }) {
  return (
    <View accessibilityLiveRegion="polite" style={[styles.note, { borderLeftColor: NOTE_ACCENTS[tone] }]}>
      <Text style={type.body}>{children}</Text>
    </View>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: KeyboardTypeOptions;
  error?: string;
  placeholder?: string;
}

export function Field({ label, value, onChangeText, keyboardType, error, placeholder }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[type.caption, { color: colors.bad }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

interface ChoiceProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}

export function Choice<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <View style={styles.field}>
      <Text style={type.label}>{label}</Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => (
          <Chip key={option} label={option} selected={option === value} onPress={() => onChange(option)} />
        ))}
      </View>
    </View>
  );
}

interface RingProgressProps {
  progress: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}

/** Anillo que se llena en sentido horario desde arriba, con un contenido al centro. */
export function RingProgress({
  progress,
  size = 64,
  stroke = 6,
  color = colors.amber,
  track = colors.surface2,
  children,
}: RingProgressProps) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function Loading() {
  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator accessibilityLabel="Cargando" color={colors.ink} />
    </View>
  );
}

export const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  screen: { paddingHorizontal: layout.page, gap: layout.betweenCards },
  topBar: { paddingTop: spacing.m + spacing.xs, paddingBottom: spacing.xs, paddingHorizontal: spacing.xs, gap: spacing.xxs },
  card: { borderRadius: radius.card, padding: spacing.l, gap: spacing.s },
  sectionTitle: { paddingTop: spacing.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s, alignItems: 'center' },
  pill: {
    minHeight: MIN_TOUCH,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  ghost: { minHeight: 44, backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  ghostInverted: { borderColor: 'rgba(246,245,241,0.35)' },
  disabled: { opacity: 0.45 },
  pressed: { transform: [{ scale: 0.97 }] },
  chip: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.l,
    borderRadius: radius.chip,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.ink, borderColor: colors.ink },
  stat: {
    flex: 1,
    borderRadius: radius.row,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: spacing.m,
    gap: spacing.xxs,
  },
  statHighlighted: { backgroundColor: colors.ink, borderColor: colors.ink },
  note: {
    borderRadius: radius.row,
    backgroundColor: colors.surface2,
    borderLeftWidth: 4,
    paddingVertical: spacing.m,
    paddingHorizontal: spacing.l,
  },
  field: { gap: spacing.xs + spacing.xxs },
  input: {
    minHeight: MIN_TOUCH,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.row,
    paddingHorizontal: spacing.l,
    fontFamily: type.body.fontFamily,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.bad },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: MIN_TOUCH,
    gap: spacing.s,
  },
  divider: { height: 1, backgroundColor: colors.line },
});
