'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Layers, Library, ScrollText } from 'lucide-react';
import {
  CHAPTER_TOTALS, chapterRead, chaptersDone, currentRun, dayKey, milestones, onMilestone, resetProgress, savingWorks, useLastDays, useProgress,
  type MilestoneId,
} from '@/services/progressService';
import type { Card } from '@/services/gitaContent';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { Diya } from './GitaIcons';
import { CardAlbum } from './SandeshCard';

export function MyJourney({ titles, cards }: { titles: string[]; cards: Card[] }) {
  const { t, path } = useGitaLocale();
  const progress = useProgress();
  const days = useLastDays(28);
  const [confirming, setConfirming] = useState(false);
  const today = dayKey();

  const stats = [
    { label: t('journey.lamps'), value: currentRun(progress.days), icon: <Diya /> },
    { label: t('journey.verses'), value: Object.keys(progress.read).length, icon: <ScrollText /> },
    { label: t('journey.cards'), value: Object.keys(progress.cards).length, icon: <Layers /> },
    { label: t('journey.chapters'), value: chaptersDone(progress), icon: <Library /> },
  ];

  return (
    <main id="main-content" className="journey">
      <section className="landing-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="landing-stats__item">
            <div className="landing-stats__icon">{stat.icon}</div>
            <div className="landing-stats__num">{stat.value}</div>
            <div className="landing-stats__label">{stat.label}</div>
          </div>
        ))}
      </section>

      <section className="sandesh-section">
        <div className="sandesh-section__head"><h2>{t('journey.lampsTitle')}</h2></div>
        <p className="sandesh-section__lead">{t('journey.lampsLead')} {t('practice.rule')}</p>
        <div className="journey-lamps">
          {days.map((day) => {
            const key = dayKey(day);
            const lit = progress.days.includes(key);
            return (
              <span key={key} className={`lamp ${lit ? 'lamp--lit' : ''} ${key === today ? 'lamp--today' : ''}`}>
                <Diya size={28} lit={lit} />
                {day.getDate()}
              </span>
            );
          })}
        </div>
      </section>

      <section className="landing-all journey-chapters">
        <h2>{t('journey.path')}</h2>
        <div className="landing-all__grid">
          {CHAPTER_TOTALS.map((total, i) => {
            const read = chapterRead(progress, i + 1);
            return (
              <Link key={i} href={path(`/chapter/${i + 1}`)} className="landing-all__cell">
                <span className="landing-all__num">{read >= total ? <Check size={28} aria-hidden="true" /> : i + 1}</span>
                <h4>{titles[i]}</h4>
                <p>{t('progress.of', { read, total })}</p>
                <span className="reading-progress__bar"><span style={{ transform: `scaleX(${read / total})` }} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="sandesh-section">
        <div className="sandesh-section__head"><h2>{t('journey.milestones')}</h2></div>
        <ul className="journey-milestones">
          {milestones(progress).map((m) => (
            <li key={m.id} className={m.done ? 'journey-milestones__item journey-milestones__item--done' : 'journey-milestones__item'}>
              <Diya size={28} lit={m.done} />
              <span><strong>{t(`milestones.${m.id}.name`)}</strong>{t(`milestones.${m.id}.how`)}</span>
              <span className="journey-milestones__count">{m.done ? <Check size={20} /> : `${m.value}/${m.goal}`}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="sandesh-section">
        <div className="sandesh-section__head">
          <h2>{t('cards.found')}</h2>
          <span>{t('cards.count', { count: Object.keys(progress.cards).length })}</span>
        </div>
        <CardAlbum cards={cards} />
      </section>

      <section className="sandesh-section journey-reset">
        <p>{t(savingWorks() ? 'journey.stored' : 'journey.storedOff')}</p>
        {confirming ? (
          <div className="journey-reset__confirm" role="alertdialog" aria-label={t('journey.reset')}>
            <p>{t('journey.resetAsk')}</p>
            <button className="btn btn--secondary" autoFocus onClick={() => setConfirming(false)}>{t('journey.cancel')}</button>
            <button
              className="btn btn--muted"
              onClick={() => {
                resetProgress();
                setConfirming(false);
              }}
            >
              {t('journey.resetYes')}
            </button>
          </div>
        ) : (
          <button className="ask-talk__text-button" onClick={() => setConfirming(true)}>{t('journey.reset')}</button>
        )}
      </section>
    </main>
  );
}

/** Quiet notice when a milestone is reached. Mounted once, in the layout. */
export function MilestoneNotice() {
  const { t, path } = useGitaLocale();
  const [reached, setReached] = useState<MilestoneId | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const stop = onMilestone((id) => {
      setReached(id);
      clearTimeout(timer);
      timer = setTimeout(() => setReached(null), 5000);
    });
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="milestone-notice" role="status">
      {reached && (
        <Link href={path('/my-journey')} onClick={() => setReached(null)}>
          <Diya size={28} />
          <span>{t('journey.reached')}<strong>{t(`milestones.${reached}.name`)}</strong></span>
        </Link>
      )}
    </div>
  );
}
