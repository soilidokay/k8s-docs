export const STORAGE_KEYS = {
  COMPLETED_LESSONS: 'k8s_docs_completed_lessons',
  THEME: 'k8s_docs_theme',
} as const;

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
} as const;

export type ThemeMode = (typeof THEME_MODES)[keyof typeof THEME_MODES];
