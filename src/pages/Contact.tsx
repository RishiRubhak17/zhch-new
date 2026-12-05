import { Mail } from 'lucide-react';
import { CONTACT_EMAIL } from '@/src/config';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { SriVijayCrest } from '@/src/components/ui/CrisisVisuals';

export function ContactPage() {
  usePageTitle('Contact');
  const { organisers } = EVENT_CONFIG;

  return (
    <div>
      {/* Header */}
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            CONTACT &amp; SUPPORT DESKS
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-[var(--zh-text)] sm:text-5xl">
            Official event contacts and support desks.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[var(--zh-text-muted)]">
            Reach out directly to the appropriate desk below using our official mailbox. Include
            your Team ID once issued for faster coordination.
          </p>
        </div>
      </section>

      {/* Two Official Desks */}
      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8">
          <p className="font-mono text-xs text-[var(--zh-accent)]">OFFICIAL SUPPORT DESKS</p>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Technical Organiser Desk */}
            <div className="border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-8 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[11px] text-[var(--zh-accent)]">
                  DESK 01 · TECHNICAL ORGANISER
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="h-12 w-12 bg-[#080714] p-1.5 flex items-center justify-center shrink-0 border border-[var(--zh-chalk-border)]">
                    <img
                      src={EVENT_CONFIG.identity.ascLogoPath}
                      alt="Axiom Secure Crafts emblem"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold">{organisers.asc.name} (ASC)</h2>
                    <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                      {organisers.asc.role}
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-2 border-t border-[var(--zh-chalk-border)] pt-5 text-sm text-[var(--zh-chalk-muted)]">
                  <li>Problem statements &amp; domain scope</li>
                  <li>Team ID verification &amp; screening status</li>
                  <li>Technical rules &amp; AI disclosure queries</li>
                  <li>One-month ASC internship enquiries</li>
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--zh-chalk-border)] pt-5">
                <span className="font-mono text-xs text-[var(--zh-chalk-ink)] break-all">
                  {CONTACT_EMAIL}
                </span>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Zero Hour Hackathon 2027 — Technical Desk Enquiry')}`}
                  className="zh-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email Technical Desk</span>
                </a>
              </div>
            </div>

            {/* Host Institution Desk */}
            <div className="border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-8 flex flex-col justify-between">
              <div>
                <p className="font-mono text-[11px] text-[#1E3A8A]">
                  DESK 02 · HOST INSTITUTION
                </p>
                <div className="mt-4 flex items-center gap-4">
                  <SriVijayCrest className="h-12 w-12 shrink-0" />
                  <div>
                    <h2 className="font-display text-xl font-bold">{organisers.college.name}</h2>
                    <p className="font-mono text-xs text-[var(--zh-chalk-muted)]">
                      {organisers.college.role}
                    </p>
                  </div>
                </div>

                <ul className="mt-6 space-y-2 border-t border-[var(--zh-chalk-border)] pt-5 text-sm text-[var(--zh-chalk-muted)]">
                  <li>Campus access &amp; participant check-in</li>
                  <li>₹250 per head fee reconciliation &amp; UTR verification</li>
                  <li>08 January 2027 on-site event logistics</li>
                  <li>Institutional awards &amp; certificates</li>
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--zh-chalk-border)] pt-5">
                <span className="font-mono text-xs text-[var(--zh-chalk-ink)] break-all">
                  {CONTACT_EMAIL}
                </span>
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Zero Hour Hackathon 2027 — Host Institution Desk Enquiry')}`}
                  className="inline-flex items-center gap-2 border border-[#1E3A8A] bg-[#00164E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E3A8A] whitespace-nowrap shrink-0"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Email Host Desk</span>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 border border-[var(--zh-chalk-border)] bg-[var(--zh-chalk-surface)] p-6 text-xs text-[var(--zh-chalk-muted)]">
            <span className="font-semibold text-[var(--zh-chalk-ink)]">Note on Team IDs: </span>
            Please retain your official Team ID ({EVENT_CONFIG.registration.sampleTeamId}) once
            issued and mention it in all event-related correspondence.
          </div>
        </div>
      </section>
    </div>
  );
}
