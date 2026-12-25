'use client';

import { useTranslation } from 'react-i18next';
import { localePath } from '@/lib/locale';
import { toLang } from '@/services/gitaContent';

/** Language helpers for client components. */
export function useGitaLocale() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const lang = toLang(locale);

  /** Keeps the reader in the current language and the #verse part of the address intact. */
  const path = (to: string) => localePath(locale, to);
  const verseHref = (verse: string) => path(`/chapter/${verse.split('.')[0]}#verse-${verse}`);
  const verseLabel = (verse: string) => {
    const [chapter, number] = verse.split('.');
    return t('verse.ref', { chapter, verse: number });
  };

  return { t, i18n, locale, lang, path, verseHref, verseLabel };
}
