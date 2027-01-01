import { TOTAL_DAYS } from '../types/topic';

export type ActiveTab = 'today' | 'history';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  displayDay: number;
  historyCount: number;
}

export function Header({
  activeTab,
  onTabChange,
  displayDay,
  historyCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:h-16 sm:gap-8 sm:px-8">
        <button
          type="button"
          onClick={() => onTabChange('today')}
          className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#F4F4F5] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0 sm:text-base"
        >
          365 Topic Engine
        </button>

        <nav
          aria-label="Primary"
          className="flex items-center gap-5 sm:gap-7"
        >
          <button
            type="button"
            onClick={() => onTabChange('today')}
            aria-current={activeTab === 'today' ? 'page' : undefined}
            className={`relative flex min-h-[40px] items-center text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] ${
              activeTab === 'today'
                ? 'text-[#F4F4F5]'
                : 'text-[#8B8B94] hover:text-[#D4D4D8]'
            }`}
          >
            Today
            {activeTab === 'today' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[8px] h-[1.5px] bg-[#E5A93C] sm:-bottom-[12px]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('history')}
            aria-current={activeTab === 'history' ? 'page' : undefined}
            className={`relative flex min-h-[40px] items-center gap-1.5 text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5A93C] ${
              activeTab === 'history'
                ? 'text-[#F4F4F5]'
                : 'text-[#8B8B94] hover:text-[#D4D4D8]'
            }`}
          >
            <span>History</span>
            {historyCount > 0 && (
              <span className="font-mono text-[12px] tabular-nums text-[#8B8B94]">
                ({historyCount})
              </span>
            )}
            {activeTab === 'history' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[8px] h-[1.5px] bg-[#E5A93C] sm:-bottom-[12px]"
              />
            )}
          </button>
        </nav>

        <div
          className="hidden font-mono text-[13px] font-medium tabular-nums text-[#B4B4BC] whitespace-nowrap shrink-0 sm:block"
          aria-label={`Day ${displayDay} of ${TOTAL_DAYS}`}
        >
          Day {displayDay} / {TOTAL_DAYS}
        </div>
      </div>
    </header>
  );
}
