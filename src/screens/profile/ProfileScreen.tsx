import React from 'react';
import { Alert, StyleSheet, Switch, View, Pressable } from 'react-native';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { deleteAccountAndData } from '@/store/accountActions';
import { useNavigation } from '@react-navigation/native';
import { ScreenHeader } from '@/components/organisms/ScreenHeader';
import { useTheme } from '@/theme/ThemeContext';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useJournalStore, selectAverageRating } from '@/store/useJournalStore';
import { EMPTY_IDS, EMPTY_RECIPES, EMPTY_JOURNAL_ENTRIES } from '@/store/selectors';
import { exportRecipesJsonFile, importRecipesJsonFile } from '@/services/recipeTransferService';

export function ProfileScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const { palette, mode, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.activeUser);
  const logout = useAuthStore((state) => state.logout);
  const favorites = useFavoritesStore(
    (state) => state.favoritesByUser[user?.id ?? ''] ?? EMPTY_IDS,
  );
  const personal = useRecipesStore(
    (state) => state.personalByUser[user?.id ?? ''] ?? EMPTY_RECIPES,
  );
  const importPersonalRecipes = useRecipesStore((state) => state.importPersonalRecipes);
  const simulateErrors = useRecipesStore((state) => state.simulateErrors);
  const setSimulateErrors = useRecipesStore((state) => state.setSimulateErrors);
  const entries = useJournalStore(
    (state) => state.entriesByUser[user?.id ?? ''] ?? EMPTY_JOURNAL_ENTRIES,
  );
  const average = useJournalStore(selectAverageRating(user?.id ?? ''));

  const doLogout = (): void =>
    Alert.alert('Se déconnecter ?', 'Tes données resteront enregistrées sur cet appareil.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);

  const exportPersonalRecipes = async (): Promise<void> => {
    try {
      await exportRecipesJsonFile(personal);
      Alert.alert('Export prêt', 'Ton fichier JSON a été préparé. Choisis où l’enregistrer.');
    } catch (error: unknown) {
      Alert.alert(
        'Export impossible',
        error instanceof Error ? error.message : 'Une erreur est survenue pendant l’export.',
      );
    }
  };

  const importPersonalRecipesFromFile = async (): Promise<void> => {
    if (!user) return;
    try {
      const recipes = await importRecipesJsonFile();
      const summary = importPersonalRecipes(user.id, recipes);
      Alert.alert(
        'Import terminé',
        `${summary.imported} recette(s) importée(s). ${summary.skipped} doublon(s) ignoré(s).`,
      );
    } catch (error: unknown) {
      Alert.alert(
        'Import impossible',
        error instanceof Error ? error.message : 'Le fichier ne peut pas être importé.',
      );
    }
  };

  const confirmDelete = (): void => {
    if (!user) return;
    Alert.alert(
      'Supprimer le compte ?',
      'Ton compte, tes favoris, tes recettes, ta liste de courses et ton carnet seront effacés de ce téléphone. Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void deleteAccountAndData(user.id);
          },
        },
      ],
    );
  };

  return (
    <AppLayout>
      <ScreenHeader title="Mon profil" icon="user-round" onBack={() => navigation.goBack()} />
      <View style={[styles.profileCard, { backgroundColor: palette.surfaceSoft }]}>
        <View style={[styles.avatar, { backgroundColor: palette.primary }]}>
          <AppText style={{ color: '#FFFFFF' }} size="title" weight="bold">
            {user?.name.slice(0, 1).toUpperCase() ?? 'C'}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <AppText size="lg" weight="bold">
            {user?.name ?? 'CookNote'}
          </AppText>
          <AppText tone="muted" size="sm">
            {user?.email ?? ''}
          </AppText>
          <AppText tone="muted" size="xs">
            Membre depuis {user ? new Date(user.createdAt).toLocaleDateString('fr-FR') : ''}
          </AppText>
        </View>
      </View>
      <View
        style={[styles.stats, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={styles.stat}>
          <AppText size="xl" weight="bold" tone="primary">
            {personal.length}
          </AppText>
          <AppText size="xs" tone="muted">Créations</AppText>
        </View>
        <View style={styles.stat}>
          <AppText size="xl" weight="bold" tone="primary">
            {favorites.length}
          </AppText>
          <AppText size="xs" tone="muted">Favoris</AppText>
        </View>
        <View style={styles.stat}>
          <AppText size="xl" weight="bold" tone="primary">
            {entries.length}
          </AppText>
          <AppText size="xs" tone="muted">Plats réalisés</AppText>
        </View>
        <View style={styles.stat}>
          <AppText size="xl" weight="bold" tone="primary">
            {average.toFixed(1)}
          </AppText>
          <AppText size="xs" tone="muted">Note moyenne</AppText>
        </View>
      </View>
      <AppText weight="bold" size="lg" style={styles.section}>
        Préférences
      </AppText>
      <View
        style={[styles.settings, { backgroundColor: palette.surface, borderColor: palette.border }]}
      >
        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.settingTitle}>
              <Icon name="moon" size={16} color={palette.primaryDark} />
              <AppText weight="semibold">Mode sombre</AppText>
            </View>
            <AppText size="xs" tone="muted">Thème prune et lavande</AppText>
          </View>
          <Switch
            value={mode === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: palette.border, true: palette.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View
          style={[
            styles.settingRow,
            { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <AppText weight="semibold">Simuler des erreurs</AppText>
            <AppText size="xs" tone="muted">
              1 requête locale sur 3 échoue, pour tester Réessayer.
            </AppText>
          </View>
          <Switch
            value={simulateErrors}
            onValueChange={setSimulateErrors}
            trackColor={{ false: palette.border, true: palette.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <AppText size="lg" weight="bold" style={styles.section}>
        Sauvegarde des recettes
      </AppText>
      <View style={[styles.transferCard, { backgroundColor: palette.surfaceSoft }]}>
        <AppText size="sm" tone="muted">
          Exporte tes recettes personnelles dans un fichier JSON ou restaure-les depuis une sauvegarde.
        </AppText>
        <AppButton
          title={`Exporter mes recettes (${personal.length})`}
          variant="secondary"
          disabled={personal.length === 0}
          onPress={() => { void exportPersonalRecipes(); }}
        />
        <AppButton
          title="Importer un fichier JSON"
          onPress={() => { void importPersonalRecipesFromFile(); }}
        />
        <AppText size="xs" tone="muted">
          Les références des photos sont conservées, mais les photos privées de l'ancien téléphone ne sont pas copiées dans le JSON.
        </AppText>
      </View>

      <AppText size="lg" weight="bold" style={styles.section}>
        À propos
      </AppText>
      <View style={[styles.info, { backgroundColor: palette.surfaceSoft }]}>
        <AppText weight="semibold">CookNote · Version 1.0</AppText>
        <AppText size="sm" tone="muted">
          Une application 100 % locale. Tes comptes, tes favoris, tes recettes et ton carnet restent
          sur ton téléphone.
        </AppText>
      </View>
      <AppButton title="Se déconnecter" variant="danger" onPress={doLogout} style={styles.logout} />
      <Pressable accessibilityRole="button" onPress={confirmDelete} style={styles.deleteLink}>
        <AppText tone="danger" size="sm" align="center">
          Supprimer mon compte et mes données
        </AppText>
      </Pressable>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  settingTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileCard: {
    borderRadius: 23,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 17,
    marginTop: 14,
  },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  section: { marginTop: 25, marginBottom: 11 },
  settings: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 15 },
  settingRow: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  transferCard: { padding: 16, borderRadius: 20, gap: 10 },
  info: { padding: 16, borderRadius: 18, gap: 8 },
  logout: { marginTop: 24 },
  deleteLink: { paddingVertical: 14 },
});
