import React, { useLayoutEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { STANDING_TEXTS } from '../data/sharedTexts';
import { MIN_READINGS_FOR_RESULT } from '../utils/readingValidation';
import { useResultLockState } from './ExperimentShell';

export interface ResultMetric {
  label: string;
  value: string;
  tone?: 'amber' | 'emerald' | 'sky' | 'slate';
  testId?: string;
  subValue?: string;
  /** Keep counter metrics (e.g. Distinct Readings) live even while final result values are locked. */
  alwaysShowValue?: boolean;
}

interface ResultSectionProps {
  items: ResultMetric[];
  heading?: string;
  /** When provided, gates final results until at least minReadings (default 3) are recorded. */
  readingsCount?: number;
  minReadings?: number;
  /** Additional gate (e.g. Lee's Disc bracketing T₂) even when readingsCount >= minReadings. */
  locked?: boolean;
  /** Custom notice shown when locked is true and readingsCount >= minReadings. */
  lockReason?: string;
  /** Optional custom unit label for readings notice (e.g. "matched readings"). */
  requirementLabel?: string;
  /** Optional post-result discussion/comparison (rendered only when enough readings exist). */
  discussion?: React.ReactNode;
  /** Optional non-locking notice (e.g., setup changed after recording — result stays visible & frozen). */
  notice?: React.ReactNode;
}

const toneClass: Record<NonNullable<ResultMetric['tone']>, string> = {
  amber: 'text-amber-400',
  emerald: 'text-emerald-400',
  sky: 'text-sky-300',
  slate: 'text-slate-100',
};

export const ResultSection: React.FC<ResultSectionProps> = ({
  items,
  heading = STANDING_TEXTS.resultHeading,
  readingsCount,
  minReadings = MIN_READINGS_FOR_RESULT,
  locked = false,
  lockReason,
  requirementLabel = 'distinct readings',
  discussion,
  notice,
}) => {
  const needsMoreReadings =
    readingsCount !== undefined && readingsCount < minReadings;
  const isLocked = needsMoreReadings || locked;
  const progressDisplay =
    readingsCount !== undefined
      ? readingsCount > minReadings
        ? `${readingsCount} recorded, min ${minReadings}`
        : `${readingsCount}/${minReadings}`
      : `0/${minReadings}`;
  const lockNoticeText = isLocked
    ? needsMoreReadings
      ? `Take more readings — at least ${minReadings} ${requirementLabel} are required for a final result (current: ${progressDisplay}).`
      : lockReason ??
        `Complete the required measurement range to unlock the final result (current: ${progressDisplay}).`
    : null;

  const { reportLockState } = useResultLockState();
  useLayoutEffect(() => {
    reportLockState(isLocked, lockNoticeText);
    return () => {
      reportLockState(false, null);
    };
  }, [isLocked, lockNoticeText, reportLockState]);

  return (
    <section id="result" className="scroll-mt-20 space-y-3">
      <h2 className="text-lg font-semibold text-slate-100">{heading}</h2>
      <div
        className="rounded-xl border border-slate-800 bg-[#111827] p-5 space-y-4"
        data-testid="result-section"
      >
        {isLocked && (
          <div
            data-testid="more-readings-notice"
            className="flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
          >
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{lockNoticeText}</span>
          </div>
        )}

        {!isLocked && notice && (
          <div
            data-testid="result-setup-notice"
            className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">{notice}</div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const displayValue = isLocked && !item.alwaysShowValue ? '—' : item.value;
            return (
              <div
                key={item.label}
                className={`flex flex-col gap-1 ${
                  idx > 0 ? 'sm:border-l sm:border-slate-800 sm:pl-5' : ''
                }`}
              >
                <span className="text-xs sm:text-sm font-medium text-slate-400">
                  {item.label}
                </span>
                <span
                  className={`text-2xl font-mono font-semibold tabular-nums ${
                    displayValue === '—'
                      ? 'text-slate-500'
                      : toneClass[item.tone ?? 'slate']
                  }`}
                  data-testid={item.testId}
                >
                  {displayValue}
                  {(!isLocked || item.alwaysShowValue) && item.subValue && (
                    <span className="text-xs font-normal text-slate-400 ml-2">
                      {item.subValue}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {!isLocked && discussion && (
          <div
            data-testid="result-discussion"
            className="border-t border-slate-800 pt-3 text-xs sm:text-sm text-slate-300 leading-relaxed"
          >
            {discussion}
          </div>
        )}
      </div>
    </section>
  );
};
