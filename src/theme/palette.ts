import type { ThemeMode } from '@/types';

export const lightPalette = {
  background: '#FAF6FF',
  surface: '#FFFFFF',
  surfaceSoft: '#F5EEFF',
  primary: '#B99AE8',
  primaryDark: '#8C68C3',
  primarySoft: '#EADFFB',
  lavender: '#D8C5F4',
  blush: '#FFE8F0',
  cream: '#FFF7E6',
  text: '#352747',
  muted: '#8E829B',
  border: '#EEE7F4',
  success: '#6D9A7A',
  danger: '#D77F91',
  shadow: '#8D75AA',
} as const;

export const darkPalette = {
  background: '#211A2B',
  surface: '#2D243A',
  surfaceSoft: '#382B49',
  primary: '#C6A9F2',
  primaryDark: '#DDC7FF',
  primarySoft: '#47365C',
  lavender: '#8E73B5',
  blush: '#503544',
  cream: '#4A3C42',
  text: '#F7F0FF',
  muted: '#B7A9C5',
  border: '#4A3D58',
  success: '#9FC5A6',
  danger: '#F0A0B0',
  shadow: '#120E18',
} as const;

export type AppPalette = { readonly [Key in keyof typeof lightPalette]: string };
export const getPalette = (mode: ThemeMode): AppPalette =>
  mode === 'dark' ? darkPalette : lightPalette;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 22, xxl: 30 } as const;
export const radii = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;
