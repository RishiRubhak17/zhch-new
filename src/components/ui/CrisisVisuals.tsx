/**
 * Distinct geometric architectural glyph for each Zero Hour Hackathon 2027 theme,
 * plus institutional crest for Sri Vijay Vidyalaya College of Arts and Science.
 */
export function ThemeSchematic({ themeId }: { themeId: string }) {
  switch (themeId) {
    case 'fintech':
      return (
        <svg viewBox="0 0 120 80" className="h-20 w-28" aria-hidden="true">
          <rect x="8" y="48" width="18" height="24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <rect x="34" y="34" width="18" height="38" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          <rect x="60" y="20" width="18" height="52" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <rect x="86" y="10" width="22" height="62" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.5" />
          <path d="M 8 38 L 43 24 L 69 28 L 97 10" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.4" />
        </svg>
      );
    case 'cybersecurity':
      return (
        <svg viewBox="0 0 120 80" className="h-20 w-28" aria-hidden="true">
          <polygon points="60,6 102,22 102,48 60,74 18,48 18,22" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
          <polygon points="60,16 90,28 90,46 60,64 30,46 30,28" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <rect x="52" y="32" width="16" height="16" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.5" />
          <line x1="60" y1="6" x2="60" y2="32" stroke="var(--zh-accent-bright)" strokeWidth="1" />
        </svg>
      );
    case 'edutech':
      return (
        <svg viewBox="0 0 120 80" className="h-20 w-28" aria-hidden="true">
          <rect x="14" y="14" width="92" height="52" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
          <line x1="60" y1="14" x2="60" y2="66" stroke="currentColor" strokeWidth="1.2" />
          <line x1="24" y1="30" x2="50" y2="30" stroke="currentColor" strokeWidth="1.2" />
          <line x1="24" y1="42" x2="46" y2="42" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
          <circle cx="83" cy="40" r="12" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.5" />
          <circle cx="83" cy="40" r="3" fill="var(--zh-accent-bright)" />
        </svg>
      );
    case 'healthtech':
      return (
        <svg viewBox="0 0 120 80" className="h-20 w-28" aria-hidden="true">
          <line x1="6" y1="40" x2="114" y2="40" stroke="currentColor" strokeWidth="1" opacity="0.25" />
          <path d="M 8 40 L 34 40 L 44 16 L 56 64 L 68 28 L 78 40 L 112 40" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.6" />
          <rect x="44" y="10" width="32" height="60" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 80" className="h-20 w-28" aria-hidden="true">
          <line x1="12" y1="68" x2="108" y2="68" stroke="currentColor" strokeWidth="1.2" />
          <path d="M 60 68 L 60 20" stroke="currentColor" strokeWidth="1.4" />
          <path d="M 60 48 C 42 48 34 36 34 22 C 48 22 60 32 60 48 Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M 60 40 C 78 40 86 28 86 14 C 72 14 60 24 60 40 Z" fill="none" stroke="var(--zh-accent-bright)" strokeWidth="1.5" />
          <circle cx="60" cy="14" r="3" fill="var(--zh-accent-bright)" />
        </svg>
      );
  }
}

export function SriVijayCrest({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" fill="#00164E" stroke="#8FA7FE" strokeWidth="1.5" />
      <path d="M10 14H38V26C38 33.5 24 39 24 39C24 39 10 33.5 10 26V14Z" fill="none" stroke="#DCA131" strokeWidth="1.6" />
      <path d="M17 20L24 31L31 20" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="square" />
      <circle cx="24" cy="17" r="2" fill="#DCA131" />
    </svg>
  );
}
