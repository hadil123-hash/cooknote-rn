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
    const result = await login(email.trim(), password);
    if (!result.ok) setLocalError(result.message ?? 'Identifiants incorrects.');
  };

  return (
    <AppLayout contentStyle={styles.content}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        onPress={() => navigation.goBack()}
        style={styles.back}
      >
        <Icon name="arrow-left" size={20} color={palette.primaryDark} />
      </Pressable>

      <Image
        source={require('../../../assets/brand/login-header.png')}
        style={styles.brandHeader}
        resizeMode="contain"
        accessibilityLabel="CookNote, cuisinez, explorez, partagez vos meilleures recettes"
      />

      <View style={styles.heading}>
        <AppText size="xl" weight="bold" tone="primary">Bon retour !</AppText>
        <AppText tone="muted" size="sm" align="center">
          Connecte-toi pour retrouver tes recettes préférées.
        </AppText>
      </View>

      <View style={[styles.formCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <AppInput
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          leadingIcon="mail"
          placeholder="exemple@email.com"
        />
        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          leadingIcon="lock"
          placeholder="Ton mot de passe"
          trailingIcon={showPassword ? 'eye-off' : 'eye'}
          trailingLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onTrailingPress={() => setShowPassword((value) => !value)}
          onSubmitEditing={() => { void handleLogin(); }}
          returnKeyType="go"
        />
        {localError ? <AppText tone="danger" size="sm">{localError}</AppText> : null}
        <AppButton
          title="Se connecter"
          onPress={() => { void handleLogin(); }}
          loading={status === 'loading'}
          style={styles.submit}
        />
      </View>

      <View style={styles.footer}>
        <AppText tone="muted" size="sm">Tu n’as pas encore de compte ?</AppText>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Register')}>
          <AppText tone="primary" weight="semibold">Créer un compte</AppText>
        </Pressable>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 8, paddingBottom: 28, gap: 0 },
  back: { width: 40, height: 40, justifyContent: 'center', marginBottom: 2 },
  brandHeader: { width: '100%', height: 290, alignSelf: 'center', marginTop: -2 },
  heading: { alignItems: 'center', gap: 6, marginTop: 4, marginBottom: 18 },
  formCard: { borderRadius: 24, borderWidth: 1, padding: 18, gap: 16 },
  submit: { minHeight: 54, borderRadius: 18, marginTop: 2 },
  footer: { alignItems: 'center', gap: 8, marginTop: 22, paddingBottom: 8 },
});
