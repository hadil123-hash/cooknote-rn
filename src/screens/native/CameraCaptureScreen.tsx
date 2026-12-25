import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import { Camera, useCameraPermission, usePhotoOutput } from 'react-native-vision-camera';
import { useIsFocused, useNavigation, type NavigationProp } from '@react-navigation/native';
import type { RootStackParamList } from '@/navigation/types';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '@/components/atoms/AppText';
import { Icon } from '@/components/atoms/Icon';
import { AppButton } from '@/components/atoms/AppButton';
import { useTheme } from '@/theme/ThemeContext';
import { useMediaStore } from '@/store/useMediaStore';
import { persistPhoto } from '@/services/media';

type Props = NativeStackScreenProps<RootStackParamList, 'Camera'>;
export function CameraCaptureScreen({ route }: Props): React.JSX.Element {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { palette } = useTheme();
  const { hasPermission, requestPermission } = useCameraPermission();
  const photoOutput = usePhotoOutput();
  const isFocused = useIsFocused();
  const [error, setError] = useState('');
  const [capturing, setCapturing] = useState(false);
  useEffect(() => {
    if (!hasPermission) void requestPermission();
  }, [hasPermission, requestPermission]);
  const capture = async (): Promise<void> => {
    setCapturing(true);
    setError('');
    try {
      const result = await photoOutput.capturePhotoToFile({}, {});
      const uri = await persistPhoto(result.filePath);
      useMediaStore.getState().setPhoto(uri, route.params.purpose);
      navigation.goBack();
    } catch (captureError: unknown) {
      setError(
        captureError instanceof Error
          ? captureError.message
          : 'La photo n’a pas pu être enregistrée.',
      );
    } finally {
      setCapturing(false);
    }
  };
  if (!hasPermission)
    return (
      <View style={[styles.center, { backgroundColor: palette.background }]}>
        <Icon name="camera" size={35} color={palette.primary} />
        <AppText weight="bold" size="lg">
          Autorisation caméra nécessaire
        </AppText>
        <AppText tone="muted" align="center">
          CookNote a besoin de la caméra pour photographier tes plats.
        </AppText>
        <AppButton
          title="Demander l'autorisation"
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
  return (
    <View style={[styles.cameraPage, { backgroundColor: '#17121D' }]}>
      <Camera
        style={StyleSheet.absoluteFill}
        device="back"
        isActive={isFocused}
        outputs={[photoOutput]}
      />
      <View style={styles.top}>
        <Pressable onPress={() => navigation.goBack()}>
          <View style={styles.closeLabel}>
            <Icon name="x" size={16} color="#FFFFFF" />
            <AppText style={{ color: '#FFFFFF' }}>Fermer</AppText>
          </View>
        </Pressable>
        <AppText style={{ color: '#FFFFFF' }} weight="semibold">
          Prendre une photo
        </AppText>
      </View>
      <View style={styles.bottom}>
        <AppText style={{ color: '#FFFFFF' }} align="center">
          Cadre ton plat puis appuie sur le bouton.
        </AppText>
        {error ? (
          <AppText style={{ color: '#FFC4D4' }} size="sm">
            {error}
          </AppText>
        ) : null}
        <Pressable
          disabled={capturing}
          onPress={() => {
            void capture();
          }}
          style={[styles.shutter, { opacity: capturing ? 0.5 : 1 }]}
        >
          <View style={styles.shutterInner} />
        </Pressable>
        {capturing ? <ActivityIndicator color="#FFFFFF" /> : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  cameraPage: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, gap: 16 },
  top: {
    position: 'absolute',
    left: 20,
    right: 20,
    top: 55,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closeLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  bottom: { position: 'absolute', bottom: 50, left: 25, right: 25, alignItems: 'center', gap: 14 },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 40,
    borderWidth: 5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: { width: 56, height: 56, borderRadius: 30, backgroundColor: '#FFFFFF' },
});
