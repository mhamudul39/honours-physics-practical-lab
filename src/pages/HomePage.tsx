import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { HOME_TEXTS } from '../data/experimentsContent';
import {
  COURSES,
  EXPERIMENTS_REGISTRY,
  ExperimentRegistryEntry,
  buildCourseSections,
  getReadyExperiments,
} from '../data/experimentsRegistry';
import { selectDailyFeaturedExperiment } from '../utils/dailyLab';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';

interface HomePageProps {
  onSelectExperiment: (id: string) => void;
}

const MiniDiagram: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'measuring-instruments':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="18" y="20" width="144" height="16" rx="2" fill="#94a3b8" />
          <path d="M 18 36 L 34 36 L 34 62 L 24 62 L 18 52 Z" fill="#cbd5e1" />
          <path d="M 68 36 L 84 36 L 84 62 L 74 62 L 68 52 Z" fill="#cbd5e1" />
          <rect x="66" y="34" width="44" height="14" rx="2" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
          <line x1="34" y1="48" x2="68" y2="48" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <line x1="80" y1="20" x2="80" y2="46" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );
    case 'compound-pendulum':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="64" y="10" width="52" height="6" rx="2" fill="#475569" />
          <g transform="rotate(7 90 16)">
            <rect x="85" y="12" width="10" height="56" rx="3" fill="#cbd5e1" stroke="#64748b" strokeWidth="1" />
            <circle cx="90" cy="18" r="2" fill="#0f172a" />
            <circle cx="90" cy="27" r="2" fill="#0f172a" />
            <circle cx="90" cy="40" r="2.6" fill="#10b981" />
            <circle cx="90" cy="53" r="2" fill="#0f172a" />
            <circle cx="90" cy="62" r="2" fill="#0f172a" />
          </g>
          <polygon points="86,18 94,18 90,12" fill="#f59e0b" />
          <path d="M 66 68 Q 90 74 114 68" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'katers-pendulum':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="66" y="6" width="48" height="6" rx="2" fill="#475569" />
          <g transform="rotate(8 90 12)">
            <rect x="85" y="10" width="10" height="58" rx="3" fill="#b45309" stroke="#f59e0b" strokeWidth="1" />
            <polygon points="81,14 90,10 90,18" fill="#cbd5e1" />
            <polygon points="81,58 90,54 90,62" fill="#cbd5e1" />
            <rect x="78" y="34" width="24" height="10" rx="2" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
            <circle cx="90" cy="60" r="7" fill="#334155" stroke="#eab308" strokeWidth="1.5" />
          </g>
          <path d="M 62 66 Q 90 74 118 66" fill="none" stroke="#64748b" strokeWidth="1.2" strokeDasharray="3 3" />
        </svg>
      );
    case 'searles-apparatus':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="40" y="6" width="100" height="6" rx="2" fill="#475569" />
          <line x1="68" y1="12" x2="68" y2="50" stroke="#94a3b8" strokeWidth="1.8" />
          <line x1="112" y1="12" x2="112" y2="54" stroke="#f59e0b" strokeWidth="1.8" />
          <rect x="58" y="44" width="20" height="12" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1.2" />
          <rect x="102" y="48" width="20" height="12" rx="2" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.2" />
          <line x1="78" y1="50" x2="102" y2="52" stroke="#10b981" strokeWidth="2" />
          <rect x="105" y="60" width="14" height="10" rx="1.5" fill="#d97706" />
        </svg>
      );
    case 'meter-bridge':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="16" y="44" width="148" height="22" rx="3" fill="#6f4423" stroke="#92400e" strokeWidth="1" />
          <rect x="24" y="47" width="32" height="5" fill="#eab308" />
          <rect x="74" y="47" width="32" height="5" fill="#eab308" />
          <rect x="124" y="47" width="32" height="5" fill="#eab308" />
          <line x1="24" y1="59" x2="156" y2="59" stroke="#e2e8f0" strokeWidth="1.8" />
          <circle cx="90" cy="22" r="14" fill="#e2e8f0" stroke="#ca8a04" strokeWidth="2" />
          <line x1="90" y1="22" x2="90" y2="12" stroke="#dc2626" strokeWidth="1.8" />
          <polygon points="104,59 101,49 107,49" fill="#fbbf24" />
        </svg>
      );
    case 'sonometer':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="16" y="42" width="126" height="22" rx="3" fill="#6f4423" stroke="#92400e" strokeWidth="1" />
          <polygon points="44,42 50,32 56,42" fill="#e2e8f0" />
          <polygon points="106,42 112,32 118,42" fill="#e2e8f0" />
          <path d="M 50 32 Q 81 18 112 32" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
          <path d="M 50 32 Q 81 42 112 32" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
          <line x1="112" y1="32" x2="150" y2="32" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="152" cy="37" r="6" fill="#475569" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="158" y1="37" x2="158" y2="54" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="150" y="54" width="16" height="12" rx="2" fill="#d97706" />
        </svg>
      );
    case 'lees-disc':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <rect x="54" y="14" width="72" height="20" rx="3" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="56" y="34" width="68" height="6" rx="1" fill="#d97706" />
          <rect x="54" y="40" width="72" height="12" rx="2" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="126" y1="24" x2="146" y2="24" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="126" y1="46" x2="146" y2="46" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 90 66 Q 82 58 90 54 Q 98 58 90 66 Z" fill="#f59e0b" />
          <rect x="82" y="66" width="16" height="6" rx="1" fill="#475569" />
        </svg>
      );
    case 'flywheel':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          <circle cx="78" cy="36" r="24" fill="#1e293b" stroke="#94a3b8" strokeWidth="5" />
          <line x1="78" y1="12" x2="78" y2="60" stroke="#64748b" strokeWidth="2.5" />
          <line x1="54" y1="36" x2="102" y2="36" stroke="#64748b" strokeWidth="2.5" />
          <circle cx="78" cy="36" r="7" fill="#d97706" stroke="#fef3c7" strokeWidth="1" />
          <circle cx="78" cy="12" r="3" fill="#f8fafc" />
          <line x1="85" y1="36" x2="112" y2="36" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="112" y1="36" x2="112" y2="54" stroke="#fbbf24" strokeWidth="1.5" />
          <rect x="104" y="54" width="16" height="12" rx="2" fill="#d97706" />
        </svg>
      );
    case 'youngs-modulus-bending':
      return (
        <svg viewBox="0 0 180 76" className="w-full h-[76px]" aria-hidden="true">
          {/* Two triangular knife-edge supports */}
          <polygon points="28,44 36,30 44,44" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
          <polygon points="136,44 144,30 152,44" fill="#94a3b8" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="20" y="44" width="32" height="5" rx="1.5" fill="#334155" />
          <rect x="128" y="44" width="32" height="5" rx="1.5" fill="#334155" />
          {/* Dashed unbent reference line */}
          <line x1="26" y1="27" x2="154" y2="27" stroke="#475569" strokeWidth="1" strokeDasharray="3 3" />
          {/* Bent rectangular beam */}
          <path d="M 24 27 Q 90 42 156 27" fill="none" stroke="#cbd5e1" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M 24 27 Q 90 42 156 27" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />
          {/* Central hanger + slotted weights */}
          <line x1="90" y1="36" x2="90" y2="52" stroke="#e2e8f0" strokeWidth="1.6" />
          <rect x="80" y="52" width="20" height="6" rx="1.5" fill="#d97706" stroke="#fde68a" strokeWidth="0.7" />
          <rect x="80" y="59" width="20" height="6" rx="1.5" fill="#b45309" stroke="#fde68a" strokeWidth="0.7" />
          {/* Depression indicator arrow */}
          <line x1="90" y1="12" x2="90" y2="29" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="2 2" />
          <circle cx="90" cy="14" r="3.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
        </svg>
      );
    default:
      return null;
  }
};

export const HomePage: React.FC<HomePageProps> = ({ onSelectExperiment }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const visibleCourseSections = useMemo(
    () => buildCourseSections(COURSES, EXPERIMENTS_REGISTRY, searchQuery),
    [searchQuery]
  );

  const readyExperiments = useMemo(() => getReadyExperiments(), []);
  const featuredExperiment = useMemo(
    () => selectDailyFeaturedExperiment(readyExperiments),
    [readyExperiments]
  );

  const isSearching = searchQuery.trim().length > 0;

  const renderCard = (entry: ExperimentRegistryEntry) => {
    const isReady = entry.status === 'ready';

    if (!isReady) {
      return (
        <article
          key={entry.id}
          data-testid={`card-${entry.id}`}
          data-status="coming-soon"
          aria-disabled="true"
          className="flex flex-col justify-between gap-3.5 rounded-xl border border-slate-800/70 bg-[#0e1525] p-4 sm:p-5 opacity-65 select-none"
        >
          <div className="space-y-1.5">
            <h3 className="text-[15px] sm:text-base font-bold text-slate-300 leading-snug">
              {entry.englishName}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-1 pt-0.5">
              {entry.descriptionEn}
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
            {entry.formula ? (
              <span className="text-[11px] font-mono text-slate-500 break-words">
                {entry.formula}
              </span>
            ) : (
              <span />
            )}
            <span
              data-testid={`badge-coming-soon-${entry.id}`}
              className="inline-flex items-center px-2.5 py-1 rounded border border-slate-700/80 bg-slate-800/60 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0"
            >
              {HOME_TEXTS.comingSoon}
            </span>
          </div>
        </article>
      );
    }

    const experimentPath = `/${entry.id}`;
    const handleOpenLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      onSelectExperiment(entry.id);
    };

    return (
      <article
        key={entry.id}
        data-testid={`card-${entry.id}`}
        data-status="ready"
        onClick={() => onSelectExperiment(entry.id)}
        className="flex flex-col justify-between gap-4 rounded-xl border border-amber-500/35 bg-[#111827] p-4 sm:p-5 hover:border-amber-400/70 transition-colors cursor-pointer"
      >
        <div className="space-y-3.5">
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-3">
            <MiniDiagram id={entry.id} />
          </div>
          <div className="space-y-1">
            <h3 className="text-[15px] sm:text-base font-bold text-slate-50 leading-snug">
              <a
                href={experimentPath}
                onClick={handleOpenLink}
                className="hover:text-amber-300 transition-colors focus:outline-none focus:underline"
              >
                {entry.englishName}
              </a>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-1 pt-0.5">
              {entry.descriptionEn}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
          {entry.formula && (
            <div className="text-[11px] font-mono text-slate-400 break-words">
              {entry.formula}
            </div>
          )}
          <div className="flex items-center justify-end">
            <a
              href={experimentPath}
              onClick={handleOpenLink}
              data-testid={`open-${entry.id}`}
              className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{HOME_TEXTS.startButton}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100 flex flex-col overflow-x-clip">
      <SiteHeader activeRoute="home" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8 sm:space-y-10">
        {/* Lab of the Day — Daily Rotating Featured Ready Experiment */}
        {featuredExperiment && (
          <section
            data-testid="todays-lab-card"
            aria-label="Lab of the Day"
            className="rounded-2xl border border-sky-500/30 bg-[#111827] p-5 sm:p-7"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-300">
                  <span className="font-semibold text-amber-400">Lab of the Day</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="text-slate-300">
                    Learn instruments, take readings, plot graphs, download PDF reports.
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-50 tracking-tight leading-snug">
                    <a
                      href={`/${featuredExperiment.id}`}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                          return;
                        }
                        e.preventDefault();
                        onSelectExperiment(featuredExperiment.id);
                      }}
                      className="hover:text-amber-300 transition-colors"
                    >
                      {featuredExperiment.englishName}
                    </a>
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {featuredExperiment.descriptionEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={`/${featuredExperiment.id}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onSelectExperiment(featuredExperiment.id);
                    }}
                    data-testid="todays-lab-cta"
                    className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors whitespace-nowrap"
                  >
                    <span>{HOME_TEXTS.startButton}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                  {featuredExperiment.formula && (
                    <span className="text-xs font-mono text-slate-400 break-words">
                      {featuredExperiment.formula}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0b1120] p-4 sm:p-5 flex items-center justify-center">
                <div className="w-full max-w-[220px]">
                  <MiniDiagram id={featuredExperiment.id} />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Search Bar Row */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-xl font-semibold text-slate-50 tracking-tight">
              All Practical Experiments
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Honours Physics lab catalogue organized by course
            </p>
          </div>

          <div className="relative w-full md:w-96 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={HOME_TEXTS.searchPlaceholder}
              aria-label={HOME_TEXTS.searchPlaceholder}
              data-testid="experiment-search-input"
              className="w-full min-h-[44px] h-11 pl-10 pr-10 rounded-lg border border-slate-700 bg-[#111827] text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/40 transition-colors"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                data-testid="clear-search-btn"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-400 hover:text-slate-100 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>

        {visibleCourseSections.length === 0 ? (
          <section
            data-testid="search-empty-state"
            className="rounded-xl border border-slate-800 bg-[#111827]/70 px-6 py-10 text-center space-y-3"
          >
            <p className="text-sm text-slate-300">
              No matching experiments for{' '}
              <span className="font-mono text-slate-100">"{searchQuery.trim()}"</span>
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-200 hover:border-amber-500/50 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          </section>
        ) : (
          visibleCourseSections.map((section) => (
            <section
              key={section.sectionId}
              id={section.sectionId}
              data-testid={`section-${section.sectionId}`}
              className="scroll-mt-20 space-y-4"
            >
              <div className="border-b border-slate-800 pb-2.5">
                <h2 className="text-lg sm:text-xl font-semibold text-slate-100 leading-snug">
                  {section.course.englishName}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {section.experiments.map(renderCard)}
              </div>
            </section>
          ))
        )}
      </main>

      <SiteFooter />
    </div>
  );
};
