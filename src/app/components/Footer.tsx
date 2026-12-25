'use client';

import Link from 'next/link';
import { useGitaLocale } from '@/hooks/useGitaLocale';

export function Footer() {
  const { t, path } = useGitaLocale();
  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__content">
          <div className="footer__section">
            <h3 className="footer__section-title">{t('footer.about')}</h3>
            <p className="footer__section-text">
              {t('footer.aboutText')}
            </p>
          </div>

          <div className="footer__section">
            <h3 className="footer__section-title">{t('footer.links')}</h3>
            <nav className="footer__links">
              <Link href={path('/')} className="footer__link">{t('nav.home')}</Link>
              <Link href={path('/explore')} className="footer__link">{t('chapter.all')}</Link>
              <Link href={path('/krishna-sandesh')} className="footer__link">{t('nav.cards')}</Link>
              <Link href={path('/ask-krishna')} className="footer__link">{t('nav.ask')}</Link>
              <Link href={path('/my-journey')} className="footer__link">{t('nav.journey')}</Link>
              <Link href={path('/about')} className="footer__link">{t('nav.about')}</Link>
            </nav>
          </div>

          <div className="footer__section">
            <h3 className="footer__section-title">{t('footer.resources')}</h3>
            <nav className="footer__links">
              <a href="#" className="footer__link">{t('footer.glossary')}</a>
              <a href="#" className="footer__link">{t('footer.commentary')}</a>
              <a href="#" className="footer__link">{t('footer.downloads')}</a>
            </nav>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__bottom-text">
            © {new Date().getFullYear()} GitaTalks. {t('footer.rights')}
          </p>
          <p className="footer__bottom-text" style={{ marginTop: '8px' }}>
            {t('footer.made')} <strong><a href="https://yatendrajain.com" target="_blank" rel="noopener noreferrer">Yatendra Jain</a></strong>
          </p>
        </div>
      </div>
    </footer>
  );
}