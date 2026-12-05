import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Zap } from 'lucide-react';

export function LivingHourglass() {
  const [pulseCount, setPulseCount] = useState(0);
  const reduced = useReducedMotion();

  const triggerPulse = () => {
    setPulseCount((prev) => prev + 1);
  };

  return (
    <div className="relative flex h-full min-h-[360px] flex-col justify-between border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-6 sm:p-8 overflow-hidden">
      <div className="zh-grid-dark pointer-events-none absolute inset-0 opacity-70" />

      <div className="relative z-10 flex items-center justify-between border-b border-[var(--zh-hairline)] pb-4 font-mono text-xs text-[var(--zh-text-muted)]">
        <span>ZERO HOUR CHRONOMETER</span>
        <span className="text-[var(--zh-accent-bright)] tabular-nums">
          {pulseCount > 0 ? `PULSE #${String(pulseCount).padStart(2, '0')}` : 'STANDBY'}
        </span>
      </div>

      {/* Interactive Living Hourglass Stage */}
      <div className="relative z-10 my-6 flex flex-1 flex-col items-center justify-center">
        <button
          type="button"
          onClick={triggerPulse}
          aria-label="Pulse energy through the Zero Hour hourglass"
          className="group relative flex h-56 w-56 items-center justify-center border border-[var(--zh-hairline)] bg-[var(--zh-bg)]/85 transition-colors hover:border-[var(--zh-accent-bright)] focus-visible:outline-2"
        >
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 opacity-70 transition-opacity group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle at center, rgba(126, 58, 242, 0.28) 0%, rgba(192, 132, 252, 0.08) 45%, transparent 72%)',
            }}
          />

          {/* Shockwave Ring on Pulse */}
          {pulseCount > 0 && !reduced && (
            <motion.div
              key={pulseCount}
              aria-hidden="true"
              initial={{ scale: 0.35, opacity: 0.95 }}
              animate={{ scale: 1.35, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-36 w-36 border-2 border-[var(--zh-accent-bright)]"
            />
          )}

          {/* Hourglass SVG with Flowing Sand Particles */}
          <svg
            viewBox="0 0 120 140"
            className="relative z-10 h-44 w-36 text-[var(--zh-text)]"
            aria-hidden="true"
          >
            {/* Frame Caps */}
            <rect x="22" y="10" width="76" height="6" fill="currentColor" />
            <rect x="22" y="124" width="76" height="6" fill="currentColor" />

            {/* Side Pillars */}
            <line x1="28" y1="16" x2="28" y2="124" stroke="var(--zh-hairline)" strokeWidth="1.5" />
            <line x1="92" y1="16" x2="92" y2="124" stroke="var(--zh-hairline)" strokeWidth="1.5" />

            {/* Upper & Lower Chambers */}
            <path
              d="M32 16 H88 L64 66 L60 70 L56 66 L32 16 Z"
              fill="rgba(126, 58, 242, 0.08)"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M32 124 H88 L64 74 L60 70 L56 74 L32 124 Z"
              fill="rgba(126, 58, 242, 0.14)"
              stroke="currentColor"
              strokeWidth="2"
            />

            {/* Upper Sand */}
            <polygon points="41,28 79,28 60,63" fill="var(--zh-accent-bright)" opacity="0.88" />
            {/* Lower Sand */}
            <polygon points="39,120 81,120 60,90" fill="var(--zh-accent)" />

            {/* Falling Sand Particles */}
            {!reduced && (
              <g>
                <rect x="59" y="68" width="2" height="4" fill="#FFFFFF" className="zh-sand-particle" />
                <rect
                  x="59"
                  y="68"
                  width="2"
                  height="3"
                  fill="var(--zh-accent-bright)"
                  className="zh-sand-particle"
                  style={{ animationDelay: '0.6s' }}
                />
                <rect
                  x="59"
                  y="68"
                  width="2"
                  height="3"
                  fill="#FFFFFF"
                  className="zh-sand-particle"
                  style={{ animationDelay: '1.2s' }}
                />
              </g>
            )}
          </svg>
        </button>

        <button
          type="button"
          onClick={triggerPulse}
          className="mt-5 inline-flex items-center gap-2 border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-4 py-2 font-mono text-xs font-medium text-[var(--zh-text)] transition-colors hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-accent-bright)]"
        >
          <Zap className="h-3.5 w-3.5 text-[var(--zh-accent-bright)]" aria-hidden="true" />
          <span>Click to Pulse Energy</span>
        </button>
      </div>

      {/* Bottom Spec Strip */}
      <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-[var(--zh-hairline)] pt-4 text-xs">
        <div>
          <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">CAPACITY</p>
          <p className="mt-0.5 font-display font-semibold text-[var(--zh-text)] tabular-nums">500 Max</p>
        </div>
        <div>
          <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">FINALISTS</p>
          <p className="mt-0.5 font-display font-semibold text-[var(--zh-text)] tabular-nums">20 Teams</p>
        </div>
        <div>
          <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">ELIGIBILITY</p>
          <p className="mt-0.5 font-display font-semibold text-[var(--zh-text)]">Women Only</p>
        </div>
      </div>
    </div>
  );
}
