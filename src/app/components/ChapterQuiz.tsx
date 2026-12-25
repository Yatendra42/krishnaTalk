'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { questions } from '@/services/gitaContent';
import { recordQuiz, useProgress } from '@/services/progressService';
import { useGitaLocale } from '@/hooks/useGitaLocale';

/** Three questions after the last verse of a chapter. */
export function ChapterQuiz({ chapter, nextTitle }: { chapter: number; nextTitle?: string }) {
  const { t, lang, path, verseHref, verseLabel } = useGitaLocale();
  const best = useProgress().quiz[chapter];
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(-1); // -1 before the start, then the question, then the result
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const list = useMemo(
    () =>
      questions
        .filter((q) => q.chapter === chapter)
        .map((q) => ({
          ...q,
          order: q.options.map((_, i) => ({ i, sort: Math.random() })).sort((a, b) => a.sort - b.sort).map((o) => o.i),
        })),
    [chapter, round],
  );
  const total = list.length;
  const question = list[at];

  const start = () => {
    setRound(round + 1);
    setAt(0);
    setPicked(null);
    setScore(0);
  };
  const pick = (option: number) => {
    setPicked(option);
    if (option === 0) setScore(score + 1);
  };
  const next = () => {
    if (at + 1 === total) recordQuiz(chapter, score);
    setAt(at + 1);
    setPicked(null);
  };

  return (
    <section className="verse-card chapter-quiz" aria-label={t('quiz.title')}>
      <div className="verse-card__header">
        <h2 className="chapter-quiz__title">{t('quiz.title')}</h2>
        {question && <span className="verse-card__meta">{t('quiz.of', { at: at + 1, total })}</span>}
      </div>

      {at === -1 && (
        <>
          <p>{t('quiz.lead')}</p>
          <button className="btn btn--secondary" onClick={start}>{t(best === undefined ? 'quiz.start' : 'quiz.again')}</button>
        </>
      )}

      {question && (
        <>
          <p className="chapter-quiz__question" id={`quiz-${chapter}`}>{question.question[lang]}</p>
          <div className="chapter-quiz__options" role="group" aria-labelledby={`quiz-${chapter}`}>
            {question.order.map((option) => {
              const state = picked === null ? '' : option === 0 ? 'chapter-quiz__option--right' : option === picked ? 'chapter-quiz__option--wrong' : '';
              return (
                <button key={option} className={`chapter-quiz__option ${state}`} disabled={picked !== null} onClick={() => pick(option)}>
                  {question.options[option][lang]}
                  {picked !== null && option === 0 && <Check size={20} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <div className="chapter-quiz__foot">
            <span role="status">{picked === null ? '' : t(picked === 0 ? 'quiz.right' : 'quiz.wrong')}</span>
            {picked !== null && (
              <>
                <Link href={verseHref(question.verse)}>{verseLabel(question.verse)}</Link>
                <button className="btn btn--secondary" autoFocus onClick={next}>{t(at + 1 === total ? 'quiz.finish' : 'quiz.next')}</button>
              </>
            )}
          </div>
        </>
      )}

      {at === total && (
        <>
          <p className="chapter-quiz__question" role="status">{score === total ? t('quiz.all') : t('quiz.some', { score, total })}</p>
          <div className="chapter-quiz__foot">
            {nextTitle && <Link href={path(`/chapter/${chapter + 1}`)} className="btn btn--secondary">{t('quiz.nextChapter')}: {nextTitle}</Link>}
            <button className="btn btn--muted" onClick={start}>{t('quiz.again')}</button>
          </div>
        </>
      )}
    </section>
  );
}
