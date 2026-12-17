'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

const STORAGE_KEY = 'qazan-theme';

export type SiteTheme = 'dark' | 'light';

export function applySiteTheme(theme: SiteTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const t = useTranslations('prefs');

  function toggle() {
    const next: SiteTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applySiteTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-accent/30 bg-black/10 text-foreground transition hover:border-accent/60 hover:text-accent ${
        compact ? 'h-9 w-9' : 'h-9 px-2.5 text-xs font-bold'
      }`}
      aria-label={t('themeToggle')}
      title={t('themeToggle')}
    >
      <Sun className="theme-icon-light h-4 w-4" aria-hidden />
      <Moon className="theme-icon-dark h-4 w-4" aria-hidden />
      {!compact && (
        <>
          <span className="theme-label-light">{t('light')}</span>
          <span className="theme-label-dark">{t('dark')}</span>
        </>
      )}
    </button>
  );
}
