/**
 * Cards, chapter questions and themes used by Krishna Sandesh, Ask Krishna and
 * the chapter pages. What is the same in every language (ids, verses, Sanskrit)
 * is in src/data; the words are in src/data/content/<language>.
 */
import cardsJson from '../data/cards.json';
import topicsJson from '../data/topics.json';
import speakersJson from '../data/speakers.json';

export const LANGS = ['en', 'hi', 'es', 'ru', 'bn'] as const;
export type Lang = (typeof LANGS)[number];
export const toLang = (locale: string): Lang => LANGS.find((l) => l === locale) ?? 'en';

export type PathId = 'karma' | 'bhakti' | 'jnana' | 'dhyana';
export type CardBase = { id: string; path: PathId; number: number; verse: string; sanskrit: string };
export type Card = CardBase & { message: string; practice: string };
export type QuizQuestion = { verse: string; question: string; /** the first option is the right one */ options: string[] };
type TopicBase = { id: string; verses: string[]; next: string[] };
type TopicText = { label: string; reply: string; step: string; starter?: string; keywords: string[]; weak: string[]; phrases: string[] };
export type Topic = TopicBase & TopicText;
export type Speaker = 'krishna' | 'arjuna' | 'sanjaya' | 'dhritarashtra';

export const PATHS: PathId[] = ['karma', 'bhakti', 'jnana', 'dhyana'];
export const cards = cardsJson as CardBase[];
const topics = topicsJson as TopicBase[];

const speakers = new Map<string, Speaker>();
(['arjuna', 'sanjaya', 'dhritarashtra'] as const).forEach((s) => speakersJson[s].forEach((id) => speakers.set(id, s)));
export const speakerOf = (verse: string): Speaker => speakers.get(verse) ?? 'krishna';

export const chapterOf = (verse: string) => Number(verse.split('.')[0]);
export const chapterImage = (chapter: number) => `/assets/images/chapter_bg_${chapter}.jpg`;

/** Runs a loader once per language; a failed load can be tried again. */
function perLang<T>(load: (lang: Lang) => Promise<T>) {
  const cache = new Map<Lang, Promise<T>>();
  return (lang: Lang): Promise<T> => {
    let p = cache.get(lang);
    if (!p) {
      p = load(lang);
      p.catch(() => cache.delete(lang));
      cache.set(lang, p);
    }
    return p;
  };
}

/** The 52 cards with their words. Pages load them on the server and pass them down. */
export const loadCards = perLang(async (lang): Promise<Card[]> => {
  const text = (await import(`../data/content/${lang}/cards.json`)).default as Record<string, { message: string; practice: string }>;
  return cards.map((c) => ({ ...c, ...text[c.id] }));
});

const loadQuiz = perLang(async (lang) => (await import(`../data/content/${lang}/quiz.json`)).default as QuizQuestion[]);
export const loadQuestions = async (chapter: number, lang: Lang) => (await loadQuiz(lang)).filter((q) => chapterOf(q.verse) === chapter);

export const loadTopics = perLang(async (lang): Promise<Topic[]> => {
  const text = (await import(`../data/content/${lang}/topics.json`)).default as Record<string, TopicText>;
  return topics.map((t) => ({ ...t, ...text[t.id] }));
});

/** Short translations of all verses in one language, fetched only when needed. */
export const loadVerses = perLang(async (lang): Promise<Record<string, string>> => {
  const r = await fetch(`/data/verses.${lang}.json`);
  if (!r.ok) throw new Error(`verses.${lang}.json: ${r.status}`);
  return r.json();
});
