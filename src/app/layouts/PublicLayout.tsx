import { lazy, Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/src/components/navigation/Navbar';
import { Footer } from '@/src/components/navigation/Footer';
import { PageTransition } from '@/src/components/motion/Reveal';
import { ScrollProgress } from '@/src/components/motion/ScrollProgress';

const BackgroundCanvas = lazy(() => import('@/src/components/motion/BackgroundCanvas'));

export function PublicLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--zh-bg)] text-[var(--zh-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:bg-[var(--zh-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--zh-on-accent)]"
      >
        Skip to main content
      </a>
      <ScrollProgress />
      <Suspense fallback={null}>
        <BackgroundCanvas />
      </Suspense>
      <Navbar />
      <main id="main-content" className="relative z-10 flex-1">
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
