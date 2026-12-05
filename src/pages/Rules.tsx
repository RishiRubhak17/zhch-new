import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';

const RULE_SECTIONS = [
  {
    index: '01',
    title: 'Eligibility & Team Composition',
    items: [
      'Participation is strictly open to women students currently enrolled in recognised colleges or universities.',
      'Each team must consist of a minimum of 2 members and a maximum of 4 members.',
      'Every team member must provide a valid college ID number and proof image during registration.',
    ],
  },
  {
    index: '02',
    title: 'Registration & Verification',
    items: [
      'Registration fee is ₹250 per head (calculated automatically as members × ₹250).',
      'Only one registration submission is permitted per team lead Google account.',
      'Maximum event capacity is 500 participants, counted strictly by individual team members.',
      'Duplicate UTR reuse flags both submissions for College reconciliation and places screening on Hold.',
      'Official Team IDs (ZH-2027-001) are issued only after College payment approval and ASC staff screening approval.',
    ],
  },
  {
    index: '03',
    title: 'Originality & AI Policy',
    items: [
      'Submitted engineering work and adaptations must represent the team’s own effort; plagiarism or falsified receipts are strictly prohibited.',
      'Stage 01 (Domain Intake) and Stage 02 (On-Site Build Sprint): AI tools are permitted with mandatory disclosure.',
      'Stage 03 (Final Round Brainstorm): AI tools are strictly prohibited during the 5-minute brainstorm and live defense.',
      'Any simulated or mock functionality during live demonstrations must be disclosed honestly to the jury.',
    ],
  },
  {
    index: '04',
    title: 'Finalist Selection & Awards',
    items: [
      'From the on-site build sprint, the jury selects 20 finalist teams to advance to the Final Round Brainstorm.',
      'Top two winning teams qualify for a one-month internship with Axiom Secure Crafts (ASC), subject to ASC terms.',
      'Institutional awards and prizes are administered by Sri Vijay Vidyalaya College of Arts and Science.',
      'Decisions of the jury and co-organisers are final and binding.',
    ],
  },
];

export function RulesPage() {
  usePageTitle('Rules');

  return (
    <div>
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            RULES &amp; GOVERNANCE
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            Official competition rules for {EVENT_CONFIG.identity.name}.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
            Clear eligibility, ₹250 per head registration, AI disclosure, and integrity standards
            governing every stage of the hackathon.
          </p>

          {/* Rulebook Index */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {RULE_SECTIONS.map((sec) => (
              <a
                key={sec.index}
                href={`#rule-${sec.index}`}
                className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] p-4 transition-colors hover:border-[var(--zh-accent-bright)]"
              >
                <p className="font-mono text-xs text-[var(--zh-accent-bright)] tabular-nums">
                  {sec.index}
                </p>
                <p className="mt-1.5 font-display text-sm font-semibold text-[var(--zh-text)]">
                  {sec.title}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* AI Policy Highlight Notice */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-surface)]">
        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-5">
              <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                STAGE 01 · DOMAIN INTAKE
              </p>
              <p className="mt-2 font-display text-base font-semibold text-[var(--zh-text)]">
                AI Allowed with Disclosure
              </p>
            </div>
            <div className="border border-[var(--zh-hairline)] bg-[var(--zh-bg)] p-5">
              <p className="font-mono text-xs text-[var(--zh-text-muted)]">
                STAGE 02 · ON-SITE BUILD SPRINT
              </p>
              <p className="mt-2 font-display text-base font-semibold text-[var(--zh-text)]">
                AI Allowed with Disclosure
              </p>
            </div>
            <div className="border border-[var(--zh-accent)] bg-[var(--zh-bg)] p-5">
              <p className="font-mono text-xs text-[var(--zh-accent-bright)]">
                STAGE 03 · FINAL ROUND BRAINSTORM
              </p>
              <p className="mt-2 font-display text-base font-semibold text-[var(--zh-text)]">
                AI Strictly Prohibited
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Rule Sections */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <div className="divide-y divide-[var(--zh-chalk-border)] border-y border-[var(--zh-chalk-border)]">
            {RULE_SECTIONS.map((sec) => (
              <div
                key={sec.index}
                id={`rule-${sec.index}`}
                className="grid grid-cols-1 gap-6 py-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <span className="font-mono text-xs text-[var(--zh-accent)] tabular-nums">
                    {sec.index}
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
                    {sec.title}
                  </h2>
                </div>
                <div className="lg:col-span-8">
                  <ul className="space-y-3.5 text-sm leading-relaxed text-[var(--zh-chalk-muted)] sm:text-base">
                    {sec.items.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[var(--zh-accent)]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-bold">
                Full legal &amp; conduct documentation
              </p>
              <p className="mt-1 text-sm text-[var(--zh-chalk-muted)]">
                Review our{' '}
                <Link to="/legal#conduct" className="underline text-[var(--zh-chalk-ink)]">
                  Code of Conduct
                </Link>{' '}
                and{' '}
                <Link to="/legal#rules" className="underline text-[var(--zh-chalk-ink)]">
                  Official Rules
                </Link>
                .
              </p>
            </div>
            <Link
              to="/register"
              className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Proceed to Registration</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
