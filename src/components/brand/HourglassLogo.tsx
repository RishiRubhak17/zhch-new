import { WORDMARK_LINE_1 } from '@/src/config';

export function HourglassMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="6" y="3" width="24" height="2.5" fill="currentColor" />
      <rect x="6" y="30.5" width="24" height="2.5" fill="currentColor" />
      <path
        d="M9 5.5H27L20.5 16.5L18 18L15.5 16.5L9 5.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="none"
      />
      <path
        d="M9 30.5H27L20.5 19.5L18 18L15.5 19.5L9 30.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        fill="none"
      />
      <polygon points="12.5,8 23.5,8 18,15.5" fill="var(--zh-accent-bright)" opacity="0.85" />
      <polygon points="13,28.5 23,28.5 18,22.5" fill="var(--zh-accent)" />
    </svg>
  );
}

export function HourglassLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <HourglassMark className={`${compact ? 'h-6 w-6' : 'h-7 w-7'} text-[var(--zh-text)]`} />
      <span
        className="h-6 w-px bg-[var(--zh-hairline)] shrink-0"
        aria-hidden="true"
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-extrabold tracking-[0.06em] text-[var(--zh-text)]">
          {WORDMARK_LINE_1}
        </span>
        <span className="mt-0.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[var(--zh-accent-bright)]">
          HACKATHON 2027
        </span>
      </span>
    </span>
  );
}
