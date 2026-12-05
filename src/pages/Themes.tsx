import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { ThemeSchematic } from '@/src/components/ui/CrisisVisuals';

export function ThemesPage() {
  usePageTitle('Themes');
  const [selectedId, setSelectedId] = useState<string>(EVENT_CONFIG.themes[0].id);
  const activeIndex = Math.max(
    0,
    EVENT_CONFIG.themes.findIndex((t) => t.id === selectedId)
  );
  const activeTheme = EVENT_CONFIG.themes[activeIndex];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = EVENT_CONFIG.themes[(idx + 1) % EVENT_CONFIG.themes.length];
      setSelectedId(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev =
        EVENT_CONFIG.themes[(idx - 1 + EVENT_CONFIG.themes.length) % EVENT_CONFIG.themes.length];
      setSelectedId(prev.id);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            FIVE OFFICIAL THEMES
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            Resilient engineering across five critical sectors.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
            Every registering team selects one of the five themes below. Problem areas listed here
            illustrate the operational failures your system should withstand.
          </p>
        </div>
      </section>

      {/* Interactive Five-Domain Tab Explorer */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-surface)]">
        <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8 lg:py-20">
          <div
            role="tablist"
            aria-label="Hackathon themes"
            className="flex flex-wrap gap-2 border-b border-[var(--zh-hairline)] pb-6"
          >
            {EVENT_CONFIG.themes.map((theme, idx) => {
              const isSelected = theme.id === activeTheme.id;
              return (
                <button
                  key={theme.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(theme.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    isSelected
                      ? 'border-[var(--zh-accent)] bg-[var(--zh-accent)] text-[var(--zh-on-accent)]'
                      : 'border-[var(--zh-hairline)] bg-[var(--zh-bg)] text-[var(--zh-text-muted)] hover:border-[var(--zh-accent-bright)] hover:text-[var(--zh-text)]'
                  }`}
                >
                  <span className="font-mono text-xs opacity-80 mr-2">{theme.index}</span>
                  <span>{theme.name}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            aria-label={activeTheme.name}
            className="mt-8 grid grid-cols-1 gap-8 border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-7 sm:p-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--zh-hairline)] pb-8 lg:pb-0 lg:pr-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[var(--zh-accent-bright)] tabular-nums">
                    TRACK {activeTheme.index} / 05 · {activeTheme.name.toUpperCase()}
                  </span>
                  <div className="text-[var(--zh-text)]">
                    <ThemeSchematic themeId={activeTheme.id} />
                  </div>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold text-[var(--zh-text)] sm:text-4xl">
                  {activeTheme.headline}
                </h2>
                <p className="mt-2 font-display text-base text-[var(--zh-text-muted)]">
                  {activeTheme.tagline}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                  {activeTheme.summary}
                </p>
              </div>

              <div className="mt-8 border-t border-[var(--zh-hairline)] pt-5">
                <p className="font-mono text-[11px] text-[var(--zh-text-muted)]">
                  CRISIS ADAPTATION LENS
                </p>
                <p className="mt-2 text-sm text-[var(--zh-text)]">{activeTheme.crisisLens}</p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                  FOCUS FAILURE MODES
                </p>
                <p className="mt-1 text-xs text-[var(--zh-text-muted)]">
                  Illustrative resilience vectors in {activeTheme.name}.
                </p>
                <ul className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                  {activeTheme.illustrativeProblems.map((prob, idx) => (
                    <li key={prob} className="flex gap-3">
                      <span className="font-mono text-xs text-[var(--zh-accent-bright)] mt-0.5 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{prob}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-mono text-xs text-[var(--zh-text)]">
                  EXAMPLE DEPLOYMENT DIRECTIONS
                </p>
                <p className="mt-1 text-xs text-[var(--zh-text-muted)]">
                  Representative architectures teams may build or adapt.
                </p>
                <ul className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--zh-text-muted)]">
                  {activeTheme.exampleOpportunities.map((opp) => (
                    <li key={opp} className="flex items-start gap-3">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--zh-accent-bright)]"
                        aria-hidden="true"
                      />
                      <span>{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 5-Theme Directory */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs text-[var(--zh-accent)]">COMPLETE DIRECTORY</p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                All five themes at a glance
              </h2>
            </div>
            <p className="text-xs text-[var(--zh-chalk-muted)]">
              Select any domain when registering your 2–4 member team.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[var(--zh-chalk-border)] border-y border-[var(--zh-chalk-border)]">
            {EVENT_CONFIG.themes.map((theme) => (
              <div
                key={theme.id}
                className="grid grid-cols-1 gap-6 py-7 lg:grid-cols-12 lg:items-center"
              >
                <div className="lg:col-span-3 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-[var(--zh-accent)] tabular-nums">
                    {theme.index}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-bold">{theme.name}</h3>
                    <p className="text-xs text-[var(--zh-chalk-muted)]">{theme.shortTitle}</p>
                  </div>
                </div>
                <p className="lg:col-span-6 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                  {theme.summary}
                </p>
                <div className="lg:col-span-3 flex lg:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(theme.id);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="border border-[var(--zh-chalk-border)] px-4 py-2 text-xs font-semibold text-[var(--zh-chalk-ink)] transition-colors hover:border-[var(--zh-chalk-ink)] hover:bg-[var(--zh-chalk-ink)] hover:text-white whitespace-nowrap"
                  >
                    Inspect {theme.name}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-bold">Ready to register under a theme?</p>
              <p className="mt-1 text-sm text-[var(--zh-chalk-muted)]">
                Sign in with Google on the Registration page to submit your team and proofs.
              </p>
            </div>
            <Link
              to="/register"
              className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Proceed to Register</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
