import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { Reveal, HeadingReveal } from '@/src/components/motion/Reveal';
import { SriVijayCrest } from '@/src/components/ui/CrisisVisuals';

export function AboutPage() {
  usePageTitle('About');

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            01 MISSION &amp; MANDATE
          </p>
          <HeadingReveal>
            <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight text-[var(--zh-text)] sm:text-5xl">
              Crisis-driven engineering for women students ready to build under pressure.
            </h1>
          </HeadingReveal>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)] sm:text-lg">
            {EVENT_CONFIG.identity.heroDescription} Organised jointly by{' '}
            {EVENT_CONFIG.organisers.asc.name} (ASC) and{' '}
            {EVENT_CONFIG.organisers.college.name}.
          </p>
        </div>
      </section>

      {/* 02 Crisis-Driven Innovation + System Topology Visual */}
      <section className="border-b border-[var(--zh-chalk-border)] bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent)]">
                02 CRISIS-DRIVEN INNOVATION
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight">
                  From 500 incoming engineers to 20 finalist teams.
                </h2>
              </HeadingReveal>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-[var(--zh-chalk-muted)]">
                <p>
                  {EVENT_CONFIG.identity.name} is built around a straightforward engineering truth:
                  systems rarely fail in calm conditions. They are defined by how they behave when
                  networks drop, load spikes, or critical assumptions break.
                </p>
                <p>
                  Competing teams of 2–4 women students undergo dual verification before entering the
                  on-site engineering sprint on 08 January 2027. From there, 20 finalist teams
                  advance to the 5-minute AI-free Final Round Brainstorm.
                </p>
              </div>
            </div>

            {/* System Topology Funnel Visual */}
            <div className="lg:col-span-6 border border-[var(--zh-chalk-border)] bg-[#080714] p-6 sm:p-8 text-white">
              <div className="flex items-center justify-between border-b border-white/15 pb-3 font-mono text-xs text-[#B8B5CC]">
                <span>FUNNEL TOPOLOGY</span>
                <span className="text-[#C084FC] tabular-nums">500 → 20 → TOP 02</span>
              </div>
              <svg
                viewBox="0 0 440 200"
                className="mt-5 w-full h-44"
                role="img"
                aria-label="Zero Hour funnel from 500 participants to 20 finalist teams and 2 ASC internship teams"
              >
                <line x1="40" y1="100" x2="400" y2="100" stroke="rgba(192,132,252,0.28)" strokeWidth="1.5" />
                <path d="M 70 100 L 180 48 L 220 100 L 340 152 L 370 100" fill="none" stroke="#C084FC" strokeWidth="1.6" />

                <g transform="translate(70,100)">
                  <rect x="-36" y="-28" width="72" height="56" fill="#0E0C22" stroke="#FFFFFF" strokeWidth="1.4" />
                  <text x="0" y="-2" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="Sora, sans-serif" fontWeight="700">
                    500
                  </text>
                  <text x="0" y="14" textAnchor="middle" fill="#B8B5CC" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                    PARTICIPANTS
                  </text>
                </g>

                <g transform="translate(220,100)">
                  <rect x="-38" y="-28" width="76" height="56" fill="#0E0C22" stroke="#7E3AF2" strokeWidth="1.8" />
                  <text x="0" y="-2" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="Sora, sans-serif" fontWeight="700">
                    20
                  </text>
                  <text x="0" y="14" textAnchor="middle" fill="#C084FC" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                    FINALISTS
                  </text>
                </g>

                <g transform="translate(370,100)">
                  <rect x="-36" y="-28" width="72" height="56" fill="#1A1138" stroke="#C084FC" strokeWidth="1.6" />
                  <text x="0" y="-2" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="Sora, sans-serif" fontWeight="700">
                    02
                  </text>
                  <text x="0" y="14" textAnchor="middle" fill="#C084FC" fontSize="8" fontFamily="IBM Plex Mono, monospace">
                    INTERNSHIP
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* 03 Objectives */}
          <Reveal>
            <div className="mt-16 border-t border-[var(--zh-chalk-border)] pt-14">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent)]">
                03 OBJECTIVES
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                Three pillars guiding the competition
              </h2>

              <div className="mt-8 grid grid-cols-1 gap-px bg-[var(--zh-chalk-border)] border border-[var(--zh-chalk-border)] md:grid-cols-3">
                <div className="bg-[var(--zh-chalk-surface)] p-7">
                  <p className="font-mono text-xs text-[var(--zh-accent)]">01</p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[var(--zh-chalk-ink)]">
                    Women in Engineering
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    Exclusively empowering women student engineers to lead resilient system design,
                    fault isolation, and high-stakes technical defenses across five vital sectors.
                  </p>
                </div>

                <div className="bg-[var(--zh-chalk-surface)] p-7">
                  <p className="font-mono text-xs text-[var(--zh-accent)]">02</p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[var(--zh-chalk-ink)]">
                    5-Minute Final Brainstorm
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    Testing pure architectural reasoning under time pressure: 20 finalists confront an
                    unseen crisis with five minutes of AI-free brainstorming and live jury defense.
                  </p>
                </div>

                <div className="bg-[var(--zh-chalk-surface)] p-7">
                  <p className="font-mono text-xs text-[var(--zh-accent)]">03</p>
                  <h3 className="mt-3 font-display text-xl font-bold text-[var(--zh-chalk-ink)]">
                    ASC Internship Track
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    Direct career pathway awarding a one-month internship with Axiom Secure Crafts
                    to the top two winning teams, subject to ASC terms.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Organiser Cards */}
      <section className="bg-[var(--zh-bg)]/95 text-[var(--zh-text)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            ORGANISING INSTITUTIONS
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Jointly governed by industry and academia.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-8">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--zh-accent-bright)]">
                ORGANISER 01
              </p>
              <div className="mt-4 flex items-center gap-4">
                <div className="h-14 w-14 bg-[#080714] border border-[var(--zh-hairline)] p-2 flex items-center justify-center shrink-0">
                  <img
                    src={EVENT_CONFIG.identity.ascLogoPath}
                    alt="Axiom Secure Crafts logo"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--zh-text)]">
                    {EVENT_CONFIG.organisers.asc.name} ({EVENT_CONFIG.organisers.asc.acronym})
                  </h3>
                  <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                    {EVENT_CONFIG.organisers.asc.role}
                  </p>
                </div>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                {EVENT_CONFIG.organisers.asc.description}
              </p>
            </div>

            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-8">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#8FA7FE]">
                ORGANISER 02 // HOST
              </p>
              <div className="mt-4 flex items-center gap-4">
                <SriVijayCrest className="h-14 w-14 shrink-0" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--zh-text)]">
                    {EVENT_CONFIG.organisers.college.name}
                  </h3>
                  <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                    {EVENT_CONFIG.organisers.college.role}
                  </p>
                </div>
              </div>
              <p className="mt-6 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                {EVENT_CONFIG.organisers.college.description}
              </p>
            </div>
          </div>

          <div className="mt-10 border border-[var(--zh-accent)] bg-[var(--zh-surface)] p-8 sm:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[var(--zh-accent-bright)]">INTERNSHIP &amp; AWARDS</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[var(--zh-text)]">
                One-Month Internship with Axiom Secure Crafts
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                {EVENT_CONFIG.participation.internship} Institutional prizes:{' '}
                {EVENT_CONFIG.participation.prizes}.
              </p>
            </div>
            <Link
              to="/register"
              className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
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
