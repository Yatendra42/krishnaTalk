'use client';

import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import { currentRun, dayKey, nextVerse, useLastDays, useProgress } from '@/services/progressService';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { openAskKrishna } from './AskKrishna';
import { Diya } from './GitaIcons';

/** Home page: three small steps for the day and the last seven lamps. */
export function TodayPractice() {
  const { t, lang, path, verseHref, verseLabel } = useGitaLocale();
  const progress = useProgress();
  const week = useLastDays(7);
  const today = dayKey();
  const run = currentRun(progress.days);
  const verse = nextVerse(progress);

  const steps = [
    { id: 'read', done: progress.daily.read === today, title: t('practice.read'), about: verseLabel(verse), go: t('practice.readGo'), href: verseHref(verse) },
    { id: 'card', done: progress.daily.card === today, title: t('practice.card'), about: t('practice.cardSub'), go: t('practice.cardGo'), href: path('/krishna-sandesh') },
    { id: 'ask', done: progress.daily.ask === today, title: t('practice.ask'), about: t('practice.askSub'), go: t('practice.askGo') },
  ];

  return (
    <section className="landing-practice">
      <h2>{t('practice.title')}</h2>
      <p className="landing-practice__sub">{t('practice.lead')}</p>

      <div className="landing-practice__panel">
        <ol className="landing-practice__steps">
          {steps.map((step, i) => {
            const content = (
              <>
                <span className="landing-practice__num">{step.done ? <Check size={24} aria-label={t('practice.done')} /> : i + 1}</span>
                <span className="landing-practice__title">{step.title}</span>
                <span className="landing-practice__about">{step.done ? t('practice.done') : step.about}</span>
                <span className="landing-practice__go">{step.go}<ChevronRight width={16} height={16} /></span>
              </>
            );
            return (
              <li key={step.id} className={step.done ? 'landing-practice__step landing-practice__step--done' : 'landing-practice__step'}>
                {step.href ? <Link href={step.href}>{content}</Link> : <button onClick={openAskKrishna}>{content}</button>}
              </li>
            );
          })}
        </ol>

        <Link href={path('/my-journey')} className="landing-practice__lamps">
          <span className="landing-practice__run">
            <strong>{run ? t('practice.run', { count: run }) : t('practice.none')}</strong>
            {t('practice.rule')}
          </span>
          <span className="landing-practice__week">
            {week.map((day) => {
              const lit = progress.days.includes(dayKey(day));
              return (
                <span key={dayKey(day)} className={lit ? 'lamp lamp--lit' : 'lamp'}>
                  <Diya size={28} lit={lit} />
                  {day.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short' })}
                </span>
              );
            })}
          </span>
        </Link>
      </div>
    </section>
  );
}
