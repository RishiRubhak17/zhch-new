import { useEffect, useState } from 'react';

export const ZH_THEMES = [
  { id: 'vibranium', label: 'Vibranium' },
  { id: 'ivory', label: 'Ivory' },
  { id: 'glacier', label: 'Glacier' },
  { id: 'sage', label: 'Sage' },
  { id: 'sand', label: 'Sand' },
  { id: 'navy', label: 'Navy' },
  { id: 'black-gold', label: 'Black-Gold' },
  { id: 'monochrome', label: 'Monochrome' },
] as const;

export type ZhThemeId = (typeof ZH_THEMES)[number]['id'];

const STORAGE_KEY = 'zh_theme_2027';

export function useTheme() {
  const [theme, setTheme] = useState<ZhThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ZhThemeId | null;
      if (saved && ZH_THEMES.some((t) => t.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage failures
    }
    return 'vibranium';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-zh-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  return { theme, setTheme };
}
