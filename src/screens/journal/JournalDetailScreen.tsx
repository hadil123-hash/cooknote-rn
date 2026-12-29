import { resolvePhotoUri } from '@/services/media';
import React from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import type { JournalDetailScreenProps } from '@/navigation/types';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { RatingStars } from '@/components/molecules/RatingStars';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { EMPTY_JOURNAL_ENTRIES } from '@/store/selectors';
import { formatDateFr } from '@/utils/format';
import { useTheme } from '@/theme/ThemeContext';

export function JournalDetailScreen({
  route,
  navigation,
}: JournalDetailScreenProps): React.JSX.Element {
  const user = useAuthStore((state) => state.activeUser);
  const entries = useJournalStore(
    (state) => state.entriesByUser[user?.id ?? ''] ?? EMPTY_JOURNAL_ENTRIES,
  );
  const removeEntry = useJournalStore((state) => state.removeEntry);
  const entry = entries.find((item) => item.id === route.params.entryId);
  const { palette } = useTheme();
  if (!entry || !user)
    return (
      <AppLayout>
        <AppText>Ce souvenir n'est plus disponible.</AppText>
      </AppLayout>
    );
  return (
    <AppLayout>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <Icon name="arrow-left" size={18} color={palette.primaryDark} />
        <AppText tone="primary" size="sm">
          Retour au carnet
        </AppText>
      </Pressable>
      <AppText size="title" weight="bold" style={styles.title}>
        {entry.recipeTitle}
      </AppText>
      {entry.photoUri ? (
        <Image source={{ uri: resolvePhotoUri(entry.photoUri) }} style={styles.photo} />
      ) : (
        <View style={[styles.noPhoto, { backgroundColor: palette.surfaceSoft }]}>
          <Icon name="utensils" size={29} color={palette.primary} />
        </View>
      )}
      <AppText tone="muted" style={styles.date}>
        {formatDateFr(entry.date)}
      </AppText>
      <RatingStars value={entry.rating} />
      <View style={[styles.comment, { backgroundColor: palette.surfaceSoft }]}>
        <AppText>{entry.comment || 'Aucun commentaire pour ce souvenir.'}</AppText>
      </View>
      <AppButton
        title="Supprimer ce souvenir"
        variant="danger"
        onPress={() =>
          Alert.alert('Supprimer ?', 'Cette entrée sera retirée de ton carnet.', [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Supprimer',
              style: 'destructive',
              onPress: () => {
                removeEntry(user.id, entry.id);
                navigation.goBack();
              },
            },
          ])
        }
      />
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6 },
  title: { marginTop: 22, marginBottom: 16 },
  photo: { width: '100%', height: 260, borderRadius: 24 },
  noPhoto: { height: 190, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  date: { marginTop: 15, marginBottom: 12 },
  comment: { padding: 18, borderRadius: 18, marginVertical: 20, minHeight: 80 },
});
