import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { useTheme } from '@/theme/ThemeContext';
import { ProfileButton } from './ProfileButton';
import { useAuthStore } from '@/store/useAuthStore';

/** En-tête de l'accueil : « Bonjour, Léa ♡ » + avatar qui ouvre le profil. */
export function AppHeader({
  subtitle = 'Prêt(e) pour une nouvelle recette ?',
}: {
  subtitle?: string;
}): React.JSX.Element {
  const user = useAuthStore((state) => state.activeUser);
  const { palette } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <View style={styles.greeting}>
          <AppText size="xl" weight="bold">
            Bonjour, {user?.name.split(' ')[0] ?? 'toi'} !
          </AppText>
          <Icon name="heart" size={16} color={palette.primary} />
        </View>
        <AppText tone="muted" size="xs">
          {subtitle}
        </AppText>
      </View>
      <ProfileButton />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  texts: { flex: 1, gap: 2 },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
