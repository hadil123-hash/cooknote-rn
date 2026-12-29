import React from 'react';
import { Platform, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

interface AppTextProps extends TextProps {
  children: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'title';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  tone?: 'default' | 'muted' | 'primary' | 'danger' | 'success';
  align?: TextStyle['textAlign'];
}
const sizeMap = { xs: 11, sm: 13, md: 15, lg: 18, xl: 22, title: 28 } as const;
const weightMap = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;
export function AppText({
  children,
  size = 'md',
  weight = 'regular',
  tone = 'default',
  align,
  style,
  ...props
}: AppTextProps): React.JSX.Element {
  const { palette } = useTheme();
  const color =
    tone === 'muted'
      ? palette.muted
      : tone === 'primary'
        ? palette.primaryDark
        : tone === 'danger'
          ? palette.danger
          : tone === 'success'
            ? palette.success
            : palette.text;
  return (
    <Text
      {...props}
      style={[
        {
          color,
          fontSize: sizeMap[size],
          fontWeight: weightMap[weight],
          textAlign: align,
          includeFontPadding: false,
          fontFamily: Platform.select({ android: 'sans-serif-rounded', ios: 'Avenir Next' }),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
