'use client';
/**
 * Reading progress
 *
 * All saved progress lives behind this module. Today it is localStorage.
 * To sync with an account later, replace load() and save() and keep the rest.
 */
import { useSyncExternalStore } from 'react';
import { cards } from './gitaContent';

/** Verses per chapter, numbered as in public/data. Chapter 13 has 35. */
export const CHAPTER_TOTALS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
export const TOTAL_VERSES = CHAPTER_TOTALS.reduce((a, b) => a + b, 0);
export const verseIds = (chapter: number): string[] =>
  Array.from({ length: CHAPTER_TOTALS[chapter - 1] }, (_, i) => `${chapter}.${i + 1}`);

const KEY = 'gitatalks.progress.v1';

export type Progress = {
  v: 1;
  /** verse id -> day it was marked read */
  read: Record<string, string>;
  /** card id -> day it was first drawn */
  cards: Record<string, string>;
  /** ids still to be drawn, already shuffled; refilled when empty */
  deck: string[];
  saved: string[];
  /** best score per chapter */
  quiz: Record<string, number>;
  /** days on which something was read or drawn, oldest first */
  days: string[];
  /** last day each daily step was done */
  daily: { read?: string; card?: string; ask?: string };
  lastCard?: string;
  lastVerse?: string;
};

const empty: Progress = { v: 1, read: {}, cards: {}, deck: [], saved: [], quiz: {}, days: [], daily: {} };

let state: Progress = empty;
let loaded = false;
let canSave = true;
const listeners = new Set<() => void>();

function load(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw);
    return p && p.v === 1 ? { ...empty, ...p, daily: { ...p.daily } } : empty;
  } catch {
    canSave = false;
    return empty;
  }
}
function save(p: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    canSave = false;
  }
}
function ensure() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  state = load();
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}
function update(fn: (p: Progress) => Progress) {
  ensure();
  const before = state;
  state = fn(state);
  save(state);
  listeners.forEach((l) => l());
  const had = new Set(milestones(before).filter((m) => m.done).map((m) => m.id));
  const fresh = milestones(state).filter((m) => m.done && !had.has(m.id));
  if (fresh.length) milestoneListeners.forEach((l) => l(fresh[fresh.length - 1].id));
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      ensure();
      listeners.add(l);
      l();
      return () => listeners.delete(l);
    },
    () => state,
    () => empty,
  );
}
export const savingWorks = () => canSave;

/** Local calendar day, never UTC. */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** The last n days, oldest first. Empty while the page is server-rendered, since the reader's date is not known there. */
export function useLastDays(n: number): Date[] {
  const today = useSyncExternalStore(
    (l) => {
      document.addEventListener('visibilitychange', l); // a tab left open past midnight
      return () => document.removeEventListener('visibilitychange', l);
    },
    () => dayKey(),
    () => '',
  );
  if (!today) return [];
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1) + i);
    return d;
  });
}
const dayNumber = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
};
const lightDay = (p: Progress): string[] => (p.days.includes(dayKey()) ? p.days : [...p.days, dayKey()]);

export function setRead(id: string, on: boolean) {
  update((p) => {
    const read = { ...p.read };
    if (!on) {
      delete read[id];
      return { ...p, read };
    }
    read[id] = dayKey();
    return { ...p, read, lastVerse: id, days: lightDay(p), daily: { ...p.daily, read: dayKey() } };
  });
}

function shuffled(ids: string[]): string[] {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffles what is left of the deck and takes the top card. No card repeats until all are seen. */
export function drawCard(): string {
  ensure();
  const known = new Set(cards.map((c) => c.id));
  let deck = state.deck.filter((id) => known.has(id));
  if (!deck.length) {
    const unseen = cards.filter((c) => !state.cards[c.id]).map((c) => c.id);
    deck = unseen.length ? unseen : [...known].filter((id) => id !== state.lastCard);
  }
  const [id, ...rest] = shuffled(deck);
  update((p) => ({
    ...p,
    deck: rest,
    lastCard: id,
    cards: p.cards[id] ? p.cards : { ...p.cards, [id]: dayKey() },
    days: lightDay(p),
    daily: { ...p.daily, card: dayKey() },
  }));
  return id;
}

export function toggleSaved(id: string) {
  update((p) => ({ ...p, saved: p.saved.includes(id) ? p.saved.filter((x) => x !== id) : [...p.saved, id] }));
}
export function recordQuiz(chapter: number, score: number) {
  update((p) => ({ ...p, quiz: { ...p.quiz, [chapter]: Math.max(p.quiz[chapter] ?? 0, score) } }));
}
export function recordAsk() {
  update((p) => ({ ...p, daily: { ...p.daily, ask: dayKey() } }));
}
export function resetProgress() {
  update(() => empty);
}

/** Lit days in a row. One missed day is forgiven, so a lapse does not wipe the row. */
export function currentRun(days: string[], today = dayKey()): number {
  let run = 0;
  let prev = dayNumber(today);
  const sorted = [...days].sort();
  for (let i = sorted.length - 1; i >= 0; i--) {
    const n = dayNumber(sorted[i]);
    if (prev - n > 2) break;
    run++;
    prev = n;
  }
  return run;
}

export const chapterRead = (p: Progress, chapter: number) => verseIds(chapter).filter((id) => p.read[id]).length;
export const chaptersDone = (p: Progress) => CHAPTER_TOTALS.filter((t, i) => chapterRead(p, i + 1) >= t).length;

/** Next unread verse after the last one read, for 'continue'. */
export function nextVerse(p: Progress): string {
  const all = CHAPTER_TOTALS.flatMap((_, i) => verseIds(i + 1));
  const from = p.lastVerse ? all.indexOf(p.lastVerse) + 1 : 0;
  return all.slice(from).find((id) => !p.read[id]) ?? all.find((id) => !p.read[id]) ?? '1.1';
}

export type MilestoneId = 'diya1' | 'diya7' | 'diya21' | 'chapter1' | 'mala' | 'path' | 'deck' | 'gita';
export type Milestone = { id: MilestoneId; value: number; goal: number; done: boolean };
export function milestones(p: Progress): Milestone[] {
  const drawn = Object.keys(p.cards);
  const perPath = new Map<string, number>();
  cards.forEach((c) => p.cards[c.id] && perPath.set(c.path, (perPath.get(c.path) ?? 0) + 1));
  const m = (id: MilestoneId, value: number, goal: number): Milestone => ({ id, value: Math.min(value, goal), goal, done: value >= goal });
  return [
    m('diya1', p.days.length, 1),
    m('diya7', p.days.length, 7),
    m('diya21', p.days.length, 21),
    m('chapter1', chaptersDone(p), 1),
    m('mala', Object.keys(p.read).length, 108),
    m('path', Math.max(0, ...perPath.values()), 13),
    m('deck', drawn.length, cards.length),
    m('gita', chaptersDone(p), 18),
  ];
}

const milestoneListeners = new Set<(id: MilestoneId) => void>();
export function onMilestone(fn: (id: MilestoneId) => void) {
  milestoneListeners.add(fn);
  return () => {
    milestoneListeners.delete(fn);
  };
}
