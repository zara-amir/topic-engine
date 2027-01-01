import { useState } from 'react';
import { ChevronRight, Trash2 } from 'lucide-react';
import {
  TOPIC_CATEGORIES,
  TOTAL_DAYS,
  type TopicCategory,
  type TopicEntry,
} from '../types/topic';
import { formatEntryDate, sortHistoryNewestFirst } from '../utils/storage';

interface HistoryViewProps {
  history: TopicEntry[];
  activeEntryId: string | null;
  onSelectEntry: (entry: TopicEntry) => void;
  onClearHistory: () => void;
  onGoToToday: () => void;
}

export function HistoryView({
  history,
  activeEntryId,
  onSelectEntry,
  onClearHistory,
  onGoToToday,
}: HistoryViewProps) {
  const [filterCategory, setFilterCategory] = useState<'All' | TopicCategory>(
    'All',
  );
  const [confirmingClear, setConfirmingClear] = useState(false);

  const sorted = sortHistoryNewestFirst(history);
  const visibleEntries =
    filterCategory === 'All'
      ? sorted
      : sorted.filter((entry) => entry.category === filterCategory);

  if (history.length === 0) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col items-start rounded-2xl border border-white/[0.08] bg-[#111113] p-8 sm:p-10">
        <p className="mb-2 font-mono text-[13px] text-[#8B8B94]">
          0 of {TOTAL_DAYS} days saved
        </p>
        <h2 className="font-display mb-3 text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5]">
          No past topics yet
        </h2>
        <p className="mb-6 max-w-md text-[15px] leading-[1.6] text-[#B4B4BC]">
          Every topic you generate is stored locally in your browser so it never
          repeats across your 365-day run.
        </p>
        <button
          type="button"
          onClick={onGoToToday}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#F4F4F5] px-5 text-[14px] font-semibold text-[#09090B] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C]"
        >
          Back to Today
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 font-mono text-[13px] tabular-nums text-[#8B8B94]">
            {history.length} of {TOTAL_DAYS} days saved
          </p>
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F5] sm:text-3xl">
            Topic History
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {confirmingClear ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmingClear(false);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#7F1D1D] px-3.5 text-[13px] font-semibold text-[#FEE2E2] transition-colors hover:bg-[#991B1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap"
              >
                Confirm clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-[13px] font-medium text-[#B4B4BC] transition-colors hover:text-[#F4F4F5] whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-[#8B8B94] transition-colors hover:bg-white/[0.05] hover:text-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear history</span>
            </button>
          )}
        </div>
      </div>

      {/* Category filter segmented control */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter history by category"
      >
        {(['All', ...TOPIC_CATEGORIES] as const).map((category) => {
          const isSelected = filterCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setFilterCategory(category)}
              className={`min-h-[38px] rounded-lg px-3.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
                isSelected
                  ? 'bg-[#222226] text-[#F4F4F5]'
                  : 'bg-[#111113] text-[#8B8B94] hover:text-[#D4D4D8]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* History list */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-8 text-center">
          <p className="text-[15px] text-[#8B8B94]">
            No saved topics in {filterCategory} yet.
          </p>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]">
          {visibleEntries.map((entry, idx) => {
            const isActive = entry.id === activeEntryId;
            return (
              <li
                key={entry.id}
                className={idx > 0 ? 'border-t border-white/[0.06]' : ''}
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#E5A93C] sm:px-6 sm:py-5 ${
                    isActive ? 'bg-white/[0.04]' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                    <span className="font-mono text-[13px] font-medium tabular-nums text-[#E5A93C] shrink-0">
                      Day {entry.dayNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[16px] font-semibold tracking-[-0.01em] text-[#F4F4F5] sm:text-[17px]">
                        {entry.title}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-[#8B8B94]">
                        <span>{entry.category}</span>
                        <span aria-hidden="true" className="text-[#52525B]">
                          ·
                        </span>
                        <span className="tabular-nums">
                          {formatEntryDate(entry.createdAt)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[#71717A]"
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
