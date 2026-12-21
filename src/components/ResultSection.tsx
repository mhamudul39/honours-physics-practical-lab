import React from 'react';
import { STANDING_TEXTS } from '../data/experimentsContent';

export interface ResultMetric {
  label: string;
  value: string;
  tone?: 'amber' | 'emerald' | 'sky' | 'slate';
  testId?: string;
  subValue?: string;
}

interface ResultSectionProps {
  items: ResultMetric[];
  heading?: string;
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
}) => {
  return (
    <section id="result" className="scroll-mt-20 space-y-3">
      <h2 className="text-lg font-semibold text-slate-100">{heading}</h2>
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-800 bg-[#111827] p-5"
        data-testid="result-section"
      >
        {items.map((item, idx) => (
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
                item.value === '—'
                  ? 'text-slate-500'
                  : toneClass[item.tone ?? 'slate']
              }`}
              data-testid={item.testId}
            >
              {item.value}
              {item.subValue && (
                <span className="text-xs font-normal text-slate-400 ml-2">
                  {item.subValue}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
