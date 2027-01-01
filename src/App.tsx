import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Header, type ActiveTab } from './components/Header';
import { TopicCards } from './components/TopicCards';
import { TopicCardsSkeleton } from './components/TopicCardsSkeleton';
import { PostShareBar } from './components/PostShareBar';
import { EmptyState } from './components/EmptyState';
import { HistoryView } from './components/HistoryView';
import { ErrorBanner } from './components/ErrorBanner';
import {
  TOPIC_CATEGORIES,
  TOTAL_DAYS,
  type TopicDraft,
  type TopicEntry,
} from './types/topic';
import {
  clearHistory as clearStoredHistory,
  getDisplayDayNumber,
  getNextDayNumber,
  isDuplicateTopic,
  isValidTopicCategory,
  loadHistory,
  saveHistory,
} from './utils/storage';

function createEntryId(dayNumber: number): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `day-${dayNumber}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function isValidTopicDraft(value: unknown): value is TopicDraft {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    isValidTopicCategory(candidate.category) &&
    typeof candidate.hook === 'string' &&
    candidate.hook.trim().length > 0 &&
    Array.isArray(candidate.bullets) &&
    candidate.bullets.length === 3 &&
    candidate.bullets.every(
      (bullet) => typeof bullet === 'string' && bullet.trim().length > 0,
    ) &&
    typeof candidate.analogy === 'string' &&
    candidate.analogy.trim().length > 0
  );
}

export default function App() {
  const [history, setHistory] = useState<TopicEntry[]>(() => loadHistory());
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(() => {
    const initial = loadHistory();
    return initial.length > 0 ? initial[initial.length - 1].id : null;
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedEntry =
    history.find((entry) => entry.id === selectedEntryId) ??
    (history.length > 0 ? history[history.length - 1] : null);

  const nextDayNumber = getNextDayNumber(history);
  const displayDay = getDisplayDayNumber(history, selectedEntry);
  const isChallengeComplete = history.length >= TOTAL_DAYS;
  const progressPercent = Math.min(
    100,
    Math.max(0, (history.length / TOTAL_DAYS) * 100),
  );

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const handleGenerate = useCallback(async () => {
    if (isLoading || isChallengeComplete) return;

    setActiveTab('today');
    setIsLoading(true);
    setErrorMessage(null);

    const excludeTopics = history.map((entry) => entry.title);
    const recentCategories = history.slice(-3).map((entry) => entry.category);
    const targetDay = getNextDayNumber(history);

    try {
      const response = await fetch('/api/topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          excludeTopics,
          recentCategories,
          dayNumber: targetDay,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        topic?: unknown;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          payload?.error ||
            'Could not reach the topic generator. Please try again.',
        );
      }

      if (!isValidTopicDraft(payload?.topic)) {
        throw new Error(
          'Received an incomplete topic response. Please try clicking Go again.',
        );
      }

      if (isDuplicateTopic(payload.topic.title, excludeTopics)) {
        throw new Error(
          'The generated topic matched one already in your history. Click Go to draw a fresh one.',
        );
      }

      const newEntry: TopicEntry = {
        id: createEntryId(targetDay),
        dayNumber: targetDay,
        title: payload.topic.title.trim(),
        category: payload.topic.category,
        hook: payload.topic.hook.trim(),
        bullets: [
          payload.topic.bullets[0].trim(),
          payload.topic.bullets[1].trim(),
          payload.topic.bullets[2].trim(),
        ],
        analogy: payload.topic.analogy.trim(),
        createdAt: new Date().toISOString(),
      };

      setHistory((prev) => [...prev, newEntry]);
      setSelectedEntryId(newEntry.id);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Something went wrong while generating your topic.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [history, isChallengeComplete, isLoading]);

  const handleSelectHistoryEntry = (entry: TopicEntry) => {
    setSelectedEntryId(entry.id);
    setErrorMessage(null);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    clearStoredHistory();
    setHistory([]);
    setSelectedEntryId(null);
    setErrorMessage(null);
    setActiveTab('today');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        displayDay={displayDay}
        historyCount={history.length}
      />

      <main className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-10 lg:py-12">
        {activeTab === 'history' ? (
          <HistoryView
            history={history}
            activeEntryId={selectedEntry?.id ?? null}
            onSelectEntry={handleSelectHistoryEntry}
            onClearHistory={handleClearHistory}
            onGoToToday={() => setActiveTab('today')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-14">
            {/* Control Rail */}
            <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
              <div>
                <p
                  className="font-mono text-[13px] font-medium text-[#8B8B94]"
                  aria-hidden="true"
                >
                  Daily topic studio
                </p>
                <h1
                  className="mt-2 font-display text-[clamp(2.5rem,6vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.03em] tabular-nums text-[#F4F4F5]"
                  aria-live="polite"
                >
                  Day {displayDay}
                  <span className="font-semibold text-[#52525B]">
                    {' '}
                    / {TOTAL_DAYS}
                  </span>
                </h1>

                <div
                  className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.08]"
                  role="progressbar"
                  aria-valuenow={history.length}
                  aria-valuemin={0}
                  aria-valuemax={TOTAL_DAYS}
                  aria-label="365-day progress"
                >
                  <div
                    className="h-full rounded-full bg-[#E5A93C] transition-[width] duration-300 ease-out"
                    style={{
                      width: `${progressPercent}%`,
                    }}
                  />
                </div>

                <p className="mt-4 text-[15px] leading-[1.6] text-[#B4B4BC]">
                  Press Go for a fresh, non-repeating idea ready for vertical
                  recording and social posts.
                </p>

                <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#8B8B94]">
                  {TOPIC_CATEGORIES.map((category, index) => (
                    <span key={category} className="inline-flex items-center gap-2">
                      <span>{category}</span>
                      {index < TOPIC_CATEGORIES.length - 1 && (
                        <span aria-hidden="true" className="text-[#52525B]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={isLoading || isChallengeComplete}
                  className="group inline-flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-[#F4F4F5] px-8 font-display text-[19px] font-bold tracking-[-0.015em] text-[#09090B] transition-[transform,background-color,opacity] duration-150 hover:bg-white active:scale-[0.985] disabled:bg-[#27272A] disabled:text-[#8B8B94] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        className="h-5 w-5 animate-spin text-current"
                        aria-hidden="true"
                      />
                      <span>Generating…</span>
                    </>
                  ) : isChallengeComplete ? (
                    <span>All 365 days complete</span>
                  ) : (
                    <>
                      <span>Go</span>
                      <ArrowRight
                        className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>

                {!isChallengeComplete && (
                  <p className="text-center font-mono text-[12px] tabular-nums text-[#8B8B94] lg:text-left">
                    {isLoading
                      ? `Picking a fresh topic for Day ${nextDayNumber}…`
                      : history.length === 0
                        ? 'Starts Day 1 · Saved locally in your browser'
                        : `Next click generates Day ${nextDayNumber} / ${TOTAL_DAYS} (${history.length} excluded)`}
                  </p>
                )}
              </div>

              {selectedEntry && history.length > 1 && (
                <div className="hidden items-center justify-between border-t border-white/[0.08] pt-4 text-[13px] lg:flex">
                  <span className="font-mono tabular-nums text-[#8B8B94]">
                    {history.length} saved topics
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="font-medium text-[#E4E4E7] transition-colors hover:text-[#E5A93C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C]"
                  >
                    Browse history
                  </button>
                </div>
              )}
            </aside>

            {/* 4-Card Reading Stage */}
            <section
              aria-label="Topic breakdown"
              className="flex flex-col gap-4 sm:gap-5"
            >
              {errorMessage && (
                <ErrorBanner
                  message={errorMessage}
                  onRetry={() => void handleGenerate()}
                />
              )}

              {isLoading ? (
                <TopicCardsSkeleton />
              ) : selectedEntry ? (
                <>
                  <TopicCards entry={selectedEntry} />
                  <PostShareBar entry={selectedEntry} />
                </>
              ) : (
                <EmptyState />
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
