import React from 'react';
import { Calculator, Lock } from 'lucide-react';
import { STANDING_TEXTS } from '../data/sharedTexts';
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
        <span className="text-xs font-mono text-amber-300/90 bg-[#0d1424] border border-slate-800 px-3 py-1 rounded-md">
          {formula}
        </span>
      </div>

      <div
        className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4"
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
          <>
            <div className="space-y-2.5">
              {steps.map((step, idx) => (
                <div
                  key={`${step.title}-${idx}`}
                  className="rounded-lg border border-slate-800/90 bg-[#0b1120] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 font-mono text-xs sm:text-sm tabular-nums"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-slate-400 text-xs">{step.title}</div>
                    <div className="text-slate-200 break-words whitespace-pre-line">{step.expression}</div>
                  </div>
                  <div className="text-amber-400 font-semibold whitespace-nowrap shrink-0 sm:pl-4 sm:border-l sm:border-slate-800">
                    {step.result}
                  </div>
                </div>
              ))}
            </div>

            {summaryLines.length > 0 && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 space-y-1.5 font-mono text-xs sm:text-sm tabular-nums">
                {summaryLines.map((line, i) => (
                  <div key={i} className="text-emerald-200">
                    {line}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
