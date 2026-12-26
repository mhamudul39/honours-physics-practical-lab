import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { LissajousApparatusSvg } from '../components/LissajousApparatusSvg';
import { LissajousGraphSection } from '../components/LissajousGraphSection';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  LISSAJOUS_REPORT,
  LISSAJOUS_TEXTS,
  LISSAJOUS_VIVA,
} from '../data/content/lissajous-figure';
import {
  LISSAJOUS_DEFAULT_FX_HZ,
  LISSAJOUS_DEFAULT_YMAX_DIV,
  LISSAJOUS_MAX_FX_HZ,
  LISSAJOUS_MAX_YMAX_DIV,
  LISSAJOUS_MIN_FX_HZ,
  LISSAJOUS_MIN_YMAX_DIV,
  LISSAJOUS_RATIO_PRESETS,
  LISSAJOUS_TRUE_UNKNOWN_FY_HZ,
  LISSAJOUS_TRUE_UNKNOWN_PHI_DEG,
  LissajousRatioPreset,
  LissajousReading,
  LissajousSourceMode,
  buildLissajousReading,
  computeLissajousLiveState,
  computeLissajousSummary,
  validateLissajousReading,
} from '../utils/lissajousFigure';

interface LissajousFigurePageProps {
  onBackHome: () => void;
}

const PHASE_PRESETS = [0, 30, 45, 60, 90] as const;

export const LissajousFigurePage: React.FC<LissajousFigurePageProps> = ({
  onBackHome,
}) => {
  // Power ALWAYS starts OFF (including after page reload)
  const [powerOn, setPowerOn] = useState(false);
  const [sourceMode, setSourceMode] = useState<LissajousSourceMode>('unknown');
  const [fxHz, setFxHz] = useState<number>(LISSAJOUS_DEFAULT_FX_HZ);
  const [targetRatio, setTargetRatio] = useState<LissajousRatioPreset>(LISSAJOUS_RATIO_PRESETS[1]); // 2:1 default for ratio sweep
  const [phaseDialDeg, setPhaseDialDeg] = useState<number>(0);
  const [yMaxInput, setYMaxInput] = useState<string>(LISSAJOUS_DEFAULT_YMAX_DIV.toFixed(1));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<LissajousReading>('lissajous-figure');

  const parsedYMax = useMemo(() => {
    const val = Number.parseFloat(yMaxInput);
    if (!Number.isFinite(val) || val < LISSAJOUS_MIN_YMAX_DIV || val > LISSAJOUS_MAX_YMAX_DIV) {
      return null;
    }
    return val;
  }, [yMaxInput]);

  const effectiveYMax = parsedYMax ?? LISSAJOUS_DEFAULT_YMAX_DIV;

  const live = useMemo(
    () =>
      computeLissajousLiveState({
        sourceMode,
        fxHz,
        targetRatio,
        phaseDialDeg,
        yMaxDiv: effectiveYMax,
      }),
    [sourceMode, fxHz, targetRatio, phaseDialDeg, effectiveYMax]
  );

  const validation = useMemo(
    () =>
      validateLissajousReading({
        powerOn,
        live,
        yMaxDiv: parsedYMax,
        existing: readings,
      }),
    [powerOn, live, parsedYMax, readings]
  );

  const summary = useMemo(
    () => computeLissajousSummary(readings, parsedYMax),
    [readings, parsedYMax]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => !prev);
    setStatusMessage(null);
  };

  const handleNudgeFx = (delta: number) => {
    setFxHz((prev) =>
      Math.max(LISSAJOUS_MIN_FX_HZ, Math.min(LISSAJOUS_MAX_FX_HZ, Math.round(prev + delta)))
    );
    setStatusMessage(null);
  };

  const handleLockNearestStationary = () => {
    if (!powerOn) {
      setStatusMessage('Switch ON the CRO & Function Generators power first.');
      return;
    }
    if (sourceMode === 'unknown') {
      setFxHz(live.nearestLockFxHz);
      setStatusMessage(
        `Locked stationary ${live.ratioLabel} Lissajous pattern at f_x = ${live.nearestLockFxHz} Hz (n_x = ${live.nx}, n_y = ${live.ny}).`
      );
    } else {
      setStatusMessage(`Two-Generator Ratio Mode is already locked at ${live.ratioLabel}.`);
    }
  };

  const handleAddReading = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record reading with current setup.');
      return;
    }
    const newRow = buildLissajousReading({
      id: `lf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      live,
      phaseDialDeg,
    });
    setReadings((prev) => [...prev, newRow]);
    setStatusMessage(
      `Recorded #${readings.length + 1}: f_x = ${newRow.fxHz.toFixed(0)} Hz, ${newRow.nx}:${newRow.ny} → f_y = ${newRow.fyMeasuredHz.toFixed(1)} Hz${
        newRow.phiMeasuredDeg !== null ? `, φ = ${newRow.phiMeasuredDeg.toFixed(1)}°` : ''
      }.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleResetSetup = () => {
    setPowerOn(false);
    setSourceMode('unknown');
    setFxHz(LISSAJOUS_DEFAULT_FX_HZ);
    setTargetRatio(LISSAJOUS_RATIO_PRESETS[1]);
    setPhaseDialDeg(0);
    setYMaxInput(LISSAJOUS_DEFAULT_YMAX_DIV.toFixed(1));
    setStatusMessage(null);
  };

  // Step-by-step calculation derived directly from student's recorded readings
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];

    const sampleRow =
      summary.evaluatedReadings.find((r) => r.sourceMode === 'unknown') ??
      summary.evaluatedReadings[0];

    steps.push({
      title: `1. Unknown Frequency Calculation (Row #${sampleRow.seq}, Ratio ${sampleRow.ratioLabel})`,
      expression: `f_y = f_x × (n_x / n_y) = ${sampleRow.fxHz.toFixed(1)} × (${sampleRow.nx} / ${sampleRow.ny})`,
      result: `f_y = ${sampleRow.fyMeasuredHz.toFixed(1)} Hz`,
    });

    if (summary.meanUnknownFyHz !== null && summary.unknownReadingsCount > 0) {
      const unknownRows = summary.evaluatedReadings.filter((r) => r.sourceMode === 'unknown');
      const fySum = unknownRows.reduce((s, r) => s + r.fyMeasuredHz, 0);
      steps.push({
        title: `2. Mean Unknown Frequency across ${summary.unknownReadingsCount} Unknown-Source Reading${
          summary.unknownReadingsCount === 1 ? '' : 's'
        }`,
        expression: `f̄_y = (${unknownRows.map((r) => r.fyMeasuredHz.toFixed(1)).join(' + ')}) / ${
          summary.unknownReadingsCount
        } = ${fySum.toFixed(1)} / ${summary.unknownReadingsCount}`,
        result: `f̄_y = ${summary.meanUnknownFyHz.toFixed(1)} Hz`,
      });
    }

    const sampleEllipse = summary.evaluatedReadings.find(
      (r) => r.nx === 1 && r.ny === 1 && r.yInterceptDiv !== null && r.phiMeasuredDeg !== null
    );
    if (sampleEllipse && sampleEllipse.yInterceptDiv !== null && sampleEllipse.phiMeasuredDeg !== null) {
      const ratioVal = sampleEllipse.yInterceptDiv / sampleEllipse.yMaxDiv;
      steps.push({
        title: `3. Phase Difference from 1:1 Ellipse (Row #${sampleEllipse.seq})`,
        expression: `sin(φ) = y_intercept / y_max = ${sampleEllipse.yInterceptDiv.toFixed(2)} / ${sampleEllipse.yMaxDiv.toFixed(2)} = ${ratioVal.toFixed(4)}  ⇒  φ = arcsin(${ratioVal.toFixed(4)})`,
        result: `φ = ${sampleEllipse.phiMeasuredDeg.toFixed(1)}°`,
      });
    }

    if (summary.fixedRatioFit) {
      steps.push({
        title: `4. Fixed-Ratio f_y vs f_x Graph Slope (${summary.fixedRatioFit.ratioLabel}, ${summary.fixedRatioFit.pointCount} points)`,
        expression: `Slope = Σ(f_x · f_y) / Σ(f_x²)  (Theoretical n_x / n_y = ${summary.fixedRatioFit.expectedRatio.toFixed(2)})`,
        result: `Slope = ${summary.fixedRatioFit.slope.toFixed(2)}`,
      });
    }

    if (summary.isUnlocked && summary.meanUnknownFyHz !== null && summary.fyPercentError !== null) {
      steps.push({
        title: '5. Percentage Error in Unknown Frequency f_y',
        expression: `% Error = |${summary.meanUnknownFyHz.toFixed(1)} − ${LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)}| / ${LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)} × 100%`,
        result: `${summary.fyPercentError.toFixed(2)}%`,
      });
    }

    if (summary.isUnlocked && summary.meanUnknownPhiDeg !== null && summary.phiPercentError !== null) {
      steps.push({
        title: '6. Percentage Error in Phase Difference φ',
        expression: `% Error = |${summary.meanUnknownPhiDeg.toFixed(1)}° − ${LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}°| / ${LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}° × 100%`,
        result: `${summary.phiPercentError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (!summary.isUnlocked) return [];
    const lines: string[] = [];
    if (summary.meanUnknownFyHz !== null && summary.fyPercentError !== null) {
      lines.push(
        `Mean Unknown Frequency f_y = ${summary.meanUnknownFyHz.toFixed(1)} Hz (Reference: ${LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)} Hz, Error: ${summary.fyPercentError.toFixed(2)}%)`
      );
    }
    if (summary.meanUnknownPhiDeg !== null && summary.phiPercentError !== null) {
      lines.push(
        `Measured Phase Difference φ = ${summary.meanUnknownPhiDeg.toFixed(1)}° (Reference: ${LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}°, Error: ${summary.phiPercentError.toFixed(2)}%)`
      );
    }
    if (summary.fixedRatioFit) {
      lines.push(
        `Fixed-Ratio (${summary.fixedRatioFit.ratioLabel}) f_y vs f_x Slope = ${summary.fixedRatioFit.slope.toFixed(2)} (Expected: ${summary.fixedRatioFit.expectedRatio.toFixed(2)})`
      );
    }
    return lines;
  }, [summary]);

  // Direct PDF Report Data
  const pdfGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    const unknownPts = summary.evaluatedReadings
      .filter((r) => r.sourceMode === 'unknown')
      .map((r) => ({ x: r.fxHz, y: r.fyMeasuredHz }));
    const ratioPts = summary.evaluatedReadings
      .filter((r) => r.sourceMode === 'ratio-sweep')
      .map((r) => ({ x: r.fxHz, y: r.fyMeasuredHz }));
    if (unknownPts.length > 0) {
      series.push({ name: 'Unknown Source', color: '#059669', points: unknownPts, kind: 'scatter' });
    }
    if (ratioPts.length > 0) {
      series.push({
        name: 'Fixed-Ratio Sweep',
        color: '#0284c7',
        points: ratioPts,
        kind: 'scatter',
      });
    }
    if (summary.fixedRatioFit && summary.fixedRatioFit.slope > 0) {
      const maxX = Math.max(...summary.evaluatedReadings.map((r) => r.fxHz), 400);
      series.push({
        name: `Ratio ${summary.fixedRatioFit.ratioLabel} Slope (${summary.fixedRatioFit.slope.toFixed(2)})`,
        color: '#d97706',
        points: [
          { x: 0, y: 0 },
          { x: maxX, y: summary.fixedRatioFit.slope * maxX },
        ],
        kind: 'dashed',
      });
    }
    return series;
  }, [summary.evaluatedReadings, summary.fixedRatioFit]);

  const pdfColumns: string[] = [
    '#',
    'Mode',
    'f_x (Hz)',
    'n_x : n_y',
    'Phase Dial',
    'Shape',
    'y₀ / y_max',
    'f_y (Hz)',
    'φ (°)',
  ];

  const pdfRows = summary.evaluatedReadings.map((r) => [
    String(r.seq),
    r.sourceMode === 'unknown' ? 'Unknown' : 'Ratio Sweep',
    r.fxHz.toFixed(1),
    r.ratioLabel,
    `${r.phaseDialDeg}°`,
    r.figureShape,
    r.yInterceptDiv !== null ? `${r.yInterceptDiv.toFixed(2)} / ${r.yMaxDiv.toFixed(1)}` : '—',
    r.fyMeasuredHz.toFixed(1),
    r.phiMeasuredDeg !== null ? `${r.phiMeasuredDeg.toFixed(1)}°` : '—',
  ]);

  const pdfResultItems = summary.isUnlocked
    ? [
        {
          label: 'Unknown Frequency f_y',
          value:
            summary.meanUnknownFyHz !== null && summary.fyPercentError !== null
              ? `${summary.meanUnknownFyHz.toFixed(1)} Hz (Ref ${LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)} Hz, ${summary.fyPercentError.toFixed(2)}% err)`
              : '—',
        },
        {
          label: 'Phase Difference φ (1:1 Ellipse)',
          value:
            summary.meanUnknownPhiDeg !== null && summary.phiPercentError !== null
              ? `${summary.meanUnknownPhiDeg.toFixed(1)}° (Ref ${LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}°, ${summary.phiPercentError.toFixed(2)}% err)`
              : '—',
        },
      ]
    : [
        {
          label: 'Result Status',
          value:
            summary.unlockReason ??
            'Incomplete — record at least 3 distinct readings including a 1:1 ellipse.',
        },
      ];

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
          {powerOn ? (live.isStationary ? `LOCKED ${live.ratioLabel}` : 'DRIFTING') : 'POWER OFF'}
        </span>
        <span className="text-sky-300">
          f_x={live.fxHz.toFixed(0)}Hz · {live.isStationary ? `${live.nx}:${live.ny}` : 'tune'}
        </span>
        <span className="text-slate-300" data-testid="lf-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
            powerOn
              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/50 bg-rose-500/10 text-rose-200'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleAddReading}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
            validation.canRecord
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          {!powerOn
            ? 'Switch Power ON First'
            : !live.isStationary
            ? 'Tune Stationary Pattern'
            : 'Record Reading'}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="lissajous-figure"
      title={LISSAJOUS_TEXTS.title}
      subtitle={LISSAJOUS_TEXTS.subtitle}
      footerFormula={LISSAJOUS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827]/90 px-4 py-3 text-sm text-slate-200 space-y-1"
          data-testid="lf-objective"
        >
          <div>
            <span className="font-semibold text-amber-400">Objective: </span>
            {LISSAJOUS_TEXTS.objective}
          </div>
          <div className="text-xs font-mono text-sky-300">{LISSAJOUS_TEXTS.formulaBanner}</div>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId="lissajous-figure"
          title={LISSAJOUS_TEXTS.title}
          subtitle={LISSAJOUS_TEXTS.subtitle}
          content={LISSAJOUS_REPORT}
          tableHeading={LISSAJOUS_TEXTS.tableHeading}
          columns={pdfColumns}
          rows={pdfRows}
          graph={{
            title: 'Channel Y Frequency f_y versus Known Frequency f_x',
            xLabel: 'Known Frequency f_x (Hz)',
            yLabel: 'Channel Y Frequency f_y (Hz)',
            series: pdfGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={pdfResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram (full width on phone, readout panel below, sticky while entering data) */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <LissajousApparatusSvg powerOn={powerOn} live={live} phaseDialDeg={phaseDialDeg} />
      </section>

      {/* Interactive Oscilloscope & Dual-Generator Controls */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive CRO &amp; Dual-Generator Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetSetup}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/70 text-xs text-slate-300 hover:text-white hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Setup
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Row 1: Power Switch, Channel Y Mode, Known Constant y_max */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Power Switch */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">
                1. CRO &amp; Generators Power
              </div>
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="lf-power-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  powerOn
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-rose-500/50 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                }`}
              >
                <Power className="w-4 h-4" />
                {powerOn ? 'CRO & Generators ON' : 'Power OFF — Click to Switch ON'}
              </button>
            </div>

            {/* 2. Channel Y Input Source */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">
                2. Channel Y Input Source
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('unknown');
                    setPhaseDialDeg(0);
                    setStatusMessage(null);
                  }}
                  data-testid="lf-mode-unknown"
                  className={`min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    sourceMode === 'unknown'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Unknown Source
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSourceMode('ratio-sweep');
                    setStatusMessage(null);
                  }}
                  data-testid="lf-mode-ratio"
                  className={`min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    sourceMode === 'ratio-sweep'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Fixed-Ratio Gen Y
                </button>
              </div>
            </div>

            {/* 3. Editable Known Constant: Vertical Half-Amplitude y_max (div) */}
            <div className="space-y-2">
              <label htmlFor="lf-ymax-input" className="block text-xs font-mono text-slate-400">
                3. Vertical Amplitude y_max (div)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="lf-ymax-input"
                  type="number"
                  step="0.5"
                  min={LISSAJOUS_MIN_YMAX_DIV}
                  max={LISSAJOUS_MAX_YMAX_DIV}
                  value={yMaxInput}
                  onChange={(e) => {
                    setYMaxInput(e.target.value);
                    setStatusMessage(null);
                  }}
                  data-testid="lf-ymax-input"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400 shrink-0">div</span>
              </div>
            </div>
          </div>

          {/* Non-hiding warning when known constant y_max changes after readings exist */}
          {summary.yMaxMismatchCount > 0 && (
            <div
              data-testid="lf-constant-warning"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Vertical scale constant y_max ({yMaxInput} div) differs from {summary.yMaxMismatchCount}{' '}
                  recorded reading{summary.yMaxMismatchCount === 1 ? '' : 's'}. All recorded readings remain
                  visible in the table below with their original y_max values.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setYMaxInput(LISSAJOUS_DEFAULT_YMAX_DIV.toFixed(1))}
                data-testid="lf-restore-ymax"
                className="px-2.5 py-1 rounded-md border border-amber-400/50 bg-amber-500/20 text-amber-100 font-mono hover:bg-amber-500/30 cursor-pointer shrink-0"
              >
                Restore {LISSAJOUS_DEFAULT_YMAX_DIV.toFixed(1)} div
              </button>
            </div>
          )}

          {/* Row 2: Known Frequency f_x Controls */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="lf-fx-slider" className="text-xs font-mono text-slate-400">
                4. Known Generator X Frequency f_x ({LISSAJOUS_MIN_FX_HZ}–{LISSAJOUS_MAX_FX_HZ} Hz)
              </label>
              <span className="text-xs font-mono text-amber-300 font-semibold">
                f_x = {fxHz.toFixed(0)} Hz
              </span>
            </div>

            <input
              id="lf-fx-slider"
              type="range"
              min={LISSAJOUS_MIN_FX_HZ}
              max={LISSAJOUS_MAX_FX_HZ}
              step={1}
              value={fxHz}
              onChange={(e) => {
                setFxHz(Number(e.target.value));
                setStatusMessage(null);
              }}
              data-testid="lf-fx-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-2">
              {([-50, -10, -1, 1, 10, 50] as const).map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => handleNudgeFx(delta)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
                >
                  {delta > 0 ? `+${delta}` : delta} Hz
                </button>
              ))}

              {sourceMode === 'unknown' && (
                <button
                  type="button"
                  onClick={handleLockNearestStationary}
                  data-testid="lf-lock-stationary"
                  className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Lock Nearest Stationary Figure
                </button>
              )}
            </div>
          </div>

          {/* Row 3: Ratio Selector (Two-Generator Mode) & Phase Setting */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sourceMode === 'ratio-sweep' ? (
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  5. Fixed Tangency Ratio (n_x : n_y)
                </div>
                <div className="flex flex-wrap gap-2">
                  {LISSAJOUS_RATIO_PRESETS.slice(0, 6).map((preset) => {
                    const active =
                      preset.nx === targetRatio.nx && preset.ny === targetRatio.ny;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setTargetRatio(preset);
                          setStatusMessage(null);
                        }}
                        data-testid={`lf-ratio-${preset.nx}-${preset.ny}`}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer ${
                          active
                            ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                            : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  5. Quick Reference Frequencies f_x (Tune &amp; Observe)
                </div>
                <div className="flex flex-wrap gap-2">
                  {[150, 200, 300, 400, 450, 600, 900, 1200].map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => {
                        setFxHz(freq);
                        setStatusMessage(null);
                      }}
                      data-testid={`lf-fx-preset-${freq}`}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                        fxHz === freq
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                          : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {freq} Hz
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>6. Phase Dial Setting</span>
                <span className="text-sky-300">
                  {sourceMode === 'unknown' && phaseDialDeg === 0
                    ? '0° (Measure Unknown φ)'
                    : `${phaseDialDeg}°`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PHASE_PRESETS.map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => {
                      setPhaseDialDeg(deg);
                      setStatusMessage(null);
                    }}
                    data-testid={`lf-phase-${deg}`}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                      phaseDialDeg === deg
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 font-semibold'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {deg === 0 && sourceMode === 'unknown' ? '0° Ref' : `${deg}°`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Record Reading Action + Clear Gate Reason */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              {statusMessage ? (
                <span className="inline-flex items-center gap-1.5 text-amber-200" data-testid="lf-status-msg">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  {statusMessage}
                </span>
              ) : validation.reason ? (
                <span className="text-slate-400" data-testid="lf-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300">
                  Stationary {live.ratioLabel} pattern locked ({live.figureShape}) at f_x ={' '}
                  {live.fxHz.toFixed(0)} Hz. Ready to record.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddReading}
              data-testid="lf-add-reading"
              className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors shrink-0 ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" />
              Record Reading
            </button>
          </div>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">{LISSAJOUS_TEXTS.tableHeading}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="lf-readings-progress"
              className={`px-3 py-1 rounded-lg border text-xs font-mono ${
                summary.isUnlocked
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired}
              {!summary.isUnlocked && summary.totalReadings >= summary.minReadingsRequired
                ? ' · need 1:1 ellipse'
                : ''}
              )
            </span>

            <LocalSaveNote />

            <ConfirmClearButton
              count={readings.length}
              onConfirmClear={() => {
                clearReadings();
                setStatusMessage('Cleared all recorded readings.');
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="lf-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3">f_x (Hz)</th>
                <th className="py-2.5 px-3">n_x</th>
                <th className="py-2.5 px-3">n_y</th>
                <th className="py-2.5 px-3">Phase Dial</th>
                <th className="py-2.5 px-3">Figure Shape</th>
                <th className="py-2.5 px-3">y₀ / y_max</th>
                <th className="py-2.5 px-3">f_y (Hz)</th>
                <th className="py-2.5 px-3">φ (°)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No readings recorded yet. Switch ON power, tune f_x to a stationary Lissajous figure, and click Record Reading.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs ${
                          row.sourceMode === 'unknown'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {row.sourceMode === 'unknown' ? 'Unknown' : 'Ratio'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-300">{row.fxHz.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-white font-semibold">{row.nx}</td>
                    <td className="py-2.5 px-3 text-sky-300 font-semibold">{row.ny}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.phaseDialDeg}°</td>
                    <td className="py-2.5 px-3 text-slate-200 font-sans text-xs">{row.figureShape}</td>
                    <td className="py-2.5 px-3 text-rose-300">
                      {row.yInterceptDiv !== null
                        ? `${row.yInterceptDiv.toFixed(2)} / ${row.yMaxDiv.toFixed(1)}`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                      {row.fyMeasuredHz.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-amber-200">
                      {row.phiMeasuredDeg !== null ? `${row.phiMeasuredDeg.toFixed(1)}°` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(row.id)}
                        aria-label={`Delete reading ${row.seq}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graph (f_y vs f_x & Live Parametric Lissajous Trace) */}
      <LissajousGraphSection powerOn={powerOn} live={live} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={LISSAJOUS_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record stationary Lissajous readings in the table above to generate step-by-step frequency and phase calculations."
      />

      {/* Result & Percentage Error (strictly locked until >=3 distinct readings + 1:1 ellipse) */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        items={[
          {
            label: 'Unknown Source Frequency f_y',
            value:
              summary.meanUnknownFyHz !== null ? `${summary.meanUnknownFyHz.toFixed(1)} Hz` : '—',
            subValue:
              summary.fyPercentError !== null
                ? `(${summary.fyPercentError.toFixed(2)}% err)`
                : undefined,
            tone: 'emerald',
            testId: 'lf-result-fy',
          },
          {
            label: 'Phase Difference φ (1:1 Ellipse)',
            value:
              summary.meanUnknownPhiDeg !== null ? `${summary.meanUnknownPhiDeg.toFixed(1)}°` : '—',
            subValue:
              summary.phiPercentError !== null
                ? `(${summary.phiPercentError.toFixed(2)}% err)`
                : undefined,
            tone: 'amber',
            testId: 'lf-result-phi',
          },
          {
            label: 'Readings Recorded',
            value: `${summary.totalReadings}`,
            subValue: summary.fixedRatioFit
              ? `Slope ${summary.fixedRatioFit.slope.toFixed(2)} (${summary.fixedRatioFit.ratioLabel})`
              : `min ${summary.minReadingsRequired}`,
            tone: 'sky',
            alwaysShowValue: true,
            testId: 'lf-result-count',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.fyPercentError !== null && summary.phiPercentError !== null ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Reference Values (Sealed Channel Y Source):</strong>{' '}
                f_y = {LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)} Hz, φ ={' '}
                {LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}°.
              </p>
              <p>
                Frequency % error = |f̄_y − {LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)}| /{' '}
                {LISSAJOUS_TRUE_UNKNOWN_FY_HZ.toFixed(1)} × 100% ={' '}
                <span className="font-mono text-emerald-300">{summary.fyPercentError.toFixed(2)}%</span>.
                Phase % error = |φ̄ − {LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}°| /{' '}
                {LISSAJOUS_TRUE_UNKNOWN_PHI_DEG.toFixed(1)}° × 100% ={' '}
                <span className="font-mono text-amber-300">{summary.phiPercentError.toFixed(2)}%</span>.
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={LISSAJOUS_TEXTS.precautions} />

      {/* 8 Viva Voce Questions (answers hidden until clicked) */}
      <GenericVivaSection heading={LISSAJOUS_TEXTS.vivaHeading} questions={LISSAJOUS_VIVA} />
    </ExperimentShell>
  );
};
