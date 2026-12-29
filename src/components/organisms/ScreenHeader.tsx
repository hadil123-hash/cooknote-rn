import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { Icon, type IconName } from '@/components/atoms/Icon';
import { useTheme } from '@/theme/ThemeContext';

interface ScreenHeaderProps {
  title: string;
  icon?: IconName;
  subtitle?: string;
  /** Affiche une flèche retour quand fourni. */
  onBack?: () => void;
  right?: React.ReactNode;
}

/** En-tête de page : [← ] [icône] Titre ............ [action]. */
export function ScreenHeader({
  title,
  icon,
  subtitle,
  onBack,
  right,
}: ScreenHeaderProps): React.JSX.Element {
  const { palette } = useTheme();
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={10}
          onPress={onBack}
          style={styles.back}
        >
          <Icon name="arrow-left" size={21} color={palette.primaryDark} />
        </Pressable>
      ) : null}
      {icon ? <Icon name={icon} size={22} color={palette.primaryDark} /> : null}
      <View style={styles.texts}>
        <AppText size="xl" weight="bold" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText size="xs" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  back: { width: 32, height: 36, justifyContent: 'center' },
  texts: { flex: 1 },
});
