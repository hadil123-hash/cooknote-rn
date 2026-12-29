import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';
import type { RootStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';

/** Avatar (initiale) dans le header : ouvre l'écran Profil du stack racine. */
export function ProfileButton({ size = 44 }: { size?: number }): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const user = useAuthStore((state) => state.activeUser);
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ouvrir mon profil"
      onPress={() => navigation.navigate('Profile')}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: palette.primarySoft },
      ]}
    >
      <AppText tone="primary" weight="bold" size="lg">
        {user?.name.slice(0, 1).toUpperCase() ?? 'C'}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({ avatar: { alignItems: 'center', justifyContent: 'center' } });
