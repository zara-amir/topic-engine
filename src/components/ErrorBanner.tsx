import { AlertCircle, RotateCw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-4 rounded-2xl border border-[#F87171]/25 bg-[#1B1214] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]"
          aria-hidden="true"
        />
        <div>
          <p className="text-[14px] font-semibold text-[#FEE2E2]">
            Could not generate topic
          </p>
          <p className="mt-1 text-[14px] leading-[1.5] text-[#FCA5A5]">
            {message}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-white/[0.08] px-4 text-[13px] font-semibold text-[#F4F4F5] transition-colors hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap shrink-0"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Try again</span>
      </button>
    </div>
  );
}
