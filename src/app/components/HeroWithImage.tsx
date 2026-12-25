'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
import { VideoPlayer } from './VideoPlayer';

interface HeroWithImageProps {
  chapterNumber: number;
  title: string;
  subtitle: string;
  imageUrl?: string;
  /** Text of the badge. Leave out for "Chapter N"; null shows none. */
  badge?: string | null;
  /** Lower band for pages where the content should start sooner. */
  compact?: boolean;
}

export function HeroWithImage({ chapterNumber, title, subtitle, imageUrl, badge = `Chapter ${chapterNumber}`, compact = false }: HeroWithImageProps) {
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
        alt={`Chapter ${chapterNumber} illustration`}
        fill
        className="hero__image"
        priority
        unoptimized
        sizes="100vw"
        onError={() => setImgSrc('/assets/images/chapter_bg_1.jpg')}
      />

      <div className="hero__overlay" />

      <div className="hero__container">
        {badge && (
          <div className="hero__badge">
            {badge}
          </div>
        )}
        <h1 className="hero__title">
          {title}
        </h1>
        <p className="hero__subtitle">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
