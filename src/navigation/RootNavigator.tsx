import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { CameraCaptureScreen } from '@/screens/native/CameraCaptureScreen';
import { QRScannerScreen } from '@/screens/native/QRScannerScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();
export function RootNavigator(): React.JSX.Element {
  const isAuthenticated = useAuthStore((state) => state.activeUser !== null);
  const { palette } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }}
    >
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen
            name="Camera"
            component={CameraCaptureScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="QRScanner"
            component={QRScannerScreen}
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
}
