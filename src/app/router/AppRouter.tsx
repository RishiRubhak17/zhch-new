import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from '@/src/app/layouts/PublicLayout';
import { CustomCursor } from '@/src/components/cursor/CustomCursor';
import { IntroSequence } from '@/src/components/motion/IntroSequence';
import { usePageTitle } from '@/src/hooks/usePageTitle';
import { HomePage } from '@/src/pages/Home';
import { AboutPage } from '@/src/pages/About';
import { ThemesPage } from '@/src/pages/Themes';
import { ChallengesPage } from '@/src/pages/Challenges';
import { SchedulePage } from '@/src/pages/Schedule';
import { RulesPage } from '@/src/pages/Rules';
import { RegisterPage } from '@/src/pages/Register';
import { FaqPage } from '@/src/pages/FAQ';
import { ContactPage } from '@/src/pages/Contact';
import { LegalPage } from '@/src/pages/Legal/LegalPages';
import { StaffPortalPage } from '@/src/portals/staff/StaffPortal';
import { CollegePortalPage } from '@/src/portals/college/CollegePortal';

function NotFoundPage() {
  usePageTitle('404 — Page Not Found');
  return (
    <section className="mx-auto max-w-[1000px] px-5 py-28 text-center sm:px-8">
      <p className="font-mono text-xs tracking-[0.14em] text-[var(--zh-accent-bright)]">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="mt-4 font-display text-4xl font-bold text-[var(--zh-text)]">
        Route Disconnected
      </h1>
      <p className="mt-4 text-sm text-[var(--zh-text-muted)]">
        The requested endpoint does not exist in the Zero Hour 2027 architecture.
      </p>
      <Link
        to="/"
        className="zh-btn-primary mt-8 inline-block px-6 py-3 text-sm font-semibold"
      >
        Back to Home
      </Link>
    </section>
  );
}

function RouterContent() {
  const { pathname } = useLocation();
  const isPortalRoute = pathname.startsWith('/staff') || pathname.startsWith('/college');

  return (
    <>
      <CustomCursor />
      <IntroSequence disableOnRoute={isPortalRoute} />
      <Routes>
        {/* Public Multi-Page Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/themes" element={<ThemesPage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="/legal/privacy" element={<LegalPage defaultSection="privacy" />} />
          <Route path="/legal/terms" element={<LegalPage defaultSection="terms" />} />
          <Route path="/legal/code-of-conduct" element={<LegalPage defaultSection="conduct" />} />
          <Route path="/legal/official-rules" element={<LegalPage defaultSection="rules" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Independent Restricted Admin Portals (excluded from public nav/footer) */}
        <Route path="/staff" element={<StaffPortalPage />} />
        <Route path="/college" element={<CollegePortalPage />} />
      </Routes>
    </>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <RouterContent />
    </BrowserRouter>
  );
}
