import { i18nRouter } from 'next-i18n-router';
import { NextRequest } from 'next/server';
import i18nConfig from '../i18nConfig';

/** True when the request comes from a page of this site: a link, a prefetch or a language change. */
function isFromSite(request: NextRequest) {
  const site = request.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  // Older browsers do not send that header.
  const referer = request.headers.get('referer');
  return Boolean(referer && URL.canParse(referer) && new URL(referer).host === request.headers.get('host'));
}

export function middleware(request: NextRequest) {
  // Inside the site the address alone decides the language, and no prefix means English.
  // Otherwise the saved language wins over the reader's new choice, and links that are only
  // prefetched save the old language again. A visit from outside still opens in the saved one.
  return i18nRouter(
    request,
    isFromSite(request)
      ? { ...i18nConfig, localeCookie: '', localeDetector: false, serverSetCookie: 'never' }
      : i18nConfig
  );
}

// applies this middleware only to files in the app directory
export const config = {
  matcher: '/((?!api|static|.*\\..*|_next).*)'
};
