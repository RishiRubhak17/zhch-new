import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HourglassLogo } from '@/src/components/brand/HourglassLogo';

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Home', num: '01' },
  { to: '/about', label: 'About', num: '02' },
  { to: '/themes', label: 'Themes', num: '03' },
  { to: '/challenges', label: 'Challenges', num: '04' },
  { to: '/schedule', label: 'Schedule', num: '05' },
  { to: '/rules', label: 'Rules', num: '06' },
  { to: '/faq', label: 'FAQ', num: '07' },
  { to: '/contact', label: 'Contact', num: '08' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[var(--zh-hairline)] transition-all duration-150 ${
        scrolled
          ? 'bg-[var(--zh-bg)]/90 backdrop-blur-md'
          : 'bg-[var(--zh-bg)]/95 backdrop-blur-sm'
      }`}
    >
      <div
        className={`mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-5 sm:px-8 transition-all duration-150 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Zone 1: Hourglass Lockup */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          aria-label="Zero Hour Hackathon 2027 home"
          className="shrink-0"
        >
          <HourglassLogo compact={scrolled} />
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 xl:gap-7">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-4 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[var(--zh-text)] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[var(--zh-accent-bright)]'
                    : 'text-[var(--zh-text-muted)] hover:text-[var(--zh-text)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/register"
            onClick={() => setMobileOpen(false)}
            className="zh-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <span>Register</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="zh-mobile-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center border border-[var(--zh-hairline)] text-[var(--zh-text)] transition-colors hover:border-[var(--zh-accent-bright)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Full-Screen Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="zh-mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-14 bottom-0 z-50 overflow-y-auto border-t border-[var(--zh-hairline)] bg-[var(--zh-bg)] px-5 py-6 lg:hidden"
          >
            <div className="mx-auto flex max-w-lg flex-col divide-y divide-[var(--zh-hairline)]">
              {PUBLIC_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between py-4 text-base font-medium transition-colors ${
                      isActive
                        ? 'text-[var(--zh-accent-bright)]'
                        : 'text-[var(--zh-text)] hover:text-[var(--zh-accent-bright)]'
                    }`
                  }
                >
                  <span>
                    <span className="mr-3 font-mono text-xs text-[var(--zh-accent-bright)] tabular-nums">
                      {item.num}.
                    </span>
                    {item.label}
                  </span>
                  <ArrowUpRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                </NavLink>
              ))}
            </div>

            <div className="mx-auto mt-8 max-w-lg">
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="zh-btn-primary flex w-full items-center justify-center gap-2 px-6 py-4 text-sm font-semibold"
              >
                <span>Register Your Team</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
