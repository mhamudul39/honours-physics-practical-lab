import { Suspense, useEffect, useState } from 'react';
import {
  AppRoute,
  buildDocumentTitle,
  getExperimentById,
} from './data/experimentsRegistry';
import { resolveRouteFromHash } from './utils/shareLink';
import { HomePage } from './pages/HomePage';

function getInitialRoute(): AppRoute {
  return resolveRouteFromHash(window.location.hash) ?? 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  const navigate = (next: AppRoute) => {
    const nextHash = next === 'home' ? '#/' : `#/${next}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  useEffect(() => {
    const onHashChange = () => {
      const resolved = resolveRouteFromHash(window.location.hash);
      if (resolved !== null) {
        setRoute(resolved);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = buildDocumentTitle(route);
  }, [route]);

  if (route !== 'home') {
    const entry = getExperimentById(route);
    if (entry?.component) {
      const ExperimentComponent = entry.component;
      return (
        <Suspense fallback={<div className="min-h-screen bg-[#0b1120]" />}>
          <ExperimentComponent onBackHome={() => navigate('home')} />
        </Suspense>
      );
    }
  }

  return <HomePage onSelectExperiment={(id) => navigate(id)} />;
}
