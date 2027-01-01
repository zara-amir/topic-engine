import { TOTAL_DAYS, type TopicEntry } from '../types/topic';

interface TopicCardsProps {
  entry: TopicEntry;
}

export function TopicCards({ entry }: TopicCardsProps) {
  return (
    <div
      className="flex flex-col gap-3.5 sm:gap-4"
      data-testid="topic-cards"
    >
      {/* Card 1: Topic Name */}
      <article
        key={`${entry.id}-title`}
        className="animate-card-rise rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8"
        style={{ animationDelay: '0ms' }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[13px] font-medium tracking-[0.01em] text-[#8B8B94]">
          <span className="font-mono tabular-nums text-[#E5A93C]">
            01. Topic Name
          </span>
          <div className="flex items-center gap-2 text-[#B4B4BC]">
            <span>{entry.category}</span>
            <span aria-hidden="true" className="text-[#52525B]">
              ·
            </span>
            <span className="font-mono tabular-nums">
              Day {entry.dayNumber} / {TOTAL_DAYS}
            </span>
          </div>
        </div>
        <h2 className="font-display text-[clamp(1.85rem,4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#F4F4F5] text-balance">
          {entry.title}
        </h2>
      </article>

      {/* Card 2: 1-Sentence Hook */}
      <article
        key={`${entry.id}-hook`}
        className="animate-card-rise rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8"
        style={{ animationDelay: '60ms' }}
      >
        <p className="mb-3 font-mono text-[13px] font-medium tracking-[0.01em] text-[#8B8B94]">
          02. Video Hook
        </p>
        <p className="font-display text-[clamp(1.25rem,2.4vw,1.55rem)] font-semibold leading-[1.4] tracking-[-0.015em] text-[#F4F4F5] text-balance">
          “{entry.hook}”
        </p>
      </article>

      {/* Card 3: 3-Bullet Explanation */}
      <article
        key={`${entry.id}-bullets`}
        className="animate-card-rise rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8"
        style={{ animationDelay: '120ms' }}
      >
        <p className="mb-4 font-mono text-[13px] font-medium tracking-[0.01em] text-[#8B8B94]">
          03. Simply Explained
        </p>
        <ol className="flex flex-col">
          {entry.bullets.map((bullet, index) => (
            <li
              key={index}
              className={`flex items-start gap-4 py-3.5 first:pt-0 last:pb-0 ${
                index > 0 ? 'border-t border-white/[0.06]' : ''
              }`}
            >
              <span
                className="mt-0.5 font-mono text-[13px] font-medium tabular-nums text-[#E5A93C] shrink-0"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <p className="text-[16px] leading-[1.6] tracking-[0.01em] text-[#E4E4E7] sm:text-[17px]">
                {bullet}
              </p>
            </li>
          ))}
        </ol>
      </article>

      {/* Card 4: Real-World Analogy */}
      <article
        key={`${entry.id}-analogy`}
        className="animate-card-rise rounded-2xl border border-[#E5A93C]/22 bg-[#141416] p-6 sm:p-8"
        style={{ animationDelay: '180ms' }}
      >
        <p className="mb-3 font-mono text-[13px] font-medium tracking-[0.01em] text-[#E5A93C]">
          04. Real-World Analogy
        </p>
        <p className="text-[16px] font-medium leading-[1.6] tracking-[0.01em] text-[#F4F4F5] sm:text-[18px]">
          {entry.analogy}
        </p>
      </article>
    </div>
  );
}
