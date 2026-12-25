'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Bookmark, Check, Share2, X } from 'lucide-react';
import { cards, chapterImage, chapterOf, loadVerses, PATHS, type Card } from '@/services/gitaContent';
import { toggleSaved, useProgress } from '@/services/progressService';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { PathIcon } from './GitaIcons';

/** Back of every card, with the GitaTalks book mark. */
export function CardBack() {
  return (
    <span className="sandesh-card sandesh-card--back" aria-hidden="true">
      <span className="sandesh-card__mark" />
    </span>
  );
}

/** Front of a card: the painting of its own chapter above Krishna's message. */
export function CardFace({ card }: { card: Card }) {
  const { t, lang, verseLabel } = useGitaLocale();
  return (
    <div className="sandesh-card">
      <div className="sandesh-card__image">
        <Image src={chapterImage(chapterOf(card.verse))} alt="" fill sizes="600px" unoptimized />
        <span className="sandesh-card__path">
          <PathIcon path={card.path} size={16} /> {t(`paths.${card.path}.name`)}
        </span>
      </div>
      <div className="sandesh-card__body">
        <p className="sandesh-card__sanskrit" lang="sa">{card.sanskrit}</p>
        <p className="sandesh-card__message">{card.message[lang]}</p>
        <p className="sandesh-card__ref">{verseLabel(card.verse)}</p>
      </div>
    </div>
  );
}

async function shareMessage(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (err) {
      if ((err as Error).name === 'AbortError') return 'shared';
    }
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}

/** The whole verse and one thing to do today. */
export function CardMeaning({ card }: { card: Card }) {
  const { t, lang, verseLabel } = useGitaLocale();
  const [verse, setVerse] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setVerse(null);
    loadVerses(lang).then(
      (all) => active && setVerse(all[card.verse]),
      () => active && setVerse(t('cards.noText')),
    );
    return () => {
      active = false;
    };
  }, [card, lang, t]);

  return (
    <div className="sandesh-meaning">
      <span className="sandesh-meaning__ref">{verseLabel(card.verse)}</span>
      <p className="sandesh-meaning__verse">{verse ?? '\u00a0'}</p>
      <p className="sandesh-meaning__today">
        <strong>{t('cards.today')}</strong>
        {card.practice[lang]}
      </p>
    </div>
  );
}

/** Save and share, as round buttons. */
export function CardTools({ card }: { card: Card }) {
  const { t, lang, verseLabel } = useGitaLocale();
  const { saved } = useProgress();
  const [note, setNote] = useState('');
  const isSaved = saved.includes(card.id);

  const handleShare = async () => {
    const result = await shareMessage(`${card.sanskrit}\n${card.message[lang]}\n${verseLabel(card.verse)} · GitaTalks`);
    if (result === 'shared') return;
    setNote(t(result === 'copied' ? 'cards.copied' : 'cards.copyFailed'));
    setTimeout(() => setNote(''), 2500);
  };

  const saveLabel = t(isSaved ? 'cards.unsave' : 'cards.save');
  return (
    <div className="sandesh-tools">
      <button className="sandesh-tools__button" onClick={() => toggleSaved(card.id)} aria-label={saveLabel} title={saveLabel} aria-pressed={isSaved}>
        <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
      <button className="sandesh-tools__button" onClick={handleShare} aria-label={t('cards.share')} title={t('cards.share')}>
        {note === t('cards.copied') && note ? <Check size={20} /> : <Share2 size={20} />}
      </button>
      <span className="sandesh-tools__note" role="status">{note}</span>
    </div>
  );
}

/** All 52 cards in four rows of 13. Received ones show their painting and open again. */
export function CardAlbum() {
  const { t, lang } = useGitaLocale();
  const progress = useProgress();
  const [open, setOpen] = useState<Card | null>(null);

  return (
    <div className="sandesh-album">
      {PATHS.map((path) => {
        const row = cards.filter((c) => c.path === path);
        const received = row.filter((c) => progress.cards[c.id]).length;
        return (
          <section key={path} className="sandesh-album__row" aria-label={t(`paths.${path}.name`)}>
            <div className="sandesh-album__head">
              <PathIcon path={path} size={20} />
              <h3>{t(`paths.${path}.name`)}</h3>
              <p>{t(`paths.${path}.about`)}</p>
              <span>{received}/{row.length}</span>
            </div>
            <div className="sandesh-album__cards">
              {row.map((card) =>
                progress.cards[card.id] ? (
                  <button
                    key={card.id}
                    className="sandesh-album__card sandesh-album__card--open"
                    onClick={() => setOpen(card)}
                    aria-label={card.message[lang]}
                    title={card.message[lang]}
                  >
                    <Image src={chapterImage(chapterOf(card.verse))} alt="" fill sizes="240px" unoptimized />
                    <span>{card.verse}</span>
                    {progress.saved.includes(card.id) && <Bookmark size={14} fill="currentColor" />}
                  </button>
                ) : (
                  <span key={card.id} className="sandesh-album__card" title={t('cards.notYet')}>
                    <span>{card.number}</span>
                  </span>
                ),
              )}
            </div>
          </section>
        );
      })}
      {open && <CardDialog card={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function CardDialog({ card, onClose }: { card: Card; onClose: () => void }) {
  const { t, verseHref } = useGitaLocale();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="sandesh-dialog"
      aria-label={t('cards.yours')}
      data-lenis-prevent
      onClose={(e) => !e.currentTarget.open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="sandesh-dialog__content">
        <button className="sandesh-dialog__close" onClick={onClose} aria-label={t('cards.close')}>
          <X width={24} height={24} />
        </button>
        <CardFace card={card} />
        <div className="sandesh-dialog__side">
          <CardMeaning card={card} />
          <div className="sandesh-dialog__actions">
            <Link href={verseHref(card.verse)} className="btn btn--secondary" onClick={onClose}>{t('cards.readVerse')}</Link>
            <CardTools card={card} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
