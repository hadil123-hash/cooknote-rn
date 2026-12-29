import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { Recipe } from '@/types';
import type { JournalFormScreenProps, RootStackParamList } from '@/navigation/types';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppInput } from '@/components/atoms/AppInput';
import { AppButton } from '@/components/atoms/AppButton';
import { RatingStars } from '@/components/molecules/RatingStars';
import { isValidIsoDate, todayIso } from '@/utils/format';
import { useTheme } from '@/theme/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useMediaStore } from '@/store/useMediaStore';
import { EMPTY_RECIPES } from '@/store/selectors';
import { launchImageLibrary } from 'react-native-image-picker';
import { persistPhoto, resolvePhotoUri } from '@/services/media';

export function JournalFormScreen({ navigation }: JournalFormScreenProps): React.JSX.Element {
  const rootNavigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const catalog = useRecipesStore((state) => state.catalog);
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const findCatalogRecipe = useRecipesStore((state) => state.findCatalogRecipe);
  const allRecipes = useMemo(() => [...catalog, ...personal], [catalog, personal]);
  const addEntry = useJournalStore((state) => state.addEntry);
  const photoUri = useMediaStore((state) => state.photoUri);
  const photoPurpose = useMediaStore((state) => state.photoPurpose);
  const clearPhoto = useMediaStore((state) => state.clearPhoto);
  const scannedId = useMediaStore((state) => state.scannedRecipeId);
  const clearScannedId = useMediaStore((state) => state.clearScannedRecipeId);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [date, setDate] = useState(todayIso());
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (photoUri && photoPurpose === 'journal') {
      setPhoto(photoUri);
      clearPhoto();
    }
  }, [photoUri, photoPurpose, clearPhoto]);
  useEffect(() => {
    if (!scannedId) return;
    const personalRecipe = personal.find((recipe) => recipe.id === scannedId);
    if (personalRecipe) {
      setSelected(personalRecipe);
      clearScannedId();
      return;
    }
    void findCatalogRecipe(scannedId)
      .then((found) => {
        setSelected(found);
      })
      .catch((scanError: unknown) => {
        Alert.alert(
          'Recette introuvable',
          scanError instanceof Error
            ? scanError.message
            : `Aucune recette ne correspond à ${scannedId}.`,
        );
      })
      .finally(() => clearScannedId());
  }, [scannedId, personal, findCatalogRecipe, clearScannedId]);
  const choosePhoto = async (): Promise<void> => {
    const result = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
    const asset = result.assets?.[0];
    const uri = asset?.originalPath ?? asset?.uri;
    if (uri) setPhoto(await persistPhoto(uri));
  };
  const save = (): void => {
    if (!selected) {
      setError('Choisis une recette ou scanne son QR code.');
      return;
    }
    if (!isValidIsoDate(date)) {
      setError('Date invalide : utilise le format AAAA-MM-JJ (ex. 2026-12-21).');
      return;
    }
    if (!user) return;
    addEntry({
      id: `journal-${Date.now()}`,
      userId: user.id,
      recipeId: selected.id,
      recipeTitle: selected.title,
      photoUri: photo,
      date,
      rating,
      comment: comment.trim(),
    });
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
        Ajouter un souvenir
      </AppText>
      <View style={[styles.photoBox, { backgroundColor: palette.surfaceSoft }]}>
        {photo ? (
          <Image source={{ uri: resolvePhotoUri(photo) }} style={styles.photo} />
        ) : (
          <Icon name="camera" size={34} color={palette.primary} />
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
            onPress={() => rootNavigation.navigate('Camera', { purpose: 'journal' })}
          />
        </View>
      </View>
      <AppText weight="semibold">Quelle recette as-tu réalisée ?</AppText>
      <Pressable
        onPress={() => setPickerVisible(true)}
        style={[styles.select, { borderColor: palette.border, backgroundColor: palette.surface }]}
      >
        <AppText tone={selected ? 'default' : 'muted'}>
          {selected?.title ?? 'Choisir une recette'}
        </AppText>
        <Icon name="chevron-right" size={17} color={palette.primaryDark} />
      </Pressable>
      <AppButton
        title="Scanner un QR code"
        variant="secondary"
        onPress={() => rootNavigation.navigate('QRScanner')}
        style={styles.scan}
      />
      <AppInput
        label="Date (AAAA-MM-JJ)"
        value={date}
        onChangeText={setDate}
        placeholder="2026-12-21"
        keyboardType="numbers-and-punctuation"
      />
      <AppText weight="semibold" style={styles.ratingLabel}>
        Ta note
      </AppText>
      <RatingStars value={rating} onChange={setRating} />
      <AppInput
        label="Ton commentaire"
        value={comment}
        onChangeText={setComment}
        placeholder="C'était délicieux, la prochaine fois je…"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />
      {error ? (
        <AppText tone="danger" size="sm">
          {error}
        </AppText>
      ) : null}
      <AppButton title="Enregistrer dans mon carnet" onPress={save} style={styles.save} />
      <Modal
        transparent
        visible={pickerVisible}
        animationType="slide"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modal, { backgroundColor: palette.surface }]}>
            <View style={styles.modalHeader}>
              <AppText weight="bold" size="lg">
                Choisir une recette
              </AppText>
              <Pressable onPress={() => setPickerVisible(false)}>
                <AppText tone="primary">Fermer</AppText>
              </Pressable>
            </View>
            <FlatList
              data={allRecipes}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  style={[styles.recipeChoice, { borderBottomColor: palette.border }]}
                  onPress={() => {
                    setSelected(item);
                    setPickerVisible(false);
                  }}
                >
                  <AppText>{item.title}</AppText>
                  <AppText size="xs" tone="muted">
                    {item.id}
                  </AppText>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  heading: { marginVertical: 20 },
  photoBox: {
    minHeight: 155,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginBottom: 19,
  },
  photo: { width: '100%', height: 165, borderRadius: 16 },
  photoActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  select: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scan: { marginTop: 10, marginBottom: 18 },
  ratingLabel: { marginTop: 18, marginBottom: 9 },
  save: { marginTop: 22 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(30,20,40,0.45)', justifyContent: 'flex-end' },
  modal: { maxHeight: '75%', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  recipeChoice: {
    minHeight: 50,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 3,
  },
});
