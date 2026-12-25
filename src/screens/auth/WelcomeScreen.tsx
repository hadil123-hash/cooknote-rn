import React from 'react';
import { Image, ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import type { WelcomeScreenProps } from '@/navigation/types';
import { useTheme } from '@/theme/ThemeContext';

/** Dégradé « maison » (sans librairie) : bandes de plus en plus transparentes. */
const FADE_STEPS = 14;

export function WelcomeScreen({ navigation }: WelcomeScreenProps): React.JSX.Element {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ImageBackground
        source={require('../../../assets/images/recipes/pasta.jpg')}
        style={styles.photo}
        resizeMode="cover"
      >
        <View style={styles.fade} pointerEvents="none">
          {Array.from({ length: FADE_STEPS }, (_, index) => (
            <View
              key={index}
              style={{
                flex: 1,
                backgroundColor: palette.background,
                opacity: 1 - index / FADE_STEPS,
              }}
            />
          ))}
        </View>
      </ImageBackground>

      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <Image
          source={require('../../../assets/brand/illustrations/chef-mascot.png')}
          style={styles.mascot}
          resizeMode="contain"
          accessibilityLabel="Logo CookNote"
        />
        <AppText size="title" weight="bold" tone="primary">
          CookNote
        </AppText>
        <AppText align="center" style={styles.tagline}>
          Cuisinez, explorez, partagez vos meilleures recettes !
        </AppText>
        <AppText tone="primary">♡</AppText>
      </View>

      <View
        style={[
          styles.actions,
          { paddingBottom: Math.max(insets.bottom, 16) + 8, backgroundColor: palette.background },
        ]}
      >
        <AppButton title="Commencer" onPress={() => navigation.navigate('Register')} />
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Login')}
          style={styles.link}
        >
          <AppText tone="primary" size="sm">
            J'ai déjà un compte
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: '24%' },
  fade: { height: 300 },
  header: { alignItems: 'center', gap: 6, paddingHorizontal: 28 },
  mascot: { width: 92, height: 92 },
  tagline: { maxWidth: 270, lineHeight: 21 },
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 24,
    paddingTop: 22,
    gap: 10,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  link: { alignItems: 'center', paddingVertical: 8 },
});
