import { useEffect, useState } from 'react';
import { EVENT_END, EVENT_START } from '@/src/config';

interface TimeBreakdown {
  phase: 'upcoming' | 'live' | 'ended';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeBreakdown(nowMs: number): TimeBreakdown {
  const startMs = new Date(EVENT_START).getTime();
  const endMs = new Date(EVENT_END).getTime();

  if (nowMs >= endMs) {
    return { phase: 'ended', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (nowMs >= startMs) {
    const diff = Math.max(0, endMs - nowMs);
    return {
      phase: 'live',
      days: 0,
      hours: Math.floor(diff / (1000 * 60 * 60)),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  }

  const diff = Math.max(0, startMs - nowMs);
  return {
    phase: 'upcoming',
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function CountdownBar() {
  const [state, setState] = useState<TimeBreakdown>(() => computeBreakdown(Date.now()));

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(computeBreakdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label="Countdown to Zero Hour Hackathon 2027"
      className="mt-8 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--zh-hairline)] pb-3 font-mono text-[11px] tracking-[0.14em]">
        <span className="text-[var(--zh-accent-bright)]">
          T-MINUS TO ZERO HOUR // 08 JAN 2027 · 09:30 IST
        </span>
        <span
          className={`font-semibold ${
            state.phase === 'live'
              ? 'text-[#16A34A]'
              : state.phase === 'ended'
                ? 'text-[var(--zh-text-muted)]'
                : 'text-[var(--zh-text)]'
          }`}
        >
          {state.phase === 'live'
            ? 'LIVE · EVENT IN PROGRESS'
            : state.phase === 'ended'
              ? 'EVENT CONCLUDED'
              : 'COUNTDOWN ACTIVE'}
        </span>
      </div>

      {state.phase === 'ended' ? (
        <p className="mt-4 font-display text-lg font-semibold text-[var(--zh-text)]">
          Event concluded — thank you to every competing team.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-4 gap-3">
          {[
            { label: 'DAYS', value: pad(state.days) },
            { label: 'HOURS', value: pad(state.hours) },
            { label: 'MINUTES', value: pad(state.minutes) },
            { label: 'SECONDS', value: pad(state.seconds) },
          ].map((unit) => (
            <div
              key={unit.label}
              className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-3 py-2.5 text-center"
            >
              <p className="font-display text-2xl font-bold text-[var(--zh-text)] tabular-nums sm:text-3xl">
                {unit.value}
              </p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[var(--zh-text-muted)]">
                {unit.label}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
