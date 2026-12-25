'use client';

import { useTranslation } from 'react-i18next';
import i18nConfig from '../../i18nConfig';
import type { Lang } from '@/services/gitaContent';

/**
 * Language helpers for client components.
 * Cards, questions and answers exist in Hindi and English; other languages read English for now.
 */
export function useGitaLocale() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const lang: Lang = locale === 'hi' ? 'hi' : 'en';

  /** Keeps the reader in the current language and the #verse part of the address intact. */
  const path = (to: string) => (locale === i18nConfig.defaultLocale ? to : `/${locale}${to}`);
  const verseHref = (verse: string) => path(`/chapter/${verse.split('.')[0]}#verse-${verse}`);
  const verseLabel = (verse: string) => {
    const [chapter, number] = verse.split('.');
    return t('verse.ref', { chapter, verse: number });
  };

  return { t, locale, lang, path, verseHref, verseLabel };
}
