import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '@/theme/ThemeContext';

interface PillProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}
export function Pill({ label, selected = false, onPress, style }: PillProps): React.JSX.Element {
  const { palette } = useTheme();
  const content = (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: selected ? palette.primarySoft : palette.surfaceSoft,
          borderColor: selected ? palette.primary : palette.border,
        },
        style,
      ]}
    >
      <AppText size="xs" weight="semibold" tone={selected ? 'primary' : 'muted'}>
        {label}
      </AppText>
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}
const styles = StyleSheet.create({
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});
