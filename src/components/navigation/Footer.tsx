import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { CONTACT_EMAIL, EVENT_NAME } from '@/src/config';
import { EVENT_CONFIG } from '@/src/content/event';
import { HourglassLogo } from '@/src/components/brand/HourglassLogo';
import { useTheme, ZH_THEMES, type ZhThemeId } from '@/src/hooks/useTheme';

const WORDMARK_CHARS = 'Zero Hour 2027'.split('');

/**
 * Public website footer.
 * Admin portals (/staff and /college) remain excluded from public links.
 */
export function Footer() {
  const { theme, setTheme } = useTheme();
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wordmarkRef,
    offset: ['start end', 'end end'],
  });
  const ruleScaleX = useTransform(scrollYProgress, [0, 1], [0.15, 1]);

  return (
    <footer className="relative z-10 border-t border-[var(--zh-hairline)] bg-[var(--zh-bg)] text-[var(--zh-text-muted)]">
      <div className="mx-auto max-w-[1400px] px-5 pt-16 pb-10 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Identity & Organisers */}
          <div className="lg:col-span-5">
            <Link to="/" aria-label={EVENT_NAME}>
              <HourglassLogo />
            </Link>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--zh-text-muted)]">
              {EVENT_CONFIG.identity.heroDescription}
            </p>

            <p className="mt-5 text-xs">
              Official enquiries:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-mono text-[var(--zh-text)] underline decoration-[var(--zh-accent-bright)] underline-offset-4 hover:text-[var(--zh-accent-bright)]"
              >
                {CONTACT_EMAIL}
              </a>
            </p>

            <div className="mt-6 border-t border-[var(--zh-hairline)] pt-5 text-xs space-y-1">
              <p className="font-medium text-[var(--zh-text)]">Organised by</p>
              <p>{EVENT_CONFIG.organisers.asc.name} (ASC)</p>
              <p>{EVENT_CONFIG.organisers.college.name}</p>
            </div>
          </div>

          {/* EVENT Links */}
          <div className="lg:col-span-4">
            <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--zh-text)]">
              EVENT
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-[var(--zh-text)] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[var(--zh-text)] transition-colors">About</Link></li>
              <li><Link to="/themes" className="hover:text-[var(--zh-text)] transition-colors">Themes</Link></li>
              <li><Link to="/challenges" className="hover:text-[var(--zh-text)] transition-colors">Challenges</Link></li>
              <li><Link to="/schedule" className="hover:text-[var(--zh-text)] transition-colors">Schedule</Link></li>
              <li><Link to="/register" className="hover:text-[var(--zh-text)] transition-colors">Register</Link></li>
              <li><Link to="/rules" className="hover:text-[var(--zh-text)] transition-colors">Rules</Link></li>
              <li><Link to="/faq" className="hover:text-[var(--zh-text)] transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-[var(--zh-text)] transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* LEGAL Links & Theme Switcher */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-8">
            <div>
              <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-[var(--zh-text)]">
                LEGAL
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/legal#privacy" className="hover:text-[var(--zh-text)] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/legal#terms" className="hover:text-[var(--zh-text)] transition-colors">
                    Terms and Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/legal#conduct" className="hover:text-[var(--zh-text)] transition-colors">
                    Code of Conduct
                  </Link>
                </li>
                <li>
                  <Link to="/legal#rules" className="hover:text-[var(--zh-text)] transition-colors">
                    Official Rules
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <label
                htmlFor="zh-theme-select"
                className="block font-mono text-[11px] tracking-[0.12em] text-[var(--zh-text-muted)]"
              >
                SURFACE THEME
              </label>
              <select
                id="zh-theme-select"
                value={theme}
                onChange={(e) => setTheme(e.target.value as ZhThemeId)}
                className="mt-2 w-full border border-[var(--zh-hairline)] bg-[var(--zh-surface)] px-3 py-2 text-xs text-[var(--zh-text)] focus:border-[var(--zh-accent-bright)] focus:outline-none"
              >
                {ZH_THEMES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Oversized Letter-Stagger Wordmark with Scroll-Linked Rule */}
        <div ref={wordmarkRef} className="mt-14 pt-6 border-t border-[var(--zh-hairline)]">
          <div className="overflow-hidden py-2">
            <p
              aria-label="Zero Hour 2027"
              className="flex flex-wrap font-display text-[clamp(2.25rem,8vw,6.25rem)] font-extrabold leading-none tracking-tight text-[var(--zh-text)]"
            >
              {WORDMARK_CHARS.map((ch, idx) => (
                <motion.span
                  key={`${ch}-${idx}`}
                  initial={reduced ? undefined : { y: 28, opacity: 0 }}
                  whileInView={reduced ? undefined : { y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.38,
                    delay: idx * 0.022,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={ch === ' ' ? 'w-[0.28em]' : idx >= 10 ? 'text-[var(--zh-accent-bright)]' : ''}
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </motion.span>
              ))}
            </p>
          </div>

          <motion.div
            aria-hidden="true"
            className="mt-4 h-[1px] w-full origin-left bg-[var(--zh-accent-bright)]"
            style={reduced ? undefined : { scaleX: ruleScaleX }}
          />

          <div className="mt-5 flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>© 2027 {EVENT_NAME}. Axiom Secure Crafts × Sri Vijay Vidyalaya College of Arts and Science.</p>
            <p className="font-mono tabular-nums">
              Women students only · {EVENT_CONFIG.participation.registrationFee} · Max {EVENT_CONFIG.participation.maxParticipants} participants
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
