import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Home, Loader2, MessageSquare } from 'lucide-react';
import { SHARE_TEXTS } from '../data/sharedTexts';
import { getExperimentById } from '../data/experimentsRegistry';
import type { ExperimentLearningGuide } from '../data/guideShared';
import {
  getCachedLearningGuide,
  loadLearningGuide,
} from '../data/loadLearningGuide';
import { useAppNavigate } from '../utils/navigationContext';
import { exportReportElementToPdf } from '../utils/pdfReport';
import { CopyLinkButton } from './CopyLinkButton';
import { InstrumentGuideSection } from './InstrumentGuideSection';
import { SiteFooter } from './SiteFooter';
import { StepByStepGuideSection } from './StepByStepGuideSection';

const ApparatusHighlightContext = createContext<string | null>(null);
const ExperimentIdContext = createContext<string | null>(null);

interface ResultLockContextValue {
  isLocked: boolean;
  lockMessage: string | null;
  reportLockState: (locked: boolean, message: string | null) => void;
}

const ResultLockContext = createContext<ResultLockContextValue>({
  isLocked: false,
  lockMessage: null,
  reportLockState: () => {},
});

export function useApparatusHighlight(): string | null {
  return useContext(ApparatusHighlightContext);
}

export function useShellExperimentId(): string | null {
  return useContext(ExperimentIdContext);
}

export function useResultLockState(): ResultLockContextValue {
  return useContext(ResultLockContext);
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
  printButtonLabel?: string;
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

const PDF_DOWNLOAD_LABEL = 'Download PDF Report';
const PDF_GENERATING_LABEL = 'Generating PDF...';

const scrollToSection = (sectionId: string) => {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
};

export const ExperimentShell: React.FC<ExperimentShellProps> = ({
  experimentId,
  title,
  subtitle,
  onBackHome,
  footerFormula,
  learningGuide,
  topSlot,
  mobileStickyBar,
  children,
  reportModal,
}) => {
  const [highlightedPart, setHighlightedPart] = useState<string | null>(null);
  const [resultLock, setResultLock] = useState<{ isLocked: boolean; lockMessage: string | null }>({
    isLocked: false,
    lockMessage: null,
  });
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [loadedGuide, setLoadedGuide] = useState<ExperimentLearningGuide | undefined>(() =>
    learningGuide ?? getCachedLearningGuide(experimentId)
  );
  const shellRootRef = useRef<HTMLDivElement>(null);
  const navigate = useAppNavigate();

  const reportLockState = useCallback((isLocked: boolean, lockMessage: string | null) => {
    setResultLock((prev) =>
      prev.isLocked === isLocked && prev.lockMessage === lockMessage
        ? prev
        : { isLocked, lockMessage }
    );
  }, []);

  const resultLockContextValue = useMemo(
    () => ({
      isLocked: resultLock.isLocked,
      lockMessage: resultLock.lockMessage,
      reportLockState,
    }),
    [resultLock.isLocked, resultLock.lockMessage, reportLockState]
  );

  useEffect(() => {
    if (learningGuide) {
      setLoadedGuide(learningGuide);
      return;
    }
    const cached = getCachedLearningGuide(experimentId);
    if (cached) {
      setLoadedGuide(cached);
      return;
    }
    let active = true;
    loadLearningGuide(experimentId).then((guide) => {
      if (active && guide) {
        setLoadedGuide(guide);
      }
    });
    return () => {
      active = false;
    };
  }, [experimentId, learningGuide]);

  const resolvedGuide = learningGuide ?? loadedGuide;
  const registryEntry = getExperimentById(experimentId);
  const displayTitle = registryEntry ? registryEntry.englishName : title;
  const displaySubtitle = registryEntry ? registryEntry.banglaName : subtitle;

  const handleDownloadPdf = async () => {
    if (isExportingPdf) return;
    setPdfError(null);
    const reportEl =
      shellRootRef.current?.querySelector<HTMLElement>(
        '[data-testid="lab-report-article"]'
      ) ?? document.querySelector<HTMLElement>('[data-testid="lab-report-article"]');

    if (!reportEl) {
      setPdfError('Could not prepare the lab report. Please try again.');
      return;
    }

    setIsExportingPdf(true);
    try {
      await exportReportElementToPdf(reportEl, experimentId);
    } catch (err) {
      console.error('PDF export failed:', err);
      setPdfError('Failed to download PDF. Please try again.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleContactFeedback = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigate('contact', '#feedback');
  };

  return (
    <ExperimentIdContext.Provider value={experimentId}>
      <ResultLockContext.Provider value={resultLockContextValue}>
        <ApparatusHighlightContext.Provider value={highlightedPart}>
        <div
          ref={shellRootRef}
          className="experiment-shell-root min-h-screen bg-[#0b1120] text-slate-100 overflow-x-clip"
        >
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
                  aria-label="Experiment section navigation"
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
                    onClick={handleDownloadPdf}
                    disabled={isExportingPdf}
                    data-testid="header-pdf-download-btn"
                    className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] md:min-h-0 px-2.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-70 disabled:cursor-wait transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isExportingPdf ? (
                      <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {isExportingPdf ? PDF_GENERATING_LABEL : PDF_DOWNLOAD_LABEL}
                    </span>
                    <span className="sm:hidden">
                      {isExportingPdf ? 'Generating...' : 'PDF'}
                    </span>
                  </button>
                </div>
              </div>

              {pdfError && (
                <div
                  role="alert"
                  className="max-w-6xl mx-auto px-3 sm:px-6 pb-2 text-xs text-rose-300"
                >
                  {pdfError}
                </div>
              )}
            </header>

            <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 md:py-9 space-y-3 md:space-y-8">
              <section className="space-y-0.5 md:space-y-1.5 border-b border-slate-800/80 pb-2.5 md:pb-5">
                <h1 className="text-lg sm:text-2xl md:text-3xl font-semibold text-slate-50 tracking-tight leading-snug">
                  {displayTitle}
                </h1>
                {displaySubtitle && (
                  <p className="text-[15px] md:text-base text-slate-300 leading-snug md:leading-relaxed max-w-2xl">
                    {displaySubtitle}
                  </p>
                )}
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

              {/* Report a mistake — Feedback CTA at end of every experiment page */}
              <section className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-400">
                  Spotted a mistake in a formula, graph, or guide on this page?
                </p>
                <a
                  href="/contact#feedback"
                  onClick={handleContactFeedback}
                  data-testid="experiment-feedback-btn"
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-slate-700 bg-slate-900/90 text-xs sm:text-sm font-medium text-amber-300 hover:border-amber-500/50 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Report a mistake</span>
                </a>
              </section>
            </main>

            <SiteFooter
              extraTopSlot={
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
                  <div className="text-center sm:text-left break-words max-w-full">
                    {footerFormula}
                  </div>
                  <div className="flex items-center gap-4">
                    <CopyLinkButton experimentId={experimentId} variant="card" />
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={isExportingPdf}
                      data-testid="footer-pdf-download-btn"
                      className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-amber-400 hover:text-amber-300 disabled:opacity-70 transition-colors cursor-pointer font-sans font-medium whitespace-nowrap"
                    >
                      {isExportingPdf ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isExportingPdf ? PDF_GENERATING_LABEL : PDF_DOWNLOAD_LABEL}
                    </button>
                  </div>
                </div>
              }
            />
          </div>

          {mobileStickyBar}
          {reportModal}
        </div>
      </ApparatusHighlightContext.Provider>
      </ResultLockContext.Provider>
    </ExperimentIdContext.Provider>
  );
};
