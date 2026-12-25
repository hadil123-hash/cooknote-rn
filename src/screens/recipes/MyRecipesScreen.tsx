import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { RootStackParamList, RecipesScreenProps } from '@/navigation/types';
import { AppLayout } from '@/components/templates/AppLayout';
import { ScreenHeader } from '@/components/organisms/ScreenHeader';
import { ProfileButton } from '@/components/organisms/ProfileButton';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { Pill } from '@/components/atoms/Pill';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { useTheme } from '@/theme/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { EMPTY_IDS, EMPTY_RECIPES } from '@/store/selectors';
import type { Recipe } from '@/types';

export function MyRecipesScreen({ navigation }: RecipesScreenProps): React.JSX.Element {
  const rootNavigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const catalog = useRecipesStore((state) => state.catalog);
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const favorites = useFavoritesStore(
    (state) => state.favoritesByUser[user?.id ?? ''] ?? EMPTY_IDS,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const removePersonalRecipe = useRecipesStore((state) => state.removePersonalRecipe);
  const status = useRecipesStore((state) => state.status);
  const errorMessage = useRecipesStore((state) => state.errorMessage);
  const loadRecipes = useRecipesStore((state) => state.loadRecipes);
  const retry = useRecipesStore((state) => state.retry);
  useEffect(() => {
    // Les favoris sont des identifiants : il faut le catalogue pour les afficher.
    if (catalog.length === 0 && status === 'idle') void loadRecipes();
  }, [catalog.length, status, loadRecipes]);
  const [tab, setTab] = useState<'favorites' | 'created'>('favorites');
  const data = useMemo<Recipe[]>(
    () =>
      tab === 'favorites'
        ? [...catalog, ...personal].filter((recipe) => favorites.includes(recipe.id))
        : personal,
    [tab, catalog, personal, favorites],
  );
  return (
    <View style={styles.flex}>
      <AppLayout>
        <ScreenHeader
          title="Mes recettes"
          icon="utensils"
          subtitle="Tes petits trésors culinaires"
          right={<ProfileButton size={40} />}
        />
        <View style={[styles.segment, { backgroundColor: palette.primarySoft }]}>
          {(
            [
              ['favorites', `Favoris (${favorites.length})`],
              ['created', `Mes créations (${personal.length})`],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === value }}
              onPress={() => setTab(value)}
              style={[
                styles.segmentItem,
                tab === value ? { backgroundColor: palette.surface } : null,
              ]}
            >
              <AppText size="sm" weight="semibold" tone={tab === value ? 'primary' : 'muted'}>
                {label}
              </AppText>
            </Pressable>
          ))}
        </View>
        {status === 'error' ? (
          <View style={[styles.errorBox, { backgroundColor: palette.blush }]}>
            <AppText tone="danger" size="sm">
              {errorMessage ?? 'Chargement impossible.'}
            </AppText>
            <AppButton
              title="Réessayer"
              variant="secondary"
              onPress={() => {
                void retry();
              }}
            />
          </View>
        ) : null}
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.row}
          ListEmptyComponent={
            <View style={[styles.empty, { backgroundColor: palette.surfaceSoft }]}>
              <Icon
                name={tab === 'favorites' ? 'heart' : 'chef-hat'}
                size={34}
                color={palette.primary}
              />
              <AppText weight="semibold">
                {tab === 'favorites' ? 'Pas encore de favoris' : 'Aucune recette personnelle'}
              </AppText>
              <AppText size="sm" tone="muted" align="center">
                {tab === 'favorites'
                  ? 'Ajoute tes recettes préférées avec le cœur.'
                  : 'Crée ta première recette et garde-la ici.'}
              </AppText>
            </View>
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
              {tab === 'created' ? (
                <View style={styles.manageRow}>
                  <Pressable
                    onPress={() => navigation.navigate('RecipeForm', { recipeId: item.id })}
                  >
                    <AppText tone="primary" weight="semibold" size="xs">
                      Modifier
                    </AppText>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      Alert.alert('Supprimer la recette ?', 'Cette action est définitive.', [
                        { text: 'Annuler', style: 'cancel' },
                        {
                          text: 'Supprimer',
                          style: 'destructive',
                          onPress: () => {
                            if (user) removePersonalRecipe(user.id, item.id);
                          },
                        },
                      ])
                    }
                  >
                    <AppText tone="danger" weight="semibold" size="xs">
                      Supprimer
                    </AppText>
                  </Pressable>
                </View>
              ) : null}
            </View>
          )}
        />
      </AppLayout>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Créer une recette"
        onPress={() => navigation.navigate('RecipeForm', undefined)}
        style={[styles.fab, { backgroundColor: palette.primary }]}
      >
        <Icon name="plus" size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  segment: { flexDirection: 'row', padding: 5, borderRadius: 999, marginBottom: 14 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  errorBox: { padding: 14, borderRadius: 18, gap: 10, marginBottom: 12 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#8D75AA',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  row: { gap: 10 },
  item: { flex: 1 },
  manageRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 7 },
  empty: {
    minHeight: 180,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 9,
  },
});
