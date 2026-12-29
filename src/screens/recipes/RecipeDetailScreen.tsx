import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DiscoverRecipeDetailProps, RecipesRecipeDetailProps } from '@/navigation/types';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { Icon, type IconName } from '@/components/atoms/Icon';
import { RatingStars } from '@/components/molecules/RatingStars';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { EMPTY_IDS, EMPTY_JOURNAL_ENTRIES, EMPTY_RECIPES } from '@/store/selectors';
import type { Recipe, RequestStatus } from '@/types';
import { formatIngredient } from '@/utils/format';
import { getRecipeImage } from '@/utils/images';
import { scaleQuantity } from '@/utils/scaleQuantity';
import { useTheme } from '@/theme/ThemeContext';

type DetailProps = DiscoverRecipeDetailProps | RecipesRecipeDetailProps;

export function RecipeDetailScreen(props: DetailProps): React.JSX.Element {
  const recipeId = props.route.params.recipeId;
  const { palette } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const catalog = useRecipesStore((state) => state.catalog);
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const findCatalogRecipe = useRecipesStore((state) => state.findCatalogRecipe);
  const favorites = useFavoritesStore(
    (state) => state.favoritesByUser[user?.id ?? ''] ?? EMPTY_IDS,
  );
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const journal = useJournalStore(
    (state) => state.entriesByUser[user?.id ?? ''] ?? EMPTY_JOURNAL_ENTRIES,
  );
  const addRecipe = useShoppingStore((state) => state.addRecipe);

  const inMemory = useMemo(
    () => [...catalog, ...personal].find((item) => item.id === recipeId),
    [catalog, personal, recipeId],
  );
  const [fetched, setFetched] = useState<Recipe | undefined>(undefined);
  const [status, setStatus] = useState<RequestStatus>(inMemory ? 'success' : 'loading');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (inMemory) return undefined;
    let active = true;
    setStatus('loading');
    setError('');
    findCatalogRecipe(recipeId)
      .then((recipe) => {
        if (!active) return;
        setFetched(recipe);
        setStatus('success');
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Chargement impossible.');
        setStatus('error');
      });
    return () => {
      active = false;
    };
  }, [inMemory, recipeId, findCatalogRecipe, attempt]);
  const recipe = inMemory ?? fetched;

  const [servings, setServings] = useState(2);
  const [servingsTouched, setServingsTouched] = useState(false);
  const [ingredientsOpen, setIngredientsOpen] = useState(true);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [qrVisible, setQrVisible] = useState(false);
  useEffect(() => {
    if (recipe && !servingsTouched) setServings(recipe.servings);
  }, [recipe, servingsTouched]);

  const goBack = useCallback(() => props.navigation.goBack(), [props.navigation]);

  if (!recipe) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: palette.background }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={goBack}
          style={styles.plainBack}
        >
          <Icon name="arrow-left" size={21} color={palette.primaryDark} />
        </Pressable>
        <View style={styles.center}>
          {status === 'loading' ? <AppText tone="muted">Chargement de la recette…</AppText> : null}
          {status === 'error' ? (
            <>
              <AppText tone="danger" align="center">
                {error}
              </AppText>
              <AppButton
                title="Réessayer"
                variant="secondary"
                onPress={() => setAttempt((value) => value + 1)}
              />
            </>
          ) : null}
        </View>
      </SafeAreaView>
    );
  }

  const isFavorite = favorites.includes(recipe.id);
  const ingredients = recipe.ingredients.map((ingredient) =>
    scaleQuantity(ingredient, recipe.servings, servings),
  );
  const myRatings = journal.filter((entry) => entry.recipeId === recipe.id);
  const average =
    myRatings.length > 0
      ? myRatings.reduce((sum, entry) => sum + entry.rating, 0) / myRatings.length
      : null;

  const shareRecipe = (): void => {
    const lines = ingredients.map((ingredient) => `• ${formatIngredient(ingredient)}`).join('\n');
    void Share.share({
      title: recipe.title,
      message: `${recipe.title} (${servings} pers.)\n\n${lines}\n\nPartagé depuis CookNote`,
    });
  };

  const floatingButton = (
    icon: IconName,
    label: string,
    onPress: () => void,
    color: string,
  ): React.JSX.Element => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.floating, { backgroundColor: palette.surface }]}
    >
      <Icon name={icon} size={19} color={color} />
    </Pressable>
  );

  return (
    <View style={[styles.flex, { backgroundColor: palette.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View>
          <Image source={getRecipeImage(recipe.image)} style={styles.hero} />
          <SafeAreaView edges={['top']} style={styles.heroActions} pointerEvents="box-none">
            <View style={styles.heroRow} pointerEvents="box-none">
              {floatingButton('arrow-left', 'Retour', goBack, palette.text)}
              <View style={styles.heroRight}>
                {floatingButton(
                  isFavorite ? 'heart-filled' : 'heart',
                  isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris',
                  () => {
                    if (user) toggleFavorite(user.id, recipe.id);
                  },
                  '#E5799F',
                )}
                {floatingButton('qr-code', 'Afficher le QR code', () => setQrVisible(true), palette.text)}
                {floatingButton('share', 'Partager la recette', shareRecipe, palette.text)}
              </View>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <AppText size="xl" weight="bold">
            {recipe.title}
          </AppText>
          {average !== null ? (
            <View style={styles.rating}>
              <RatingStars value={Math.round(average)} size="sm" />
              <AppText size="xs" tone="muted">
                {average.toFixed(1)} ({myRatings.length} réalisation
                {myRatings.length > 1 ? 's' : ''})
              </AppText>
            </View>
          ) : null}
          {recipe.description ? (
            <AppText size="sm" tone="muted">
              {recipe.description}
            </AppText>
          ) : null}

          <View style={styles.meta}>
            {metaPill('clock', `${recipe.durationMin} min`, palette)}
            {metaPill('chef-hat', capitalize(recipe.difficulty), palette)}
            {metaPill('users', `${servings} pers.`, palette)}
            {recipe.estimatedCost !== undefined
              ? metaPill('coins', `${recipe.estimatedCost.toFixed(1)} DT / pers.`, palette)
              : null}
          </View>

          <View style={[styles.servings, { backgroundColor: palette.surfaceSoft }]}>
            <AppText weight="semibold">Nombre de personnes</AppText>
            <View style={styles.counter}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Diminuer les portions"
                hitSlop={10}
                onPress={() => {
                  setServingsTouched(true);
                  setServings((value) => Math.max(1, value - 1));
                }}
              >
                <Icon name="minus" size={18} color={palette.primaryDark} />
              </Pressable>
              <AppText weight="bold" accessibilityLiveRegion="polite">
                {servings}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Augmenter les portions"
                hitSlop={10}
                onPress={() => {
                  setServingsTouched(true);
                  setServings((value) => Math.min(8, value + 1));
                }}
              >
                <Icon name="plus" size={18} color={palette.primaryDark} />
              </Pressable>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: ingredientsOpen }}
            onPress={() => setIngredientsOpen((value) => !value)}
            style={styles.sectionHeader}
          >
            <View style={styles.sectionTitle}>
              <Icon name="list-checks" size={18} color={palette.primaryDark} />
              <AppText size="lg" weight="bold">
                Ingrédients
              </AppText>
            </View>
            <Icon
              name={ingredientsOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={palette.muted}
            />
          </Pressable>
          {ingredientsOpen
            ? ingredients.map((ingredient, index) => {
                const checked = done[index] === true;
                return (
                  <Pressable
                    key={`${recipe.id}-ingredient-${index}`}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => setDone((current) => ({ ...current, [index]: !checked }))}
                    style={styles.ingredient}
                  >
                    <View
                      style={[
                        styles.radio,
                        {
                          borderColor: palette.primary,
                          backgroundColor: checked ? palette.primary : 'transparent',
                        },
                      ]}
                    >
                      {checked ? <Icon name="check" size={11} color="#FFFFFF" /> : null}
                    </View>
                    <AppText
                      size="sm"
                      tone={checked ? 'muted' : 'default'}
                      style={checked ? styles.struck : undefined}
                    >
                      {formatIngredient(ingredient)}
                    </AppText>
                  </Pressable>
                );
              })
            : null}

          <AppText size="lg" weight="bold" style={styles.section}>
            Étapes de préparation
          </AppText>
          {recipe.steps.map((step, index) => (
            <View key={`${recipe.id}-step-${index}`} style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: palette.primarySoft }]}>
                <AppText weight="bold" tone="primary">
                  {index + 1}
                </AppText>
              </View>
              <AppText style={styles.stepText}>{step}</AppText>
            </View>
          ))}
        </View>
      </ScrollView>

      <SafeAreaView
        edges={['bottom']}
        style={[styles.footer, { backgroundColor: palette.background }]}
      >
        <AppButton
          title="Ajouter à ma liste"
          onPress={() => {
            if (!user) return;
            addRecipe(user.id, recipe, servings);
            Alert.alert('Ajouté !', 'Les ingrédients ont été ajoutés à ta liste de courses.');
          }}
        />
      </SafeAreaView>

      <Modal
        visible={qrVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
      >
        <Pressable style={styles.qrOverlay} onPress={() => setQrVisible(false)}>
          <Pressable
            style={[styles.qrCard, { backgroundColor: palette.surface }]}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.qrHeader}>
              <AppText size="lg" weight="bold" style={styles.qrTitle}>
                QR code de la recette
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fermer le QR code"
                onPress={() => setQrVisible(false)}
                hitSlop={10}
              >
                <Icon name="x" size={20} color={palette.text} />
              </Pressable>
            </View>
            <AppText align="center" size="sm" tone="muted">
              Scanne ce code avec CookNote pour retrouver cette recette.
            </AppText>
            <View style={styles.qrWhiteBox}>
              <QRCode
                value={`cooknote://recipe/${encodeURIComponent(recipe.id)}`}
                size={210}
                color="#211A2B"
                backgroundColor="#FFFFFF"
              />
            </View>
            <AppText size="xs" tone="muted" align="center">
              {recipe.title}
            </AppText>
            <AppButton title="Fermer" variant="secondary" onPress={() => setQrVisible(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

function metaPill(
  icon: IconName,
  label: string,
  palette: ReturnType<typeof useTheme>['palette'],
): React.JSX.Element {
  return (
    <View key={icon} style={[styles.metaPill, { backgroundColor: palette.primarySoft }]}>
      <Icon name={icon} size={14} color={palette.primaryDark} />
      <AppText size="xs" weight="semibold" tone="primary">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  plainBack: { width: 44, height: 44, margin: 12, justifyContent: 'center' },
  scroll: { paddingBottom: 24 },
  hero: { width: '100%', height: 280 },
  heroActions: { position: 'absolute', top: 0, left: 0, right: 0 },
  heroRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  heroRight: { flexDirection: 'row', gap: 10 },
  floating: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 20, gap: 10 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  servings: {
    marginTop: 6,
    padding: 14,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  counter: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { marginTop: 18, marginBottom: 4 },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  struck: { textDecorationLine: 'line-through' },
  step: { flexDirection: 'row', gap: 12, marginBottom: 12, alignItems: 'flex-start' },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: { flex: 1, lineHeight: 22 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8 },
  qrOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 15, 27, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  qrCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    gap: 15,
  },
  qrHeader: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  qrTitle: { flex: 1, textAlign: 'center' },
  qrWhiteBox: { padding: 14, backgroundColor: '#FFFFFF', borderRadius: 16 },
});
