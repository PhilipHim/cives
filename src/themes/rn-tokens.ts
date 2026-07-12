/**
 * React Native runtime tokens — keep in sync with acheron.theme.ts
 * Palette: Crimson
 */

export const ACCENT = {
  rgb: '180,70,90',
  primary: '#B4465A',
  hover: '#C45A6E',
  dark: '#7A2030',
  soft: 'rgba(180,70,90,0.08)',
  medium: 'rgba(180,70,90,0.18)',
  strong: 'rgba(180,70,90,0.35)',
  glow: 'rgba(180,70,90,0.22)',
  border: 'rgba(180,70,90,0.30)',
};

export const FEEDBACK_ACCENT = {
  rgb: '225,200,140',
  primary: '#E1C88C',
  hover: '#EBD5A0',
  dark: '#A89050',
  soft: 'rgba(225,200,140,0.08)',
  border: 'rgba(225,200,140,0.30)',
};

export const COLORS = {
  primary: ACCENT.primary,
  primaryDark: ACCENT.dark,
  primarySoft: ACCENT.soft,
  primaryMedium: ACCENT.medium,
  primaryStrong: ACCENT.strong,
  primaryGlow: ACCENT.glow,
  primaryBorder: ACCENT.border,

  bg: '#F5F5F5',
  bgDark: '#111111',
  card: '#ffffff',
  cardDark: '#171717',
  cardInner: '#141414',
  text: '#0f0f0f',
  textDark: '#F5F5F5',
  muted: '#7A7A7A',
  mutedDark: '#B5B5B5',
  border: '#2A2A2A',
  borderDark: '#2A2A2A',
  error: '#C35F37',
  success: '#4A9E7A',
  warning: '#DCA03C',
  white: '#ffffff',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.55)',
  urgencyHigh: '#C35F37',
  urgencyMedium: '#DCA03C',
  urgencyLow: '#4A9E7A',
};

export const MIN_TOUCH = 44;
