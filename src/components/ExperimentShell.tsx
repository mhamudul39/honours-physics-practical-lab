import React from 'react';
import { Home, Printer } from 'lucide-react';
import { SHARE_TEXTS } from '../data/experimentsContent';
import { CopyLinkButton } from './CopyLinkButton';

interface ExperimentShellProps {
  experimentId: string;
  title: string;
  subtitle: string;
  printButtonLabel: string;
  onBackHome: () => void;
  onOpenReport: () => void;
  footerFormula: string;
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
  onOpenReport,
  footerFormula,
  children,
  reportModal,
}) => {
  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">
      <div className="no-print flex flex-col min-h-screen">
        {/* Consistent 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b1120]/95 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-5">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome();
                }}
                data-testid="nav-home-link"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/70 text-xs sm:text-sm font-medium text-slate-200 hover:text-amber-300 hover:border-amber-500/40 transition-colors shrink-0 whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{SHARE_TEXTS.home}</span>
              </a>
              <span className="text-sm sm:text-base font-semibold tracking-tight text-slate-100 truncate whitespace-nowrap">
                {title}
              </span>
            </div>

            <nav className="hidden lg:flex items-center gap-5 text-sm text-slate-400">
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

            <div className="flex items-center gap-2 shrink-0">
              <CopyLinkButton experimentId={experimentId} variant="header" />
              <button
                type="button"
                onClick={onOpenReport}
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">{printButtonLabel}</span>
                <span className="md:hidden">Print</span>
              </button>
            </div>
          </div>
        </header>

        <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 space-y-8">
          <section className="space-y-1.5 border-b border-slate-800/80 pb-5">
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-tight">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          </section>

          {children}
        </main>

        <footer className="border-t border-slate-800/80 py-6 mt-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
            <div>{footerFormula}</div>
            <div className="flex items-center gap-4">
              <CopyLinkButton experimentId={experimentId} variant="card" />
              <button
                type="button"
                onClick={onOpenReport}
                className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors cursor-pointer font-sans font-medium whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                {printButtonLabel}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {reportModal}
    </div>
  );
};
