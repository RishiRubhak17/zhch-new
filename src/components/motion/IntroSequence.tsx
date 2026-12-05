import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EVENT_SHORT } from '@/src/config';
import { HourglassMark } from '@/src/components/brand/HourglassLogo';

const STORAGE_KEY = 'zh_intro_2027_seen';

/**
 * Once-per-session editorial intro curtain for Zero Hour Hackathon 2027.
 * Automatically bypassed when prefers-reduced-motion is enabled or on portal routes.
 */
export function IntroSequence({ disableOnRoute }: { disableOnRoute?: boolean }) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (disableOnRoute) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') return;
    } catch {
      return;
    }

    setActive(true);
    const timer = window.setTimeout(() => {
      dismiss();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [disableOnRoute]);

  const dismiss = () => {
    setActive(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${EVENT_SHORT} 2027 introduction`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.28, ease: [0.7, 0, 0.3, 1] } }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[var(--zh-bg)] px-6 text-[var(--zh-text)]"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <HourglassMark className="mb-6 h-14 w-14 text-[var(--zh-text)]" />
            <p className="font-mono text-xs tracking-[0.22em] text-[var(--zh-accent-bright)]">
              INITIALIZING {EVENT_SHORT} 2027
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[var(--zh-text)] sm:text-5xl">
              ZERO HOUR <span className="text-[var(--zh-accent-bright)]">2027</span>
            </h2>
            <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-[var(--zh-text-muted)]">
              08 JANUARY 2027 · 9:30 AM – 4:00 PM IST
            </p>
            <div className="mt-6 h-[2px] w-44 overflow-hidden bg-[var(--zh-hairline)]">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full bg-[var(--zh-accent-bright)]"
              />
            </div>
          </motion.div>

          <button
            type="button"
            onClick={dismiss}
            className="mt-10 border border-[var(--zh-hairline)] px-5 py-2.5 text-xs font-medium text-[var(--zh-text-muted)] transition-colors hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-text)]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
