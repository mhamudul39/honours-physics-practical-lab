import React from 'react';
import { Calculator, Lock } from 'lucide-react';
import { STANDING_TEXTS } from '../data/sharedTexts';
import { CalculationStepList } from './CalculationBlocks';
import { useResultLockState } from './ExperimentShell';

export interface CalculationStep {
  title: string;
  expression: string;
  result: string;
}

interface CalculationSectionProps {
  formula: string;
  steps: CalculationStep[];
  summaryLines?: string[];
  heading?: string;
  emptyText?: string;
  /** Explicitly lock calculation steps (defaults to matching ResultSection lock state inside ExperimentShell). */
  locked?: boolean;
  /** Optional custom lock notice shown while Result is locked. */
  lockMessage?: string;
  /** Alias for lockMessage used by pages passing custom unlock instructions. */
  lockNotice?: string;
}

export const CalculationSection: React.FC<CalculationSectionProps> = ({
  formula,
  steps,
  summaryLines = [],
  heading = STANDING_TEXTS.calculationHeading,
  emptyText = STANDING_TEXTS.calculationEmpty,
  locked,
  lockMessage,
  lockNotice,
}) => {
  const shellResultLock = useResultLockState();
  const isLocked = locked !== undefined ? locked : shellResultLock.isLocked;
  const resolvedLockText = lockMessage ?? lockNotice ?? shellResultLock.lockMessage ?? emptyText;

  return (
    <section id="calculation" className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-100 inline-flex items-center gap-2">
          <Calculator className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
          <span>{heading}</span>
        </h2>
        <span className="text-xs sm:text-sm font-sans font-medium tabular-nums text-amber-300/95 bg-[#0d1424] border border-slate-800 px-3 py-1 rounded-md">
          {formula}
        </span>
      </div>

      <div
        className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4"
        data-testid="calculation-section"
      >
        {isLocked ? (
          <div
            data-testid="calculation-locked-notice"
            className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200 leading-relaxed"
          >
            <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Calculations unlock together with the Result once the required readings are recorded.{' '}
              {resolvedLockText}
            </span>
          </div>
        ) : steps.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            {emptyText}
          </p>
        ) : (
          <CalculationStepList
            steps={steps}
            summaryLines={summaryLines}
            variant="screen"
          />
        )}
      </div>
    </section>
  );
};
