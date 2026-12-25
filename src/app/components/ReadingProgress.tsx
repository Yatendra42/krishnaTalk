'use client';

import Link from 'next/link';
import { ArrowRight, Check, Circle, CircleCheck } from 'lucide-react';
import { CHAPTER_TOTALS, TOTAL_VERSES, chapterRead, currentRun, dayKey, nextVerse, setRead, useProgress } from '@/services/progressService';
import { chapterOf } from '@/services/gitaContent';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { Diya } from './GitaIcons';

/** "Mark as read" in the action row of a verse card. */
export function MarkRead({ verse }: { verse: string }) {
  const { t } = useGitaLocale();
  const isRead = Boolean(useProgress().read[verse]);
  return (
    <button
      onClick={() => setRead(verse, !isRead)}
      className={`verse-card__button verse-card__button--read ${isRead ? 'active' : ''}`}
      aria-pressed={isRead}
    >
      {isRead ? <CircleCheck size={16} /> : <Circle size={16} />}
      {t(isRead ? 'verse.read' : 'verse.mark')}
    </button>
  );
}

/** Thin line with the count, hidden until something in the chapter is read. */
export function ChapterProgress({ chapter }: { chapter: number }) {
  const { t } = useGitaLocale();
  const progress = useProgress();
  const total = CHAPTER_TOTALS[chapter - 1];
  const read = chapterRead(progress, chapter);
  if (!read) return null;
  return (
    <div className="reading-progress">
      <span className="reading-progress__bar"><span style={{ transform: `scaleX(${read / total})` }} /></span>
      <span className="reading-progress__text">
        {read >= total && <Check size={14} />}
        {t('progress.of', { read, total })}
      </span>
    </div>
  );
}

/** Takes the reader back to the next unread verse. Shows once something is read. */
export function ContinueReading({ titles }: { titles: string[] }) {
  const { t, verseHref, verseLabel } = useGitaLocale();
  const progress = useProgress();
  const read = Object.keys(progress.read).length;
  if (!read) return null;
  const verse = nextVerse(progress);
  return (
    <Link className="continue-reading" href={verseHref(verse)}>
      <span className="continue-reading__label">{t('progress.continue')}</span>
      <strong>{titles[chapterOf(verse) - 1]}</strong>
      <span className="continue-reading__meta">{verseLabel(verse)}</span>
      <span className="continue-reading__meta">{t('progress.of', { read, total: TOTAL_VERSES })}</span>
      <ArrowRight size={20} aria-hidden="true" />
    </Link>
  );
}

/** Days in a row, in the site header. Leads to My Journey. */
export function LampCount() {
  const { t, path } = useGitaLocale();
  const { days } = useProgress();
  const run = currentRun(days);
  const label = `${t('nav.journey')}: ${run ? t('practice.run', { count: run }) : t('practice.none')}`;
  return (
    <Link href={path('/my-journey')} className="header__lamp" aria-label={label} title={label}>
      <Diya size={22} lit={days.includes(dayKey())} />
      {run}
    </Link>
  );
}
