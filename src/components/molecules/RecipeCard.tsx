import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import type { Recipe } from '@/types';
import { getRecipeImage } from '@/utils/images';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { Pill } from '@/components/atoms/Pill';
import { useTheme } from '@/theme/ThemeContext';
interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  compact?: boolean;
}
export function RecipeCard({
  recipe,
  onPress,
  favorite = false,
  onToggleFavorite,
  compact = false,
}: RecipeCardProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        compact ? styles.compact : null,
      ]}
    >
      <View style={styles.imageWrap}>
        <Image source={getRecipeImage(recipe.image)} style={styles.image} resizeMode="cover" />
        {onToggleFavorite ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            hitSlop={8}
            onPress={(event) => {
              event.stopPropagation();
              onToggleFavorite();
            }}
            style={[styles.heart, { backgroundColor: palette.surface }]}
          >
            <Icon name={favorite ? 'heart-filled' : 'heart'} size={17} color="#E5799F" />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.details}>
        <AppText weight="semibold" size="sm" numberOfLines={2}>
          {recipe.title}
        </AppText>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Icon name="clock" size={13} color={palette.muted} />
            <AppText size="xs" tone="muted">
              {recipe.durationMin} min
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <Icon name="chef-hat" size={13} color={palette.muted} />
            <AppText size="xs" tone="muted">
              {recipe.difficulty}
            </AppText>
          </View>
        </View>
        <View style={styles.bottom}>
          {recipe.estimatedCost !== undefined ? (
            <Pill label={`${recipe.estimatedCost.toFixed(1)} DT`} />
          ) : (
            <View />
          )}
          <AppText size="xs" tone="muted">
            {recipe.servings} pers.
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: { width: '100%', borderRadius: 21, borderWidth: 1, overflow: 'hidden', marginBottom: 13 },
  compact: { marginBottom: 10 },
  imageWrap: { height: 126, position: 'relative' },
  image: { width: '100%', height: '100%' },
  heart: {
    position: 'absolute',
    right: 9,
    top: 9,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: { padding: 11, gap: 7 },
  meta: { flexDirection: 'row', gap: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
