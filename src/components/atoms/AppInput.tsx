import React from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';
import { useTheme } from '@/theme/ThemeContext';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leading?: string;
  leadingIcon?: IconName;
  /** Icône cliquable à droite (ex. œil « afficher le mot de passe »). */
  trailingIcon?: IconName;
  trailingLabel?: string;
  onTrailingPress?: () => void;
}
export function AppInput({
  label,
  error,
  leading,
  leadingIcon,
  trailingIcon,
  trailingLabel,
  onTrailingPress,
  style,
  ...props
}: AppInputProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText size="sm" weight="semibold" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: palette.surface,
            borderColor: error ? palette.danger : palette.border,
          },
        ]}
      >
        {leadingIcon ? (
          <Icon name={leadingIcon} size={17} color={palette.muted} style={styles.leadingIcon} />
        ) : leading ? (
          <AppText size="md" tone="muted" style={styles.leading}>
            {leading}
          </AppText>
        ) : null}
        <TextInput
          {...props}
          placeholderTextColor={palette.muted}
          accessibilityLabel={label ?? props.placeholder}
          style={[styles.input, { color: palette.text }, style]}
        />
        {trailingIcon ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={trailingLabel}
            hitSlop={10}
            onPress={onTrailingPress}
          >
            <Icon name={trailingIcon} size={19} color={palette.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText tone="danger" size="xs">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { marginLeft: 3 },
  inputWrap: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  leading: { marginRight: 8 },
  leadingIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, paddingVertical: 10 },
});
