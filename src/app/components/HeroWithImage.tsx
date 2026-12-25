'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { VideoPlayer } from './VideoPlayer';

interface HeroWithImageProps {
  chapterNumber: number;
  title: string;
  subtitle: string;
  /** Set when the subtitle is not in the page's language, such as a Sanskrit name. */
  subtitleLang?: string;
  imageUrl?: string;
  /** Text of the badge. Leave out for the chapter number; null shows none. */
  badge?: string | null;
  /** Lower band for pages where the content should start sooner. */
  compact?: boolean;
}

export function HeroWithImage({ chapterNumber, title, subtitle, subtitleLang, imageUrl, badge, compact = false }: HeroWithImageProps) {
  const { t } = useTranslation();
  const [imgSrc, setImgSrc] = useState(`/assets/images/chapter_bg_${chapterNumber}.jpg`);
  const [v, setV] = useState(0);

  useEffect(() => {
    setV(Date.now());
  }, []);

  useEffect(() => {
    setImgSrc(`/assets/images/chapter_bg_${chapterNumber}.jpg`);
  }, [chapterNumber]);

  return (
    <div className={`hero hero--with-image ${compact ? 'hero--compact' : ''}`}>
      <Image
        src={`${imgSrc}${v ? `?v=${v}` : ''}`}
        alt={t('chapter.image', { number: chapterNumber })}
        fill
        className="hero__image"
        priority
        unoptimized
        sizes="100vw"
        onError={() => setImgSrc('/assets/images/chapter_bg_1.jpg')}
      />

      <div className="hero__overlay" />

      <div className="hero__container">
        {badge !== null && (
          <div className="hero__badge">
            {badge ?? t('chapter.label', { number: chapterNumber })}
          </div>
        )}
        <h1 className="hero__title">
          {title}
        </h1>
        <p className="hero__subtitle" lang={subtitleLang}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
