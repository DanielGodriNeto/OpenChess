import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import type { HiddenStrictness, Opening, OpeningLine } from '../types/chess';

const STORAGE_KEY = 'openchess_srs_v1';
const scheduler = fsrs();

interface StoredCard {
  card: Card;
  cleanRuns: number;
  lastPlayedAt: number;
}

type SrsStore = Record<string, StoredCard>;

function loadStore(): SrsStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SrsStore;
    for (const key of Object.keys(parsed)) {
      const c = parsed[key].card;
      c.due = new Date(c.due);
      if (c.last_review) c.last_review = new Date(c.last_review);
    }
    return parsed;
  } catch {
    return {};
  }
}

function saveStore(store: SrsStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

function getOrCreateEntry(store: SrsStore, lineId: string): StoredCard {
  if (!store[lineId]) {
    store[lineId] = {
      card: createEmptyCard(new Date()),
      cleanRuns: 0,
      lastPlayedAt: 0,
    };
  }
  return store[lineId];
}

/**
 * Invisibly selects the best continuation to test next:
 * 1) Overdue lines (most urgent first),
 * 2) Unseen lines weighted by real-world frequency,
 * 3) Least recently practiced line.
 */
export function selectNextLine(opening: Opening, avoidLineId?: string): OpeningLine {
  const store = loadStore();
  const now = Date.now();

  const candidates = opening.lines.length > 1 && avoidLineId
    ? opening.lines.filter((l) => l.id !== avoidLineId)
    : opening.lines;

  const due = candidates
    .map((line) => ({ line, entry: getOrCreateEntry(store, line.id) }))
    .filter(({ entry }) => entry.lastPlayedAt > 0 && entry.card.due.getTime() <= now)
    .sort((a, b) => a.entry.card.due.getTime() - b.entry.card.due.getTime());

  if (due.length > 0) return due[0].line;

  const unseen = candidates
    .filter((line) => getOrCreateEntry(store, line.id).lastPlayedAt === 0)
    .sort((a, b) => b.frequencyWeight - a.frequencyWeight);

  if (unseen.length > 0) return unseen[0];

  const sortedByAge = candidates
    .map((line) => ({ line, last: getOrCreateEntry(store, line.id).lastPlayedAt }))
    .sort((a, b) => a.last - b.last);

  return sortedByAge[0].line;
}

/**
 * Silently updates FSRS card based on mistakes and response speed.
 */
export function recordLineOutcome(lineId: string, hadDeviation: boolean, avgMoveSec: number): void {
  const store = loadStore();
  const entry = getOrCreateEntry(store, lineId);
  const now = new Date();

  let rating: Rating;
  if (hadDeviation) {
    rating = Rating.Again;
    entry.cleanRuns = Math.max(0, entry.cleanRuns - 1);
  } else if (avgMoveSec > 9) {
    rating = Rating.Hard;
    entry.cleanRuns += 1;
  } else if (avgMoveSec < 3.5) {
    rating = Rating.Easy;
    entry.cleanRuns += 1;
  } else {
    rating = Rating.Good;
    entry.cleanRuns += 1;
  }

  const next = scheduler.repeat(entry.card, now)[rating];
  entry.card = next.card;
  entry.lastPlayedAt = now.getTime();
  saveStore(store);
}

/**
 * Hidden strictness level rises silently as the player masters a line.
 */
export function getHiddenStrictness(lineId: string): HiddenStrictness {
  const store = loadStore();
  const entry = store[lineId];
  if (!entry || entry.cleanRuns < 2) return 1;
  if (entry.cleanRuns < 5) return 2;
  return 3;
}
