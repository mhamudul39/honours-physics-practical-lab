import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { HOME_TEXTS, LabReportContent, STANDING_TEXTS } from '../data/experimentsContent';
import { CalculationStep } from './CalculationSection';

interface GenericLabReportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  tableHeading: string;
  content: LabReportContent;
  columns: string[];
  rows: Array<Array<string | number>>;
  calculationSteps: CalculationStep[];
  calculationSummary?: string[];
  resultItems: Array<{ label: string; value: string }>;
}

export const GenericLabReportModal: React.FC<GenericLabReportModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  tableHeading,
  content,
  columns,
  rows,
  calculationSteps,
  calculationSummary = [],
  resultItems,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const sec = STANDING_TEXTS.reportSections;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-xs overflow-y-auto p-4 sm:p-8 print-only-report"
      role="dialog"
      aria-modal="true"
      aria-labelledby="generic-lab-report-title"
    >
      <div className="w-full max-w-4xl rounded-xl bg-white text-slate-900 shadow-2xl overflow-hidden print-only-report">
        <div className="no-print flex items-center justify-between gap-4 px-6 py-4 bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-10">
          <span className="text-sm font-medium truncate">{title} — Lab Report</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              data-testid="report-print-btn"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <article className="p-6 sm:p-10 space-y-6 text-slate-900">
          <header className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h1 id="generic-lab-report-title" className="text-2xl font-bold text-slate-950">
                {title}
              </h1>
              <p className="text-sm text-slate-700 mt-1">{subtitle}</p>
            </div>
            <div className="text-xs font-mono text-slate-600 sm:text-right">
              <div>Date: {today}</div>
              <div>{HOME_TEXTS.title}</div>
            </div>
          </header>

          {/* 1. তত্ত্ব (Theory) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.theory}
            </h2>
            {content.theory.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed text-slate-800">
                {para}
              </p>
            ))}
            <div className="my-3 py-2.5 px-4 bg-slate-100 border border-slate-300 rounded font-mono text-sm font-semibold text-slate-950 text-center">
              {content.formula}
            </div>
          </section>

          {/* 2. যন্ত্রপাতি (Apparatus) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.apparatus}
            </h2>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-800">
              {content.apparatus.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          {/* 3. কার্যপদ্ধতি (Procedure) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.procedure}
            </h2>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-800">
              {content.procedure.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </section>

          {/* 4. ডেটা টেবিল */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.dataTable}
            </h2>
            <p className="sr-only">{tableHeading}</p>
            <table className="w-full border-collapse border border-slate-400 text-sm font-mono tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-900">
                  {columns.map((col) => (
                    <th key={col} className="border border-slate-400 py-2 px-3 text-left">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="border border-slate-400 py-4 px-3 text-center text-slate-500"
                    >
                      No readings recorded yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="border border-slate-400 py-2 px-3">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          {/* 5. হিসাব (Calculation) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.calculation}
            </h2>
            <div className="py-2 px-3 bg-slate-100 border border-slate-300 rounded font-mono text-xs text-slate-900">
              {content.formula}
            </div>
            {calculationSteps.length === 0 ? (
              <p className="text-sm text-slate-600 py-2">
                {STANDING_TEXTS.calculationEmpty}
              </p>
            ) : (
              <div className="space-y-1.5 font-mono text-xs text-slate-900 tabular-nums">
                {calculationSteps.map((step, i) => (
                  <div
                    key={i}
                    className="border border-slate-300 rounded px-3 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-slate-50"
                  >
                    <span>
                      <strong>{step.title}:</strong> {step.expression}
                    </span>
                    <span className="font-bold text-slate-950 whitespace-nowrap">
                      {step.result}
                    </span>
                  </div>
                ))}
                {calculationSummary.length > 0 && (
                  <div className="border border-slate-400 rounded px-3 py-2 bg-slate-100 space-y-1 font-semibold">
                    {calculationSummary.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 6. ফলাফল (Result) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.result}
            </h2>
            <div className="p-4 border border-slate-400 rounded bg-slate-50 flex flex-wrap items-center justify-between gap-4 font-mono text-sm">
              {resultItems.map((item) => (
                <div key={item.label}>
                  <span className="font-sans font-semibold text-slate-800 mr-2">
                    {item.label}:
                  </span>
                  <span className="font-bold text-slate-950">{item.value}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 7. আলোচনা (Discussion) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.discussion}
            </h2>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-800">
              {content.discussion.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>

          {/* 8. পূর্ব সতর্কতা (Precautions) */}
          <section className="print-page-break space-y-2">
            <h2 className="text-base font-bold text-slate-950 border-b border-slate-300 pb-1">
              {sec.precautions}
            </h2>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-800">
              {content.precautions.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </section>

          <footer className="print-page-break pt-10 flex items-center justify-between gap-8 text-xs font-mono text-slate-700">
            <div className="border-t border-slate-500 pt-1.5 w-44 text-center">
              Student Signature
            </div>
            <div className="border-t border-slate-500 pt-1.5 w-44 text-center">
              Instructor Signature
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
};
