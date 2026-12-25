'use client';

import { Share2, Bookmark, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import type { Verse } from '@/services/dataService';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { MarkRead } from './ReadingProgress';

interface VerseActionsProps {
  verse: Verse;
}

export function VerseActions({ verse }: VerseActionsProps) {
  const { t } = useGitaLocale();
  const title = t('verse.shareTitle', { id: verse.number });
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#verse-${verse.number}`;
    const shareText = `${title}\n\n${verse.sanskrit}\n\n${verse.translation}\n\n${t('verse.shareMore', { url, interpolation: { escapeValue: false } })}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: shareText,
          url: url
        });
      } catch (err) {
        console.error('Share failed:', err);
      }
    } else {
      // Fallback to copy to clipboard
      handleCopy();
    }
  };

  const handleCopy = async () => {
    const textToCopy = `${title}\n\n${verse.sanskrit}\n\n${verse.translation}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
    // Future: save to localStorage or backend
  };

  return (
    <div className="verse-card__actions">
      <button 
        onClick={handleShare}
        className="verse-card__button verse-card__button--primary"
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <Share2 size={16} /> {t('verse.share')}
      </button>
      
      <button 
        onClick={handleBookmark}
        className={`verse-card__button verse-card__button--secondary ${bookmarked ? 'active' : ''}`}
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        <Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} /> 
        {t(bookmarked ? 'verse.saved' : 'verse.bookmark')}
      </button>
      
      <button 
        onClick={handleCopy}
        className="verse-card__button verse-card__button--secondary"
        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {t(copied ? 'verse.copied' : 'verse.copy')}
      </button>

      <MarkRead verse={verse.number} />
    </div>
  );
}
