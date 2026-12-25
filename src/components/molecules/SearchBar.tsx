import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { Icon } from '@/components/atoms/Icon';
interface SearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  /** Si fourni, l'icône « filtres » devient un bouton (ouvre / ferme le panneau de filtres). */
  onFilterPress?: () => void;
  filtersActive?: boolean;
}
export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher une recette, un ingrédient…',
  onFilterPress,
  filtersActive = false,
}: SearchBarProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      <Icon name="search" size={19} color={palette.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        style={[styles.input, { color: palette.text }]}
        returnKeyType="search"
        accessibilityLabel="Rechercher une recette"
      />
      {onFilterPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filtres"
          accessibilityState={{ selected: filtersActive }}
          onPress={onFilterPress}
          hitSlop={8}
          style={[
            styles.icon,
            { backgroundColor: filtersActive ? palette.primarySoft : 'transparent' },
          ]}
        >
          <Icon name="sliders" size={18} color={palette.primaryDark} />
        </Pressable>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    gap: 9,
  },
  input: { flex: 1, fontSize: 13, paddingVertical: 8 },
  icon: { width: 31, height: 31, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
