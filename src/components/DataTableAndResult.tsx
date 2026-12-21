import React from 'react';
import { Trash2, RotateCcw } from 'lucide-react';
import { EXACT_BANGLA_TEXTS } from '../data/labContent';
import {
  BridgeReading,
  ExperimentSummary,
} from '../utils/meterBridge';

interface DataTableAndResultProps {
  readings: BridgeReading[];
  summary: ExperimentSummary;
  onDeleteReading: (id: string) => void;
  onClearAll: () => void;
  showResultSummary?: boolean;
}

export const DataTableAndResult: React.FC<DataTableAndResultProps> = ({
  readings,
  summary,
  onDeleteReading,
  onClearAll,
  showResultSummary = true,
}) => {
  return (
    <div className="flex flex-col gap-5">
      {/* Result Summary Bar */}
      {showResultSummary && (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-800 bg-[#111827] p-5">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-300">
            {EXACT_BANGLA_TEXTS.resultLabel}
          </span>
          <span
            className="text-2xl font-mono font-semibold text-amber-400 tabular-nums"
            data-testid="average-x-value"
          >
            {summary.averageX !== null ? `${summary.averageX.toFixed(2)} Ω` : '—'}
          </span>
        </div>

        <div className="flex flex-col gap-1 sm:border-l sm:border-slate-800 sm:pl-5">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Error (%)
          </span>
          <span
            className={`text-2xl font-mono font-semibold tabular-nums ${
              summary.percentError === null
                ? 'text-slate-500'
                : summary.percentError <= 1.5
                ? 'text-emerald-400'
                : 'text-amber-300'
            }`}
            data-testid="percent-error-value"
          >
            {summary.percentError !== null
              ? `${summary.percentError.toFixed(2)}%`
              : '—'}
          </span>
        </div>

        <div className="flex flex-col gap-1 sm:border-l sm:border-slate-800 sm:pl-5">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Count / Range
          </span>
          <span className="text-2xl font-mono font-semibold text-slate-100 tabular-nums">
            {summary.count}
            {summary.minX !== null && summary.maxX !== null && (
              <span className="text-xs font-normal text-slate-400 ml-2">
                ({summary.minX.toFixed(2)}–{summary.maxX.toFixed(2)} Ω)
              </span>
            )}
          </span>
        </div>
      </div>
      )}

      {/* Data Table Card */}
      <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-slate-100">
            {EXACT_BANGLA_TEXTS.tableHeading}
          </h2>
          {readings.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-red-300 rounded-md border border-slate-700 hover:border-red-500/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        <div className="overflow-x-auto md:overflow-visible">
          <table className="w-full text-left border-collapse" data-testid="readings-table">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                <th className="py-2.5 px-2 sm:py-3 sm:px-4 font-medium">#</th>
                <th className="py-2.5 px-2 sm:py-3 sm:px-4 font-medium">S (Ω)</th>
                <th className="py-2.5 px-2 sm:py-3 sm:px-4 font-medium">l (cm)</th>
                <th className="hidden sm:table-cell py-3 px-4 font-medium">100 − l (cm)</th>
                <th className="py-2.5 px-2 sm:py-3 sm:px-4 font-medium">
                  <span className="sm:hidden">X (Ω)</span>
                  <span className="hidden sm:inline">X = S·l / (100 − l) (Ω)</span>
                </th>
                <th className="py-2.5 px-2 sm:py-3 sm:px-4 font-medium text-right">
                  <span className="sr-only sm:not-sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {readings.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 sm:py-10 px-3 sm:px-4 text-center text-xs sm:text-sm font-mono text-slate-500"
                  >
                    — {EXACT_BANGLA_TEXTS.addReadingButton} —
                  </td>
                </tr>
              ) : (
                readings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 last:border-b-0 hover:bg-slate-800/35 transition-colors text-xs sm:text-sm font-mono tabular-nums"
                  >
                    <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{row.index}</td>
                    <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-100">{row.knownS.toFixed(1)}</td>
                    <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">
                      {row.balanceL.toFixed(1)}
                    </td>
                    <td className="hidden sm:table-cell py-3 px-4 text-slate-300">{row.complementL.toFixed(1)}</td>
                    <td className="py-2.5 px-2 sm:py-3 sm:px-4 font-semibold text-amber-400">
                      {row.calculatedX.toFixed(2)}
                    </td>
                    <td className="py-2 px-1.5 sm:py-3 sm:px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteReading(row.id)}
                        aria-label={`Delete reading #${row.index}`}
                        className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
