import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { HOME_TEXTS, LabReportContent, STANDING_TEXTS } from '../data/experimentsContent';
import { getExperimentById } from '../data/experimentsRegistry';
import { PrintGraphConfig } from '../utils/printGraphMath';
import { CalculationStep } from './CalculationSection';
import { useShellExperimentId } from './ExperimentShell';
import { PrintReportGraph } from './PrintReportGraph';

interface GenericLabReportModalProps {
  open: boolean;
  onClose: () => void;
  experimentId?: string;
  title: string;
  subtitle: string;
  tableHeading: string;
  content: LabReportContent;
  columns: string[];
  rows: Array<Array<string | number>>;
  graph?: PrintGraphConfig;
  calculationSteps: CalculationStep[];
  calculationSummary?: string[];
  resultItems: Array<{ label: string; value: string }>;
}

export const GenericLabReportModal: React.FC<GenericLabReportModalProps> = ({
  open,
  onClose,
  experimentId,
  title,
  subtitle,
  tableHeading,
  content,
  columns,
  rows,
  graph,
  calculationSteps,
  calculationSummary = [],
  resultItems,
}) => {
  const shellExperimentId = useShellExperimentId();
  const resolvedId = experimentId ?? shellExperimentId ?? undefined;
  const registryEntry = resolvedId ? getExperimentById(resolvedId) : undefined;

  // Always show authoritative English title + Bangla subtitle matching the university syllabus
  const reportTitle = registryEntry ? registryEntry.englishName : title;
  const reportSubtitle = registryEntry ? registryEntry.banglaName : subtitle;

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const sec = STANDING_TEXTS.reportSections;
  const objectiveText =
    content.objective ??
    `${reportSubtitle} — ${reportTitle} পরীক্ষণটি সম্পন্ন করে ফলাফল ও শতকরা ত্রুটি নির্ণয় করা।`;

  const reportArticle = (
    <article
      data-testid="lab-report-article"
      className="p-6 sm:p-10 space-y-5 text-black bg-white"
    >
      {/* Clean Lab Report Header (English Title + Bangla Subtitle) */}
      <header className="print-keep-together border-b-2 border-black pb-3.5 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-slate-700">
            Honours Physics Practical Lab Report · ল্যাব রিপোর্ট
          </p>
          <h1
            id="generic-lab-report-title"
            className="text-xl sm:text-2xl font-bold text-black mt-0.5 leading-snug"
          >
            {reportTitle}
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-900 mt-0.5">
            {reportSubtitle}
          </p>
        </div>
        <div className="text-xs font-mono text-slate-800 sm:text-right shrink-0">
          <div>Date: {today}</div>
          <div>{HOME_TEXTS.title}</div>
        </div>
      </header>

      {/* 1. উদ্দেশ্য (Objective) */}
      <section className="print-keep-together space-y-1.5" data-report-section="objective">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.objective}
        </h2>
        <p className="text-sm leading-relaxed text-black">{objectiveText}</p>
      </section>

      {/* 2. তত্ত্ব (Theory) */}
      <section className="space-y-2" data-report-section="theory">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.theory}
        </h2>
        {content.theory.map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-black">
            {para}
          </p>
        ))}
        <div className="print-keep-together my-2.5 py-2 px-4 bg-slate-100 border border-slate-500 rounded font-mono text-sm font-semibold text-black text-center">
          {content.formula}
        </div>
      </section>

      {/* 3. যন্ত্রপাতি (Apparatus) */}
      <section className="print-keep-together space-y-1.5" data-report-section="apparatus">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.apparatus}
        </h2>
        <ul className="list-disc list-inside space-y-1 text-sm text-black">
          {content.apparatus.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      {/* 4. কার্যপদ্ধতি (Procedure) */}
      <section className="space-y-1.5" data-report-section="procedure">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.procedure}
        </h2>
        <ol className="list-decimal list-inside space-y-1.5 text-sm text-black">
          {content.procedure.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </section>

      {/* 5. ডেটা টেবিল (Data Table) */}
      <section className="space-y-2" data-report-section="data-table">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.dataTable}
        </h2>
        <p className="sr-only">{tableHeading}</p>
        <table
          data-testid="print-report-table"
          className="w-full border-collapse border border-black text-sm font-mono tabular-nums"
        >
          <thead>
            <tr className="bg-slate-100 text-black">
              {columns.map((col) => (
                <th
                  key={col}
                  className="border border-black py-1.5 px-2.5 text-left font-bold text-black"
                >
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
                  data-testid="print-report-empty-table-note"
                  className="border border-black py-4 px-3 text-center font-sans text-sm text-slate-700"
                >
                  এখনো কোনো রিডিং নেওয়া হয়নি — ল্যাবে রিডিং যোগ করলে এখানে প্রদর্শিত হবে। (No readings recorded yet.)
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="border border-black py-1.5 px-2.5 text-black">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* 6. লেখচিত্র (Graph) */}
      {graph && (
        <section className="print-keep-together space-y-2" data-report-section="graph">
          <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
            {sec.graph}
          </h2>
          <PrintReportGraph graph={graph} />
        </section>
      )}

      {/* 7. হিসাব (Calculation) */}
      <section className="space-y-2" data-report-section="calculation">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.calculation}
        </h2>
        <div className="print-keep-together py-2 px-3 bg-slate-100 border border-slate-500 rounded font-mono text-xs text-black">
          {content.formula}
        </div>
        {calculationSteps.length === 0 ? (
          <p className="text-sm text-slate-700 py-1.5">
            {STANDING_TEXTS.calculationEmpty}
          </p>
        ) : (
          <div className="space-y-1.5 font-mono text-xs text-black tabular-nums">
            {calculationSteps.map((step, i) => (
              <div
                key={i}
                className="print-keep-together border border-slate-400 rounded px-3 py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-slate-50"
              >
                <span>
                  <strong>{step.title}:</strong> {step.expression}
                </span>
                <span className="font-bold text-black whitespace-nowrap">
                  {step.result}
                </span>
              </div>
            ))}
            {calculationSummary.length > 0 && (
              <div className="print-keep-together border border-black rounded px-3 py-2 bg-slate-100 space-y-1 font-semibold text-black">
                {calculationSummary.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8. ফলাফল (Result) */}
      <section className="print-keep-together space-y-2" data-report-section="result">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.result}
        </h2>
        <div className="p-3.5 border border-black rounded bg-slate-50 flex flex-wrap items-center justify-between gap-4 font-mono text-sm text-black">
          {resultItems.map((item) => (
            <div key={item.label}>
              <span className="font-sans font-semibold text-black mr-2">
                {item.label}:
              </span>
              <span className="font-bold text-black">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 9. আলোচনা (Discussion) */}
      <section className="space-y-1.5" data-report-section="discussion">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.discussion}
        </h2>
        <ul className="list-disc list-inside space-y-1 text-sm text-black">
          {content.discussion.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>

      {/* 10. পূর্ব সতর্কতা (Precautions) */}
      <section className="space-y-1.5" data-report-section="precautions">
        <h2 className="text-base font-bold text-black border-b border-slate-400 pb-1">
          {sec.precautions}
        </h2>
        <ol className="list-decimal list-inside space-y-1 text-sm text-black">
          {content.precautions.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      </section>

      <footer className="print-keep-together pt-10 flex items-center justify-between gap-8 text-xs font-mono text-black">
        <div className="border-t border-black pt-1.5 w-44 text-center">
          Student Signature
        </div>
        <div className="border-t border-black pt-1.5 w-44 text-center">
          Instructor Signature
        </div>
      </footer>
    </article>
  );

  // Always keep the printable report mounted in DOM (hidden on screen when modal is closed,
  // shown cleanly in @media print so window.print() and Ctrl+P never print a blank page).
  if (!open) {
    return (
      <div
        data-testid="printable-lab-report"
        className="print-only-report print-only-report-hidden"
      >
        {reportArticle}
      </div>
    );
  }

  return (
    <div
      data-testid="printable-lab-report"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-xs overflow-y-auto p-4 sm:p-8 print-only-report"
      role="dialog"
      aria-modal="true"
      aria-labelledby="generic-lab-report-title"
    >
      <div className="w-full max-w-4xl rounded-xl bg-white text-black shadow-2xl overflow-hidden print-only-report">
        <div className="no-print flex items-center justify-between gap-4 px-6 py-4 bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-10">
          <span className="text-sm font-medium truncate">{reportTitle} — Lab Report</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              data-testid="report-print-btn"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print / PDF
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
        {reportArticle}
      </div>
    </div>
  );
};
