import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type FontScaleOption = 1 | 1.12 | 1.25;

export interface ThemePalette {
  bg: string;
  inset: string;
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
  bg: '#151716',
  inset: '#0c0e0d',
  surface: '#1c201e',
  elevated: '#292f2b',
  border: '#343a36',
  text: '#f5f1e8',
  muted: '#b0b8af',
  accent: '#f6b186',
  success: '#91cdb5',
  warning: '#f0c281',
  danger: '#ff8880',
  codeBg: '#101311',
};

const DARK_HIGH_CONTRAST: ThemePalette = {
  bg: '#010409',
  inset: '#000000',
  surface: '#101418',
  elevated: '#171c21',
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
  bg: '#f7f6f1',
  inset: '#e9e7de',
  surface: '#fffffc',
  elevated: '#eeece5',
  border: '#dddcd4',
  text: '#242922',
  muted: '#59625c',
  accent: '#994324',
  success: '#21654f',
  warning: '#895508',
  danger: '#b53428',
  codeBg: '#161c19',
};

const LIGHT_HIGH_CONTRAST: ThemePalette = {
  bg: '#ffffff',
  inset: '#e5e5e5',
  surface: '#f0f3f6',
  elevated: '#dfe5ec',
  border: '#1f2328',
  text: '#000000',
  muted: '#24292f',
  accent: '#0349b4',
  success: '#116329',
  warning: '#7d4e00',
  danger: '#a40e26',
  codeBg: '#101418',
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
