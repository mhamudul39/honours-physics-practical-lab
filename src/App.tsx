import React, { Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
  AppRoute,
  getExperimentById,
} from './data/experimentsRegistry';
import {
  resolveLegacyHashRedirect,
  resolveLocationRoute,
} from './utils/shareLink';
import { applyRouteSeo } from './utils/seo';
import { NavigationProvider } from './utils/navigationContext';
import { preloadLearningGuide } from './data/loadLearningGuide';

const HomePage = React.lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const NotFoundPage = React.lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));

interface RouteState {
  route: AppRoute;
  pathname: string;
  pendingRedirect: string | null;
}

function getInitialRouteState(): RouteState {
  if (typeof window === 'undefined') {
    return { route: 'home', pathname: '/', pendingRedirect: null };
  }
  const { route, redirectTo } = resolveLocationRoute(
    window.location.pathname,
    window.location.hash
  );
  if (redirectTo !== null) {
    return { route, pathname: redirectTo, pendingRedirect: redirectTo };
  }
  return {
    route,
    pathname: window.location.pathname || '/',
    pendingRedirect: null,
  };
}

function RouteLoadingFallback({ label }: { label?: string }) {
  return (
    <div
      data-testid="route-loading-indicator"
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#0b1120] text-slate-200 flex flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <div
        className="w-9 h-9 rounded-full border-[3px] border-slate-800 border-t-amber-400 animate-spin"
        aria-hidden="true"
      />
      <p className="text-sm sm:text-base font-semibold text-slate-100">
        {label ?? 'Loading experiment...'}
      </p>
      <p className="text-xs font-mono text-slate-400">
        Preparing interactive apparatus and lab notebook
      </p>
    </div>
  );
}

export default function App() {
  const [routeState, setRouteState] = useState<RouteState>(getInitialRouteState);
  const { route, pathname, pendingRedirect } = routeState;

  useLayoutEffect(() => {
    if (pendingRedirect === null || typeof window === 'undefined') {
      return;
    }
    const target = `${pendingRedirect}${window.location.search}`;
    if (
      window.location.pathname !== pendingRedirect ||
      window.location.hash !== ''
    ) {
      window.history.replaceState({ route }, '', target);
    }
    setRouteState((prev) =>
      prev.pendingRedirect === null ? prev : { ...prev, pendingRedirect: null }
    );
  }, [pendingRedirect, route]);

  const navigate = useCallback((next: AppRoute, hash?: string) => {
    const normalizedRoute =
      next === 'home' ? 'home' : next.replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase();
    const nextPath = normalizedRoute === 'home' ? '/' : `/${normalizedRoute}`;
    const normalizedHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
    const fullTarget = `${nextPath}${normalizedHash}`;
    if (typeof window !== 'undefined') {
      applyRouteSeo(normalizedRoute);
      if (
        window.location.pathname !== nextPath ||
        window.location.hash !== normalizedHash
      ) {
        window.history.pushState({ route: normalizedRoute }, '', fullTarget);
      }
    }
    setRouteState({ route: normalizedRoute, pathname: nextPath, pendingRedirect: null });
    if (typeof window !== 'undefined') {
      if (normalizedHash) {
        const targetId = normalizedHash.slice(1);
        window.setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' });
          }
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const { route: resolved, redirectTo } = resolveLocationRoute(
        window.location.pathname,
        window.location.hash
      );
      if (redirectTo !== null) {
        const target = `${redirectTo}${window.location.search}`;
        window.history.replaceState({ route: resolved }, '', target);
        setRouteState({
          route: resolved,
          pathname: redirectTo,
          pendingRedirect: null,
        });
      } else {
        setRouteState({
          route: resolved,
          pathname: window.location.pathname || '/',
          pendingRedirect: null,
        });
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };

    const onHashChange = () => {
      const redirectTo = resolveLegacyHashRedirect(window.location.hash);
      if (redirectTo !== null) {
        const { route: resolved } = resolveLocationRoute(redirectTo, '');
        const target = `${redirectTo}${window.location.search}`;
        window.history.replaceState({ route: resolved }, '', target);
        setRouteState({
          route: resolved,
          pathname: redirectTo,
          pendingRedirect: null,
        });
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  useLayoutEffect(() => {
    applyRouteSeo(route);
    if (
      route !== 'home' &&
      route !== 'about' &&
      route !== 'contact' &&
      route !== 'not-found'
    ) {
      preloadLearningGuide(route);
    }
  }, [route]);

  const renderContent = () => {
    if (route === 'not-found') {
      return (
        <Suspense fallback={<RouteLoadingFallback label="Loading..." />}>
          <NotFoundPage
            requestedPath={pathname}
            onGoHome={() => navigate('home')}
            onSelectExperiment={(id) => navigate(id)}
          />
        </Suspense>
      );
    }

    if (route === 'about') {
      return (
        <Suspense fallback={<RouteLoadingFallback label="Loading About page..." />}>
          <AboutPage />
        </Suspense>
      );
    }

    if (route === 'contact') {
      return (
        <Suspense fallback={<RouteLoadingFallback label="Loading Contact page..." />}>
          <ContactPage />
        </Suspense>
      );
    }

    if (route !== 'home') {
      const entry = getExperimentById(route);
      if (entry?.component) {
        preloadLearningGuide(entry.id);
        const ExperimentComponent = entry.component;
        return (
          <Suspense
            fallback={
              <RouteLoadingFallback label={`Loading ${entry.englishName}...`} />
            }
          >
            <ExperimentComponent onBackHome={() => navigate('home')} />
          </Suspense>
        );
      }
      return (
        <Suspense fallback={<RouteLoadingFallback label="Loading..." />}>
          <NotFoundPage
            requestedPath={pathname}
            onGoHome={() => navigate('home')}
            onSelectExperiment={(id) => navigate(id)}
          />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<RouteLoadingFallback label="Loading Physics Practical Lab..." />}>
        <HomePage onSelectExperiment={(id) => navigate(id)} />
      </Suspense>
    );
  };

  return (
    <NavigationProvider navigate={navigate}>
      {renderContent()}
    </NavigationProvider>
  );
}
