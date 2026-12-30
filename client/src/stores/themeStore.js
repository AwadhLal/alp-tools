import { create } from 'zustand';

const THEME_KEY = 'alp-tools-theme';

function applyThemeClass(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useThemeStore = create((set) => {
  const initial = getInitialTheme();
  applyThemeClass(initial);

  return {
    theme: initial,
    setTheme: (theme) => {
      localStorage.setItem(THEME_KEY, theme);
      applyThemeClass(theme);
      set({ theme });
    },
    toggleTheme: () =>
      set((state) => {
        const next = state.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyThemeClass(next);
        return { theme: next };
      }),
  };
});
