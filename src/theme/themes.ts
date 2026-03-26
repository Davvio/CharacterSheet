import { createTheme, type Theme } from '@mui/material/styles';

export type ThemeId = 'arcane-elegance' | 'ink-and-paper' | 'neon-forge' | 'classic-stat-block';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
}

export const THEME_LIST: ThemeMeta[] = [
  { id: 'arcane-elegance', name: 'Arcane Elegance', description: 'Dark + gold, refined fantasy' },
  { id: 'ink-and-paper', name: 'Ink & Paper', description: 'Warm paper, editorial typography' },
  { id: 'neon-forge', name: 'Neon Forge', description: 'Ultra-dark, neon green & cyan' },
  { id: 'classic-stat-block', name: 'Classic Stat Block', description: 'Official D&D parchment style' },
];

const arcaneElegance = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#d4af37' },
    secondary: { main: '#6a5acd' },
    background: { default: '#0f0f1a', paper: '#1a1a2e' },
    text: { primary: '#e8e4d9', secondary: 'rgba(232,228,217,0.5)' },
    error: { main: '#e74c3c' },
    success: { main: '#2ecc71' },
    info: { main: '#00ccff' },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: { fontFamily: '"Cinzel", serif' },
    h2: { fontFamily: '"Cinzel", serif' },
    h3: { fontFamily: '"Cinzel", serif' },
    h4: { fontFamily: '"Cinzel", serif' },
    h5: { fontFamily: '"Cinzel", serif' },
    h6: { fontFamily: '"Cinzel", serif' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { backgroundImage: 'none', border: '1px solid rgba(212,175,55,0.1)' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

const inkAndPaper = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2c2c2c' },
    secondary: { main: '#c0392b' },
    background: { default: '#f8f5f0', paper: '#ffffff' },
    text: { primary: '#2c2c2c', secondary: 'rgba(44,44,44,0.6)' },
  },
  typography: {
    fontFamily: '"Outfit", sans-serif',
    h1: { fontFamily: '"Playfair Display", serif' },
    h2: { fontFamily: '"Playfair Display", serif' },
    h3: { fontFamily: '"Playfair Display", serif' },
    h4: { fontFamily: '"Playfair Display", serif' },
    h5: { fontFamily: '"Playfair Display", serif' },
    h6: { fontFamily: '"Playfair Display", serif' },
  },
  shape: { borderRadius: 2 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1.5px solid #2c2c2c' } } },
  },
});

const neonForge = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00ff88' },
    secondary: { main: '#00ccff' },
    background: { default: '#0a0a0f', paper: '#12121f' },
    text: { primary: '#e0e0e8', secondary: 'rgba(224,224,232,0.4)' },
  },
  typography: {
    fontFamily: '"Outfit", sans-serif',
    h1: { fontFamily: '"Syne", sans-serif' },
    h2: { fontFamily: '"Syne", sans-serif' },
    h3: { fontFamily: '"Syne", sans-serif' },
    h4: { fontFamily: '"Syne", sans-serif' },
    h5: { fontFamily: '"Syne", sans-serif' },
    h6: { fontFamily: '"Syne", sans-serif' },
    subtitle1: { fontFamily: '"Space Mono", monospace' },
    subtitle2: { fontFamily: '"Space Mono", monospace' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: { styleOverrides: { root: { backgroundImage: 'none', border: '1px solid rgba(0,255,136,0.08)' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

const classicStatBlock = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#58180d' },
    secondary: { main: '#e69a28' },
    background: { default: '#fdf1dc', paper: '#fef5e3' },
    text: { primary: '#1a1a1a', secondary: 'rgba(26,26,26,0.6)' },
  },
  typography: {
    fontFamily: '"Lora", Georgia, serif',
    h1: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' as const },
    h2: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' as const },
    h3: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' as const },
    h4: { fontFamily: '"Lora", serif', fontVariant: 'small-caps' as const },
    h5: { fontFamily: '"Lora", serif' },
    h6: { fontFamily: '"Lora", serif' },
  },
  shape: { borderRadius: 4 },
  components: {
    MuiCard: { styleOverrides: { root: { border: '1px solid rgba(88,24,13,0.12)' } } },
    MuiDivider: { styleOverrides: { root: { borderColor: '#c9ad6a' } } },
  },
});

export const themes: Record<ThemeId, Theme> = {
  'arcane-elegance': arcaneElegance,
  'ink-and-paper': inkAndPaper,
  'neon-forge': neonForge,
  'classic-stat-block': classicStatBlock,
};
