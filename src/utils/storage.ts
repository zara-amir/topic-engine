import {
  TOPIC_CATEGORIES,
  TOTAL_DAYS,
  type TopicCategory,
  type TopicEntry,
} from '../types/topic';

export const STORAGE_KEY = 'topic_engine_365_history_v1';

export function normalizeTopicTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isDuplicateTopic(
  candidateTitle: string,
  existingTitles: readonly string[],
): boolean {
  const normalized = normalizeTopicTitle(candidateTitle);
  if (!normalized) return false;
  return existingTitles.some(
    (title) => normalizeTopicTitle(title) === normalized,
  );
}

export function isValidTopicCategory(value: unknown): value is TopicCategory {
  return (
    typeof value === 'string' &&
    (TOPIC_CATEGORIES as readonly string[]).includes(value)
  );
}

export function isValidTopicEntry(value: unknown): value is TopicEntry {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.dayNumber === 'number' &&
    Number.isInteger(candidate.dayNumber) &&
    candidate.dayNumber >= 1 &&
    candidate.dayNumber <= TOTAL_DAYS &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    isValidTopicCategory(candidate.category) &&
    typeof candidate.hook === 'string' &&
    candidate.hook.trim().length > 0 &&
    Array.isArray(candidate.bullets) &&
    candidate.bullets.length === 3 &&
    candidate.bullets.every(
      (b) => typeof b === 'string' && b.trim().length > 0,
    ) &&
    typeof candidate.analogy === 'string' &&
    candidate.analogy.trim().length > 0 &&
    typeof candidate.createdAt === 'string'
  );
}

export function getNextDayNumber(history: readonly TopicEntry[]): number {
  if (history.length === 0) return 1;
  const maxDay = history.reduce(
    (max, entry) => (entry.dayNumber > max ? entry.dayNumber : max),
    0,
  );
  return Math.min(maxDay + 1, TOTAL_DAYS);
}

export function getDisplayDayNumber(
  history: readonly TopicEntry[],
  selectedEntry: TopicEntry | null,
): number {
  if (selectedEntry) return selectedEntry.dayNumber;
  return getNextDayNumber(history);
}

export function pickBalancedCategory(
  recentCategories: readonly string[],
  randomFn: () => number = Math.random,
): TopicCategory {
  const recentWindow = recentCategories.slice(-2);
  const candidates = TOPIC_CATEGORIES.filter(
    (cat) => !recentWindow.includes(cat),
  );
  const pool = candidates.length > 0 ? candidates : TOPIC_CATEGORIES;
  const index = Math.floor(randomFn() * pool.length) % pool.length;
  return pool[index];
}

export function sortHistoryNewestFirst(
  history: readonly TopicEntry[],
): TopicEntry[] {
  return [...history].sort((a, b) => b.dayNumber - a.dayNumber);
}

export function loadHistory(storage?: Pick<Storage, 'getItem'>): TopicEntry[] {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return [];
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTopicEntry).sort((a, b) => a.dayNumber - b.dayNumber);
  } catch {
    return [];
  }
}

export function saveHistory(
  history: readonly TopicEntry[],
  storage?: Pick<Storage, 'setItem'>,
): boolean {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return false;
    store.setItem(STORAGE_KEY, JSON.stringify(history));
    return true;
  } catch {
    return false;
  }
}

export function clearHistory(storage?: Pick<Storage, 'removeItem'>): boolean {
  try {
    const store =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    if (!store) return false;
    store.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function formatEntryDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
