import React, { useMemo, useState } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { ScreenHeader } from '@/components/organisms/ScreenHeader';
import { useAuthStore } from '@/store/useAuthStore';
import { useShoppingStore, selectShoppingProgress } from '@/store/useShoppingStore';
import { EMPTY_SHOPPING_ITEMS } from '@/store/selectors';
import { useShallow } from 'zustand/react/shallow';
import { useTheme } from '@/theme/ThemeContext';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/format';

interface ShoppingSection {
  recipeId: string;
  title: string;
  /** Nombre total d'articles (même quand la section est repliée). */
  count: number;
  data: ShoppingItem[];
}
export function ShoppingScreen(): React.JSX.Element {
  const user = useAuthStore((state) => state.activeUser);
  const userId = user?.id ?? '';
  const { palette } = useTheme();
  const items = useShoppingStore((state) => state.itemsByUser[userId] ?? EMPTY_SHOPPING_ITEMS);
  const progress = useShoppingStore(useShallow(selectShoppingProgress(userId)));
  const toggleItem = useShoppingStore((state) => state.toggleItem);
  const removeChecked = useShoppingStore((state) => state.removeChecked);
  const clearAll = useShoppingStore((state) => state.clearAll);
  const checkAll = useShoppingStore((state) => state.checkAll);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const sections = useMemo<ShoppingSection[]>(() => {
    const grouped = items.reduce<Map<string, ShoppingSection>>((accumulator, item) => {
      const section = accumulator.get(item.recipeId);
      if (section) {
        section.data.push(item);
        section.count += 1;
      } else {
        accumulator.set(item.recipeId, {
          recipeId: item.recipeId,
          title: item.recipeTitle,
          count: 1,
          data: [item],
        });
      }
      return accumulator;
    }, new Map());
    // Une section repliée garde son en-tête mais n'affiche plus ses articles.
    return Array.from(grouped.values()).map((section) =>
      collapsed[section.recipeId] ? { ...section, data: [] } : section,
    );
  }, [items, collapsed]);
  const percent = progress.total === 0 ? 0 : Math.round((progress.checked / progress.total) * 100);
  return (
    <AppLayout scroll={false} contentStyle={styles.container}>
      <ScreenHeader
        title="Liste de courses"
        icon="shopping-cart"
        subtitle={`${progress.checked} / ${progress.total} articles`}
      />
      <View style={[styles.progressCard, { backgroundColor: palette.surfaceSoft }]}>
        <View style={styles.progressLabels}>
          <AppText weight="semibold">
            {progress.checked} / {progress.total} articles achetés
          </AppText>
          <AppText tone="primary" weight="bold">
            {percent}%
          </AppText>
        </View>
        <View style={[styles.track, { backgroundColor: palette.border }]}>
          <View style={[styles.fill, { width: `${percent}%`, backgroundColor: palette.primary }]} />
        </View>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        renderSectionHeader={({ section }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: !collapsed[section.recipeId] }}
            accessibilityLabel={`${section.title}, ${section.count} articles`}
            onPress={() =>
              setCollapsed((current) => ({
                ...current,
                [section.recipeId]: !current[section.recipeId],
              }))
            }
            style={[styles.sectionHeader, { borderBottomColor: palette.border }]}
          >
            <AppText weight="bold" style={styles.sectionTitle}>
              {section.title}
            </AppText>
            <AppText tone="muted" size="xs">
              {section.count} articles
            </AppText>
            <Icon
              name={collapsed[section.recipeId] ? 'chevron-down' : 'chevron-up'}
              size={16}
              color={palette.muted}
            />
          </Pressable>
        )}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => toggleItem(userId, item.id)}
            style={[styles.item, { borderBottomColor: palette.border }]}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: item.checked ? palette.primary : palette.muted,
                  backgroundColor: item.checked ? palette.primary : 'transparent',
                },
              ]}
            >
              {item.checked ? <Icon name="check" size={14} color="#FFFFFF" /> : null}
            </View>
            <AppText
              style={{ flex: 1, textDecorationLine: item.checked ? 'line-through' : 'none' }}
              tone={item.checked ? 'muted' : 'default'}
            >
              {item.name}
            </AppText>
            <AppText weight="semibold" size="sm">
              {formatQuantity(item.quantity)} {item.unit}
            </AppText>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="shopping-cart" size={34} color={palette.primary} />
            <AppText weight="semibold">Ta liste est vide</AppText>
            <AppText tone="muted" align="center" size="sm">
              Ouvre une recette et ajoute ses ingrédients à tes courses.
            </AppText>
          </View>
        }
      />
      {items.length > 0 ? (
        <View style={styles.actions}>
          <AppButton
            title="Tout cocher"
            disabled={progress.checked === progress.total}
            onPress={() => checkAll(userId)}
          />
          <AppButton
            title={`Supprimer les articles cochés (${progress.checked})`}
            variant="secondary"
            disabled={progress.checked === 0}
            onPress={() => removeChecked(userId)}
          />
          <Pressable
            onPress={() =>
              Alert.alert('Vider la liste ?', 'Tous les articles seront supprimés.', [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Tout vider', style: 'destructive', onPress: () => clearAll(userId) },
              ])
            }
          >
            <AppText tone="danger" align="center" weight="semibold">
              Tout vider
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 10 },
  progressCard: { padding: 15, borderRadius: 20, marginBottom: 16, gap: 10 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 9, borderRadius: 99, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99 },
  sectionTitle: { flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    marginTop: 9,
  },
  item: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  checkbox: {
    width: 21,
    height: 21,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { alignItems: 'center', gap: 9, padding: 30, marginTop: 38 },
  actions: { gap: 10, paddingTop: 12 },
});
