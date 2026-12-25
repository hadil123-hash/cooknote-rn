import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppLayout } from '@/components/templates/AppLayout';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { useTheme } from '@/theme/ThemeContext';
import type { RegisterScreenProps } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { validateEmail, validatePassword } from '@/utils/validators';

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmation?: string;
  terms?: string;
  form?: string;
}

export function RegisterScreen({ navigation }: RegisterScreenProps): React.JSX.Element {
  const { palette } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const register = useAuthStore((state) => state.register);
  const status = useAuthStore((state) => state.status);
  const submit = async (): Promise<void> => {
    const nextErrors: RegisterErrors = {};
    if (name.trim().length < 2) nextErrors.name = 'Saisis au moins 2 caractères.';
    const emailResult = validateEmail(email);
    if (!emailResult.valid) nextErrors.email = emailResult.message;
    const passwordResult = validatePassword(password);
    if (!passwordResult.valid) nextErrors.password = passwordResult.message;
    if (password !== confirmation)
      nextErrors.confirmation = 'Les mots de passe ne correspondent pas.';
    if (!accepted) nextErrors.terms = 'Accepte les conditions pour créer ton compte.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const result = await register(name, email, password);
    if (!result.ok) setErrors({ email: result.message ?? 'Impossible de créer le compte.' });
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
        <AppText size="xl" weight="bold">
          Créer un compte
        </AppText>
        <AppText tone="muted" size="sm" align="center" style={styles.subtitle}>
          Rejoignez CookNote et commencez votre aventure culinaire !
        </AppText>
      </View>
      <View style={styles.form}>
        <AppInput
          label="Nom complet"
          value={name}
          onChangeText={setName}
          leadingIcon="user-round"
          placeholder="Ex : Marie Dupont"
          autoCapitalize="words"
          error={errors.name}
        />
        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          leadingIcon="mail"
          placeholder="Ex : vous@exemple.com"
          error={errors.email}
        />
        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          leadingIcon="lock"
          placeholder="Mot de passe (≥ 8 caractères)"
          trailingIcon={showPassword ? 'eye-off' : 'eye'}
          trailingLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onTrailingPress={() => setShowPassword((value) => !value)}
          error={errors.password}
        />
        <AppInput
          label="Confirmer le mot de passe"
          value={confirmation}
          onChangeText={setConfirmation}
          secureTextEntry={!showPassword}
          leadingIcon="lock"
          placeholder="Confirmer le mot de passe"
          error={errors.confirmation}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
          onPress={() => setAccepted((value) => !value)}
          style={styles.terms}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: errors.terms ? palette.danger : palette.primary,
                backgroundColor: accepted ? palette.primary : 'transparent',
              },
            ]}
          >
            {accepted ? <Icon name="check" size={13} color="#FFFFFF" /> : null}
          </View>
          <AppText size="xs" tone="muted" style={styles.termsText}>
            J'accepte les{' '}
            <AppText size="xs" tone="primary">
              conditions d'utilisation
            </AppText>{' '}
            et la{' '}
            <AppText size="xs" tone="primary">
              politique de confidentialité
            </AppText>
          </AppText>
        </Pressable>
        {errors.terms ? (
          <AppText tone="danger" size="xs">
            {errors.terms}
          </AppText>
        ) : null}
        <AppButton
          title="S'inscrire"
          onPress={() => {
            void submit();
          }}
          loading={status === 'loading'}
        />
      </View>
      <View style={styles.footer}>
        <AppText tone="muted" size="sm">
          Déjà un compte ?
        </AppText>
        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Login')}>
          <AppText tone="primary" size="sm" weight="semibold">
            Se connecter
          </AppText>
        </Pressable>
      </View>
    </AppLayout>
  );
}
const styles = StyleSheet.create({
  back: { width: 36, height: 36, justifyContent: 'center' },
  heading: { gap: 6, marginBottom: 18, alignItems: 'center' },
  mascot: { width: 72, height: 72 },
  subtitle: { maxWidth: 250 },
  form: { gap: 12 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  termsText: { flex: 1, lineHeight: 17 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 22 },
});
