'use client';

import { useState } from 'react';
import { BookOpen, ChevronDown } from 'lucide-react';
import { useGitaLocale } from '@/hooks/useGitaLocale';

/** What the chapter is about, in the same box as the explanation of a verse. */
export function ChapterIntro({ text }: { text: string }) {
  const { t } = useGitaLocale();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="chapter-intro">
      <h2 className="verse-card__commentary-label">{t('chapter.about')}</h2>
      <div className="verse-card__commentary-box">
        <div className="verse-card__commentary-play-btn">
          <BookOpen size={24} />
        </div>
        <div className="verse-card__commentary-content">
          <p className={`verse-card__commentary-text ${isExpanded ? 'verse-card__commentary-text--expanded' : ''}`}>{text}</p>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`verse-card__commentary-toggle ${isExpanded ? 'verse-card__commentary-toggle--expanded' : ''}`}
            aria-expanded={isExpanded}
          >
            {t(isExpanded ? 'verse.less' : 'verse.more')} <ChevronDown size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
