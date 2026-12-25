import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import type { LoginScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

export function LoginScreen({ navigation }: LoginScreenProps): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const login = useAuthStore((state) => state.login);
  const status = useAuthStore((state) => state.status);
  const { palette } = useTheme();
  const handleLogin = async (): Promise<void> => {
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Renseigne ton e-mail et ton mot de passe.');
      return;
    }
    const result = await login(email, password);
    if (!result.ok) setLocalError(result.message ?? 'Identifiants incorrects.');
  };
  return (
    <AppLayout>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        onPress={() => navigation.goBack()}
        style={styles.back}
      >
        <Icon name="arrow-left" size={20} color={palette.primaryDark} />
      </Pressable>
      <View style={styles.heading}>
        <Image
          source={require('../../../assets/brand/illustrations/chef-mascot.png')}
          style={styles.mascot}
          resizeMode="contain"
        />
        <AppText size="title" weight="bold" tone="primary">
          Bon retour !
        </AppText>
        <AppText tone="muted">Connectez-vous pour retrouver vos recettes.</AppText>
      </View>
      <View style={styles.form}>
        <AppInput
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          leadingIcon="mail"
          placeholder="exemple@email.com"
        />
        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          leadingIcon="lock"
          placeholder="Votre mot de passe"
          trailingIcon={showPassword ? 'eye-off' : 'eye'}
          trailingLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onTrailingPress={() => setShowPassword((value) => !value)}
        />
        {localError ? (
          <AppText tone="danger" size="sm">
            {localError}
          </AppText>
        ) : null}
        <AppButton
          title="Se connecter"
          onPress={() => {
            void handleLogin();
          }}
          loading={status === 'loading'}
        />
      </View>
      <View style={[styles.footer, { backgroundColor: palette.surfaceSoft }]}>
        <AppText tone="muted" align="center">
          Nouveau sur CookNote ?
        </AppText>
        <Pressable onPress={() => navigation.navigate('Register')}>
          <AppText tone="primary" weight="semibold">
            Créer un compte
          </AppText>
        </Pressable>
      </View>
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { width: 36, height: 36, justifyContent: 'center' },
  heading: { gap: 8, marginTop: 28, marginBottom: 25, alignItems: 'center' },
  mascot: { width: 108, height: 108 },
  form: { gap: 17 },
  footer: { marginTop: 34, padding: 18, borderRadius: 20, alignItems: 'center', gap: 8 },
});
