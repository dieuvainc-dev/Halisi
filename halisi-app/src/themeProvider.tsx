import { createContext, useContext, useMemo } from 'react';
import { createSharedStyles, darkPalette, lightPalette, type Palette } from './theme';

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  palette: Palette;
  sharedStyles: ReturnType<typeof createSharedStyles>;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  mode,
  isDark,
  setMode,
  children,
}: {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  children: React.ReactNode;
}) {
  const palette = isDark ? darkPalette : lightPalette;
  const sharedStyles = useMemo(() => createSharedStyles(palette), [palette]);
  const value = useMemo(
    () => ({ mode, isDark, palette, sharedStyles, setMode }),
    [mode, isDark, palette, sharedStyles, setMode],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useAppTheme must be used inside ThemeProvider.');
  return value;
}
