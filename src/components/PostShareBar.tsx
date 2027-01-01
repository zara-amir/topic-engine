import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import type { SocialPlatform, TopicEntry } from '../types/topic';
import {
  formatAllPlatformsBundle,
  formatPostForPlatform,
} from '../utils/formatPost';

const PLATFORMS: readonly SocialPlatform[] = ['X', 'Threads', 'LinkedIn'];

interface PostShareBarProps {
  entry: TopicEntry;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for restricted iframe contexts.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    return succeeded;
  } catch {
    return false;
  }
}

export function PostShareBar({ entry }: PostShareBarProps) {
  const [platform, setPlatform] = useState<SocialPlatform>('X');
  const [copiedMode, setCopiedMode] = useState<'single' | 'all' | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const formattedText = formatPostForPlatform(entry, platform);

  const handleCopy = async (mode: 'single' | 'all') => {
    setCopyError(null);
    const payload =
      mode === 'single' ? formattedText : formatAllPlatformsBundle(entry);
    const ok = await copyTextToClipboard(payload);
    if (!ok) {
      setCopyError('Clipboard access is blocked. Expand Preview to copy manually.');
      setShowPreview(true);
      return;
    }
    setCopiedMode(mode);
    window.setTimeout(() => {
      setCopiedMode((current) => (current === mode ? null : current));
    }, 2200);
  };

  return (
    <section
      aria-label="Format and copy post"
      className="flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111113] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] p-1"
          role="group"
          aria-label="Select social platform"
        >
          {PLATFORMS.map((item) => {
            const isActive = platform === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setPlatform(item);
                  setCopiedMode(null);
                }}
                className={`min-h-[38px] rounded-lg px-3.5 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] ${
                  isActive
                    ? 'bg-[#222226] text-[#F4F4F5]'
                    : 'text-[#8B8B94] hover:text-[#D4D4D8]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void handleCopy('single')}
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F1F24] px-5 text-[14px] font-semibold text-[#F4F4F5] transition-colors hover:bg-[#2A2A31] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap sm:flex-initial"
        >
          {copiedMode === 'single' ? (
            <>
              <Check className="h-4 w-4 text-[#E5A93C]" aria-hidden="true" />
              <span>Copied for {platform}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#B4B4BC]" aria-hidden="true" />
              <span>Copy Post</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] pt-2.5 text-[13px]">
        <button
          type="button"
          aria-expanded={showPreview}
          onClick={() => setShowPreview((prev) => !prev)}
          className="inline-flex min-h-[32px] items-center gap-1.5 font-medium text-[#8B8B94] transition-colors hover:text-[#E4E4E7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap"
        >
          <span>{showPreview ? 'Hide preview' : 'Preview post'}</span>
          {showPreview ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => void handleCopy('all')}
          className="inline-flex min-h-[32px] items-center gap-1.5 font-medium text-[#8B8B94] transition-colors hover:text-[#E5A93C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5A93C] whitespace-nowrap"
        >
          {copiedMode === 'all' ? 'Copied all 3' : 'Copy all 3 formats'}
        </button>
      </div>

      {copyError && (
        <p role="alert" className="text-[13px] text-[#F5A524]">
          {copyError}
        </p>
      )}

      {showPreview && (
        <pre className="mt-1 whitespace-pre-wrap rounded-xl bg-[#09090B] p-4 font-sans text-[14px] leading-[1.6] text-[#D4D4D8] select-text">
          {formattedText}
        </pre>
      )}
    </section>
  );
}
