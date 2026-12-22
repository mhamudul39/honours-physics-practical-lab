import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { HOME_TEXTS, LabReportContent, STANDING_TEXTS } from '../data/experimentsContent';
import { getExperimentById } from '../data/experimentsRegistry';
import { exportReportElementToPdf } from '../utils/pdfReport';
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
  const [isExporting, setIsExporting] = useState(false);
  const articleRef = useRef<HTMLElement>(null);
  const shellExperimentId = useShellExperimentId();
  const resolvedId = experimentId ?? shellExperimentId ?? 'physics';
  const registryEntry = getExperimentById(resolvedId);

  // Use authoritative English title from the syllabus registry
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

  const handleDirectPdfDownload = async () => {
    if (isExporting || !articleRef.current) return;
    setIsExporting(true);
    try {
      await exportReportElementToPdf(articleRef.current, resolvedId);
    } finally {
      setIsExporting(false);
    }
  };

  const today = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const sec = STANDING_TEXTS.reportSections;
  const objectiveText =
    content.objective ??
    `To perform the ${reportTitle} experiment, record observations, and calculate the result and percentage error.`;

  const reportArticle = (
    <article
      ref={articleRef}
      data-testid="lab-report-article"
      className="p-6 sm:p-8 space-y-4 text-[#000000] bg-[#ffffff]"
    >
      {/* Clean Lab Report Header */}
      <header
        data-pdf-block="header"
        className="border-b-2 border-[#000000] pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2"
      >
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#334155]">
            Honours Physics Practical Lab Report · PHYSICS LAB BD
          </p>
          <h1
            id="generic-lab-report-title"
            className="text-xl sm:text-2xl font-bold text-[#000000] mt-0.5 leading-snug"
          >
            {reportTitle}
          </h1>
          {reportSubtitle && (
            <p className="text-sm sm:text-base font-medium text-[#0f172a] mt-0.5">
              {reportSubtitle}
            </p>
          )}
        </div>
        <div className="text-xs font-mono text-[#1e293b] sm:text-right shrink-0">
          <div>Date: {today}</div>
          <div>{HOME_TEXTS.title}</div>
        </div>
      </header>

      {/* 1. Objective */}
      <section data-pdf-block="objective" className="space-y-1.5" data-report-section="objective">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.objective}
        </h2>
        <p className="text-sm leading-relaxed text-[#000000]">{objectiveText}</p>
      </section>

      {/* 2. Theory */}
      <section data-pdf-block="theory" className="space-y-2" data-report-section="theory">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.theory}
        </h2>
        {content.theory.map((para, i) => (
          <p key={i} className="text-sm leading-relaxed text-[#000000]">
            {para}
          </p>
        ))}
        <div className="my-2 py-2 px-4 bg-[#f1f5f9] border border-[#64748b] rounded font-mono text-sm font-semibold text-[#000000] text-center">
          {content.formula}
        </div>
      </section>

      {/* 3. Apparatus */}
      <section data-pdf-block="apparatus" className="space-y-1.5" data-report-section="apparatus">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.apparatus}
        </h2>
        <ul className="list-none space-y-1 text-sm text-[#000000] pl-1">
          {content.apparatus.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-bold text-[#000000] shrink-0" aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Procedure */}
      <section data-pdf-block="procedure" className="space-y-1.5" data-report-section="procedure">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.procedure}
        </h2>
        <ol className="list-none space-y-1 text-sm text-[#000000] pl-1">
          {content.procedure.map((step, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono font-semibold text-[#000000] shrink-0 min-w-[20px]">
                {i + 1}.
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* 5. Data Table */}
      <section data-pdf-block="data-table" className="space-y-2" data-report-section="data-table">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.dataTable}
        </h2>
        <p className="sr-only">{tableHeading}</p>
        <table
          data-testid="print-report-table"
          className="w-full border-collapse border border-[#000000] text-sm font-mono tabular-nums"
        >
          <thead>
            <tr className="bg-[#f1f5f9] text-[#000000]">
              {columns.map((col) => (
                <th
                  key={col}
                  className="border border-[#000000] py-1.5 px-2.5 text-left font-bold text-[#000000]"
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
                  className="border border-[#000000] py-4 px-3 text-center font-sans text-sm text-[#334155]"
                >
                  No readings recorded yet — add readings in the lab to populate this table.
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx} className="bg-[#ffffff]">
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="border border-[#000000] py-1.5 px-2.5 text-[#000000]"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {/* 6. Graph */}
      {graph && (
        <section data-pdf-block="graph" className="space-y-2" data-report-section="graph">
          <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
            {sec.graph}
          </h2>
          <PrintReportGraph graph={graph} />
        </section>
      )}

      {/* 7. Calculation */}
      <section data-pdf-block="calculation" className="space-y-2" data-report-section="calculation">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.calculation}
        </h2>
        <div className="py-2 px-3 bg-[#f1f5f9] border border-[#64748b] rounded font-mono text-xs text-[#000000]">
          {content.formula}
        </div>
        {calculationSteps.length === 0 ? (
          <p className="text-sm text-[#334155] py-1.5">
            {STANDING_TEXTS.calculationEmpty}
          </p>
        ) : (
          <div className="space-y-1.5 font-mono text-xs text-[#000000] tabular-nums">
            {calculationSteps.map((step, i) => (
              <div
                key={i}
                className="border border-[#94a3b8] rounded px-3 py-1.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 bg-[#f8fafc]"
              >
                <span>
                  <strong>{step.title}:</strong> {step.expression}
                </span>
                <span className="font-bold text-[#000000] whitespace-nowrap">
                  {step.result}
                </span>
              </div>
            ))}
            {calculationSummary.length > 0 && (
              <div className="border border-[#000000] rounded px-3 py-2 bg-[#f1f5f9] space-y-1 font-semibold text-[#000000]">
                {calculationSummary.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8. Result */}
      <section data-pdf-block="result" className="space-y-2" data-report-section="result">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.result}
        </h2>
        <div className="p-3.5 border border-[#000000] rounded bg-[#f8fafc] flex flex-wrap items-center justify-between gap-4 font-mono text-sm text-[#000000]">
          {resultItems.map((item) => (
            <div key={item.label}>
              <span className="font-sans font-semibold text-[#000000] mr-2">
                {item.label}:
              </span>
              <span className="font-bold text-[#000000]">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Discussion */}
      <section data-pdf-block="discussion" className="space-y-1.5" data-report-section="discussion">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.discussion}
        </h2>
        <ul className="list-none space-y-1 text-sm text-[#000000] pl-1">
          {content.discussion.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-bold text-[#000000] shrink-0" aria-hidden="true">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 10. Precautions */}
      <section data-pdf-block="precautions" className="space-y-1.5" data-report-section="precautions">
        <h2 className="text-base font-bold text-[#000000] border-b border-[#94a3b8] pb-1">
          {sec.precautions}
        </h2>
        <ol className="list-none space-y-1 text-sm text-[#000000] pl-1">
          {content.precautions.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono font-semibold text-[#000000] shrink-0 min-w-[20px]">
                {i + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer
        data-pdf-block="signatures"
        className="pt-5 flex items-center justify-between gap-8 text-xs font-mono text-[#000000]"
      >
        <div className="border-t border-[#000000] pt-1.5 w-44 text-center">
          Student Signature
        </div>
        <div className="border-t border-[#000000] pt-1.5 w-44 text-center">
          Instructor Signature
        </div>
      </footer>
    </article>
  );

  // Always keep the lab report mounted off-screen so clicking "Download PDF"
  // directly generates and downloads the PDF with actual readings & graph immediately.
  if (!open) {
    return (
      <div
        data-testid="printable-lab-report"
        className="print-only-report print-only-report-hidden"
        aria-hidden="true"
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
              onClick={handleDirectPdfDownload}
              disabled={isExporting}
              data-testid="report-pdf-download-btn"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              {isExporting ? 'Generating PDF...' : 'Download PDF'}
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
