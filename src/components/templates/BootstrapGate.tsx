import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useAppHydrated } from '@/hooks/useAppHydrated';
import { useTheme } from '@/theme/ThemeContext';

/**
 * Le splash natif reste affiché tant que les stores Zustand ne sont pas réhydratés depuis MMKV ;
 * il est masqué (fondu) dès que la session est connue → pas de « flash » de l'écran de connexion.
 */
export function BootstrapGate(): React.JSX.Element {
  const { palette } = useTheme();
  const hydrated = useAppHydrated();

  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) {
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <ActivityIndicator color={palette.primary} size="large" />
      </View>
    );
  }
  return <RootNavigator />;
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
