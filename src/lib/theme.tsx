import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

function initial(): Theme {
  try {
    const saved = localStorage.getItem('signal-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* storage unavailable */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Hex values mirror the CSS tokens in index.css (recharts needs literal colours).
const PALETTE = {
  light: { s1: '#2a78d6', s2: '#eb6834', s3: '#1baf7a', s4: '#eda100', grid: '#ecebe6', axis: '#898781', ink: '#0b0b0b', surface: '#ffffff', ramp: ['#e6f0fc', '#cde2fb', '#9ec5f4', '#6da7ec', '#3987e5', '#256abf', '#184f95'] },
  dark: { s1: '#3987e5', s2: '#d95926', s3: '#199e70', s4: '#c98500', grid: '#2c2c2a', axis: '#898781', ink: '#ffffff', surface: '#181817', ramp: ['#1f2a38', '#183a64', '#184f95', '#1c5cab', '#2a78d6', '#5598e7', '#86b6ef'] },
};
export type Palette = (typeof PALETTE)['light'];

interface ThemeCtx { theme: Theme; toggle: () => void; c: Palette }
const Ctx = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('signal-theme', theme); } catch { /* ignore */ }
  }, [theme]);
  const value = useMemo(
    () => ({ theme, toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), c: PALETTE[theme] }),
    [theme],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useTheme must be used inside ThemeProvider');
  return v;
}
