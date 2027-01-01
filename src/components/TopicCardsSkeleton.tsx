export function TopicCardsSkeleton() {
  return (
    <div
      className="flex flex-col gap-3.5 sm:gap-4"
      role="status"
      aria-live="polite"
      aria-label="Generating today's topic"
    >
      <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8">
        <div className="animate-skeleton-pulse mb-4 h-3.5 w-28 rounded bg-white/[0.08]" />
        <div className="animate-skeleton-pulse h-9 w-3/4 rounded bg-white/[0.1]" />
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8">
        <div className="animate-skeleton-pulse mb-4 h-3.5 w-24 rounded bg-white/[0.08]" />
        <div className="animate-skeleton-pulse mb-2.5 h-6 w-full rounded bg-white/[0.09]" />
        <div className="animate-skeleton-pulse h-6 w-4/5 rounded bg-white/[0.09]" />
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8">
        <div className="animate-skeleton-pulse mb-5 h-3.5 w-32 rounded bg-white/[0.08]" />
        <div className="flex flex-col gap-4">
          <div className="animate-skeleton-pulse h-5 w-11/12 rounded bg-white/[0.08]" />
          <div className="animate-skeleton-pulse h-5 w-full rounded bg-white/[0.08]" />
          <div className="animate-skeleton-pulse h-5 w-5/6 rounded bg-white/[0.08]" />
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#111113] p-6 sm:p-8">
        <div className="animate-skeleton-pulse mb-4 h-3.5 w-36 rounded bg-white/[0.08]" />
        <div className="animate-skeleton-pulse mb-2.5 h-5 w-full rounded bg-white/[0.09]" />
        <div className="animate-skeleton-pulse h-5 w-2/3 rounded bg-white/[0.09]" />
      </div>
    </div>
  );
}
