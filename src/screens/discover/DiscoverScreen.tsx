import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppHeader } from '@/components/organisms/AppHeader';
import { CategoryTiles } from '@/components/organisms/CategoryTiles';
import { SearchBar } from '@/components/molecules/SearchBar';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { Pill } from '@/components/atoms/Pill';
import { useTheme } from '@/theme/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { EMPTY_IDS } from '@/store/selectors';
import type { Recipe } from '@/types';
import type { DiscoverScreenProps } from '@/navigation/types';
import { getRecipeImage } from '@/utils/images';

export function DiscoverScreen({ navigation }: DiscoverScreenProps): React.JSX.Element {
  const { palette } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const { catalog, status, errorMessage, loadRecipes, retry, searchCatalog } = useRecipesStore(
    useShallow((state) => ({
      catalog: state.catalog,
      status: state.status,
      errorMessage: state.errorMessage,
      loadRecipes: state.loadRecipes,
      retry: state.retry,
      searchCatalog: state.searchCatalog,
    })),
  );
  const favoriteIds = useFavoritesStore(
    (state) => state.favoritesByUser[user?.id ?? ''] ?? EMPTY_IDS,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const [searchResults, setSearchResults] = useState<Recipe[] | null>(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchRetryToken, setSearchRetryToken] = useState(0);
  const dailyRecipe = useRecipesStore((state) => state.dailyRecipe);
  const [showFilters, setShowFilters] = useState(false);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<'toutes' | 'facile' | 'moyen' | 'difficile'>(
    'toutes',
  );

  useEffect(() => {
    void loadRecipes();
  }, [loadRecipes]);
  useEffect(() => {
    let active = true;
    if (debouncedQuery.trim().length === 0) {
      setSearchResults(null);
      setSearchError('');
      setIsSearching(false);
      return () => {
        active = false;
      };
    }
    setSearchResults(null);
    setSearchError('');
    setIsSearching(true);
    void searchCatalog(debouncedQuery)
      .then((items) => {
        if (active) setSearchResults(items);
      })
      .catch((error: unknown) => {
        if (active)
          setSearchError(error instanceof Error ? error.message : 'Recherche impossible.');
      })
      .finally(() => {
        if (active) setIsSearching(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery, searchCatalog, searchRetryToken]);

  const visibleRecipes = useMemo(() => {
    const base = debouncedQuery.trim().length > 0 ? (searchResults ?? []) : catalog;
    return base
      .filter(
        (recipe) =>
          (difficulty === 'toutes' || recipe.difficulty === difficulty) &&
          (maxDuration === null || recipe.durationMin <= maxDuration),
      )
      .sort((first, second) => (first.estimatedCost ?? 0) - (second.estimatedCost ?? 0)); // Petits budgets en premier.
  }, [catalog, searchResults, debouncedQuery, difficulty, maxDuration]);

  const changeDaily = async (): Promise<void> => {
    await useRecipesStore.getState().refreshDailyRecipe();
  };

  return (
    <AppLayout>
      <AppHeader />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        onFilterPress={() => setShowFilters((value) => !value)}
        filtersActive={showFilters || difficulty !== 'toutes' || maxDuration !== null}
      />
      {dailyRecipe ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Recette du jour : ${dailyRecipe.title}`}
          onPress={() => navigation.navigate('RecipeDetail', { recipeId: dailyRecipe.id })}
          style={[styles.dailyCard, { backgroundColor: palette.surface }]}
        >
          <Image source={getRecipeImage(dailyRecipe.image)} style={styles.dailyImage} />
          <View style={styles.dailyShade} />
          <View style={[styles.dailyBadge, { backgroundColor: palette.primary }]}>
            <AppText style={{ color: '#FFFFFF' }} size="xs" weight="semibold">
              Recette du jour
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              favoriteIds.includes(dailyRecipe.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'
            }
            onPress={() => {
              if (user) toggleFavorite(user.id, dailyRecipe.id);
            }}
            style={[styles.dailyHeart, { backgroundColor: palette.surface }]}
          >
            <Icon
              name={favoriteIds.includes(dailyRecipe.id) ? 'heart-filled' : 'heart'}
              size={18}
              color="#E5799F"
            />
          </Pressable>
          <View style={styles.dailyOverlay}>
            <AppText style={{ color: '#FFFFFF' }} weight="bold" size="lg" numberOfLines={1}>
              {dailyRecipe.title}
            </AppText>
            <View style={styles.dailyMeta}>
              <View style={styles.dailyPill}>
                <Icon name="clock" size={12} color="#FFFFFF" />
                <AppText style={{ color: '#FFFFFF' }} size="xs">
                  {dailyRecipe.durationMin} min
                </AppText>
              </View>
              <View style={styles.dailyPill}>
                <Icon name="chef-hat" size={12} color="#FFFFFF" />
                <AppText style={{ color: '#FFFFFF' }} size="xs">
                  {dailyRecipe.difficulty}
                </AppText>
              </View>
              <View style={{ flex: 1 }} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Tirer une autre recette du jour"
                onPress={() => {
                  void changeDaily();
                }}
                style={styles.dailyPill}
              >
                <Icon name="sparkles" size={12} color="#FFFFFF" />
                <AppText style={{ color: '#FFFFFF' }} size="xs" weight="semibold">
                  Autre recette
                </AppText>
              </Pressable>
            </View>
          </View>
        </Pressable>
      ) : (
        <View style={[styles.placeholder, { backgroundColor: palette.surfaceSoft }]}>
          <AppText tone="muted">La recette du jour arrive…</AppText>
        </View>
      )}
      <View style={styles.sectionHeading}>
        <AppText size="lg" weight="bold">
          Catégories
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voir toutes les catégories"
          onPress={() => navigation.navigate('Categories')}
          style={styles.seeAll}
        >
          <AppText size="xs" tone="primary" weight="semibold">
            Voir tout
          </AppText>
          <Icon name="chevron-right" size={13} color={palette.primaryDark} />
        </Pressable>
      </View>
      <CategoryTiles onSelect={(category) => navigation.navigate('Category', { category })} />
      <View style={styles.sectionHeading}>
        <AppText size="lg" weight="bold">
          À découvrir
        </AppText>
        <AppText size="xs" tone="muted">
          {visibleRecipes.length} recettes
        </AppText>
      </View>
      {showFilters ? (
        <View>
          <View style={styles.filters}>
            {(['toutes', 'facile', 'moyen', 'difficile'] as const).map((item) => (
              <Pill
                key={item}
                label={item === 'toutes' ? 'Tout' : item}
                selected={difficulty === item}
                onPress={() => setDifficulty(item)}
              />
            ))}
          </View>
          <View style={styles.filters}>
            <Pill
              label="≤ 15 min"
              selected={maxDuration === 15}
              onPress={() => setMaxDuration(maxDuration === 15 ? null : 15)}
            />
            <Pill
              label="≤ 30 min"
              selected={maxDuration === 30}
              onPress={() => setMaxDuration(maxDuration === 30 ? null : 30)}
            />
            <Pill
              label="Toutes durées"
              selected={maxDuration === null}
              onPress={() => setMaxDuration(null)}
            />
          </View>
        </View>
      ) : null}
      {status === 'loading' && catalog.length === 0 ? (
        <AppText tone="muted">Chargement des recettes…</AppText>
      ) : null}
      {isSearching ? (
        <AppText tone="muted" size="xs">
          Recherche en cours…
        </AppText>
      ) : null}
      {errorMessage || searchError ? (
        <View style={[styles.errorBox, { backgroundColor: palette.blush }]}>
          <AppText tone="danger" size="sm">
            {searchError || errorMessage}
          </AppText>
          <AppButton
            title="Réessayer"
            variant="secondary"
            onPress={() => {
              if (searchError) setSearchRetryToken((value) => value + 1);
              else void retry();
            }}
          />
        </View>
      ) : null}
      {visibleRecipes.length === 0 &&
      status !== 'loading' &&
      !isSearching &&
      !searchError &&
      !errorMessage ? (
        <View style={styles.empty}>
          <Icon name="utensils" size={27} color={palette.primary} />
          <AppText weight="semibold">Aucune recette trouvée</AppText>
          <AppText tone="muted" size="sm">
            Essaie un autre mot ou enlève un filtre.
          </AppText>
        </View>
      ) : null}
      <FlatList
        data={visibleRecipes}
        keyExtractor={(item) => item.id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.recipeGrid}
        renderItem={({ item }) => (
          <View style={styles.recipeItem}>
            <RecipeCard
              recipe={item}
              onPress={() => navigation.navigate('RecipeDetail', { recipeId: item.id })}
              favorite={favoriteIds.includes(item.id)}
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
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 12,
  },
  headingLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  refresh: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dailyMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dailyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dailyShade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 110,
    backgroundColor: 'rgba(39,25,47,0.42)',
  },
  dailyBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dailyHeart: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyCard: { borderRadius: 25, overflow: 'hidden', height: 205, position: 'relative' },
  dailyImage: { width: '100%', height: '100%' },
  dailyOverlay: { position: 'absolute', left: 14, right: 14, bottom: 12, gap: 8 },
  placeholder: { height: 170, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 9 },
  recipeGrid: { gap: 10, alignItems: 'flex-start' },
  recipeItem: { flex: 1 },
  empty: { alignItems: 'center', padding: 25, gap: 8 },
  errorBox: { padding: 14, borderRadius: 18, gap: 10 },
});
