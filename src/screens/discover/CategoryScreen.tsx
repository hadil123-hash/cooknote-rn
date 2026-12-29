import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { EMPTY_IDS, EMPTY_RECIPES } from '@/store/selectors';
import { categories } from '@/components/organisms/CategoryGrid';
import type { Recipe } from '@/types';
import { getCategoryImage } from '@/utils/images';
import type { CategoryScreenProps } from '@/navigation/types';

export function CategoryScreen({ route, navigation }: CategoryScreenProps): React.JSX.Element {
  const user = useAuthStore((state) => state.activeUser);
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const fetchCategory = useRecipesStore((state) => state.fetchCategory);
  const favorites = useFavoritesStore(
    (state) => state.favoritesByUser[user?.id ?? ''] ?? EMPTY_IDS,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const meta = categories.find((item) => item.id === route.params.category);

  const loadCategory = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchCategory(route.params.category);
      setRecipes(result);
    } catch (loadError: unknown) {
      setError(
        loadError instanceof Error ? loadError.message : 'Impossible de charger cette catégorie.',
      );
    } finally {
      setLoading(false);
    }
  }, [fetchCategory, route.params.category]);
  useEffect(() => {
    void loadCategory();
  }, [loadCategory]);
  const visibleRecipes = [
    ...recipes,
    ...personal.filter((recipe) => recipe.category === route.params.category),
  ];

  return (
    <AppLayout>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Icon name="arrow-left" size={18} color="#72569B" />
        <AppText tone="primary" size="sm">
          Retour
        </AppText>
      </Pressable>
      <View style={styles.categoryHero}>
        <Image source={getCategoryImage(route.params.category)} style={styles.categoryImage} />
        <View style={styles.categoryShade}>
          <AppText size="title" weight="bold" style={{ color: '#FFFFFF' }}>
            {meta?.label ?? 'Recettes'}
          </AppText>
          <AppText size="xs" style={{ color: '#FFFFFF' }}>
            Des idées à cuisiner avec amour.
          </AppText>
        </View>
      </View>
      {loading ? <AppText tone="muted">Chargement des recettes…</AppText> : null}
      {error ? (
        <View style={styles.error}>
          <AppText tone="danger">{error}</AppText>
          <AppButton
            title="Réessayer"
            onPress={() => {
              void loadCategory();
            }}
            variant="secondary"
          />
        </View>
      ) : null}
      <FlatList
        data={visibleRecipes}
        keyExtractor={(item) => item.id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        ListEmptyComponent={
          !loading && !error ? (
            <AppText tone="muted">Aucune recette pour cette catégorie.</AppText>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <RecipeCard
              recipe={item}
              onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
              favorite={favorites.includes(item.id)}
              onToggleFavorite={() => {
                if (user) toggleFavorite(user.id, item.id);
              }}
            />
          </View>
        )}
      />
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  categoryHero: {
    height: 148,
    marginTop: 17,
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },
  categoryImage: { width: '100%', height: '100%' },
  categoryShade: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    padding: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(51,35,73,0.45)',
    gap: 4,
  },
  row: { gap: 10 },
  item: { flex: 1 },
  error: { gap: 10, marginBottom: 14 },
});
