import React from 'react';
import {
  Image,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { WelcomeScreenProps } from '@/navigation/types';

/**
 * Reproduction de la maquette : l'illustration est une image plein écran,
 * le bouton et le lien sont natifs, placés en % de la maquette (841 × 1870).
 */
export function WelcomeScreen({ navigation }: WelcomeScreenProps): React.JSX.Element {
  const { width } = useWindowDimensions();

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <Image
        source={require('../../../assets/brand/welcome-background.jpg')}
        style={styles.background}
        resizeMode="stretch"
        accessibilityLabel="CookNote. Cuisinez, explorez, partagez vos meilleures recettes !"
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('Register')}
        style={({ pressed }) => [
          styles.button,
          { borderRadius: width * 0.05, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Text allowFontScaling={false} style={[styles.buttonText, { fontSize: width * 0.043 }]}>
          Commencer
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('Login')}
        style={styles.link}
      >
        <Text allowFontScaling={false} style={[styles.linkText, { fontSize: width * 0.038 }]}>
          J’ai déjà un compte
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF4FD' },
  background: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  button: {
    position: 'absolute',
    left: '5.83%',
    width: '88.23%',
    top: '84.92%',
    height: '5.3%',
    backgroundColor: '#A98CE4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  link: {
    position: 'absolute',
    alignSelf: 'center',
    top: '91.1%',
    height: '4.3%',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  linkText: { color: '#9471D6', fontWeight: '500' },
});
