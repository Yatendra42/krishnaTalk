'use client';

import { useState } from 'react';
import { Play, Pause, ChevronDown, MessageCircle } from 'lucide-react';
import type { Verse } from '@/services/dataService';
import { useTranslation } from 'react-i18next';
import { useAudio } from '@/contexts/AudioContext';

import { VerseActions } from './VerseActions';

interface VerseCardProps {
  verse: Verse;
  isFirst?: boolean;
  totalVerses?: number;
}

export function VerseCard({ verse, isFirst, totalVerses }: VerseCardProps) {
  const { currentVerse, currentSection, isPlaying, playSection, pause, resume, setSelected } = useAudio();
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  const handlePlay = (section: 'sanskrit' | 'transliteration' | 'translation' | 'commentary', text: string) => {
    if (currentVerse === verse.number && currentSection === section) {
      if (isPlaying) {
        pause();
      } else {
        resume();
      }
    } else {
      playSection(verse.number, section, text);
    }
  };

  const isSelected = (section: string) => currentVerse === verse.number && currentSection === section;
  const isSectionPlaying = (section: string) => isSelected(section) && isPlaying;

  return (
    <div className="verse-card" id={`verse-${verse.number}`}>
      <div className="verse-card__header">
        <div className="verse-card__badge">{t('verse.label', { id: verse.number })}</div>
        {isFirst && totalVerses && <span className="verse-card__meta">{t('chapter.versesHere', { total: totalVerses })}</span>}
      </div>

      <div className={`verse-card__section ${isSelected('sanskrit') ? 'verse-card__section--playing' : ''}`}>
        <button onClick={() => handlePlay('sanskrit', verse.sanskrit)} className="verse-card__play-btn" aria-label={t('verse.playSanskrit')}>
          {isSectionPlaying('sanskrit') ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="verse-card__section-content">
          <div className="verse-card__sanskrit-text" lang="sa">{verse.sanskrit}</div>
        </div>
        {isSectionPlaying('sanskrit') && <span className="verse-card__playing-label">▶ {t('verse.playing')}</span>}
      </div>

      <div className="verse-card__section">
        <div className="verse-card__section-content">
          <div className="verse-card__transliteration-text" lang="sa-Latn">{verse.transliteration}</div>
        </div>
      </div>

      <div className={`verse-card__section ${isSelected('translation') ? 'verse-card__section--playing' : ''}`}>
        <button onClick={() => handlePlay('translation', verse.translation)} className="verse-card__play-btn" aria-label={t('verse.playTranslation')}>
          {isSectionPlaying('translation') ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="verse-card__section-content">
          <div className="verse-card__translation-text">{t('verse.translation')}</div>
          <div>{verse.translation}</div>
        </div>
        {isSectionPlaying('translation') && <span className="verse-card__playing-label">▶ {t('verse.playing')}</span>}
      </div>

      <div className="verse-card__commentary-container">
        <h3 className="verse-card__commentary-label">{t('verse.explanation')}</h3>
        <div className={`verse-card__commentary-box ${isExpanded ? 'verse-card__commentary-box--expanded' : ''}`}>
          <div className="verse-card__commentary-play-btn">
            <MessageCircle size={24} />
          </div>

          <div className="verse-card__commentary-content">
            <p className={`verse-card__commentary-text ${isExpanded ? 'verse-card__commentary-text--expanded' : ''}`}>
              {verse.commentary}
            </p>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={`verse-card__commentary-toggle ${isExpanded ? 'verse-card__commentary-toggle--expanded' : ''}`}
            >
              {t(isExpanded ? 'verse.less' : 'verse.more')} <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </div>

      <VerseActions verse={verse} />
    </div>
  );
}
