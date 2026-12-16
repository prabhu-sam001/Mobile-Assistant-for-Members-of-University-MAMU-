/**
 * MAMU Campus Companion - Design System & Theme
 * Soft, friendly, modern light palette designed for college students.
 */

import { Platform } from 'react-native';

export const BrandColors = {
  // Brand Core
  primary: '#7656C9',
  primaryDark: '#5E3FA8',
  primaryLight: '#9475DE',
  softLavender: '#F0EBFF',
  lavenderSubtle: '#F7F4FD',
  lightOrange: '#FFB36B',
  orangeSubtle: '#FFF5EB',
  warmBackground: '#FAF9FF',
  surface: '#FFFFFF',
  surfaceSecondary: '#F4F1FA',

  // Text Colors
  textPrimary: '#302B3D',
  textSecondary: '#817B8F',
  textMuted: '#A7A1B3',
  textInverse: '#FFFFFF',

  // Status & Utility
  success: '#78BFA1',
  successSubtle: '#EDF8F3',
  warning: '#FFB36B',
  warningSubtle: '#FFF5EB',
  danger: '#E56D6F',
  dangerSubtle: '#FDEEEF',
  info: '#6C9BD2',
  infoSubtle: '#EEF4FC',

  // Borders & Dividers
  border: '#ECE7F6',
  borderLight: '#F3F0FA',
  borderFocus: '#7656C9',
};

export const Colors = {
  light: {
    text: BrandColors.textPrimary,
    textSecondary: BrandColors.textSecondary,
    background: BrandColors.warmBackground,
    backgroundElement: BrandColors.softLavender,
    backgroundSelected: BrandColors.primary,
    surface: BrandColors.surface,
    border: BrandColors.border,
  },
  dark: {
    text: BrandColors.textPrimary,
    textSecondary: BrandColors.textSecondary,
    background: BrandColors.warmBackground,
    backgroundElement: BrandColors.softLavender,
    backgroundSelected: BrandColors.primary,
    surface: BrandColors.surface,
    border: BrandColors.border,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Typography = {
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 28,
    hero: 34,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semiBold: '600' as const,
    bold: '700' as const,
    extraBold: '800' as const,
    black: '900' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,

  // Compatibility with previous tokens
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  round: 9999,
};

export const Shadows = {
  subtle: Platform.select({
    ios: {
      shadowColor: '#302B3D',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0 2px 6px rgba(48, 43, 61, 0.05)',
    },
  }),
  card: Platform.select({
    ios: {
      shadowColor: '#7656C9',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: '0 4px 12px rgba(118, 86, 201, 0.08)',
    },
  }),
  floating: Platform.select({
    ios: {
      shadowColor: '#7656C9',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
    },
    android: {
      elevation: 6,
    },
    default: {
      boxShadow: '0 8px 20px rgba(118, 86, 201, 0.15)',
    },
  }),
};

export const BottomTabInset = Platform.select({ ios: 50, android: 75 }) ?? 0;
export const MaxContentWidth = 800;
