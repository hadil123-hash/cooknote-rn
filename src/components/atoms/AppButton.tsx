import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme/ThemeContext';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}
export function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: AppButtonProps): React.JSX.Element {
  const { palette } = useTheme();
  const backgroundColor =
    variant === 'primary'
      ? palette.primary
      : variant === 'danger'
        ? palette.blush
        : variant === 'secondary'
          ? palette.surfaceSoft
          : 'transparent';
  const foreground =
    variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? palette.danger : palette.text;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
          borderColor: palette.border,
        },
        variant === 'ghost' ? styles.ghost : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <AppText
          weight="semibold"
          tone={variant === 'danger' ? 'danger' : 'default'}
          style={{ color: foreground }}
        >
          {title}
        </AppText>
      )}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderWidth: 1,
  },
  ghost: { borderColor: 'transparent' },
});
