import { motion, useReducedMotion } from 'motion/react';
import { WORDMARK_LINE_1, WORDMARK_LINE_2 } from '@/src/config';

const HERO_LETTERS = WORDMARK_LINE_1.split('');

const CRACK_PATHS = [
  'M 12 0 L 18 14 L 8 28 L 15 44',
  'M 54 4 L 46 22 L 58 34',
  'M 98 2 L 106 18 L 94 36 L 102 48',
];

export function HeroImpactTitle() {
  const reduced = useReducedMotion();

  return (
    <div className="relative mt-6">
      <h1 className="font-display font-extrabold leading-[1.02] tracking-tight">
        <span className="relative inline-flex flex-wrap items-baseline text-[clamp(2.25rem,5.5vw,4rem)] text-[var(--zh-text)]">
          {HERO_LETTERS.map((char, idx) =>
            char === ' ' ? (
              <span key={`space-${idx}`} className="inline-block w-3 sm:w-5" aria-hidden="true" />
            ) : (
              <motion.span
                key={`${char}-${idx}`}
                initial={
                  reduced
                    ? undefined
                    : { y: -42, opacity: 0, scale: 1.25 }
                }
                animate={
                  reduced
                    ? undefined
                    : { y: 0, opacity: 1, scale: 1 }
                }
                transition={{
                  duration: 0.36,
                  delay: 0.05 + idx * 0.045,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative inline-block"
              >
                {char}
                {/* Micro debris speck on impact */}
                {!reduced && (idx === 3 || idx === 6) && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0.9, y: 0, x: 0 }}
                    animate={{ opacity: 0, y: 14, x: idx === 3 ? -8 : 10 }}
                    transition={{ duration: 0.55, delay: 0.25 + idx * 0.045 }}
                    className="pointer-events-none absolute -bottom-1 left-1/2 h-1 w-1 bg-[var(--zh-accent-bright)]"
                  />
                )}
              </motion.span>
            )
          )}

          {/* Subtle Architectural Stress Crack Overlay */}
          {!reduced && (
            <svg
              viewBox="0 0 120 48"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 left-0 h-5 w-48 opacity-45"
            >
              {CRACK_PATHS.map((d, i) => (
                <motion.path
                  key={d}
                  d={d}
                  fill="none"
                  stroke="var(--zh-accent-bright)"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.85 }}
                  transition={{ duration: 0.45, delay: 0.42 + i * 0.08 }}
                />
              ))}
            </svg>
          )}
        </span>

        <span className="mt-1 block text-[clamp(2rem,4.8vw,3.75rem)] text-[var(--zh-accent-bright)]">
          {WORDMARK_LINE_2}
        </span>
      </h1>
    </div>
  );
}
