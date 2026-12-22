import React, { createContext, useContext, useState } from 'react';
import { Home, Printer } from 'lucide-react';
import { SHARE_TEXTS } from '../data/experimentsContent';
import { getExperimentById } from '../data/experimentsRegistry';
import {
  ExperimentLearningGuide,
  getLearningGuide,
} from '../data/learningGuides';
import { CopyLinkButton } from './CopyLinkButton';
import { InstrumentGuideSection } from './InstrumentGuideSection';
import { StepByStepGuideSection } from './StepByStepGuideSection';

const ApparatusHighlightContext = createContext<string | null>(null);
const ExperimentIdContext = createContext<string | null>(null);

export function useApparatusHighlight(): string | null {
  return useContext(ApparatusHighlightContext);
}

export function useShellExperimentId(): string | null {
  return useContext(ExperimentIdContext);
}

interface HighlightGroupProps {
  partKey: string;
  children: React.ReactNode;
}

/**
 * Wraps an SVG apparatus part so opening its Instrument Guide card or stepping
 * onto its Step-by-Step Guide instruction highlights that exact part on the drawing.
 */
export const HighlightGroup: React.FC<HighlightGroupProps> = ({ partKey, children }) => {
  const activePart = useApparatusHighlight();
  const isHighlighted = activePart === partKey;

  return (
    <g
      data-part-key={partKey}
      data-highlighted={isHighlighted ? 'true' : undefined}
      className={isHighlighted ? 'apparatus-part-highlighted' : undefined}
    >
      {children}
    </g>
  );
};

interface ExperimentShellProps {
  experimentId: string;
  title: string;
  subtitle: string;
  printButtonLabel: string;
  onBackHome: () => void;
  onOpenReport?: () => void;
  footerFormula: string;
  /** Optional override; defaults automatically to EXPERIMENT_LEARNING_GUIDES[experimentId] */
  learningGuide?: ExperimentLearningGuide;
  /** Optional slot displayed right below the title/subtitle and above the guides (e.g. instrument tabs) */
  topSlot?: React.ReactNode;
  /** Thumb-reachable sticky control bar shown on mobile (< md) only */
  mobileStickyBar?: React.ReactNode;
  children: React.ReactNode;
  reportModal: React.ReactNode;
}

const scrollToSection = (sectionId: string) => {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
};

export const ExperimentShell: React.FC<ExperimentShellProps> = ({
  experimentId,
  title,
  subtitle,
  printButtonLabel,
  onBackHome,
  footerFormula,
  learningGuide,
  topSlot,
  mobileStickyBar,
  children,
  reportModal,
}) => {
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);
  const resolvedGuide = learningGuide ?? getLearningGuide(experimentId);
  const registryEntry = getExperimentById(experimentId);
  const displayTitle = registryEntry ? registryEntry.englishName : title;
  const displaySubtitle = registryEntry ? registryEntry.banglaName : subtitle;

  const handlePrintReport = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <ExperimentIdContext.Provider value={experimentId}>
      <ApparatusHighlightContext.Provider value={highlightedPart}>
        <div className="experiment-shell-root min-h-screen bg-[#0b1120] text-slate-100 overflow-x-clip">
          <div
            className={`no-print flex flex-col min-h-screen ${
              mobileStickyBar ? 'pb-32 md:pb-0' : ''
            }`}
          >
            {/* Consistent 3-Zone Top Bar */}
            <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1120]/95 backdrop-blur-sm">
              <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-14 md:min-h-16 py-2 flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                  <a
                    href="/"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onBackHome();
                    }}
                    data-testid="nav-home-link"
                    className="inline-flex items-center gap-1.5 min-h-[40px] md:min-h-0 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/70 text-xs sm:text-sm font-medium text-slate-200 hover:text-amber-300 hover:border-amber-500/40 transition-colors shrink-0 whitespace-nowrap"
                  >
                    <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{SHARE_TEXTS.home}</span>
                  </a>
                  <span
                    data-testid="sticky-header-title"
                    className="text-xs sm:text-sm md:text-base font-semibold tracking-tight text-slate-100 leading-tight break-words"
                  >
                    {displayTitle}
                  </span>
                </div>

                <nav
                  aria-label="এক্সপেরিমেন্ট সেকশন নেভিগেশন"
                  className="hidden lg:flex items-center gap-5 text-sm text-slate-400"
                >
                  {resolvedGuide && (
                    <button
                      type="button"
                      onClick={() => scrollToSection('instrument-guide')}
                      className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Guide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => scrollToSection('apparatus')}
                    className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Apparatus
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('data-table')}
                    className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Data
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('calculation')}
                    className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Calculation
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('result')}
                    className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Result
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('viva')}
                    className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Viva
                  </button>
                </nav>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <CopyLinkButton experimentId={experimentId} variant="header" />
                  <button
                    type="button"
                    onClick={handlePrintReport}
                    data-testid="header-print-btn"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] md:min-h-0 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="hidden md:inline">{printButtonLabel}</span>
                    <span className="md:hidden">Print</span>
                  </button>
                </div>
              </div>
            </header>

            <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 md:py-9 space-y-3 md:space-y-8">
              <section className="space-y-0.5 md:space-y-1.5 border-b border-slate-800/80 pb-2.5 md:pb-5">
                <h1 className="text-lg sm:text-2xl md:text-3xl font-semibold text-slate-50 tracking-tight leading-snug">
                  {displayTitle}
                </h1>
                <p className="text-[15px] md:text-base text-slate-300 leading-snug md:leading-relaxed max-w-2xl">
                  {displaySubtitle}
                </p>
              </section>

              {topSlot}

              {/* Standing template order: 1. Instrument Guide, 2. Step-by-Step Guide */}
              {resolvedGuide && (
                <>
                  <InstrumentGuideSection
                    instruments={resolvedGuide.instruments}
                    activePartKey={highlightedPart}
                    onSelectPart={setHighlightedPart}
                  />
                  <StepByStepGuideSection
                    steps={resolvedGuide.steps}
                    onHighlightPart={setHighlightedPart}
                  />
                </>
              )}

              {children}
            </main>

            <footer className="border-t border-slate-800/80 py-6 mt-6 md:mt-8">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
                <div className="text-center sm:text-left break-words max-w-full">{footerFormula}</div>
                <div className="flex items-center gap-4">
                  <CopyLinkButton experimentId={experimentId} variant="card" />
                  <button
                    type="button"
                    onClick={handlePrintReport}
                    data-testid="footer-print-btn"
                    className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-amber-400 hover:text-amber-300 transition-colors cursor-pointer font-sans font-medium whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    {printButtonLabel}
                  </button>
                </div>
              </div>
            </footer>
          </div>

          {mobileStickyBar}
          {reportModal}
        </div>
      </ApparatusHighlightContext.Provider>
    </ExperimentIdContext.Provider>
  );
};
