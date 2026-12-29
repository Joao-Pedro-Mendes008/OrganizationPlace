import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type FontScaleOption = 1 | 1.12 | 1.25;

export interface ThemePalette {
  bg: string;
  surface: string;
  elevated: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
  codeBg: string;
}

interface ThemeAndA11yContextValue {
  theme: ThemeMode;
  isDark: boolean;
  fontScale: FontScaleOption;
  highContrast: boolean;
  reducedMotion: boolean;
  comfortableSpacing: boolean;
  palette: ThemePalette;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setFontScale: (scale: FontScaleOption) => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setComfortableSpacing: (enabled: boolean) => void;
}

const DARK_PALETTE: ThemePalette = {
  bg: '#0d1117',
  surface: '#161b22',
  elevated: '#21262d',
  border: '#30363d',
  text: '#e6edf3',
  muted: '#8b949e',
  accent: '#2f81f7',
  success: '#3fb950',
  warning: '#d29922',
  danger: '#f85149',
  codeBg: '#010409',
};

const DARK_HIGH_CONTRAST: ThemePalette = {
  bg: '#010409',
  surface: '#0d1117',
  elevated: '#161b22',
  border: '#7d8590',
  text: '#ffffff',
  muted: '#cdd9e5',
  accent: '#58a6ff',
  success: '#56d364',
  warning: '#e3b341',
  danger: '#ff7b72',
  codeBg: '#010409',
};

const LIGHT_PALETTE: ThemePalette = {
  bg: '#ffffff',
  surface: '#f6f8fa',
  elevated: '#eaeef2',
  border: '#d0d7de',
  text: '#1f2328',
  muted: '#59636e',
  accent: '#0969da',
  success: '#1a7f37',
  warning: '#9a6700',
  danger: '#cf222e',
  codeBg: '#0d1117',
};

const LIGHT_HIGH_CONTRAST: ThemePalette = {
  bg: '#ffffff',
  surface: '#f0f3f6',
  elevated: '#dfe5ec',
  border: '#1f2328',
  text: '#000000',
  muted: '#24292f',
  accent: '#0349b4',
  success: '#116329',
  warning: '#7d4e00',
  danger: '#a40e26',
  codeBg: '#0d1117',
};

const ThemeAndA11yContext = createContext<ThemeAndA11yContextValue | null>(null);

export function ThemeAndA11yProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('orgplace_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark';
  });

  const [fontScale, setFontScaleState] = useState<FontScaleOption>(() => {
    try {
      const saved = Number(localStorage.getItem('orgplace_font_scale'));
      if (saved === 1.12 || saved === 1.25) return saved;
    } catch {}
    return 1;
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('orgplace_hc') === '1';
    } catch {
      return false;
    }
  });

  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    try {
      if (localStorage.getItem('orgplace_rm') === '1') return true;
      return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  const [comfortableSpacing, setComfortableSpacingState] = useState<boolean>(() => {
    try {
      return localStorage.getItem('orgplace_spacing') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('a11y-high-contrast', highContrast);
    root.classList.toggle('a11y-reduced-motion', reducedMotion);
    root.style.colorScheme = theme;
    root.style.setProperty('--app-font-scale', String(fontScale));
    root.style.setProperty('--app-line-height', comfortableSpacing ? '1.75' : '1.55');
  }, [theme, fontScale, highContrast, reducedMotion, comfortableSpacing]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem('orgplace_theme', mode);
    } catch {}
  };

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');

  const setFontScale = (scale: FontScaleOption) => {
    setFontScaleState(scale);
    try {
      localStorage.setItem('orgplace_font_scale', String(scale));
    } catch {}
  };

  const setHighContrast = (enabled: boolean) => {
    setHighContrastState(enabled);
    try {
      localStorage.setItem('orgplace_hc', enabled ? '1' : '0');
    } catch {}
  };

  const setReducedMotion = (enabled: boolean) => {
    setReducedMotionState(enabled);
    try {
      localStorage.setItem('orgplace_rm', enabled ? '1' : '0');
    } catch {}
  };

  const setComfortableSpacing = (enabled: boolean) => {
    setComfortableSpacingState(enabled);
    try {
      localStorage.setItem('orgplace_spacing', enabled ? '1' : '0');
    } catch {}
  };

  const palette = useMemo(() => {
    if (theme === 'dark') return highContrast ? DARK_HIGH_CONTRAST : DARK_PALETTE;
    return highContrast ? LIGHT_HIGH_CONTRAST : LIGHT_PALETTE;
  }, [theme, highContrast]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      fontScale,
      highContrast,
      reducedMotion,
      comfortableSpacing,
      palette,
      toggleTheme,
      setTheme,
      setFontScale,
      setHighContrast,
      setReducedMotion,
      setComfortableSpacing,
    }),
    [theme, fontScale, highContrast, reducedMotion, comfortableSpacing, palette]
  );

  return <ThemeAndA11yContext.Provider value={value}>{children}</ThemeAndA11yContext.Provider>;
}

export function useThemeAndA11y() {
  const ctx = useContext(ThemeAndA11yContext);
  if (!ctx) throw new Error('useThemeAndA11y must be used inside ThemeAndA11yProvider');
  return ctx;
}
