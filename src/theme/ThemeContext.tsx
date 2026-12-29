import React, { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ThemeMode } from '@/types';
import { getPalette, type AppPalette } from '@/theme/palette';
import { mmkv } from '@/store/storage';

interface ThemeContextValue {
  mode: ThemeMode;
  palette: AppPalette;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    mmkv.getString('cooknote.theme') === 'dark' ? 'dark' : 'light',
  );
  const setMode = (nextMode: ThemeMode): void => {
    setModeState(nextMode);
    mmkv.set('cooknote.theme', nextMode);
  };
  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      palette: getPalette(mode),
      setMode,
      toggleTheme: () => setMode(mode === 'light' ? 'dark' : 'light'),
    }),
    [mode],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (value === null) throw new Error('useTheme doit être utilisé dans ThemeProvider.');
  return value;
}
