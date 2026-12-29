import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { BootstrapGate } from '@/components/templates/BootstrapGate';

function AppContent(): React.JSX.Element {
  const { mode, palette } = useTheme();
  const navigationTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <NavigationContainer
        theme={{
          ...navigationTheme,
          colors: {
            ...navigationTheme.colors,
            background: palette.background,
            card: palette.surface,
            text: palette.text,
            border: palette.border,
            primary: palette.primaryDark,
          },
        }}
      >
        <BootstrapGate />
      </NavigationContainer>
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
