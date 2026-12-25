'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import i18nConfig from '../../../i18nConfig';
import { Search, BookOpen, Menu, X } from 'lucide-react';
import { LampCount } from './ReadingProgress';
import Logo from "../../../public/logo.png";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // The address carries the language ("/hi/explore"), so leave it out before comparing.
  const currentPath = pathname.replace(new RegExp(`^/${currentLocale}(?=/|$)`), '') || '/';
  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLocale = e.target.value;

    const days = 30;
    const date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    const expires = date.toUTCString();
    document.cookie = `NEXT_LOCALE=${newLocale};expires=${expires};path=/`;

    if (currentLocale === i18nConfig.defaultLocale && !pathname.startsWith(`/${currentLocale}`)) {
      router.push('/' + newLocale + pathname);
    } else {
      router.push(pathname.replace(`/${currentLocale}`, `/${newLocale}`));
    }
    
    router.refresh();
  };

  return (
    <header className="header">
      <div className="header__container">
        <Link href="/" className="header__logo">
          <Image src={Logo} alt="GitaTalks" width={147} height={28} priority />
        </Link>

        {/* Desktop Nav */}
        <nav className="header__nav" aria-label="Main navigation">
          <Link
            href="/"
            className={`header__link ${isActive('/') && !pathname.includes('chapter') ? 'header__link--active' : ''}`}
          >
            {t('nav.home')}
          </Link>
          <Link
            href="/explore"
            className={`header__link ${isActive('/explore') ? 'header__link--active' : ''}`}
          >
            {t('nav.chapters')}
          </Link>
          <Link
            href="/krishna-sandesh"
            className={`header__link ${isActive('/krishna-sandesh') ? 'header__link--active' : ''}`}
          >
            {t('nav.cards')}
          </Link>
          <Link
            href="/ask-krishna"
            className={`header__link header__link--wide ${isActive('/ask-krishna') ? 'header__link--active' : ''}`}
          >
            {t('nav.ask')}
          </Link>
          <Link
            href="/about"
            className={`header__link ${isActive('/about') ? 'header__link--active' : ''}`}
          >
            {t('nav.about')}
          </Link>
        </nav>

        <div className="header__actions">
          <div className="header__search">
            <Search className="header__search-icon" aria-hidden="true" />
            <input
              type="search"
              placeholder={t('nav.search')}
              className="header__search-input"
              aria-label={t('nav.search')}
            />
          </div>

          <LampCount />

          <select
            className="header__language"
            aria-label="Select language"
            value={currentLocale}
            onChange={handleLanguageChange}
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="es">Spanish</option>
            <option value="ru">Russian</option>
            <option value="bn">Bengali</option>
          </select>

          {/* Mobile Hamburger Button */}
          <button 
            className="header__hamburger" 
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={isMobileMenuOpen}
          >
            <Menu width={24} height={24} />
          </button>
        </div>
      </div>

      {/* Mobile Nav Overlay */}
      <div className={`header__mobile-overlay ${isMobileMenuOpen ? 'header__mobile-overlay--open' : ''}`} onClick={closeMobileMenu} aria-hidden="true" />
      
      {/* Mobile Nav Drawer */}
      <div className={`header__mobile-drawer ${isMobileMenuOpen ? 'header__mobile-drawer--open' : ''}`}>
        <div className="header__mobile-header">
          <Link href="/" className="header__logo" onClick={closeMobileMenu}>
            <Image src={Logo} alt="GitaTalks" width={126} height={24} />
          </Link>
          <button 
            className="header__close" 
            onClick={closeMobileMenu}
            aria-label="Close menu"
          >
            <X width={24} height={24} />
          </button>
        </div>
        
        <div className="header__mobile-content">
          <nav className="header__mobile-nav" aria-label="Mobile navigation">
            <Link
              href="/"
              className={`header__mobile-link ${isActive('/') && !pathname.includes('chapter') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.home')}
            </Link>
            <Link
              href="/explore"
              className={`header__mobile-link ${isActive('/explore') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.chapters')}
            </Link>
            <Link
              href="/krishna-sandesh"
              className={`header__mobile-link ${isActive('/krishna-sandesh') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.cards')}
            </Link>
            <Link
              href="/ask-krishna"
              className={`header__mobile-link ${isActive('/ask-krishna') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.ask')}
            </Link>
            <Link
              href="/my-journey"
              className={`header__mobile-link ${isActive('/my-journey') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.journey')}
            </Link>
            <Link
              href="/about"
              className={`header__mobile-link ${isActive('/about') ? 'header__mobile-link--active' : ''}`}
            >
              {t('nav.about')}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}