import React, { useMemo } from 'react';
import {
  EXPERIMENTS_REGISTRY,
  getExperimentCounts,
} from '../data/experimentsRegistry';
import { useAppNavigate } from '../utils/navigationContext';
import { BrandLogo } from './BrandLogo';

interface SiteHeaderProps {
  activeRoute?: 'home' | 'about' | 'contact' | 'not-found';
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ activeRoute }) => {
  const navigate = useAppNavigate();
  const counts = useMemo(() => getExperimentCounts(EXPERIMENTS_REGISTRY), []);

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: 'home' | 'about'
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (target === 'home' && activeRoute === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate(target);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1120]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-4">
        {/* Left: Inline SVG logo + two-line title + PHYSICS LAB BD */}
        <a
          href="/"
          onClick={(e) => handleLink(e, 'home')}
          data-testid="brand-home-link"
          className="inline-flex items-center gap-3 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded-lg"
        >
          <BrandLogo className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform duration-200 group-hover:scale-[1.03]" />
          <div className="min-w-0">
            <div className="text-[15px] sm:text-base font-bold text-slate-50 leading-[1.18] tracking-tight group-hover:text-amber-300 transition-colors">
              <span className="block">Honours Physics</span>
              <span className="block">Practical Lab</span>
            </div>
            <div className="text-[10px] font-mono font-medium tracking-[0.2em] text-sky-400/90 leading-none mt-1">
              PHYSICS LAB BD
            </div>
          </div>
        </a>

        {/* Right: Amber pill About button + small total/ready count right underneath */}
        <div className="flex flex-col items-end shrink-0 gap-1">
          <a
            href="/about"
            onClick={(e) => handleLink(e, 'about')}
            data-testid="header-about-btn"
            aria-current={activeRoute === 'about' ? 'page' : undefined}
            className={`inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeRoute === 'about'
                ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300/60'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
            }`}
          >
            About
          </a>
          <div
            data-testid="experiment-counts-badge"
            className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap leading-none"
          >
            <span>{counts.total} Total</span>
            <span className="mx-1 text-slate-600" aria-hidden="true">·</span>
            <span className="text-emerald-400 font-medium">{counts.ready} Ready</span>
          </div>
        </div>
      </div>
    </header>
  );
};
