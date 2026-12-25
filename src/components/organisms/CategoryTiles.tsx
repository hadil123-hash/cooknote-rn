import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { Category } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon, type IconName } from '@/components/atoms/Icon';
import { categories } from '@/components/organisms/CategoryGrid';
import { useTheme } from '@/theme/ThemeContext';

/**
 * Record<Category, …> : ajouter une catégorie dans `CATEGORIES` fait apparaître une erreur
 * TypeScript ici tant que son icône n'est pas définie (exercice de soutenance).
 */
export const categoryIcons: Record<Category, IconName> = {
  plat: 'utensils',
  entree: 'bowl',
  dessert: 'cupcake',
  boisson: 'cup',
  'petit-budget': 'coins',
  vegetarien: 'leaf',
};

interface CategoryTilesProps {
  onSelect: (category: Category) => void;
}

/** Accueil : 6 tuiles pastel (icône + libellé), 3 par ligne. */
export function CategoryTiles({ onSelect }: CategoryTilesProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <FlatList
      data={categories}
      keyExtractor={(item) => item.id}
      numColumns={3}
      scrollEnabled={false}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Voir les recettes ${item.label}`}
          onPress={() => onSelect(item.id)}
          style={({ pressed }) => [
            styles.tile,
            { backgroundColor: item.tint, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: palette.surface }]}>
            <Icon name={categoryIcons[item.id]} size={22} color={palette.primaryDark} />
          </View>
          <AppText size="xs" weight="semibold" numberOfLines={1}>
            {item.label}
          </AppText>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: 10 },
  row: { gap: 10 },
  tile: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, borderRadius: 18 },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
