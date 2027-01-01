const CARD_BLUEPRINTS = [
  {
    index: '01',
    label: 'Topic Name',
    detail: 'A sharp, non-repeating idea from tech, science, history, psychology, or design.',
  },
  {
    index: '02',
    label: 'Video Hook',
    detail: 'One opening sentence built to hold attention in the first three seconds.',
  },
  {
    index: '03',
    label: 'Simply Explained',
    detail: 'Three short, spoken-ready bullet points with zero unnecessary jargon.',
  },
  {
    index: '04',
    label: 'Real-World Analogy',
    detail: 'An everyday comparison that makes the concept click right away.',
  },
] as const;

export function EmptyState() {
  return (
    <div
      className="flex flex-col gap-3.5 sm:gap-4"
      aria-label="Preview of the four topic cards"
    >
      {CARD_BLUEPRINTS.map((card) => (
        <div
          key={card.index}
          className="rounded-2xl border border-dashed border-white/[0.1] bg-[#111113]/60 p-6 sm:p-7"
        >
          <p className="mb-2 font-mono text-[13px] font-medium text-[#8B8B94]">
            <span className="text-[#E5A93C]">{card.index}.</span> {card.label}
          </p>
          <p className="text-[15px] leading-[1.55] text-[#8B8B94]">
            {card.detail}
          </p>
        </div>
      ))}
    </div>
  );
}
