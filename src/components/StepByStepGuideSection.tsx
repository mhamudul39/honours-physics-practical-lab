import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ListChecks, Play, X } from 'lucide-react';
import { GUIDE_TEXTS, GuideStepItem, toBanglaDigits } from '../data/learningGuides';

interface StepByStepGuideSectionProps {
  steps: GuideStepItem[];
  onHighlightPart: (partKey: string | null) => void;
}

export const StepByStepGuideSection: React.FC<StepByStepGuideSectionProps> = ({
  steps,
  onHighlightPart,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
    if (isOpen && steps.length > 0) {
      onHighlightPart(steps[0].highlightPartKey ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [steps]);

  if (steps.length === 0) return null;

  const safeIndex = Math.min(currentIndex, steps.length - 1);
  const currentStep = steps[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === steps.length - 1;
  const progressPct = ((safeIndex + 1) / steps.length) * 100;

  const handleStart = () => {
    setCurrentIndex(0);
    setIsOpen(true);
    onHighlightPart(steps[0].highlightPartKey ?? null);
  };

  const handleClose = () => {
    setIsOpen(false);
    onHighlightPart(null);
  };

  const handlePrev = () => {
    if (isFirst) return;
    const nextIdx = safeIndex - 1;
    setCurrentIndex(nextIdx);
    onHighlightPart(steps[nextIdx].highlightPartKey ?? null);
  };

  const handleNext = () => {
    if (isLast) return;
    const nextIdx = safeIndex + 1;
    setCurrentIndex(nextIdx);
    onHighlightPart(steps[nextIdx].highlightPartKey ?? null);
  };

  return (
    <section
      id="step-guide"
      data-testid="step-guide-section"
      className="scroll-mt-20 space-y-2 md:space-y-3"
    >
      <div className="hidden md:flex items-center gap-2">
        <ListChecks className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
        <h2 className="text-lg sm:text-xl font-semibold text-slate-100">
          {GUIDE_TEXTS.stepGuideHeading}
        </h2>
      </div>

      {!isOpen ? (
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-3.5 py-2 md:px-5 md:py-4 flex items-center justify-between gap-2.5 md:gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <ListChecks className="md:hidden w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="md:hidden text-[15px] font-semibold text-slate-100 whitespace-nowrap">
              {GUIDE_TEXTS.stepGuideHeading}
            </span>
            <p className="hidden md:block text-sm text-slate-300 leading-relaxed">
              {GUIDE_TEXTS.stepGuideHeading} ({toBanglaDigits(steps.length)})
            </p>
          </div>
          <button
            type="button"
            onClick={handleStart}
            data-testid="start-step-guide"
            className="inline-flex items-center justify-center gap-1.5 md:gap-2 min-h-[44px] md:min-h-0 px-3.5 md:px-4 py-2 md:py-2.5 text-xs md:text-sm font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">শুরু করুন</span>
            <span className="hidden sm:inline">{GUIDE_TEXTS.startStepGuide}</span>
          </button>
        </div>
      ) : (
        <div
          data-testid="step-guide-card"
          className="rounded-xl border border-emerald-500/45 bg-[#111827] overflow-hidden"
        >
          {/* Thin step progress bar */}
          <div className="h-1 bg-slate-800">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-4 md:p-5 space-y-3.5 md:space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5 md:gap-3">
              <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
                <span
                  data-testid="step-guide-counter"
                  className="text-xs font-mono font-semibold text-emerald-300 tabular-nums shrink-0"
                >
                  ধাপ {toBanglaDigits(safeIndex + 1)}/{toBanglaDigits(steps.length)}
                </span>
                <span className="text-slate-700" aria-hidden="true">
                  |
                </span>
                <h3 className="text-[15px] md:text-base font-semibold text-slate-100 leading-snug">
                  {currentStep.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleClose}
                data-testid="close-step-guide"
                className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{GUIDE_TEXTS.closeGuide}</span>
              </button>
            </div>

            <div className="bg-[#0b1120] border border-slate-800/90 rounded-lg p-3.5 md:p-4 space-y-2.5">
              <p
                data-testid="step-guide-instruction"
                className="text-[15px] md:text-base text-slate-200 leading-relaxed"
              >
                {currentStep.instruction}
              </p>
              {currentStep.simulationNote && (
                <p
                  data-testid="step-guide-sim-note"
                  className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80"
                >
                  <span className="font-semibold text-amber-400/90">
                    {GUIDE_TEXTS.simulationPracticeLabel}:
                  </span>{' '}
                  {currentStep.simulationNote}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 md:gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={isFirst}
                  data-testid="prev-step-guide"
                  className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-700 text-slate-200 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{GUIDE_TEXTS.prevStep}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isLast}
                  data-testid="next-step-guide"
                  className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{GUIDE_TEXTS.nextStep}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              {isLast && (
                <div className="flex items-center gap-3 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('data-table')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="min-h-[44px] md:min-h-0 text-amber-400 hover:text-amber-300 underline underline-offset-4 cursor-pointer"
                  >
                    ডেটা টেবিল
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      document.getElementById('calculation')?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="min-h-[44px] md:min-h-0 text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer"
                  >
                    হিসাব (Calculation)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
