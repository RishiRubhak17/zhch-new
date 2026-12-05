import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { PARTICIPANT_CAP, THEMES } from '@/src/config';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { usePublicSettings } from '@/src/hooks/usePublicSettings';
import { Reveal, HeadingReveal } from '@/src/components/motion/Reveal';
import { ThemeSchematic, SriVijayCrest } from '@/src/components/ui/CrisisVisuals';
import { LivingHourglass } from '@/src/components/ui/LivingHourglass';
import { ResilientMeshSim } from '@/src/components/ui/ResilientMeshSim';
import { CountdownBar } from '@/src/components/ui/CountdownBar';
import { HeroImpactTitle } from '@/src/components/ui/HeroImpactTitle';

function CountUpStat({ target, suffix = '', padTwo = false }: { target: number; suffix?: string; padTwo?: boolean }) {
  const [val, setVal] = useState(target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          const start = performance.now();
          const duration = 650;
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(Math.round(target * eased));
            if (p < 1) window.requestAnimationFrame(step);
          };
          window.requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  const formatted = padTwo ? String(val).padStart(2, '0') : String(val);

  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function HomePage() {
  usePageTitle();
  const [activeThemeIndex, setActiveThemeIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(EVENT_CONFIG.faqs[0].id);
  const { settings, slotsRemaining } = usePublicSettings();

  const selectedTheme = EVENT_CONFIG.themes[activeThemeIndex];
  const previewFaqs = EVENT_CONFIG.faqs.slice(0, 4);

  const handleThemeKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveThemeIndex((idx + 1) % EVENT_CONFIG.themes.length);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveThemeIndex((idx - 1 + EVENT_CONFIG.themes.length) % EVENT_CONFIG.themes.length);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO SECTION */}
      <section className="relative border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/90">
        <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-12 sm:px-8 lg:pb-24 lg:pt-18">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Left Copy */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-text-muted)]">
                  {EVENT_CONFIG.identity.organisersCombined}
                </p>

                <HeroImpactTitle />

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--zh-text-muted)] sm:text-lg">
                  {EVENT_CONFIG.identity.heroDescription}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to="/register"
                    className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    <span>Register Your Team</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/challenges"
                    className="inline-flex items-center gap-2 border border-[var(--zh-hairline)] px-6 py-3.5 text-sm font-medium text-[var(--zh-text)] transition-colors hover:border-[var(--zh-accent-bright)] hover:bg-[var(--zh-surface)] whitespace-nowrap shrink-0"
                  >
                    <span>Explore the Challenge</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <CountdownBar />
              </div>

              <div className="mt-8 border-t border-[var(--zh-hairline)] pt-5 text-xs text-[var(--zh-text-muted)] flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-[var(--zh-text)] font-medium">
                  {EVENT_CONFIG.participation.eligibility}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Slots remaining: {slotsRemaining} of {settings.capacity} participants
                </span>
              </div>
            </div>

            {/* Hero Right Living Hourglass */}
            <div className="lg:col-span-5">
              <LivingHourglass />
            </div>
          </div>

          {/* 4-Column Confirmed Event Facts Strip */}
          <div className="mt-12 grid grid-cols-2 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[var(--zh-hairline)]">
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">EVENT DATE</p>
              <p className="mt-2 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                {EVENT_CONFIG.schedule.date}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">EVENT TIME</p>
              <p className="mt-2 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                {EVENT_CONFIG.schedule.timeWindow}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">REGISTRATION FEE</p>
              <p className="mt-2 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                {EVENT_CONFIG.participation.registrationFee}
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">TEAM SIZE</p>
              <p className="mt-2 font-display text-lg font-semibold text-[var(--zh-text)] tabular-nums">
                {EVENT_CONFIG.participation.teamSizeLabel}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DOMAIN MARQUEE */}
      <div
        aria-label="Core engineering themes"
        className="overflow-hidden border-b border-[var(--zh-hairline)] bg-[var(--zh-surface)] py-3.5"
      >
        <div className="zh-marquee-track font-mono text-xs tracking-[0.22em] text-[var(--zh-text-muted)]">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-10 pr-10">
              {THEMES.map((t) => (
                <span key={`${loop}-${t}`} className="inline-flex items-center gap-10 whitespace-nowrap">
                  <span className="text-[var(--zh-text)]">{t.toUpperCase()}</span>
                  <span className="text-[var(--zh-accent-bright)]" aria-hidden="true">/</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. 01 THE PREMISE (White / Chalk High-Contrast Editorial Band) */}
      <section className="border-b border-[var(--zh-chalk-border)] bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent)]">
                01 THE PREMISE
              </p>
              <HeadingReveal>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                  Engineering systems that hold when infrastructure fails.
                </h2>
              </HeadingReveal>
            </div>
            <Reveal className="lg:col-span-7 flex flex-col justify-between gap-8">
              <p className="text-base leading-relaxed text-[var(--zh-chalk-muted)] sm:text-lg">
                Most hackathons reward concept slides built for ideal conditions. Zero Hour tests
                whether your engineering holds under live operational failure—adapting real prototypes
                on-site and defending resilient architectures under a strict five-minute clock.
              </p>
              <div>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--zh-chalk-ink)] underline decoration-[var(--zh-accent)] decoration-2 underline-offset-8 hover:text-[var(--zh-accent)] transition-colors"
                >
                  <span>Read the full mission</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <div className="mt-16 grid grid-cols-1 border-t border-[var(--zh-chalk-border)] sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  target: PARTICIPANT_CAP,
                  padTwo: false,
                  suffix: '',
                  label: 'Maximum Participants',
                  detail: 'Enforced strictly by individual team members across confirmed teams.',
                },
                {
                  target: 5,
                  padTwo: true,
                  suffix: '',
                  label: 'Core Engineering Themes',
                  detail: 'FinTech, Cybersecurity, EduTech, HealthTech, and AgriTech.',
                },
                {
                  target: 20,
                  padTwo: false,
                  suffix: '',
                  label: 'Finalist Teams',
                  detail: 'Selected by the jury from on-site build sprint demonstrations.',
                },
                {
                  target: 5,
                  padTwo: true,
                  suffix: ' min',
                  label: 'Final Round Brainstorm',
                  detail: 'Unseen crisis defense, zero AI tools, structured workflow proposal.',
                },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`py-8 sm:px-6 ${idx === 0 ? 'sm:pl-0' : ''} ${
                    idx > 0 ? 'border-t sm:border-t-0 lg:border-l border-[var(--zh-chalk-border)]' : ''
                  }`}
                >
                  <p className="font-display text-4xl font-bold tracking-tight text-[var(--zh-chalk-ink)] sm:text-5xl">
                    <CountUpStat target={stat.target} padTwo={stat.padTwo} suffix={stat.suffix} />
                  </p>
                  <p className="mt-3 font-display text-sm font-semibold text-[var(--zh-chalk-ink)]">
                    {stat.label}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    {stat.detail}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. 02 FIVE THEMES + LIVE TOPOLOGY SIMULATION */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                02 FIVE THEMES
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--zh-text)] sm:text-4xl">
                  Choose your crisis-engineering domain.
                </h2>
              </HeadingReveal>
            </div>
            <Link
              to="/themes"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--zh-text-muted)] hover:text-[var(--zh-text)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore all five themes</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Theme Selector Tab List */}
            <div
              role="tablist"
              aria-label="Five hackathon themes"
              className="lg:col-span-5 divide-y divide-[var(--zh-hairline)] border-y border-[var(--zh-hairline)]"
            >
              {EVENT_CONFIG.themes.map((theme, idx) => {
                const isActive = idx === activeThemeIndex;
                return (
                  <button
                    key={theme.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveThemeIndex(idx)}
                    onKeyDown={(e) => handleThemeKeyDown(e, idx)}
                    className={`group flex w-full items-center justify-between px-4 py-5 text-left transition-colors ${
                      isActive
                        ? 'bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]'
                        : 'bg-transparent text-[var(--zh-text)] hover:bg-[var(--zh-surface)]'
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[var(--zh-accent)] font-semibold' : 'text-[var(--zh-text-muted)]'
                        }`}
                      >
                        {theme.index}
                      </span>
                      <div>
                        <span className="font-display text-lg font-semibold tracking-tight block">
                          {theme.name}
                        </span>
                        <span
                          className={`text-xs ${
                            isActive ? 'text-[var(--zh-chalk-muted)]' : 'text-[var(--zh-text-muted)]'
                          }`}
                        >
                          {theme.shortTitle}
                        </span>
                      </div>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isActive
                          ? 'text-[var(--zh-accent)] translate-x-0.5'
                          : 'text-[var(--zh-text-muted)] group-hover:translate-x-1'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Specification Panel + Live Topology Simulation */}
            <div
              role="tabpanel"
              aria-label={`${selectedTheme.name} specification`}
              className="lg:col-span-7 border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-6 sm:p-9 flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-6 border-b border-[var(--zh-hairline)] pb-6">
                  <div>
                    <p className="font-mono text-xs text-[var(--zh-accent-bright)] tabular-nums">
                      THEME {selectedTheme.index} / 05
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[var(--zh-text)] sm:text-3xl">
                      {selectedTheme.name}: {selectedTheme.shortTitle}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--zh-text-muted)]">{selectedTheme.tagline}</p>
                  </div>
                  <div className="text-[var(--zh-text)]">
                    <ThemeSchematic themeId={selectedTheme.id} />
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[var(--zh-text-muted)] sm:text-base">
                  {selectedTheme.summary}
                </p>

                <div className="mt-6">
                  <ResilientMeshSim themeName={selectedTheme.name} />
                </div>
              </div>

              <div className="border-t border-[var(--zh-hairline)] pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--zh-text-muted)] italic max-w-md">
                  {selectedTheme.crisisLens}
                </p>
                <Link
                  to="/themes"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--zh-text)] hover:text-[var(--zh-accent-bright)] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Inspect Theme Details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 03 THREE-STAGE MISSION PROGRESSION */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-surface)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                03 THREE-STAGE MISSION PROGRESSION
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--zh-text)] sm:text-4xl">
                  From verified intake to live crisis defense.
                </h2>
              </HeadingReveal>
            </div>
            <Link
              to="/challenges"
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--zh-text-muted)] hover:text-[var(--zh-text)] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Compare all stages &amp; AI rules</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Visual Progress Track */}
          <div className="mt-10 hidden lg:grid grid-cols-3 items-center gap-6" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[var(--zh-accent-bright)] shrink-0" />
                <span className="h-[1px] flex-1 bg-[var(--zh-hairline)]" />
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {EVENT_CONFIG.stages.map((stage, idx) => (
              <Reveal key={stage.id} delay={idx * 0.06}>
                <article className="flex h-full flex-col justify-between border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-7">
                  <div>
                    <div className="flex items-baseline justify-between border-b border-[var(--zh-hairline)] pb-5">
                      <span className="font-display text-4xl font-bold text-[var(--zh-text)] tabular-nums">
                        {stage.number}
                      </span>
                      <span
                        className={`font-mono text-xs font-medium ${
                          stage.aiPolicyAllowed
                            ? 'text-[var(--zh-text-muted)]'
                            : 'text-[var(--zh-accent-bright)]'
                        }`}
                      >
                        {stage.aiPolicyLabel}
                      </span>
                    </div>

                    <p className="mt-5 font-mono text-[11px] text-[var(--zh-accent-bright)]">
                      {stage.shortLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-[var(--zh-text)]">
                      {stage.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                      {stage.summary}
                    </p>

                    <div className="mt-6 border-t border-[var(--zh-hairline)] pt-4">
                      <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">
                        PRIMARY DELIVERABLE
                      </p>
                      <p className="mt-1 text-sm font-medium text-[var(--zh-text)]">
                        {stage.deliverable}
                      </p>
                    </div>
                  </div>

                  <p className="mt-6 border-t border-[var(--zh-hairline)] pt-4 text-xs text-[var(--zh-text-muted)]">
                    {stage.progressionNote}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 04 FINALISTS & INTERNSHIP + PARTNERS + FAQ PREVIEW */}
      <section className="border-b border-[var(--zh-chalk-border)] bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Finalists & Internship */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent)]">
                04 FINALISTS &amp; INTERNSHIP
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  One-month ASC internship for top two teams.
                </h2>
              </HeadingReveal>
              <Reveal>
                <p className="mt-5 text-base leading-relaxed text-[var(--zh-chalk-muted)]">
                  The jury selects 20 finalist teams from the on-site build sprint for the
                  5-minute Final Round Brainstorm. First- and second-place teams earn a one-month
                  internship with Axiom Secure Crafts alongside institutional awards from Sri
                  Vijay Vidyalaya College of Arts and Science.
                </p>

                <div className="mt-8 border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-6">
                  <p className="font-mono text-xs text-[var(--zh-accent)]">ASC INTERNSHIP TRACK</p>
                  <p className="mt-2 font-display text-lg font-semibold text-[var(--zh-chalk-ink)]">
                    Direct industry placement for top two teams
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                    {EVENT_CONFIG.participation.internship}
                  </p>
                  <p className="mt-4 border-t border-[var(--zh-chalk-border)] pt-3 text-xs text-[var(--zh-chalk-muted)]">
                    Institutional Prizes: {EVENT_CONFIG.participation.prizes}
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Partner Cards */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-chalk-muted)]">
                ORGANISING PARTNERS
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Industry &amp; academia in joint command.
                </h2>
              </HeadingReveal>

              <Reveal delay={0.08}>
                <div className="mt-8 divide-y divide-[var(--zh-chalk-border)] border-y border-[var(--zh-chalk-border)]">
                  <div className="py-6 flex items-start gap-5">
                    <div className="h-14 w-14 shrink-0 bg-[#080714] p-2 flex items-center justify-center border border-[var(--zh-chalk-border)]">
                      <img
                        src={EVENT_CONFIG.identity.ascLogoPath}
                        alt="Axiom Secure Crafts emblem"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--zh-chalk-ink)]">
                        {EVENT_CONFIG.organisers.asc.name} (ASC)
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[var(--zh-chalk-muted)]">
                        {EVENT_CONFIG.organisers.asc.role}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                        {EVENT_CONFIG.organisers.asc.description}
                      </p>
                    </div>
                  </div>

                  <div className="py-6 flex items-start gap-5">
                    <div className="h-14 w-14 shrink-0 flex items-center justify-center">
                      <SriVijayCrest className="h-14 w-14" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--zh-chalk-ink)]">
                        {EVENT_CONFIG.organisers.college.name}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-[var(--zh-chalk-muted)]">
                        {EVENT_CONFIG.organisers.college.role}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                        {EVENT_CONFIG.organisers.college.description}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ PREVIEW */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
                KEY QUESTIONS
              </p>
              <HeadingReveal>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--zh-text)]">
                  Clarity before you register.
                </h2>
              </HeadingReveal>
              <p className="mt-4 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                Essential details on women-only eligibility, ₹250 per head fee structure,
                dual verification, and the AI-free Final Round.
              </p>
              <Link
                to="/faq"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--zh-text)] underline decoration-[var(--zh-accent-bright)] decoration-2 underline-offset-8 hover:text-[var(--zh-accent-bright)] transition-colors"
              >
                <span>View all FAQs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-8 divide-y divide-[var(--zh-hairline)] border-y border-[var(--zh-hairline)]">
              {previewFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-6 py-5 text-left"
                    >
                      <span className="font-display text-base font-medium text-[var(--zh-text)] sm:text-lg">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[var(--zh-text-muted)] transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[var(--zh-accent-bright)]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-6 pr-8 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CLOSING CTA (Tied to live Firestore slots counter) */}
      <section className="bg-[var(--zh-surface)] zh-diagonal-rule">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-24">
          <div className="flex flex-col items-start justify-between gap-8 border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)] tabular-nums">
                {settings.registrationOpen
                  ? `SLOTS REMAINING: ${slotsRemaining} OF ${settings.capacity} PARTICIPANTS`
                  : 'REGISTRATION CURRENTLY CLOSED'}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--zh-text)] sm:text-4xl">
                READY FOR ZERO HOUR?
              </h2>
              <p className="mt-3 text-sm text-[var(--zh-text-muted)] sm:text-base">
                Assemble your 2–4 member team before slots close.{' '}
                {settings.registrationOpen
                  ? `${slotsRemaining} of ${settings.capacity} participant slots remain open at ₹${settings.feePerHead} per head.`
                  : 'Participant registration is currently closed by organisers.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/register"
                className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <span>Register Now</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/rules"
                className="inline-flex items-center gap-2 border border-[var(--zh-hairline)] px-6 py-3.5 text-sm font-medium text-[var(--zh-text)] transition-colors hover:border-[var(--zh-accent-bright)] whitespace-nowrap shrink-0"
              >
                <span>Read Rules</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
