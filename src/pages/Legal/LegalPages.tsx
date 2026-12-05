import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CONTACT_EMAIL, EVENT_NAME } from '@/src/config';
import { EVENT_CONFIG } from '@/src/content/event';
import { usePageTitle } from '@/src/hooks/usePageTitle';

export function LegalPage({ defaultSection }: { defaultSection?: 'privacy' | 'terms' | 'conduct' | 'rules' }) {
  usePageTitle('Legal & Governance');
  const { hash } = useLocation();

  useEffect(() => {
    const targetId = hash ? hash.replace('#', '') : defaultSection;
    if (targetId) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [hash, defaultSection]);

  return (
    <div>
      <section className="border-b border-[var(--zh-hairline)] bg-[var(--zh-bg)]/95">
        <div className="mx-auto max-w-[1000px] px-5 py-16 sm:px-8">
          <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
            LEGAL &amp; GOVERNANCE
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[var(--zh-text)] sm:text-4xl">
            Official Policies &amp; Governance
          </h1>
          <p className="mt-3 font-mono text-xs text-[var(--zh-text-muted)]">
            {EVENT_NAME} · 08 January 2027
          </p>

          <nav aria-label="Legal document anchors" className="mt-8 flex flex-wrap gap-3">
            {[
              { id: 'privacy', label: 'Privacy Policy' },
              { id: 'terms', label: 'Terms and Conditions' },
              { id: 'conduct', label: 'Code of Conduct' },
              { id: 'rules', label: 'Official Rules' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-4 py-2 text-xs font-medium text-[var(--zh-text)] hover:border-[var(--zh-accent-bright)]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-[var(--zh-chalk)] text-[var(--zh-chalk-ink)]">
        <div className="mx-auto max-w-[1000px] px-5 py-16 sm:px-8 space-y-16 text-sm leading-relaxed text-[var(--zh-chalk-muted)] sm:text-base">
          {/* #privacy */}
          <article id="privacy" className="scroll-mt-24 space-y-4">
            <p className="font-mono text-xs text-[var(--zh-accent)]">01 · PRIVACY POLICY</p>
            <h2 className="font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
              Privacy Policy
            </h2>
            <p>
              Registration for {EVENT_NAME} operates directly on this web platform using Google
              Sign-In (Firebase Authentication) and Cloud Firestore. When your team lead signs in
              and submits a registration, we collect:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Google Account Identity:</strong> Your Google account email address and UID
                (used to bind one registration per lead account and verify access to your real-time
                status tracker).
              </li>
              <li>
                <strong>Team &amp; Participant Details:</strong> Team name, chosen theme, team lead
                name, 10-digit phone number, college, department, year, optional domain abstract
                (up to 500 characters), and 1 to 3 additional members&apos; names, colleges, college ID
                numbers, and email addresses.
              </li>
              <li>
                <strong>Payment &amp; Proof Images:</strong> Payment UTR reference, auto-calculated
                fee amount (₹250 per head), and client-side compressed JPEG images (payment receipt
                and one college ID proof per team member) stored in a separate protected{' '}
                <code className="font-mono text-xs">proofs</code> collection.
              </li>
              <li>
                <strong>Verification &amp; Administration Logs:</strong> Role-gated College payment
                verification statuses, ASC screening decisions, finalist selections, email dispatch
                queue records, and immutable audit logs.
              </li>
            </ul>
            <p>
              Participant records and proof images are accessible strictly to the submitting team
              lead and authorised ASC staff, College payment reviewers, and admins via Firebase
              Security Rules. For data enquiries, contact{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline text-[var(--zh-chalk-ink)]">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </article>

          {/* #terms */}
          <article id="terms" className="scroll-mt-24 border-t border-[var(--zh-chalk-border)] pt-12 space-y-4">
            <p className="font-mono text-xs text-[var(--zh-accent)]">02 · TERMS AND CONDITIONS</p>
            <h2 className="font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
              Terms and Conditions
            </h2>
            <p>
              By registering for {EVENT_NAME}, every team member confirms they are an eligible woman
              student, belong to a team of 2 to 4 members, and agree to comply with all published
              competition rules and organiser instructions.
            </p>
            <p>
              The registration fee is ₹250 per head (calculated automatically as members × ₹250).
              Maximum event capacity is {EVENT_CONFIG.participation.maxParticipants} individual
              participants. Submitting a registration does not issue a Team ID automatically; teams
              must pass College payment approval and ASC staff screening approval to receive their
              sequential Team ID ({EVENT_CONFIG.registration.sampleTeamId}).
            </p>
            <p>
              Institutional awards are governed by Sri Vijay Vidyalaya College of Arts and Science.
              The one-month internship offered by Axiom Secure Crafts (ASC) to the top two teams is
              subject to ASC terms.
            </p>
          </article>

          {/* #conduct */}
          <article id="conduct" className="scroll-mt-24 border-t border-[var(--zh-chalk-border)] pt-12 space-y-4">
            <p className="font-mono text-xs text-[var(--zh-accent)]">03 · CODE OF CONDUCT</p>
            <h2 className="font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
              Code of Conduct
            </h2>
            <p>
              {EVENT_NAME} is committed to a respectful, safe, inclusive, and fair engineering
              environment. All participants must treat peers, jury members, college administrators,
              and ASC staff with professionalism.
            </p>
            <p>
              Teams must submit original work, disclose AI tool usage honestly in Stages 01 and 02,
              refrain strictly from AI tools in Stage 03 (Final Round Brainstorm), and never submit
              falsified payment receipts, duplicate UTRs, or fabricated student IDs. Violations may
              result in immediate disqualification.
            </p>
          </article>

          {/* #rules */}
          <article id="rules" className="scroll-mt-24 border-t border-[var(--zh-chalk-border)] pt-12 space-y-4">
            <p className="font-mono text-xs text-[var(--zh-accent)]">04 · OFFICIAL RULES</p>
            <h2 className="font-display text-2xl font-bold text-[var(--zh-chalk-ink)]">
              Official Rules Summary
            </h2>
            <p>
              <strong>Stage 01 — Registration &amp; Domain Intake:</strong> 2–4 women students per
              team, ₹250 per head, cap of 500 participants, dual verification by College and ASC.
            </p>
            <p>
              <strong>Stage 02 — On-Site Engineering Build (08 January 2027, 9:30 AM – 4:00 PM):</strong>{' '}
              Working adapted prototype/MVP and live demonstration; AI permitted with disclosure; jury
              selects 20 finalist teams.
            </p>
            <p>
              <strong>Stage 03 — Final Round Brainstorm:</strong> 20 finalist teams receive an unseen
              crisis, complete 5 minutes of brainstorming with AI strictly prohibited, and present a
              structured architectural defense. For full rulebook details, see the{' '}
              <Link to="/rules" className="underline text-[var(--zh-chalk-ink)]">
                Rules page
              </Link>
              .
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
