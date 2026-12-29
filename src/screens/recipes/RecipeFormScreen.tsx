import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { Category, Difficulty, Ingredient, RecipeDraft } from '@/types';
import type { RecipeFormScreenProps, RootStackParamList } from '@/navigation/types';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppInput } from '@/components/atoms/AppInput';
import { AppButton } from '@/components/atoms/AppButton';
import { categoryIcons } from '@/components/organisms/CategoryTiles';
import { useTheme } from '@/theme/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useMediaStore } from '@/store/useMediaStore';
import { EMPTY_RECIPES } from '@/store/selectors';
import { persistPhoto, resolvePhotoUri } from '@/services/media';
import { parseQuantity, validateRecipeForm } from '@/utils/validators';
import { getRecipeImage } from '@/utils/images';
import { categories } from '@/components/organisms/CategoryGrid';

/**
 * Ligne d'ingrédient du formulaire. La quantité est gardée en TEXTE pendant la saisie
 * (sinon « 0, » ou « 1. » seraient réécrits à chaque frappe) et convertie à la validation.
 */
interface IngredientRow {
  key: string;
  name: string;
  quantityText: string;
  unit: string;
}
const newRowKey = (): string => `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const emptyIngredient = (): IngredientRow => ({
  key: newRowKey(),
  name: '',
  quantityText: '1',
  unit: 'g',
});
const toRow = (ingredient: Ingredient): IngredientRow => ({
  key: ingredient.id ?? newRowKey(),
  name: ingredient.name,
  quantityText: String(ingredient.quantity).replace('.', ','),
  unit: ingredient.unit,
});
const initialSteps = [''];

export function RecipeFormScreen({ route, navigation }: RecipeFormScreenProps): React.JSX.Element {
  const rootNavigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const addPersonalRecipe = useRecipesStore((state) => state.addPersonalRecipe);
  const updatePersonalRecipe = useRecipesStore((state) => state.updatePersonalRecipe);
  const mediaUri = useMediaStore((state) => state.photoUri);
  const mediaPurpose = useMediaStore((state) => state.photoPurpose);
  const clearMedia = useMediaStore((state) => state.clearPhoto);
  const editing = useMemo(
    () => personal.find((item) => item.id === route.params?.recipeId),
    [personal, route.params?.recipeId],
  );
  const [title, setTitle] = useState(editing?.title ?? '');
  const [category, setCategory] = useState<Category>(editing?.category ?? 'plat');
  const [difficulty, setDifficulty] = useState<Difficulty>(editing?.difficulty ?? 'facile');
  const [duration, setDuration] = useState(String(editing?.durationMin ?? 20));
  const [servings, setServings] = useState(String(editing?.servings ?? 2));
  const [cost, setCost] = useState(String(editing?.estimatedCost ?? 5));
  const [description, setDescription] = useState(editing?.description ?? '');
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    editing !== undefined ? editing.ingredients.map(toRow) : [emptyIngredient()],
  );
  const [steps, setSteps] = useState<string[]>(editing?.steps ?? initialSteps);
  const [photoUri, setPhotoUri] = useState<string | null>(
    editing?.image.startsWith('file://') ? editing.image : null,
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (mediaUri && mediaPurpose === 'recipe') {
      setPhotoUri(mediaUri);
      clearMedia();
    }
  }, [mediaUri, mediaPurpose, clearMedia]);

  const choosePhoto = async (): Promise<void> => {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    const asset = result.assets?.[0];
    const uri = asset?.originalPath ?? asset?.uri;
    if (uri) setPhotoUri(await persistPhoto(uri));
  };
  const updateIngredient = (key: string, patch: Partial<IngredientRow>): void =>
    setIngredients((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  const submit = (): void => {
    setError('');
    const valid = validateRecipeForm(
      title,
      ingredients.filter((item) => item.name.trim().length > 0).length,
      steps.filter((step) => step.trim().length > 0).length,
    );
    if (!valid.valid) {
      setError(valid.message);
      return;
    }
    const filledRows = ingredients.filter((item) => item.name.trim().length > 0);
    const parsedIngredients: Ingredient[] = [];
    for (const row of filledRows) {
      const quantity = parseQuantity(row.quantityText);
      if (quantity === null) {
        setError('Chaque quantité doit être un nombre supérieur à zéro (ex. 1,5).');
        return;
      }
      parsedIngredients.push({
        id: row.key,
        name: row.name.trim(),
        quantity,
        unit: row.unit.trim().length > 0 ? row.unit.trim() : 'pièce',
      });
    }
    const parsedDuration = Number(duration);
    const parsedServings = Number(servings);
    if (
      !Number.isFinite(parsedDuration) ||
      parsedDuration <= 0 ||
      !Number.isFinite(parsedServings) ||
      parsedServings < 1 ||
      parsedServings > 8
    ) {
      setError('Vérifie la durée et le nombre de portions (1 à 8).');
      return;
    }
    const draft: RecipeDraft = {
      title: title.trim(),
      category,
      difficulty,
      durationMin: parsedDuration,
      servings: parsedServings,
      estimatedCost: Math.max(0, Number(cost) || 0),
      image: photoUri ?? editing?.image ?? 'pasta.jpg',
      description: description.trim(),
      ingredients: parsedIngredients,
      steps: steps.map((step) => step.trim()).filter((step) => step.length > 0),
    };
    if (!user) return;
    if (editing) updatePersonalRecipe(user.id, editing.id, draft);
    else addPersonalRecipe(user.id, draft);
    Alert.alert('Recette enregistrée', 'Ta recette est disponible dans Mes recettes.');
    navigation.goBack();
  };

  return (
    <AppLayout>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Icon name="arrow-left" size={18} color={palette.primaryDark} />
        <AppText tone="primary" size="sm">
          Retour
        </AppText>
      </Pressable>
      <AppText size="title" weight="bold" style={styles.heading}>
        {editing ? 'Modifier ma recette' : 'Créer une recette'}
      </AppText>
      <View style={[styles.photoBox, { backgroundColor: palette.surfaceSoft }]}>
        {photoUri ? (
          <Image source={{ uri: resolvePhotoUri(photoUri) }} style={styles.photo} />
        ) : editing ? (
          <Image source={getRecipeImage(editing.image)} style={styles.photo} />
        ) : (
          <View style={styles.uploadPlaceholder}>
            <Icon name="camera" size={30} color={palette.primaryDark} />
            <AppText size="xs" tone="muted">
              Ajouter une photo
            </AppText>
          </View>
        )}
        <View style={styles.photoActions}>
          <AppButton
            title="Galerie"
            variant="secondary"
            onPress={() => {
              void choosePhoto();
            }}
          />
          <AppButton
            title="Caméra"
            variant="secondary"
            onPress={() => rootNavigation.navigate('Camera', { purpose: 'recipe' })}
          />
        </View>
      </View>
      <AppInput
        label="Titre de la recette"
        value={title}
        onChangeText={setTitle}
        placeholder="Ex. Salade de quinoa"
      />
      <AppText weight="semibold" style={styles.label}>
        Catégorie
      </AppText>
      <View style={styles.categoryRow}>
        {categories.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityState={{ selected: category === item.id }}
            accessibilityLabel={`Catégorie ${item.label}`}
            onPress={() => setCategory(item.id)}
            style={[
              styles.categoryTile,
              {
                backgroundColor: category === item.id ? palette.primarySoft : palette.surface,
                borderColor: category === item.id ? palette.primary : palette.border,
              },
            ]}
          >
            <Icon name={categoryIcons[item.id]} size={20} color={palette.primaryDark} />
            <AppText size="xs" weight="semibold" numberOfLines={1}>
              {item.label}
            </AppText>
          </Pressable>
        ))}
      </View>
      <AppText weight="semibold" style={styles.label}>
        Difficulté
      </AppText>
      <View style={styles.radioRow}>
        {(['facile', 'moyen', 'difficile'] as const).map((item) => (
          <Pressable
            key={item}
            accessibilityRole="radio"
            accessibilityState={{ selected: difficulty === item }}
            onPress={() => setDifficulty(item)}
            style={styles.radioItem}
          >
            <View style={[styles.radioOuter, { borderColor: palette.primary }]}>
              {difficulty === item ? (
                <View style={[styles.radioInner, { backgroundColor: palette.primary }]} />
              ) : null}
            </View>
            <AppText size="sm">{item.charAt(0).toUpperCase() + item.slice(1)}</AppText>
          </Pressable>
        ))}
      </View>
      <View style={styles.twoColumns}>
        <View style={{ flex: 1 }}>
          <AppInput
            label="Durée (minutes)"
            keyboardType="numeric"
            value={duration}
            onChangeText={setDuration}
          />
        </View>
        <View style={{ flex: 1 }}>
          <AppInput
            label="Portions (1–8)"
            keyboardType="numeric"
            value={servings}
            onChangeText={setServings}
          />
        </View>
      </View>
      <AppInput
        label="Coût estimé (DT)"
        keyboardType="decimal-pad"
        value={cost}
        onChangeText={setCost}
      />
      <AppInput
        label="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
        placeholder="Quelques mots sur ta recette…"
      />
      <View style={styles.labelRow}>
        <AppText weight="semibold">Ingrédients</AppText>
        <Pressable
          style={styles.addLine}
          onPress={() => setIngredients((current) => [...current, emptyIngredient()])}
        >
          <Icon name="plus" size={15} color={palette.primaryDark} />
          <AppText tone="primary" weight="semibold">
            Ajouter
          </AppText>
        </Pressable>
      </View>
      {ingredients.map((item) => (
        <View key={item.key} style={styles.ingredientRow}>
          <View style={{ flex: 2 }}>
            <AppInput
              value={item.name}
              onChangeText={(value) => updateIngredient(item.key, { name: value })}
              placeholder="Ingrédient"
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppInput
              keyboardType="decimal-pad"
              value={item.quantityText}
              onChangeText={(value) => updateIngredient(item.key, { quantityText: value })}
              placeholder="Qté"
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppInput
              value={item.unit}
              onChangeText={(value) => updateIngredient(item.key, { unit: value })}
              placeholder="Unité"
            />
          </View>
          <Pressable
            accessibilityLabel="Supprimer cet ingrédient"
            onPress={() =>
              setIngredients((current) =>
                current.filter((ingredient) => ingredient.key !== item.key),
              )
            }
          >
            <Icon name="trash" size={17} color={palette.danger} />
          </Pressable>
        </View>
      ))}
      <View style={styles.labelRow}>
        <AppText weight="semibold">Étapes</AppText>
        <Pressable style={styles.addLine} onPress={() => setSteps((current) => [...current, ''])}>
          <Icon name="plus" size={15} color={palette.primaryDark} />
          <AppText tone="primary" weight="semibold">
            Ajouter
          </AppText>
        </Pressable>
      </View>
      {steps.map((step, index) => (
        <View key={`step-${index}`} style={styles.stepRow}>
          <AppText tone="primary" weight="bold">
            {index + 1}.
          </AppText>
          <View style={{ flex: 1 }}>
            <AppInput
              value={step}
              onChangeText={(value) =>
                setSteps((current) =>
                  current.map((old, stepIndex) => (stepIndex === index ? value : old)),
                )
              }
              placeholder="Décris cette étape…"
              multiline
            />
          </View>
          <Pressable
            accessibilityLabel="Supprimer cette étape"
            onPress={() =>
              setSteps((current) => current.filter((_, stepIndex) => stepIndex !== index))
            }
          >
            <Icon name="trash" size={17} color={palette.danger} />
          </Pressable>
        </View>
      ))}
      {error ? (
        <AppText tone="danger" size="sm">
          {error}
        </AppText>
      ) : null}
      <AppButton
        title={editing ? 'Enregistrer les modifications' : 'Enregistrer ma recette'}
        onPress={submit}
        style={styles.submit}
      />
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  heading: { marginTop: 20, marginBottom: 18 },
  photoBox: {
    minHeight: 150,
    borderRadius: 22,
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 12,
  },
  photo: { width: '100%', height: 170, borderRadius: 16 },
  uploadPlaceholder: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 8 },
  addLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryTile: {
    width: '31%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  radioRow: { flexDirection: 'row', gap: 22 },
  radioItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  photoActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  label: { marginTop: 17, marginBottom: 9 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  twoColumns: { flexDirection: 'row', gap: 12, marginTop: 15 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  ingredientRow: { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 8 },
  stepRow: { flexDirection: 'row', gap: 9, alignItems: 'center', marginBottom: 9 },
  submit: { marginTop: 24 },
});
