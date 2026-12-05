import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { Reveal } from '@/src/components/motion/Reveal';

const EVALUATION_RUBRIC = [
  {
    index: '01',
    criterion: 'Crisis Resilience & Fault Tolerance',
    detail: 'Graceful degradation, failover isolation, and recovery under active disruption.',
  },
  {
    index: '02',
    criterion: 'Technical Architecture & Security',
    detail: 'Soundness of data flow, trust boundaries, validation, and operational integrity.',
  },
  {
    index: '03',
    criterion: '05-Minute Brainstorm Clarity',
    detail: 'Precision of structured technical reasoning delivered without AI assistance.',
  },
  {
    index: '04',
    criterion: 'Real-World Deployability',
    detail: 'Practical feasibility, resource efficiency, and readiness for real campus/field deployment.',
  },
];

export function ChallengesPage() {
  usePageTitle('Challenges');

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            CHALLENGES &amp; PROGRESSION
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            Three distinct stages. Zero ambiguity.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
            Zero Hour Hackathon 2027 separates online domain intake from the on-site engineering build
            and the AI-free 5-minute Final Round Brainstorm.
          </p>
        </div>
      </section>

      {/* Stage Comparison Table */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-surface)]">
        <div className="mx-auto max-w-[1400px] px-5 py-14 sm:px-8">
          <p className="font-mono text-xs text-[var(--zh-text-muted)] mb-5">
            STAGE COMPARISON MATRIX
          </p>
          <div className="overflow-x-auto border border-[var(--zh-hairline)]">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)] font-mono text-xs text-[var(--zh-text-muted)]">
                  <th className="p-4 font-medium">Dimension</th>
                  <th className="p-4 font-medium text-[var(--zh-text)]">
                    Stage 01: Registration &amp; Domain Intake
                  </th>
                  <th className="p-4 font-medium text-[var(--zh-text)]">
                    Stage 02: On-Site Engineering Build
                  </th>
                  <th className="p-4 font-medium text-[var(--zh-accent-bright)]">
                    Stage 03: Final Round Brainstorm
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--zh-hairline)] bg-[var(--zh-surface)] text-[var(--zh-text-muted)]">
                <tr>
                  <td className="p-4 font-medium text-[var(--zh-text)]">Participants / Scale</td>
                  <td className="p-4 tabular-nums">Up to 500 participants (2–4 per team)</td>
                  <td className="p-4 tabular-nums">Verified teams → 20 finalist teams selected</td>
                  <td className="p-4 tabular-nums text-[var(--zh-text)] font-medium">
                    20 finalist teams → Top 2 teams to ASC internship
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[var(--zh-text)]">Window / Fee</td>
                  <td className="p-4 tabular-nums">₹250/head fee + dual verification</td>
                  <td className="p-4 tabular-nums">08 Jan 2027 · 9:30 AM – 4:00 PM IST</td>
                  <td className="p-4 tabular-nums">05 min live brainstorm + architectural defense</td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[var(--zh-text)]">Required Output</td>
                  <td className="p-4">Team registration, abstract, payment &amp; ID proofs</td>
                  <td className="p-4 text-[var(--zh-text)] font-medium">
                    Working adapted prototype / MVP + live demo
                  </td>
                  <td className="p-4 text-[var(--zh-text)] font-medium">
                    Structured technical workflow proposal
                  </td>
                </tr>
                <tr>
                  <td className="p-4 font-medium text-[var(--zh-text)]">AI Policy Directive</td>
                  <td className="p-4">AI allowed with mandatory disclosure</td>
                  <td className="p-4">AI allowed with mandatory disclosure</td>
                  <td className="p-4 font-semibold text-[var(--zh-accent-bright)]">
                    AI strictly prohibited
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Detailed Stage Breakdowns & Evaluation Rubric */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 space-y-10">
          {EVENT_CONFIG.stages.map((stage) => (
            <Reveal key={stage.id}>
              <article className="border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-7 sm:p-10">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--zh-chalk-border)] pb-6 lg:pb-0 lg:pr-8">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-5xl font-bold tabular-nums text-[var(--zh-chalk-ink)]">
                        {stage.number}
                      </span>
                      <span className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                        {stage.shortLabel}
                      </span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
                      {stage.title}
                    </h2>
                    <p className="mt-2 font-mono text-xs text-[var(--zh-chalk-muted)]">
                      {stage.mode}
                    </p>

                    <div
                      className={`mt-6 border p-4 ${
                        stage.aiPolicyAllowed
                          ? 'border-[var(--zh-chalk-border)] bg-[var(--zh-chalk)]'
                          : 'border-[var(--zh-accent)] bg-[#080714] text-white'
                      }`}
                    >
                      <p
                        className={`font-mono text-[11px] font-semibold ${
                          stage.aiPolicyAllowed ? 'text-[var(--zh-chalk-ink)]' : 'text-[#C084FC]'
                        }`}
                      >
                        AI POLICY DIRECTIVE · {stage.aiPolicyLabel.toUpperCase()}
                      </p>
                      <p
                        className={`mt-1.5 text-xs leading-relaxed ${
                          stage.aiPolicyAllowed ? 'text-[var(--zh-chalk-muted)]' : 'text-[#B8B5CC]'
                        }`}
                      >
                        {stage.aiPolicyDetail}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-8 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                        STAGE MECHANICS
                      </p>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--zh-chalk-muted)]">
                        {stage.details.map((line) => (
                          <li key={line} className="flex items-start gap-3">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--zh-accent)]"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 border-t border-[var(--zh-chalk-border)] pt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-mono text-[11px] text-[var(--zh-chalk-muted)]">
                          KEY DELIVERABLE
                        </p>
                        <p className="text-sm font-semibold text-[var(--zh-chalk-ink)]">
                          {stage.deliverable}
                        </p>
                      </div>
                      <p className="text-xs text-[var(--zh-chalk-muted)] max-w-sm sm:text-right">
                        {stage.progressionNote}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}

          {/* Evaluation Rubric */}
          <div className="border border-[var(--zh-chalk-border)] bg-[#080714] p-8 sm:p-10 text-white">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between border-b border-white/15 pb-6">
              <div>
                <p className="font-mono text-xs text-[#C084FC]">EVALUATION RUBRIC</p>
                <h2 className="mt-2 font-display text-2xl font-bold">
                  Four core dimensions judged by the technical jury
                </h2>
              </div>
              <Link
                to="/rules"
                className="zh-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <span>Review Official Rules</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {EVALUATION_RUBRIC.map((item) => (
                <div key={item.index} className="border border-white/15 bg-[#0E0C22] p-5">
                  <p className="font-mono text-xs text-[#C084FC] tabular-nums">{item.index}</p>
                  <h3 className="mt-2 font-display text-base font-semibold text-white">
                    {item.criterion}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8B5CC]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
