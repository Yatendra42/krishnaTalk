'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Shuffle } from 'lucide-react';
import { chapterImage, chapterOf, type Card } from '@/services/gitaContent';
import { drawCard, useProgress } from '@/services/progressService';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { openAskKrishna } from './AskKrishna';
import { PeacockFeather } from './GitaIcons';
import { CardAlbum, CardBack, CardFace, CardMeaning, CardTools } from './SandeshCard';

const FAN = 9; // cards seen on screen; the deck itself has 52
const SHUFFLE_MS = 1500;

export function KrishnaSandesh({ cards }: { cards: Card[] }) {
  const { t, verseHref } = useGitaLocale();
  const progress = useProgress();
  const [phase, setPhase] = useState<'idle' | 'shuffling' | 'open'>('idle');
  const [card, setCard] = useState<Card | null>(null);
  const [draws, setDraws] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const swipeStart = useRef<number | null>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const shuffle = () => {
    if (phase === 'shuffling') return;
    setPhase('shuffling');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setTimeout(() => {
      const id = drawCard();
      setCard(cards.find((c) => c.id === id)!);
      setDraws((n) => n + 1);
      setPhase('open');
    }, calm ? 150 : SHUFFLE_MS);
  };

  const isOpen = phase === 'open' && card;
  const received = Object.keys(progress.cards).length;

  return (
    <main id="main-content" className="sandesh">
      <section className={`hero hero--with-image sandesh-stage sandesh-stage--${phase}`}>
        <Image
          key={card?.verse ?? 'first'}
          src={chapterImage(card ? chapterOf(card.verse) : 10)}
          alt=""
          fill
          className="hero__image sandesh-stage__painting"
          priority
          unoptimized
          sizes="100vw"
        />
        <div className="hero__overlay sandesh-stage__overlay" />

        <div className="hero__container sandesh-stage__container">
          <div className="sandesh-stage__text">
            <h1 className={isOpen ? 'sandesh-stage__kicker' : 'hero__title'}>{t('cards.title')}</h1>
            {isOpen ? <CardMeaning card={card} /> : <p className="hero__subtitle">{t('cards.lead')}</p>}
            <div className="sandesh-stage__actions">
              <button className="btn btn--white btn--icon" onClick={shuffle} disabled={phase === 'shuffling'}>
                <Shuffle size={20} />
                {t(phase === 'shuffling' ? 'cards.shuffling' : isOpen ? 'cards.again' : 'cards.shuffle')}
              </button>
              {isOpen && (
                <>
                  <Link href={verseHref(card.verse)} className="btn btn--outline">{t('cards.readVerse')}</Link>
                  <CardTools card={card} />
                </>
              )}
            </div>
            <span className="visually-hidden" role="status">
              {phase === 'shuffling' ? t('cards.shuffling') : isOpen ? `${t('cards.yours')}: ${card.message}` : ''}
            </span>
          </div>

          <div
            className="sandesh-deck"
            onPointerDown={(e) => {
              swipeStart.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStart.current !== null && Math.abs(e.clientX - swipeStart.current) > 40) shuffle();
              swipeStart.current = null;
            }}
          >
            <button
              className="sandesh-deck__fan"
              onClick={shuffle}
              disabled={phase === 'shuffling'}
              aria-label={t(isOpen ? 'cards.again' : 'cards.shuffle')}
              tabIndex={-1}
            >
              {Array.from({ length: FAN }, (_, i) => (
                <span key={i} className="sandesh-deck__card" style={{ '--i': i, '--side': i % 2 ? 1 : -1 } as CSSProperties}>
                  <CardBack />
                </span>
              ))}
            </button>
            {isOpen && (
              <div key={draws} className="sandesh-deck__drawn">
                <div className="sandesh-deck__flip">
                  <CardFace card={card} />
                  <CardBack />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sandesh-section">
        <div className="sandesh-section__head">
          <h2>{t('cards.found')}</h2>
          <span>{t('cards.count', { count: received })}</span>
        </div>
        <p className="sandesh-section__lead">{t('cards.foundLead')}</p>
        <CardAlbum cards={cards} />
        <button className="btn btn--muted btn--icon sandesh-section__ask" onClick={openAskKrishna}>
          <PeacockFeather size={20} />
          {t('ask.title')}
        </button>
      </section>
    </main>
  );
}
