import { resolvePhotoUri } from '@/services/media';
import React, { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import type { JournalScreenProps } from '@/navigation/types';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { ScreenHeader } from '@/components/organisms/ScreenHeader';
import { ProfileButton } from '@/components/organisms/ProfileButton';
import { RatingStars } from '@/components/molecules/RatingStars';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalStore } from '@/store/useJournalStore';
import { EMPTY_JOURNAL_ENTRIES } from '@/store/selectors';
import { useTheme } from '@/theme/ThemeContext';
import { formatDateFr } from '@/utils/format';

export function JournalScreen({ navigation }: JournalScreenProps): React.JSX.Element {
  const user = useAuthStore((state) => state.activeUser);
  const entries = useJournalStore(
    (state) => state.entriesByUser[user?.id ?? ''] ?? EMPTY_JOURNAL_ENTRIES,
  );
  const { palette } = useTheme();
  const [tab, setTab] = useState<'dishes' | 'notes'>('dishes');
  return (
    <View style={styles.flex}>
      <AppLayout>
        <ScreenHeader
          title="Carnet de cuisine"
          icon="book-open"
          subtitle={`${entries.length} plat${entries.length > 1 ? 's' : ''} réalisé${entries.length > 1 ? 's' : ''}`}
          right={<ProfileButton size={40} />}
        />
        <View style={[styles.segment, { backgroundColor: palette.primarySoft }]}>
          {(
            [
              ['dishes', 'Mes plats'],
              ['notes', 'Mes notes'],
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
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={{ gap: 12 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Icon name="camera" size={34} color={palette.primary} />
              <AppText weight="semibold">Ton carnet est encore vide</AppText>
              <AppText tone="muted" size="sm" align="center">
                Photographie ton prochain plat et raconte-nous comment il était.
              </AppText>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate('JournalDetail', { entryId: item.id })}
              style={[
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              {tab === 'dishes' && item.photoUri ? (
                <Image source={{ uri: resolvePhotoUri(item.photoUri) }} style={styles.photo} />
              ) : tab === 'dishes' ? (
                <View style={[styles.noPhoto, { backgroundColor: palette.surfaceSoft }]}>
                  <Icon name="utensils" size={29} color={palette.primary} />
                </View>
              ) : null}
              <View style={styles.cardBody}>
                <View style={styles.titleRow}>
                  <AppText weight="bold">{item.recipeTitle}</AppText>
                  <AppText tone="muted" size="xs">
                    {formatDateFr(item.date)}
                  </AppText>
                </View>
                <RatingStars value={item.rating} size="sm" />
                <AppText size="sm" tone="muted" numberOfLines={2}>
                  {item.comment || 'Aucun commentaire'}
                </AppText>
              </View>
            </Pressable>
          )}
        />
      </AppLayout>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ajouter un souvenir"
        onPress={() => navigation.navigate('JournalForm')}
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
  card: { borderRadius: 22, borderWidth: 1, overflow: 'hidden' },
  photo: { width: '100%', height: 185 },
  noPhoto: { height: 135, justifyContent: 'center', alignItems: 'center' },
  cardBody: { padding: 13, gap: 7 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  empty: { alignItems: 'center', gap: 9, padding: 30, marginTop: 30 },
});
