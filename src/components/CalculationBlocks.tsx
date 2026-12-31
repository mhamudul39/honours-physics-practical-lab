import React from 'react';
import {
  isMathEquationLine,
  normalizeStepHeading,
  parseSummaryLine,
  splitExpressionIntoLines,
  splitSummaryLines,
  tokenizeMathLineForWrap,
} from '../utils/calculationFormat';
import type { CalculationStep } from './CalculationSection';

interface MathLineProps {
  line: string;
  className?: string;
}

/**
 * Renders a single calculation line in clean sans-serif tabular numerals.
 * Mathematical equations wrap ONLY at binary operators (+, −, -, ×, /, =)
 * with a clean hanging indent on continuation lines — never mid-number or mid-bracket.
 */
export const CalculationMathLine: React.FC<MathLineProps> = ({ line, className = '' }) => {
  const isMath = isMathEquationLine(line);
  if (!isMath) {
    return <div className={className}>{line}</div>;
  }

  const chunks = tokenizeMathLineForWrap(line);
  if (chunks.length <= 1) {
    return <div className={`pl-6 -indent-6 ${className}`}>{line}</div>;
  }

  return (
    <div className={`pl-6 -indent-6 ${className}`}>
      {chunks.map((chunk, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 ? ' ' : null}
          <span className={chunk.length <= 36 ? 'whitespace-nowrap' : 'break-words'}>
            {chunk}
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

interface CalculationStepListProps {
  steps: CalculationStep[];
  summaryLines?: string[];
  variant: 'screen' | 'print';
}

/**
 * Shared step-by-step calculation blocks used by BOTH the live on-page
 * CalculationSection (`variant="screen"`) and the PDF report modal (`variant="print"`).
 */
export const CalculationStepList: React.FC<CalculationStepListProps> = ({
  steps,
  summaryLines = [],
  variant,
}) => {
  const isPrint = variant === 'print';
  const normalizedSummary = splitSummaryLines(summaryLines);

  return (
    <div className={isPrint ? 'space-y-3 font-sans tabular-nums' : 'space-y-3.5 font-sans tabular-nums'}>
      {steps.map((step, idx) => {
        const heading = normalizeStepHeading(step.title);
        const lines = splitExpressionIntoLines(step.expression);
        const hasResult = Boolean(step.result && step.result.trim());

        return (
          <div
            key={`${step.title}-${idx}`}
            data-testid={isPrint ? 'pdf-calculation-step' : 'calculation-step-card'}
            data-pdf-item={isPrint ? `calc-step-${idx}` : undefined}
            className={
              isPrint
                ? 'rounded-lg border border-[#94a3b8] bg-[#f8fafc] px-4 py-3 space-y-2 text-[#0f172a]'
                : 'rounded-xl border border-slate-700/80 bg-[#0b1120] px-4 py-3.5 sm:px-5 sm:py-4 space-y-2.5 text-slate-100'
            }
          >
            {/* Distinct block heading */}
            <div
              className={
                isPrint
                  ? 'text-xs font-bold tracking-wide text-[#0f172a] pb-1.5 border-b border-[#cbd5e1]'
                  : 'text-xs sm:text-sm font-semibold text-amber-300/95 pb-2 border-b border-slate-800/90'
              }
            >
              {heading}
            </div>

            {/* Step-by-step left-aligned substitutions, one step per line */}
            {lines.length > 0 && (
              <div
                className={
                  isPrint
                    ? 'space-y-1.5 text-[13px] leading-6 text-[#1e293b]'
                    : 'space-y-2 text-sm sm:text-[15px] leading-7 text-slate-200'
                }
              >
                {lines.map((line, lineIdx) => (
                  <CalculationMathLine key={lineIdx} line={line} />
                ))}
              </div>
            )}

            {/* Dedicated bold final value line at the bottom of the block */}
            {hasResult && (
              <div
                data-testid={isPrint ? 'pdf-calculation-step-result' : 'calculation-step-result'}
                className={
                  isPrint
                    ? 'pt-2 border-t border-[#cbd5e1] text-[13.5px] font-bold leading-6 text-[#000000]'
                    : 'pt-2.5 border-t border-slate-800/80 text-sm sm:text-base font-bold leading-6 text-amber-300'
                }
              >
                <CalculationMathLine line={step.result} />
              </div>
            )}
          </div>
        );
      })}

      {/* Clearly separated Summary block: Mean, Standard, and Percentage Error each on its own line */}
      {normalizedSummary.length > 0 && (
        <div
          data-testid={isPrint ? 'pdf-calculation-summary' : 'calculation-summary-card'}
          data-pdf-item={isPrint ? 'calc-summary' : undefined}
          className={
            isPrint
              ? 'rounded-lg border-2 border-[#0f172a] bg-[#f1f5f9] px-4 py-3 space-y-2 text-[#000000]'
              : 'rounded-xl border border-emerald-500/35 bg-emerald-500/[0.07] px-4 py-3.5 sm:px-5 sm:py-4 space-y-2.5 text-emerald-100'
          }
        >
          <div
            className={
              isPrint
                ? 'text-xs font-bold uppercase tracking-wider text-[#0f172a] pb-1.5 border-b border-[#94a3b8]'
                : 'text-xs font-semibold uppercase tracking-wider text-emerald-300 pb-2 border-b border-emerald-500/25'
            }
          >
            Summary
          </div>
          <div
            className={
              isPrint
                ? 'space-y-2 text-[13px] leading-6 text-[#0f172a]'
                : 'space-y-2.5 text-sm sm:text-[15px] leading-7 text-emerald-100'
            }
          >
            {normalizedSummary.map((line, i) => {
              const parsed = parseSummaryLine(line);
              const bodyChunks = parsed.body ? tokenizeMathLineForWrap(parsed.body) : [];
              const valueClass = isPrint
                ? 'font-bold text-[#000000]'
                : 'font-bold text-emerald-300';
              const labelClass = isPrint
                ? 'font-semibold text-[#0f172a]'
                : 'font-semibold text-emerald-200';

              if (!parsed.label && !parsed.finalValue) {
                return <CalculationMathLine key={i} line={line} />;
              }

              return (
                <div key={i} className="pl-6 -indent-6">
                  {parsed.label && (
                    <span className={labelClass}>
                      {parsed.label}
                      {parsed.separator === ':' ? ':' : parsed.separator === '=' ? ' =' : ''}
                    </span>
                  )}
                  {bodyChunks.length > 0 && (
                    <>
                      {' '}
                      {bodyChunks.map((chunk, cIdx) => (
                        <React.Fragment key={cIdx}>
                          {cIdx > 0 ? ' ' : null}
                          <span className={chunk.length <= 36 ? 'whitespace-nowrap' : 'break-words'}>
                            {chunk}
                          </span>
                        </React.Fragment>
                      ))}
                    </>
                  )}
                  {parsed.finalValue && (
                    <>
                      {' '}
                      <span
                        className={`${valueClass} ${
                          parsed.finalValue.length <= 36 ? 'whitespace-nowrap' : 'break-words'
                        }`}
                      >
                        {parsed.finalValue}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
