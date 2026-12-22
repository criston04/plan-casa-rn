import type { TextStyle } from 'react-native';

/** Paleta clara de Plan en casa: marfil, tinta y ámbar, con verde y rojo que pasan AA sobre marfil y superficie. */
export const colors = {
  background: '#F6F5F1',
  surface: '#FFFFFF',
  surface2: '#ECEAE4',
  line: '#DCD8CF',
  ink: '#121212',
  muted: '#6A675F',
  amber: '#F2A900',
  amberSoft: '#FDEFD1',
  ok: '#27784B',
  okText: '#22704A',
  bad: '#B33434',
  badSoft: '#FAE9E9',
  white: '#FFFFFF',
};

export const spacing = { xxs: 2, xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

/** Margen de la página, hueco entre tarjetas y lo que deja el contenido bajo el dock flotante. */
export const layout = { page: 16, betweenCards: 12, dockHeight: 66, dockMargin: 16, underDock: 112 };

/** Área táctil mínima recomendada (48 dp en Android, 44 pt en iOS). */
export const MIN_TOUCH = 48;

export const radius = { chip: 12, row: 16, card: 20, sheet: 28, pill: 999 };

/** Bricolage Grotesque para títulos y cifras; Karla para el texto. */
export const fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  title: 'BricolageGrotesque_600SemiBold',
  body: 'Karla_400Regular',
  medium: 'Karla_500Medium',
  bold: 'Karla_700Bold',
};

const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

export const type = {
  screenTitle: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: colors.ink },
  figure: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, letterSpacing: -0.5, color: colors.ink, ...tabular },
  cardTitle: { fontFamily: fonts.title, fontSize: 22, lineHeight: 26, letterSpacing: -0.2, color: colors.ink },
  itemTitle: { fontFamily: fonts.title, fontSize: 20, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.ink },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.ink },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  eyebrow: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.9, color: colors.muted },
  dockLabel: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12 },
  timer: { fontFamily: fonts.display, fontSize: 88, lineHeight: 92, letterSpacing: -2, ...tabular },
} satisfies Record<string, TextStyle>;
