import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { palettes, tints, type Colors } from '../theme';

export type ThemeMode = 'system' | 'light' | 'dark';
const STORAGE_KEY = 'theme-mode';

function createTheme(isDark: boolean, mode: ThemeMode, setMode: (mode: ThemeMode) => void) {
  const name = isDark ? 'dark' : 'light';
  return { isDark, mode, setMode, colors: palettes[name], tints: tints[name] };
}

const ThemeContext = createContext<ReturnType<typeof createTheme> | null>(null);

/** Seçimi cihazda saklar. "Sistem" seçiliyken telefonun ayarını izler. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark') setMode(saved);
      })
      .catch(() => {}) // Okunamazsa sistem temasıyla devam edilir.
      .finally(() => setLoaded(true));
  }, []);

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const theme = useMemo(
    () => createTheme(isDark, mode, (next) => {
      setMode(next);
      AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
    }),
    [isDark, mode],
  );

  // Kayıtlı tema okunmadan çizersek ekran bir an yanlış renkte görünür.
  return loaded ? <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider> : null;
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme, ThemeProvider içinde kullanılmalı');
  return theme;
}

/**
 * Temaya bağlı stil üretir: const useStyles = createStyles((colors) => StyleSheet.create({...}))
 * Her palet için stiller bir kez hesaplanır.
 */
export function createStyles<T>(factory: (colors: Colors) => T): () => T {
  const cache = new Map<Colors, T>();
  return function useStyles() {
    const { colors } = useTheme();
    if (!cache.has(colors)) cache.set(colors, factory(colors));
    return cache.get(colors)!;
  };
}
