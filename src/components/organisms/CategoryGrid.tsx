import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import type { Category, CategoryMeta } from '@/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { useTheme } from '@/theme/ThemeContext';
import { getCategoryImage } from '@/utils/images';

export const categories: CategoryMeta[] = [
  { id: 'plat', label: 'Plats', tint: '#F5EAFE', image: 'pasta' },
  { id: 'entree', label: 'Entrées', tint: '#F0E9FF', image: 'quinoa' },
  { id: 'dessert', label: 'Desserts', tint: '#FFEAF1', image: 'pancakes' },
  { id: 'boisson', label: 'Boissons', tint: '#EAF0FF', image: 'smoothie' },
  { id: 'petit-budget', label: 'Petit budget', tint: '#FFF2E0', image: 'omelette' },
  { id: 'vegetarien', label: 'Végétarien', tint: '#F2F0FF', image: 'quinoa' },
  { id: 'healthy', label: 'Healthy', tint: '#EDF6E8', image: 'buddha-bowl' },
  { id: 'petit-dejeuner', label: 'Petit-déjeuner', tint: '#FFF1E5', image: 'overnight-oats' },
  { id: 'tunisien', label: 'Tunisienne 🇹🇳', tint: '#EAF4E8', image: 'slata-mechouia' },
];

interface CategoryGridProps {
  onSelect: (category: Category) => void;
  horizontal?: boolean;
}

export function CategoryGrid({ onSelect, horizontal = false }: CategoryGridProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <FlatList
      data={categories}
      keyExtractor={(item) => item.id}
      numColumns={horizontal ? 1 : 2}
      horizontal={horizontal}
      scrollEnabled={horizontal}
      showsHorizontalScrollIndicator={false}
      columnWrapperStyle={!horizontal ? styles.row : undefined}
      contentContainerStyle={styles.content}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Voir les recettes ${item.label}`}
          onPress={() => onSelect(item.id)}
          style={({ pressed }) => [
            styles.category,
            { backgroundColor: palette.surface, borderColor: palette.border, opacity: pressed ? 0.9 : 1 },
            horizontal ? styles.horizontal : null,
          ]}
        >
          <View style={styles.photoWrap}>
            <Image source={getCategoryImage(item.id)} style={styles.photo} resizeMode="cover" />
          </View>
          <View style={styles.labelRow}>
            <AppText size="sm" weight="semibold" numberOfLines={1}>{item.label}</AppText>
            <Icon name="chevron-right" size={15} color={palette.muted} />
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: 10 },
  row: { gap: 10 },
  category: { flex: 1, borderRadius: 20, overflow: 'hidden', borderWidth: 1, marginBottom: 10 },
  photoWrap: { height: 112, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  labelRow: { minHeight: 38, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  horizontal: { minWidth: 122, marginBottom: 0 },
});
