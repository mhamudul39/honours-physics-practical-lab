import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { CurveFittingGraph } from '../components/CurveFittingGraph';
import { CurveFittingSvg } from '../components/CurveFittingSvg';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  CURVE_FIT_PRECAUTIONS,
  CURVE_FIT_REPORT,
  CURVE_FIT_TEXTS,
  CURVE_FIT_VIVA,
} from '../data/content/curve-fitting-least-squares';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  CURVE_FIT_PRESETS,
  CURVE_FIT_PRESET_LIST,
  CurveFitPresetId,
  CurveFitReading,
  DEGREE_LABELS,
  DEGREE_SHORT_LABELS,
  FitDegree,
  computeCurveFitLiveState,
  computeCurveFitSummary,
  createCurveFitReading,
  evaluatePolynomial,
  makeCurveFitSetupSignature,
  roundTo,
  validateCurveFitReading,
} from '../utils/curveFitting';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'curve-fitting-least-squares';

export const CurveFittingPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<CurveFitReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}-${r.x.toFixed(4)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        presetId: (readings[0]?.presetId ?? 'hookesLinear') as CurveFitPresetId,
        degree: (readings[0]?.degree ?? 1) as FitDegree,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Workbench ALWAYS starts Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [presetId, setPresetId] = useState<CurveFitPresetId>(initialSettings.presetId);
  const [degree, setDegree] = useState<FitDegree>(initialSettings.degree);

  const initialPreset = CURVE_FIT_PRESETS[initialSettings.presetId] ?? CURVE_FIT_PRESETS.hookesLinear;
  const [inputX, setInputX] = useState<string>(String(initialPreset.points[0].x));
  const [inputY, setInputY] = useState<string>(String(initialPreset.points[0].y));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { presetId, degree });

  const parsedX = inputX.trim() === '' ? Number.NaN : Number(inputX);
  const parsedY = inputY.trim() === '' ? Number.NaN : Number(inputY);

  const live = useMemo(
    () =>
      computeCurveFitLiveState({
        powerOn,
        presetId,
        degree,
        inputX: parsedX,
        inputY: parsedY,
        readings,
      }),
    [powerOn, presetId, degree, parsedX, parsedY, readings]
  );

  const currentSig = useMemo(
    () => makeCurveFitSetupSignature(presetId, degree),
    [presetId, degree]
  );

  const validation = useMemo(() => validateCurveFitReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeCurveFitSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activePreset = CURVE_FIT_PRESETS[presetId];
  const recordedPreset = summary.recordedSetup
    ? CURVE_FIT_PRESETS[summary.recordedSetup.presetId]
    : activePreset;
  const recordedDegree = summary.recordedSetup?.degree ?? degree;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Least-Squares Workbench ON — ${activePreset.shortLabel}, ${DEGREE_SHORT_LABELS[degree]}.`
          : 'Least-Squares Workbench switched OFF.'
      );
      return next;
    });
  };

  const handleSelectPreset = (id: CurveFitPresetId) => {
    const p = CURVE_FIT_PRESETS[id];
    setPresetId(id);
    setDegree(p.defaultDegree);
    setInputX(String(p.points[0].x));
    setInputY(String(p.points[0].y));
    const nextSig = makeCurveFitSetupSignature(id, p.defaultDegree);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Dataset/degree changed after recording. Recorded points and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Loaded ${p.label} (${DEGREE_SHORT_LABELS[p.defaultDegree]}).`);
    }
  };

  const handleSelectDegree = (d: FitDegree) => {
    setDegree(d);
    const nextSig = makeCurveFitSetupSignature(presetId, d);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Polynomial degree changed after recording. Recorded points and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${DEGREE_LABELS[d]}.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSetup) {
      const rs = summary.recordedSetup;
      setPresetId(rs.presetId);
      setDegree(rs.degree);
      setStatusMessage(
        `Restored recorded setup: ${CURVE_FIT_PRESETS[rs.presetId].shortLabel} · ${DEGREE_SHORT_LABELS[rs.degree]}.`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record data point yet.');
      return;
    }
    const row = createCurveFitReading(live);
    const nextReadings = [...readings, row];
    setReadings(nextReadings);
    setStatusMessage(`Recorded data point (x = ${row.x}, y = ${row.y}).`);

    // Conveniently advance inputs to the next unrecorded preset sample point if available
    const nextUnrecorded = activePreset.points.find(
      (pt) =>
        !nextReadings.some(
          (r) => r.setupSignature === currentSig && Math.abs(r.x - pt.x) < 1e-4
        )
    );
    if (nextUnrecorded) {
      setInputX(String(nextUnrecorded.x));
      setInputY(String(nextUnrecorded.y));
    }
  };

  const handleEditReadingCell = (id: string, field: 'x' | 'y', rawValue: string) => {
    const val = Number(rawValue);
    if (!Number.isFinite(val)) return;
    const rounded = roundTo(val, 4);
    if (field === 'x') {
      const target = readings.find((r) => r.id === id);
      if (!target) return;
      const collides = readings.some(
        (r) => r.id !== id && r.setupSignature === target.setupSignature && Math.abs(r.x - rounded) < 1e-4
      );
      if (collides) {
        setStatusMessage(`Cannot change x to ${rounded}: another row already has x = ${rounded}.`);
        return;
      }
    }
    setReadings((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: rounded } : r))
    );
    setStatusMessage(`Updated data point ${field} = ${rounded}.`);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed data point from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setInputX(String(activePreset.points[0].x));
    setInputY(String(activePreset.points[0].y));
    setStatusMessage('Cleared all recorded (x, y) data points.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setInputX(String(activePreset.points[0].x));
    setInputY(String(activePreset.points[0].y));
    setStatusMessage('Least-Squares workbench reset. Power is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.fit) return [];
    const fit = summary.fit;
    const steps: CalculationStep[] = [];

    steps.push({
      title: `1. Power Sums from ${fit.n} Recorded (xᵢ, yᵢ) Readings`,
      expression: `n = ${fit.n},  Σxᵢ = ${fit.sumX.toFixed(4)},  Σxᵢ² = ${fit.sumX2.toFixed(4)},  Σyᵢ = ${fit.sumY.toFixed(4)},  Σxᵢyᵢ = ${fit.sumXY.toFixed(4)}`,
      result: `Mean ȳ = Σyᵢ / n = ${fit.yMean.toFixed(4)}`,
    });

    const normalEqLines = fit.normalMatrix
      .map((row, r) => {
        const lhs = row
          .map((coef, c) => `${coef.toFixed(3)}·a${c}`)
          .join(' + ');
        return `${lhs} = ${fit.normalRhs[r].toFixed(3)}`;
      })
      .join('  ;  ');

    steps.push({
      title: `2. Normal Equations (XᵀX) a = Xᵀy (${fit.degree + 1} × ${fit.degree + 1} System)`,
      expression: normalEqLines,
      result: fit.coefficients.map((c, idx) => `a${idx} = ${c.toFixed(4)}`).join(',  '),
    });

    steps.push({
      title: `3. Fitted ${DEGREE_SHORT_LABELS[fit.degree]} Equation`,
      expression: `Substitute a₀..a${fit.degree} into ŷ(x) = Σ aₖ xᵏ`,
      result: fit.equation,
    });

    steps.push({
      title: '4. Residual Sum of Squares, R² & RMSE',
      expression: `SS_res = Σ(yᵢ − ŷᵢ)² = ${fit.ssRes.toFixed(5)},  SS_tot = Σ(yᵢ − ȳ)² = ${fit.ssTot.toFixed(5)},  R² = 1 − ${fit.ssRes.toFixed(5)} / ${fit.ssTot.toFixed(5)}`,
      result: `R² = ${fit.rSquared.toFixed(5)} · RMSE = ${fit.rmse.toFixed(4)} · Mean % Err = ${fit.meanAbsPctError.toFixed(2)}%`,
    });

    if (summary.comparisons.length > 1) {
      steps.push({
        title: '5. Linear vs Polynomial Model Comparison on Recorded Data',
        expression: summary.comparisons
          .map((c) => `${c.label}: R² = ${c.rSquared.toFixed(5)} (RMSE ${c.rmse.toFixed(4)})`)
          .join('  |  '),
        result: summary.bestFitJudgement ?? fit.equation,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || !summary.fit) return [];
    const lines = [
      `Fitted ${DEGREE_SHORT_LABELS[summary.fit.degree]} equation: ${summary.fit.equation}.`,
      `Goodness of fit: R² = ${summary.fit.rSquared.toFixed(5)}, RMSE = ${summary.fit.rmse.toFixed(4)}, Mean |rᵢ|/|yᵢ| = ${summary.fit.meanAbsPctError.toFixed(2)}%.`,
    ];
    if (summary.bestFitJudgement) lines.push(summary.bestFitJudgement);
    return lines;
  }, [summary]);

  const reportTableHeaders = [
    '#',
    'xᵢ',
    'yᵢ',
    'Fitted ŷᵢ',
    'Residual rᵢ',
    'rᵢ²',
    '|rᵢ|/|yᵢ| %',
  ];

  const reportTableRows = summary.sortedReadings.map((r, idx) => {
    const fp = summary.fit?.fittedPoints[idx];
    return [
      String(idx + 1),
      r.x.toFixed(4),
      r.y.toFixed(4),
      fp ? fp.yHat.toFixed(4) : '—',
      fp ? fp.residual.toFixed(4) : '—',
      fp ? (fp.residual * fp.residual).toFixed(5) : '—',
      fp && fp.pctError !== null ? `${fp.pctError.toFixed(2)}%` : '—',
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Measured (xᵢ, yᵢ)',
        kind: 'scatter',
        color: '#d97706',
        points: summary.sortedReadings.map((r) => ({ x: r.x, y: r.y })),
      },
    ];
    if (summary.fit) {
      const xs = summary.sortedReadings.map((r) => r.x);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const curvePts: { x: number; y: number }[] = [];
      for (let i = 0; i <= 40; i++) {
        const xv = minX + (i / 40) * (maxX - minX);
        curvePts.push({ x: xv, y: evaluatePolynomial(summary.fit.coefficients, xv) });
      }
      series.push({
        name: `Fitted ${DEGREE_SHORT_LABELS[summary.fit.degree]}`,
        kind: 'line',
        color: '#059669',
        points: curvePts,
      });
    }
    return {
      title: `Least-Squares Curve Fit — ${recordedPreset.shortLabel} (${DEGREE_SHORT_LABELS[recordedDegree]})`,
      xLabel: recordedPreset.xLabel,
      yLabel: recordedPreset.yLabel,
      series,
    };
  }, [summary.sortedReadings, summary.fit, recordedPreset, recordedDegree]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'ONLINE' : 'OFF'}
        </span>
        <span className="text-sky-300">Deg {degree}</span>
        <span className="text-emerald-300">
          {powerOn && summary.fit ? `R² ${summary.fit.rSquared.toFixed(4)}` : '—'}
        </span>
        <span className="text-slate-300" data-testid="curvefit-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record ({inputX || '?'}, {inputY || '?'})
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Curve Fitting by Least Squares"
      subtitle="Linear & Polynomial Least-Squares Regression via Normal Equations (XᵀX)a = Xᵀy & Residual Analysis"
      footerFormula={CURVE_FIT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="curvefit-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {CURVE_FIT_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Curve Fitting by Least Squares"
          subtitle={`${recordedPreset.shortLabel} · ${DEGREE_SHORT_LABELS[recordedDegree]}`}
          tableHeading="Observation Table: Measured (xᵢ, yᵢ), Fitted ŷᵢ & Residuals rᵢ"
          content={CURVE_FIT_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.fit
              ? [
                  {
                    label: `Fitted ${DEGREE_SHORT_LABELS[summary.fit.degree]} Equation`,
                    value: summary.fit.equation,
                  },
                  {
                    label: 'Goodness of Fit (R² & Residual Error)',
                    value: `R² = ${summary.fit.rSquared.toFixed(5)} · RMSE = ${summary.fit.rmse.toFixed(4)} · Mean % Err = ${summary.fit.meanAbsPctError.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct (x, y) points to solve the least-squares fit.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <CurveFittingSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Least-Squares Workbench — Dataset, Polynomial Degree &amp; (x, y) Entry
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Workbench
          </button>
        </div>

        {/* Row 1: Power + Dataset Preset + Polynomial Degree */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Least-Squares Workbench Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="curvefit-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Workbench Power ON' : 'Workbench Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              2. Experimental Physics Dataset
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CURVE_FIT_PRESET_LIST.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPreset(p.id)}
                  data-testid={`curvefit-preset-${p.id}`}
                  className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    presetId === p.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {p.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Fit Polynomial Degree
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as FitDegree[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleSelectDegree(d)}
                  data-testid={`curvefit-degree-${d}`}
                  className={`py-2 px-2 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                    degree === d
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  Deg {d}
                </button>
              ))}
            </div>
            <p className="text-[11px] font-mono text-slate-400">{DEGREE_LABELS[degree]}</p>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="curvefit-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Dataset or polynomial degree changed after recording {summary.totalReadings}{' '}
                point(s). <strong>{summary.mismatchDetail}</strong> Existing rows and Result stay
                visible and frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="curvefit-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Sample Point Selector + Editable (x, y) Inputs */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              4. Load Sample Measurement ({activePreset.label}) or Type Custom (x, y)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activePreset.points.map((pt, idx) => {
                const alreadyRecorded = readings.some(
                  (r) => r.setupSignature === currentSig && Math.abs(r.x - pt.x) < 1e-4
                );
                return (
                  <button
                    key={`sample-${idx}`}
                    type="button"
                    onClick={() => {
                      setInputX(String(pt.x));
                      setInputY(String(pt.y));
                    }}
                    data-testid={`curvefit-sample-${idx}`}
                    className={`px-2.5 py-1.5 rounded text-xs font-mono border cursor-pointer transition-colors ${
                      alreadyRecorded
                        ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    ({pt.x}, {pt.y}){alreadyRecorded ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-400 block">Measured x — {activePreset.xLabel}</span>
              <input
                type="number"
                step="0.1"
                value={inputX}
                onChange={(e) => setInputX(e.target.value)}
                data-testid="curvefit-x-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400 block">Measured y — {activePreset.yLabel}</span>
              <input
                type="number"
                step="0.1"
                value={inputY}
                onChange={(e) => setInputY(e.target.value)}
                data-testid="curvefit-y-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </label>
          </div>
        </div>

        {/* Status / Gate Notice */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="curvefit-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="curvefit-gate-reason"
                >
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="curvefit-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Point ({inputX || '?'}, {inputY || '?'})
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="curvefit-readings-progress">
            Recorded points:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {summary.minRequired}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Editable Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Editable Data Table — {recordedPreset.shortLabel} ({DEGREE_SHORT_LABELS[recordedDegree]})
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="curvefit-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">xᵢ (editable)</th>
                  <th className="py-2.5 px-3">yᵢ (editable)</th>
                  <th className="py-2.5 px-3">Fitted ŷᵢ</th>
                  <th className="py-2.5 px-3">Residual rᵢ</th>
                  <th className="py-2.5 px-3">|rᵢ|/|yᵢ| %</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No data points recorded yet. Switch the Workbench ON and record at least{' '}
                      {Math.max(3, degree + 1)} distinct (x, y) readings.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => {
                    const fp = summary.fit?.fittedPoints[idx];
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400 font-bold">{idx + 1}</td>
                        <td className="py-1.5 px-3">
                          <input
                            type="number"
                            step="0.1"
                            aria-label={`Edit x value for row ${idx + 1}`}
                            defaultValue={r.x}
                            key={`${r.id}-x-${r.x}`}
                            onBlur={(e) => handleEditReadingCell(r.id, 'x', e.target.value)}
                            className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-amber-300 font-bold text-xs focus:outline-none focus:border-amber-400"
                          />
                        </td>
                        <td className="py-1.5 px-3">
                          <input
                            type="number"
                            step="0.1"
                            aria-label={`Edit y value for row ${idx + 1}`}
                            defaultValue={r.y}
                            key={`${r.id}-y-${r.y}`}
                            onBlur={(e) => handleEditReadingCell(r.id, 'y', e.target.value)}
                            className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sky-300 font-bold text-xs focus:outline-none focus:border-sky-400"
                          />
                        </td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {fp ? fp.yHat.toFixed(4) : '—'}
                        </td>
                        <td className="py-2 px-3 text-rose-300">
                          {fp ? `${fp.residual >= 0 ? '+' : ''}${fp.residual.toFixed(4)}` : '—'}
                        </td>
                        <td className="py-2 px-3 text-slate-300">
                          {fp && fp.pctError !== null ? `${fp.pctError.toFixed(2)}%` : '—'}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete data point (${r.x}, ${r.y})`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Dual Graphs: Data + Fitted Curve & Residual Plot */}
      <CurveFittingGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={CURVE_FIT_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the Workbench ON and record at least 3 distinct (x, y) data points (4 for cubic) to assemble and solve the least-squares normal equations."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct (x, y) data points"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded points
              and Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: `Fitted ${DEGREE_SHORT_LABELS[recordedDegree]} Equation`,
            value: summary.isUnlocked && summary.fit ? summary.fit.equation : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? summary.fit.coefficients.map((c, i) => `a${i} = ${c.toFixed(4)}`).join(' · ')
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'curvefit-result-equation',
          },
          {
            label: 'Coefficient of Determination (R²) & Residual Error',
            value:
              summary.isUnlocked && summary.fit
                ? `R² = ${summary.fit.rSquared.toFixed(5)} · RMSE = ${summary.fit.rmse.toFixed(4)}`
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Mean % Residual Error: ${summary.fit.meanAbsPctError.toFixed(2)}% · SS_res = ${summary.fit.ssRes.toFixed(4)}`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'curvefit-result-r2',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.fit && summary.bestFitJudgement ? (
            <div className="space-y-2">
              <p>
                <strong className="text-slate-100">Best-Fit Judgement:</strong>{' '}
                {summary.bestFitJudgement}
              </p>
              {summary.comparisons.length > 1 && (
                <p className="text-xs font-mono text-slate-300">
                  Model comparison on recorded data:{' '}
                  {summary.comparisons
                    .map((c) => `${c.label}: R²=${c.rSquared.toFixed(5)} (RMSE ${c.rmse.toFixed(4)})`)
                    .join('  |  ')}
                </p>
              )}
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={CURVE_FIT_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Curve Fitting by Least Squares"
        questions={CURVE_FIT_VIVA}
      />
    </ExperimentShell>
  );
};
