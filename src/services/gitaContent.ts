/**
 * Cards, questions and themes used by Krishna Sandesh, Ask Krishna and the
 * chapter questions. The text lives in src/data as { hi, en } pairs.
 */
import cardsJson from '../data/cards.json';
import quizJson from '../data/quiz.json';
import topicsJson from '../data/topics.json';
import speakersJson from '../data/speakers.json';

export type Lang = 'hi' | 'en';
export type Text = Record<Lang, string>;
export type PathId = 'karma' | 'bhakti' | 'jnana' | 'dhyana';
export type Card = { id: string; path: PathId; number: number; verse: string; sanskrit: string; message: Text; practice: Text };
export type QuizQuestion = { chapter: number; verse: string; question: Text; /** the first option is the right one */ options: Text[] };
export type Topic = {
  id: string; label: Text; keywords: string[]; weak: string[]; phrases: string[];
  verses: string[]; reply: Text; step: Text; next: string[]; starter?: Text;
};
export type Speaker = 'krishna' | 'arjuna' | 'sanjaya' | 'dhritarashtra';

export const PATHS: PathId[] = ['karma', 'bhakti', 'jnana', 'dhyana'];
export const cards = cardsJson as Card[];
export const cardById = new Map(cards.map((c) => [c.id, c]));
export const questions = quizJson as QuizQuestion[];
export const topics = topicsJson as Topic[];
export const topicById = new Map(topics.map((t) => [t.id, t]));

const speakers = new Map<string, Speaker>();
(['arjuna', 'sanjaya', 'dhritarashtra'] as const).forEach((s) => speakersJson[s].forEach((id) => speakers.set(id, s)));
export const speakerOf = (verse: string): Speaker => speakers.get(verse) ?? 'krishna';

export const chapterOf = (verse: string) => Number(verse.split('.')[0]);
export const chapterImage = (chapter: number) => `/assets/images/chapter_bg_${chapter}.jpg`;

const cache = new Map<Lang, Promise<Record<string, string>>>();
/** Short translations of all verses in one language, fetched once and only when needed. */
export function loadVerses(lang: Lang): Promise<Record<string, string>> {
  let p = cache.get(lang);
  if (!p) {
    p = fetch(`/data/verses.${lang}.json`).then((r) => {
      if (!r.ok) throw new Error(`verses.${lang}.json: ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(lang));
    cache.set(lang, p);
  }
  return p;
}
