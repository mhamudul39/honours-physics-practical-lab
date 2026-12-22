import React from 'react';
import { ArrowRight, Compass, Home } from 'lucide-react';
import {
  getAnyExperimentById,
  getReadyExperiments,
} from '../data/experimentsRegistry';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';

interface NotFoundPageProps {
  requestedPath: string;
  onGoHome: () => void;
  onSelectExperiment: (id: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  requestedPath,
  onGoHome,
  onSelectExperiment,
}) => {
  const cleanedSlug = requestedPath.replace(/^\/+/, '').replace(/\/+$/, '');
  const plannedEntry = cleanedSlug ? getAnyExperimentById(cleanedSlug) : undefined;
  const readyExperiments = getReadyExperiments();

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    action: () => void
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    action();
  };

  return (
    <div
      data-testid="not-found-page"
      className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col overflow-x-clip"
    >
      <SiteHeader activeRoute="not-found" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-400 mx-auto">
            <Compass className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-mono tracking-wider uppercase text-amber-400">
              404 · Not Found
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
              Page Not Found
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Sorry, the experiment or page you are looking for does not exist in this lab.
            </p>
          </div>

          {requestedPath && (
            <div className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-800 bg-[#0b1120] text-xs font-mono text-slate-400 max-w-full break-all">
              {requestedPath}
            </div>
          )}

          {plannedEntry && plannedEntry.status === 'coming-soon' && (
            <div
              data-testid="not-found-coming-soon-notice"
              className="max-w-xl mx-auto rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-200 leading-relaxed"
            >
              <strong>{plannedEntry.englishName}</strong> is currently under development and will be added to the lab soon.
            </div>
          )}

          <div className="pt-2">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, onGoHome)}
              data-testid="not-found-home-link"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to Home</span>
            </a>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100 border-b border-slate-800 pb-2">
            Ready Experiments
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {readyExperiments.map((exp) => (
              <a
                key={exp.id}
                href={`/${exp.id}`}
                onClick={(e) => handleLinkClick(e, () => onSelectExperiment(exp.id))}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3.5 hover:border-amber-500/50 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-100 group-hover:text-amber-300 transition-colors truncate">
                    {exp.englishName}
                  </div>
                  {exp.formula && (
                    <div className="text-xs font-mono text-slate-400 truncate mt-0.5">
                      {exp.formula}
                    </div>
                  )}
                </div>
                <ArrowRight
                  className="w-4 h-4 text-slate-500 group-hover:text-amber-400 shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
