/** Three themes shared by the site and the workspace app. */
export type Theme = 'beige' | 'white' | 'black';
export const themes: { id: Theme; label: string; swatch: string }[] = [
  { id: 'beige', label: 'Бежевая', swatch: '#e6dcc6' },
  { id: 'white', label: 'Белая', swatch: '#ffffff' },
  { id: 'black', label: 'Чёрная', swatch: '#0a0b0a' },
];
const key = 'morpho-theme';

export function readTheme(fallback: Theme): Theme {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'beige' || saved === 'white' || saved === 'black') return saved;
  } catch {
    /* Storage can be unavailable in private mode. */
  }
  return fallback;
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(key, theme);
  } catch {
    /* The theme still applies for this visit. */
  }
}
