import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { useScheduleMilestones } from '@/src/hooks/usePublicSettings';

const EVENT_DAY_PHASES = [
  {
    index: '01',
    phase: 'Reporting, Verification & Briefing',
    timing: 'To be announced (within 9:30 AM – 4:00 PM)',
    description:
      `Verified teams check in with their official Team ID (${EVENT_CONFIG.registration.sampleTeamId}) and receive event-day operational instructions.`,
  },
  {
    index: '02',
    phase: 'On-Site Engineering Build & Live Jury Demo',
    timing: 'To be announced (within 9:30 AM – 4:00 PM)',
    description:
      'Each team receives a crisis constraint, builds or adapts a working prototype or MVP (AI permitted with disclosure), and demonstrates it live.',
  },
  {
    index: '03',
    phase: 'Selection of 20 Finalist Teams',
    timing: 'To be announced (within 9:30 AM – 4:00 PM)',
    description:
      'Jury evaluation concludes and the 20 teams advancing to the Final Round Brainstorm are announced.',
  },
  {
    index: '04',
    phase: 'Final Round Brainstorm & Closing Awards',
    timing: 'To be announced (concluding by 4:00 PM)',
    description:
      'The 20 finalists receive a new unseen crisis, complete five minutes of AI-free brainstorming, present their architectural defense, and top two teams are selected for the ASC internship.',
  },
];

export function SchedulePage() {
  usePageTitle('Schedule');
  const milestones = useScheduleMilestones();

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            EVENT SCHEDULE
          </p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            {EVENT_CONFIG.schedule.date}
          </h1>
          <p className="mt-3 font-display text-2xl font-medium text-[var(--zh-text-muted)] tabular-nums">
            {EVENT_CONFIG.schedule.timeWindow} {EVENT_CONFIG.schedule.timezone}
          </p>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
            {EVENT_CONFIG.schedule.sessionTimingsNote}
          </p>

          {/* Event-Day Overview Metrics */}
          <div className="mt-10 grid grid-cols-2 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--zh-hairline)]">
            <div className="p-5">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">EVENT DATE</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                08 January 2027
              </p>
            </div>
            <div className="p-5">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">EVENT HOURS</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                9:30 AM – 4:00 PM
              </p>
            </div>
            <div className="p-5">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">FINALISTS</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                20 teams
              </p>
            </div>
            <div className="p-5">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">BRAINSTORM CLOCK</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                5 minutes
              </p>
            </div>
          </div>

          {/* Live Milestones (Managed from Staff Portal) */}
          <div className="mt-8 grid grid-cols-1 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] md:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--zh-hairline)]">
            {milestones.map((m) => (
              <div key={m.id} className="p-6">
                <p className="font-mono text-[11px] text-[var(--zh-accent-bright)]">{m.label}</p>
                <p className="mt-2 font-display text-base font-semibold text-[var(--zh-text)]">
                  {m.value || 'To be announced'}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--zh-text-muted)]">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event-Day Overview */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-[var(--zh-accent)]">EVENT-DAY PROGRESSION</p>
              <h2 className="mt-2 font-display text-3xl font-bold">
                Structured sequence for {EVENT_CONFIG.schedule.date}
              </h2>
            </div>
            <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
              Session timestamps: To be announced
            </p>
          </div>

          <div className="mt-10 divide-y divide-[var(--zh-chalk-border)] border-y border-[var(--zh-chalk-border)]">
            {EVENT_DAY_PHASES.map((item) => (
              <div
                key={item.index}
                className="grid grid-cols-1 gap-4 py-7 lg:grid-cols-12 lg:items-start"
              >
                <div className="lg:col-span-1 font-mono text-sm font-semibold text-[var(--zh-accent)] tabular-nums">
                  {item.index}
                </div>
                <div className="lg:col-span-3 font-mono text-xs text-[var(--zh-chalk-muted)] pt-0.5">
                  {item.timing}
                </div>
                <div className="lg:col-span-8">
                  <h3 className="font-display text-xl font-bold text-[var(--zh-chalk-ink)]">
                    {item.phase}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--zh-chalk-muted)] max-w-xl">
              Milestone updates published by Axiom Secure Crafts and Sri Vijay Vidyalaya College
              staff appear live on this page.
            </p>
            <Link
              to="/register"
              className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Register Your Team</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
