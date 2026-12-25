import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useCameraPermission } from 'react-native-vision-camera';
import { CodeScanner } from 'react-native-vision-camera-barcode-scanner';
import type { RootStackParamList } from '@/navigation/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { useMediaStore } from '@/store/useMediaStore';
import { useTheme } from '@/theme/ThemeContext';

export function QRScannerScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const isFocused = useIsFocused();
  const { hasPermission, requestPermission } = useCameraPermission();
  const scanned = useRef(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!hasPermission) void requestPermission();
  }, [hasPermission, requestPermission]);
  const handleScan = (barcodes: Array<{ rawValue?: string | null }>): void => {
    if (scanned.current) return;
    const raw = barcodes.find((barcode) => typeof barcode.rawValue === 'string')?.rawValue;
    if (!raw) return;
    const match = raw.match(/^cooknote:\/\/recipe\/(.+)$/i);
    if (!match?.[1]) {
      setError('QR code non reconnu. Utilise un code cooknote://recipe/{id}.');
      return;
    }
    scanned.current = true;
    useMediaStore.getState().setScannedRecipeId(match[1]);
    navigation.goBack();
  };
  if (!hasPermission)
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <Icon name="qr-code" size={35} color={palette.primary} />
        <AppText weight="bold">Autorisation caméra requise</AppText>
        <AppButton
          title="Autoriser"
          onPress={() => {
            void requestPermission();
          }}
        />
        <AppButton
          title="Réglages"
          variant="secondary"
          onPress={() => {
            void Linking.openSettings();
          }}
        />
      </View>
    );
  return (
    <View style={styles.page}>
      <CodeScanner
        style={StyleSheet.absoluteFill}
        isActive={isFocused}
        barcodeFormats={['qr-code']}
        onBarcodeScanned={handleScan}
        onError={(scanError) => setError(scanError.message)}
      />
      <View style={styles.top}>
        <Pressable onPress={() => navigation.goBack()}>
          <View style={styles.closeLabel}>
            <Icon name="x" size={16} color="#FFFFFF" />
            <AppText style={{ color: '#FFFFFF' }}>Fermer</AppText>
          </View>
        </Pressable>
        <AppText style={{ color: '#FFFFFF' }} weight="bold">
          Scanner une recette
        </AppText>
      </View>
      <View style={styles.frame} />
      <View style={styles.bottom}>
        <AppText style={{ color: '#FFFFFF' }} align="center">
          Place le QR code dans le cadre.
        </AppText>
        {error ? (
          <AppText style={{ color: '#FFE1EA' }} align="center" size="sm">
            {error}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#17121D' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, padding: 26 },
  top: {
    position: 'absolute',
    top: 55,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closeLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  frame: {
    position: 'absolute',
    top: '30%',
    left: '12%',
    right: '12%',
    height: 260,
    borderColor: '#DCC5FF',
    borderWidth: 3,
    borderRadius: 24,
  },
  bottom: { position: 'absolute', bottom: 65, left: 28, right: 28, gap: 10 },
});
