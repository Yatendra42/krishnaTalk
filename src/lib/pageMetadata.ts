import type { Metadata } from 'next';
import initTranslations from '@/i18n';

/** Title and description of a page in the reader's language. */
export async function pageMetadata(params: Promise<{ locale: string }>, title: string, description: string): Promise<Metadata> {
  const { locale } = await params;
  const { t } = await initTranslations(locale, ['translation']);
  const site = t('meta.site');
  const name = t(title);
  return { title: name.includes(site) ? name : `${name} | ${site}`, description: t(description) };
}
