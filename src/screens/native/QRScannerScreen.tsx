
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  useBarcodeScannerOutput,
} from 'react-native-vision-camera-barcode-scanner';
import {
  useIsFocused,
  useNavigation,
  type NavigationProp,
} from '@react-navigation/native';

import type { RootStackParamList } from '@/navigation/types';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { useMediaStore } from '@/store/useMediaStore';
import { useTheme } from '@/theme/ThemeContext';

const CAMERA_STOP_DELAY_MS = 500;

export function QRScannerScreen(): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();

  const isFocused = useIsFocused();
  const { hasPermission, requestPermission } = useCameraPermission();

  // Chercher d'abord la caméra arrière.
  // Utiliser la caméra avant si elle seule est disponible.
  const backCamera = useCameraDevice('back');
  const frontCamera = useCameraDevice('front');
  const cameraDevice = backCamera ?? frontCamera;

  const scanned = useRef(false);
  const scanTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isScanning, setIsScanning] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hasPermission) {
      void requestPermission();
    }
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    return () => {
      if (scanTimeout.current !== null) {
        clearTimeout(scanTimeout.current);
        scanTimeout.current = null;
      }
    };
  }, []);

  const handleScan = useCallback(
    (barcodes: Array<{ rawValue?: string | null }>): void => {
      if (scanned.current || !isScanning) {
        return;
      }

      const raw = barcodes.find(
        barcode => typeof barcode.rawValue === 'string',
      )?.rawValue;

      if (!raw) {
        return;
      }

      const match = raw.match(/^cooknote:\/\/recipe\/(.+)$/i);
      const encodedId = match?.[1];

      if (!encodedId) {
        setError(
          'Ce QR code ne correspond pas à une recette CookNote.',
        );
        return;
      }

      let recipeId: string;

      try {
        recipeId = decodeURIComponent(encodedId);
      } catch {
        setError('Le contenu du QR code est invalide.');
        return;
      }

      scanned.current = true;
      setError('');
      setIsScanning(false);

      scanTimeout.current = setTimeout(() => {
        scanTimeout.current = null;

        useMediaStore.getState().setScannedRecipeId(recipeId);

        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      }, CAMERA_STOP_DELAY_MS);
    },
    [isScanning, navigation],
  );

  const barcodeOutput = useBarcodeScannerOutput({
    barcodeFormats: ['qr-code'],
    onBarcodeScanned: handleScan,
    onError: scanError => {
      if (isScanning) {
        setError(scanError.message);
      }
    },
  });

  if (!hasPermission) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: palette.background },
        ]}
      >
        <Icon name="qr-code" size={35} color={palette.primary} />

        <AppText weight="bold">
          Autorisation caméra requise
        </AppText>

        <AppButton
          title="Autoriser la caméra"
          onPress={() => {
            void requestPermission();
          }}
        />

        <AppButton
          title="Ouvrir les réglages"
          variant="secondary"
          onPress={() => {
            void Linking.openSettings();
          }}
        />
      </View>
    );
  }

  if (!cameraDevice) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: palette.background },
        ]}
      >
        <Icon name="camera" size={38} color={palette.primary} />

        <AppText weight="bold" align="center">
          Caméra indisponible
        </AppText>

        <AppText tone="muted" size="sm" align="center">
          CookNote ne détecte aucune caméra sur cet appareil.
          Vérifie les autorisations et les réglages de ton téléphone.
        </AppText>

        <AppButton
          title="Ouvrir les réglages"
          variant="secondary"
          onPress={() => {
            void Linking.openSettings();
          }}
        />

        <AppButton
          title="Fermer"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={cameraDevice}
        isActive={isFocused && isScanning}
        outputs={[barcodeOutput]}
      />

      <View style={styles.top}>
        <Pressable onPress={() => navigation.goBack()}>
          <View style={styles.closeLabel}>
            <Icon name="x" size={16} color="#FFFFFF" />
            <AppText style={{ color: '#FFFFFF' }}>
              Fermer
            </AppText>
          </View>
        </Pressable>

        <AppText style={{ color: '#FFFFFF' }} weight="bold">
          Scanner une recette
        </AppText>
      </View>

      <View style={styles.frame} />

      <View style={styles.bottom}>
        <AppText style={{ color: '#FFFFFF' }} align="center">
          {isScanning
            ? `Place le QR code dans le cadre (${backCamera ? 'caméra arrière' : 'caméra avant'}).`
            : 'QR code reconnu ! Retour au carnet…'}
        </AppText>

        {error ? (
          <AppText
            style={{ color: '#FFE1EA' }}
            align="center"
            size="sm"
          >
            {error}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#17121D',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    padding: 26,
  },

  top: {
    position: 'absolute',
    top: 55,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  closeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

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

  bottom: {
    position: 'absolute',
    bottom: 65,
    left: 28,
    right: 28,
    gap: 10,
  },
});
