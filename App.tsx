import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import FloatingChrome from './components/FloatingChrome';
import FloatingDock from './components/FloatingDock';
import HeroStage from './components/HeroStage';
import FeaturedProjects from './components/FeaturedProjects';
import ServicesCapabilities from './components/ServicesCapabilities';
import ProductLab from './components/ProductLab';
import DeliveryProcess from './components/DeliveryProcess';
import TeamAndReviews from './components/TeamAndReviews';
import FooterContact from './components/FooterContact';
import CasesPage from './components/CasesPage';
import CaseStudyPage from './components/CaseStudyPage';
import AboutPage from './components/AboutPage';
import {
  getInitialCachedProjects,
  fetchProjectsFromSheet,
  buildLocalizedProjects,
  fetchReviewsFromSheet,
  buildLocalizedReviews,
  fetchTeamFromSheet,
  buildLocalizedTeam,
} from './services/projectsService';
import {
  initMagneticControls,
  initScrollReveals,
  prefersReducedMotion,
  smoothScrollTo,
  smoothScrollToElement,
} from './utils/fluidMotion';
import { InquiryContext, RouteView } from './types';

function parseHashRoute(): RouteView {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash || hash === '/' || hash === '') return { page: 'home' };
  if (hash === '/cases') return { page: 'cases' };
  if (hash.startsWith('/cases/')) {
    const slug = decodeURIComponent(hash.slice('/cases/'.length));
    return { page: 'case', slug };
  }
  if (hash.startsWith('/about')) {
    const [, sec] = hash.split('?');
    return { page: 'about', section: sec };
  }
  return { page: 'home' };
}

function routeToHash(view: RouteView): string {
  if (view.page === 'cases') return '#/cases';
  if (view.page === 'case') return `#/cases/${encodeURIComponent(view.slug)}`;
  if (view.page === 'about') return view.section ? `#/about?${view.section}` : '#/about';
  return '#/';
}

function routeKey(view: RouteView): string {
  if (view.page === 'case') return `case:${view.slug}`;
  if (view.page === 'about') return `about:${view.section || ''}`;
  return view.page;
}

const AppShell: React.FC = () => {
  const { language } = useLanguage();
  const [route, setRoute] = useState<RouteView>(() => parseHashRoute());
  const [transitionStage, setTransitionStage] = useState<'idle' | 'leaving' | 'entering'>('entering');
  const [sweepKey, setSweepKey] = useState(0);
  const [rawProjects, setRawProjects] = useState<Awaited<ReturnType<typeof fetchProjectsFromSheet>>>(
    () => getInitialCachedProjects()
  );
  const [projectsLoading, setProjectsLoading] = useState<boolean>(
    () => getInitialCachedProjects().length === 0
  );
  const [rawReviews, setRawReviews] = useState<Awaited<ReturnType<typeof fetchReviewsFromSheet>>>([]);
  const [rawTeam, setRawTeam] = useState<Awaited<ReturnType<typeof fetchTeamFromSheet>>>([]);
  const [inquiryContext, setInquiryContext] = useState<InquiryContext | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchProjectsFromSheet()
      .then((data) => {
        if (data.length > 0) setRawProjects(data);
      })
      .finally(() => setProjectsLoading(false));
    fetchReviewsFromSheet().then(setRawReviews);
    fetchTeamFromSheet().then(setRawTeam);
  }, []);

  // Delegated magnetic button float
  useEffect(() => initMagneticControls(), []);

  // Top hairline scroll progress bar (GPU scaleX, zero React re-renders)
  useEffect(() => {
    let rafId = 0;
    const updateBar = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateBar);
    };
    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [route]);

  // Re-arm scroll reveals after every view mount or project load
  useEffect(() => {
    const id = window.setTimeout(() => {
      initScrollReveals(document);
    }, 40);
    return () => window.clearTimeout(id);
  }, [route, rawProjects.length]);

  useEffect(() => {
    const onRouteChange = () => {
      const next = parseHashRoute();
      setRoute(next);
      setTransitionStage('entering');
      setSweepKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  const navigate = useCallback(
    (view: RouteView, sectionId?: string) => {
      const nextHash = routeToHash(view);
      const targetId =
        sectionId ||
        (view.page === 'about' && view.section
          ? view.section === 'ecosystem'
            ? 'about-ecosystem'
            : view.section === 'team'
            ? 'about-team'
            : view.section
          : undefined);

      const isSamePage =
        view.page === route.page &&
        (view.page !== 'case' || (route.page === 'case' && view.slug === route.slug));

      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }

      if (isSamePage) {
        if (targetId) {
          smoothScrollToElement(targetId, 88);
        } else {
          smoothScrollTo(0, 620);
        }
        return;
      }

      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }

      const delay = prefersReducedMotion() ? 0 : 170;
      setSweepKey((k) => k + 1);
      setTransitionStage('leaving');

      transitionTimerRef.current = window.setTimeout(() => {
        setRoute(view);
        setTransitionStage('entering');
        window.scrollTo(0, 0);

        if (targetId) {
          window.setTimeout(() => {
            smoothScrollToElement(targetId, 88);
          }, 80);
        }
      }, delay);
    },
    [route]
  );

  const projects = buildLocalizedProjects(rawProjects, language, projectsLoading);
  const reviews = buildLocalizedReviews(rawReviews, language);
  const team = buildLocalizedTeam(rawTeam, language);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-page)', color: 'var(--c-text-1)' }}>
      {/* Live hairline reading progress + route transition sweep */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="scroll-progress-bar" />
        {sweepKey > 0 && <div key={sweepKey} className="route-sweep-bar" />}
      </div>

      <FloatingChrome route={route} onNavigate={navigate} />

      <main
        key={routeKey(route)}
        className={`route-stage ${transitionStage !== 'idle' ? `route-stage--${transitionStage}` : ''}`}
        onAnimationEnd={() => {
          if (transitionStage === 'entering') setTransitionStage('idle');
        }}
      >
        {route.page === 'home' && (
          <>
            <HeroStage onNavigate={navigate} />
            <FeaturedProjects projects={projects} onNavigate={navigate} />
            <ServicesCapabilities
              onNavigate={navigate}
              onSelectService={(ctx) => setInquiryContext(ctx)}
            />
            <ProductLab
              onAttachContext={(ctx) => setInquiryContext(ctx)}
              onNavigate={navigate}
            />
            <DeliveryProcess onNavigate={navigate} />
            <TeamAndReviews team={team} reviews={reviews} onNavigate={navigate} />
          </>
        )}

        {route.page === 'cases' && (
          <CasesPage projects={projects} onNavigate={navigate} />
        )}

        {route.page === 'case' && (
          <CaseStudyPage
            projects={projects}
            slug={route.slug}
            onNavigate={navigate}
            onAttachContext={(ctx) => setInquiryContext(ctx)}
          />
        )}

        {route.page === 'about' && <AboutPage />}
      </main>

      <FooterContact
        onNavigate={navigate}
        inquiryContext={inquiryContext}
        onClearContext={() => setInquiryContext(null)}
      />

      <FloatingDock onNavigate={navigate} route={route} />
    </div>
  );
};

const App: React.FC = () => (
  <LanguageProvider>
    <AppShell />
  </LanguageProvider>
);

export default App;
