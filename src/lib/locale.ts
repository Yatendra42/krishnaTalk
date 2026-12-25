import i18nConfig from '../../i18nConfig';

/** Address of a page in one language. English has no prefix. */
export const localePath = (locale: string, to: string) =>
  locale === i18nConfig.defaultLocale ? to : `/${locale}${to === '/' ? '' : to}`;
