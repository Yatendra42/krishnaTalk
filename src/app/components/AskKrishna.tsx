'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Phone, SendHorizontal, X } from 'lucide-react';
import { answerQuestion, questionLang, type Answer } from '@/services/askKrishnaService';
import { loadTopics, speakerOf, type Lang } from '@/services/gitaContent';
import { recordAsk } from '@/services/progressService';
import { useGitaLocale } from '@/hooks/useGitaLocale';
import { PeacockFeather } from './GitaIcons';

/** Kept in memory only: the talk survives a page change but never a reload. */
type Turn = { id: number; question: string; lang: Lang; answer?: Answer; failed?: boolean };
type Talk = { open: boolean; care: boolean; turns: Turn[]; draft: string };

let talk: Talk = { open: false, care: false, turns: [], draft: '' };
let nextId = 1;
const listeners = new Set<() => void>();
const setTalk = (change: Partial<Talk>) => {
  talk = { ...talk, ...change };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const useTalk = () => useSyncExternalStore(subscribe, () => talk, () => talk);

export const openAskKrishna = () => setTalk({ open: true });
const isWaiting = (t: Turn) => !t.answer && !t.failed;

async function ask(text: string, pageLang: Lang) {
  const question = text.trim();
  if (!question || talk.turns.some(isWaiting)) return;
  // A question written in another script gets its answer in that language.
  const lang = questionLang(question, pageLang);
  const id = nextId++;
  setTalk({ turns: [...talk.turns, { id, question, lang }], draft: '' });
  const finish = (part: Partial<Turn>) =>
    setTalk({ turns: talk.turns.map((t) => (t.id === id ? { ...t, ...part } : t)) });
  try {
    const [answer] = await Promise.all([
      answerQuestion(question, lang, { careActive: talk.care }),
      new Promise((resolve) => setTimeout(resolve, 500)),
    ]);
    if (answer.kind === 'care') setTalk({ care: true });
    if (answer.kind === 'verses') recordAsk();
    finish({ answer });
  } catch {
    finish({ failed: true });
  }
}

function CallLink({ number, label, note, plain }: { number: string; label: string; note?: string; plain?: boolean }) {
  return (
    <a className={`ask-care__call ${plain ? 'ask-care__call--plain' : ''}`} href={`tel:${number}`}>
      <Phone size={20} aria-hidden="true" />
      <span>
        {label}
        {note && <small>{note}</small>}
      </span>
    </a>
  );
}

type CallInfo = { number: string; label: string; note?: string };

/** Texts of any language: a page carries only its own, the others load when a question needs them. */
function useWords(lang: Lang) {
  const { t, i18n, lang: pageLang } = useGitaLocale();
  const [, setReady] = useState(false);
  const has = lang === pageLang || i18n.hasResourceBundle(lang, 'translation');

  useEffect(() => {
    if (has) return;
    let active = true;
    import(`../../locales/${lang}/translation.json`).then(
      (words) => {
        i18n.addResourceBundle(lang, 'translation', words.default);
        if (active) setReady(true);
      },
      () => {}, // offline: the words of the page stay
    );
    return () => {
      active = false;
    };
  }, [has, i18n, lang]);

  return (key: string, values?: Record<string, unknown>) => t(key, { ...values, lng: has ? lang : pageLang });
}

/** Phone numbers differ by language, because the reader's country does. */
function Calls({ items }: { items: CallInfo[] }) {
  return items.map((call, i) => <CallLink key={call.number} {...call} plain={i > 0} />);
}

function Reply({ turn, isLast }: { turn: Turn; isLast: boolean }) {
  const { verseHref } = useGitaLocale();
  const { answer, lang } = turn;
  // The answer keeps the language of its own question.
  const t = useWords(lang);
  const calls = (key: string) => t(key, { returnObjects: true }) as unknown as CallInfo[];
  const verseName = (id: string) => t('verse.ref', { chapter: id.split('.')[0], verse: id.split('.')[1] });

  if (turn.failed) return <p>{t('ask.failed')}</p>;
  if (!answer) return <p className="ask-talk__waiting" role="status">{t('ask.thinking')}</p>;

  if (answer.kind === 'care') {
    const crisis = answer.care === 'crisis';
    return (
      <div className="ask-care">
        <p><strong>{t(crisis ? 'care.crisis1' : 'care.danger1')}</strong></p>
        <p>{t(crisis ? 'care.crisis2' : 'care.danger2')}</p>
        <Calls items={calls(crisis ? 'care.crisisCalls' : 'care.dangerCalls')} />
        {crisis && <p>{t('care.elsewhere')}</p>}
      </div>
    );
  }

  if (answer.kind === 'stay') {
    return (
      <div className="ask-care">
        <p>{t('ask.stay')}</p>
        <Calls items={calls('care.crisisCalls')} />
        <p>{t('care.elsewhere')}</p>
        {isLast && (
          <button className="ask-talk__text-button" onClick={() => setTalk({ care: false, turns: [] })}>{t('ask.back')}</button>
        )}
      </div>
    );
  }

  if (answer.kind === 'verses') {
    return (
      <>
        <p>{answer.reply ?? t(answer.verses.length === 1 ? 'ask.thisVerse' : 'ask.nearest')}</p>
        {answer.verses.map((v) => (
          <blockquote key={v.id} className="ask-verse">
            <p>{v.text}</p>
            <footer>
              <Link href={verseHref(v.id)} onClick={() => setTalk({ open: false })}>
                {verseName(v.id)} <ChevronRight size={16} aria-hidden="true" />
              </Link>
              <cite>{t(`ask.says.${speakerOf(v.id)}`)}</cite>
            </footer>
          </blockquote>
        ))}
        {answer.step && (
          <p className="ask-talk__step"><strong>{t('ask.tryNow')}</strong> {answer.step}</p>
        )}
        {isLast && <Suggestions lang={lang} items={answer.next} />}
      </>
    );
  }

  return (
    <>
      <p>{t({ about: 'ask.about', hello: 'ask.greet', thanks: 'ask.thanks', none: 'ask.none' }[answer.kind])}</p>
      {isLast && <Suggestions lang={lang} items={answer.next} />}
    </>
  );
}

function Suggestions({ items, lang }: { items: string[]; lang: Lang }) {
  if (!items.length) return null;
  return (
    <ul className="ask-suggestions">
      {items.map((item) => (
        <li key={item}><button onClick={() => ask(item, lang)}>{item}</button></li>
      ))}
    </ul>
  );
}

/** The conversation, used by the panel and by the full page. */
function AskKrishnaTalk({ autoFocus = false }: { autoFocus?: boolean }) {
  const { t, lang } = useGitaLocale();
  const { turns, draft } = useTalk();
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const waiting = turns.some(isWaiting);
  const [starters, setStarters] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    loadTopics(lang).then(
      (topics) => active && setStarters(topics.flatMap((x) => x.starter ?? [])),
      () => {},
    );
    return () => {
      active = false;
    };
  }, [lang]);

  useEffect(() => {
    // Keep what was typed while the page was still loading.
    const typed = input.current?.value;
    if (typed && !talk.draft) setTalk({ draft: typed });
  }, []);

  useEffect(() => {
    if (autoFocus && window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  // Bring the newest question to the top, so a long answer is read from its start.
  useEffect(() => {
    const box = log.current;
    const last = box?.querySelector<HTMLElement>('.ask-talk__turn:last-child');
    if (!box || !last) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: last.offsetTop + 1, behavior: calm ? 'auto' : 'smooth' });
  }, [turns.length, waiting]);

  return (
    <div className="ask-talk">
      <div className="ask-talk__log" ref={log} role="log" aria-live="polite" data-lenis-prevent>
        <div className="ask-talk__intro">
          <p className="ask-talk__hello">{t('ask.hello')}</p>
          {!turns.length && <Suggestions lang={lang} items={starters} />}
          <p className="ask-talk__note">{t('ask.note')}</p>
        </div>
        {turns.map((turn, i) => (
          <article className="ask-talk__turn" key={turn.id} lang={turn.lang}>
            <h3 className="ask-talk__question"><small>{t('ask.you')}</small>{turn.question}</h3>
            <div className="ask-talk__answer"><Reply turn={turn} isLast={i === turns.length - 1} /></div>
          </article>
        ))}
      </div>

      <form
        className="ask-talk__form"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft, lang);
        }}
      >
        <textarea
          ref={input}
          rows={1}
          value={draft}
          maxLength={500}
          placeholder={t('ask.placeholder')}
          aria-label={t('ask.placeholder')}
          onChange={(e) => setTalk({ draft: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              ask(draft, lang);
            }
          }}
        />
        <button type="submit" disabled={waiting || !draft.trim()} aria-label={t('ask.send')}>
          <SendHorizontal size={20} />
        </button>
        <p>{t('ask.privacy')}</p>
      </form>
    </div>
  );
}

/** Button on every page and the panel it opens. Mounted once, in the layout. */
export function AskKrishnaLauncher() {
  const { t } = useGitaLocale();
  const { open } = useTalk();
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const [scrolled, setScrolled] = useState(false);

  // On phones only the feather stays while reading, and beside the chapters button.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 160);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus({ preventScroll: true });
    wasOpen.current = open;
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => e.key === 'Escape' && setTalk({ open: false });
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  if (pathname.endsWith('/ask-krishna')) return null;

  if (!open) {
    // The cards fill this page to the edges, so its button sits below them instead.
    if (pathname.endsWith('/krishna-sandesh')) return null;
    return (
      <button ref={button} className={`ask-toggle ${scrolled || pathname.includes('/chapter/') ? 'ask-toggle--compact' : ''}`} onClick={openAskKrishna}>
        <PeacockFeather size={20} />
        <span>{t('ask.title')}</span>
      </button>
    );
  }

  return (
    <section className="ask-panel" role="dialog" aria-label={t('ask.title')}>
      <header className="ask-panel__header">
        <h2>{t('ask.title')}</h2>
        <span className="ask-panel__tag">{t('ask.demo')}</span>
        <button className="ask-panel__close" onClick={() => setTalk({ open: false })} aria-label={t('ask.close')}>
          <X width={24} height={24} />
        </button>
      </header>
      <AskKrishnaTalk autoFocus />
    </section>
  );
}

/** Full page: the talk beside a list of what others ask. */
export function AskKrishnaPage({ topics }: { topics: { id: string; label: string }[] }) {
  const { t, lang } = useGitaLocale();
  return (
    <div className="content-layout ask-page">
      <div className="content-primary">
        <AskKrishnaTalk autoFocus />
      </div>
      <aside className="ask-page__topics">
        <h2>{t('ask.topics')}</h2>
        <ul data-lenis-prevent>
          {topics.map((topic) => (
            <li key={topic.id}>
              <button
                onClick={() => {
                  ask(topic.label, lang);
                  document.querySelector('.ask-page .ask-talk')?.scrollIntoView({ block: 'nearest' });
                }}
              >
                {topic.label}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
