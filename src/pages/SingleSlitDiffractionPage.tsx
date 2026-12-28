import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Target,
  Trash2,
} from 'lucide-react';
import {
  SINGLE_SLIT_REPORT,
  SINGLE_SLIT_TEXTS,
  SINGLE_SLIT_VIVA,
} from '../data/content/single-slit-diffraction';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphSeries } from '../utils/printGraphMath';
import {
  SINGLE_SLIT_A_MAX_MM,
  SINGLE_SLIT_A_MIN_MM,
  SINGLE_SLIT_DEFAULT_A_MM,
  SINGLE_SLIT_DEFAULT_D_M,
  SINGLE_SLIT_D_MAX_M,
  SINGLE_SLIT_D_MIN_M,
  SINGLE_SLIT_SCREEN_HALF_MM,
  SINGLE_SLIT_SOURCE_LIST,
  SINGLE_SLIT_SOURCES,
  SingleSlitReading,
  SingleSlitSourceId,
  buildSingleSlitReading,
  clampScreenDistanceM,
  clampSlitWidthMm,
  computeSingleSlitLiveState,
  computeSingleSlitSummary,
  validateSingleSlitReading,
} from '../utils/singleSlitDiffraction';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { SingleSlitDiffractionSvg } from '../components/SingleSlitDiffractionSvg';
import { SingleSlitGraph } from '../components/SingleSlitGraph';

const SLUG = 'single-slit-diffraction';

const DISTANCE_PRESETS_M = [0.8, 1.0, 1.2, 1.5, 1.8] as const;

export const SingleSlitDiffractionPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const initialSetup = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        sourceId: 'red-laser' as SingleSlitSourceId,
        slitWidthInput: SINGLE_SLIT_DEFAULT_A_MM.toFixed(2),
        screenDistanceM: SINGLE_SLIT_DEFAULT_D_M,
      }),
    []
  );
  // Source starts strictly OFF (including on reload)
  const [powerOn, setPowerOn] = useState(false);
  const [sourceId, setSourceId] = useState<SingleSlitSourceId>(initialSetup.sourceId);
  const [slitWidthInput, setSlitWidthInput] = useState<string>(initialSetup.slitWidthInput);
  const [screenDistanceM, setScreenDistanceM] = useState<number>(initialSetup.screenDistanceM);
  const [eyepiecePosMm, setEyepiecePosMm] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings, clearReadings] = useExperimentReadings<SingleSlitReading>(SLUG, {
    dedupeKey: (r) => String(r.order),
  });

  usePersistExperimentSettings(SLUG, {
    sourceId,
    slitWidthInput,
    screenDistanceM,
  });

  const parsedSlitWidthMm = useMemo(() => {
    const num = Number(slitWidthInput);
    if (!Number.isFinite(num)) return SINGLE_SLIT_DEFAULT_A_MM;
    return clampSlitWidthMm(num);
  }, [slitWidthInput]);

  const live = useMemo(
    () =>
      computeSingleSlitLiveState(
        powerOn,
        sourceId,
        parsedSlitWidthMm,
        screenDistanceM,
        eyepiecePosMm
      ),
    [powerOn, sourceId, parsedSlitWidthMm, screenDistanceM, eyepiecePosMm]
  );

  const validation = useMemo(
    () => validateSingleSlitReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeSingleSlitSummary(readings, sourceId, parsedSlitWidthMm, screenDistanceM),
    [readings, sourceId, parsedSlitWidthMm, screenDistanceM]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Monochromatic light source switched ON. Move the eyepiece onto dark minima m = 1, 2, 3... to record.'
          : 'Monochromatic light source switched OFF.'
      );
      return next;
    });
  };

  const handleSlitWidthBlur = () => {
    const num = Number(slitWidthInput);
    const clamped = Number.isFinite(num) ? clampSlitWidthMm(num) : SINGLE_SLIT_DEFAULT_A_MM;
    setSlitWidthInput(clamped.toFixed(2));
  };

  const handleSeekMinimum = (order: number) => {
    const target = live.minimaPositionsMm.find((item) => item.order === order && item.inScreen);
    if (!target) {
      setStatusMessage(`Dark minimum order m = ${order} lies outside the ±22 mm eyepiece travel.`);
      return;
    }
    setEyepiecePosMm(Number(target.xMm.toFixed(2)));
    setStatusMessage(
      powerOn
        ? `Crosshair aligned on dark minimum m = ${order} (x_R ≈ +${target.xMm.toFixed(2)} mm, x_L ≈ −${target.xMm.toFixed(2)} mm).`
        : `Positioned at dark minimum m = ${order}. Switch ON the light source to observe and record.`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading.');
      return;
    }
    const row = buildSingleSlitReading(live);
    if (!row) {
      setStatusMessage('Align the eyepiece squarely on a dark minimum first.');
      return;
    }
    setReadings((prev) => [...prev, row].sort((a, b) => a.order - b.order));
    setStatusMessage(
      `Recorded dark minimum m = ${row.order}: x_L = ${row.xLeftMm.toFixed(2)} mm, x_R = +${row.xRightMm.toFixed(2)} mm, x_m = ${row.xMeanMm.toFixed(2)} mm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Reading removed from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('All recorded readings cleared.');
  };

  const handleRestoreRecordedSetup = () => {
    if (
      summary.recordedSourceId &&
      summary.recordedSlitWidthMm !== null &&
      summary.recordedScreenDistanceM !== null
    ) {
      setSourceId(summary.recordedSourceId);
      setSlitWidthInput(summary.recordedSlitWidthMm.toFixed(2));
      setScreenDistanceM(summary.recordedScreenDistanceM);
      setStatusMessage(
        `Restored recorded setup: a = ${summary.recordedSlitWidthMm.toFixed(2)} mm, D = ${summary.recordedScreenDistanceM.toFixed(2)} m.`
      );
    }
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setSourceId('red-laser');
    setSlitWidthInput(SINGLE_SLIT_DEFAULT_A_MM.toFixed(2));
    setScreenDistanceM(SINGLE_SLIT_DEFAULT_D_M);
    setEyepiecePosMm(0);
    setStatusMessage('Optical bench reset (light source OFF).');
  };

  // Step-by-step calculation strictly reproducing displayed values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const base = readings[0];
    const steps: CalculationStep[] = [
      {
        title: '1. Frozen Apparatus Constants (Recorded Setup)',
        expression: `Single slit width a = ${base.slitWidthMm.toFixed(2)} mm = ${(base.slitWidthMm * 1e-3).toExponential(2)} m | Screen distance D = ${base.screenDistanceM.toFixed(2)} m`,
        result: `a/D = ${((base.slitWidthMm * 1e-3) / base.screenDistanceM).toExponential(3)}`,
      },
      ...readings.map((r, idx) => ({
        title: `${idx + 2}. Dark Minimum Order m = ${r.order}`,
        expression: `x_${r.order} = (x_R − x_L) / 2 = (${r.xRightMm.toFixed(2)} − (${r.xLeftMm.toFixed(2)})) / 2 = ${r.xMeanMm.toFixed(2)} mm | sin θ = ${r.sinTheta.toFixed(6)}`,
        result: `x_${r.order}/m = ${(r.xMeanMm / r.order).toFixed(3)} mm`,
      })),
    ];

    if (summary.isUnlocked && summary.fit && summary.lambdaSlopeNm !== null && summary.lambdaRowMeanNm !== null) {
      steps.push({
        title: `${readings.length + 2}. Linear Fit Slope of x_m vs m`,
        expression: `From OLS regression of displayed x_m (mm) vs m across orders ${summary.fit.minOrder} to ${summary.fit.maxOrder}`,
        result: `slope = ${summary.fit.slopeMmPerOrder.toFixed(3)} mm/order`,
      });
      steps.push({
        title: `${readings.length + 3}. Wavelength λ from Graph Slope`,
        expression: `λ = (slope × a) / D = (${summary.fit.slopeMmPerOrder.toFixed(3)} × 10⁻³ m × ${base.slitWidthMm.toFixed(2)} × 10⁻³ m) / ${base.screenDistanceM.toFixed(2)} m`,
        result: `λ = ${summary.lambdaSlopeNm.toFixed(1)} nm`,
      });
      steps.push({
        title: `${readings.length + 4}. Cross-Check via Exact Row Mean (a sin θ / m)`,
        expression: `Mean of a · sin θ_m / m over ${readings.length} recorded orders`,
        result: `λ_mean = ${summary.lambdaRowMeanNm.toFixed(1)} nm`,
      });
    }
    return steps;
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.lambdaSlopeNm === null ||
      summary.standardLambdaNm === null ||
      summary.percentError === null ||
      !summary.recordedSourceId
    ) {
      return [];
    }
    const spec = SINGLE_SLIT_SOURCES[summary.recordedSourceId];
    return [
      `Measured Wavelength λ (from slope) = ${summary.lambdaSlopeNm.toFixed(1)} nm`,
      `Standard Reference (${spec.revealedName}) = ${summary.standardLambdaNm.toFixed(1)} nm`,
      `Percentage Error = |${summary.lambdaSlopeNm.toFixed(1)} − ${summary.standardLambdaNm.toFixed(1)}| / ${summary.standardLambdaNm.toFixed(1)} × 100% = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [summary]);

  // PDF Report graph series (bounded strictly to recorded data, zero extrapolation)
  const reportGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    if (readings.length === 0) return [];
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Dark Minima x_m',
        kind: 'scatter',
        color: '#0284c7',
        points: readings.map((r) => ({ x: r.order, y: r.xMeanMm })),
      },
    ];
    if (summary.fit && readings.length >= 2) {
      series.push({
        name: 'Best-Fit Line (Slope = λD/a)',
        kind: 'line',
        color: '#d97706',
        points: [
          {
            x: summary.fit.minOrder,
            y: summary.fit.interceptMm + summary.fit.slopeMmPerOrder * summary.fit.minOrder,
          },
          {
            x: summary.fit.maxOrder,
            y: summary.fit.interceptMm + summary.fit.slopeMmPerOrder * summary.fit.maxOrder,
          },
        ],
      });
    }
    return series;
  }, [readings, summary.fit]);

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.order,
        r.slitWidthMm.toFixed(2),
        r.screenDistanceM.toFixed(2),
        r.xLeftMm.toFixed(2),
        `+${r.xRightMm.toFixed(2)}`,
        r.xMeanMm.toFixed(2),
        r.sinTheta.toFixed(6),
      ]),
    [readings]
  );

  const reportResultItems = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.lambdaSlopeNm === null ||
      summary.standardLambdaNm === null ||
      summary.percentError === null ||
      !summary.fit ||
      !summary.recordedSourceId
    ) {
      return [
        {
          label: 'Status',
          value: summary.unlockReason ?? 'Record at least 3 distinct dark minimum orders',
        },
      ];
    }
    const spec = SINGLE_SLIT_SOURCES[summary.recordedSourceId];
    return [
      { label: 'Measured Wavelength λ', value: `${summary.lambdaSlopeNm.toFixed(1)} nm` },
      {
        label: `Standard Source (${spec.revealedName})`,
        value: `${summary.standardLambdaNm.toFixed(1)} nm`,
      },
      { label: 'Percentage Error', value: `${summary.percentError.toFixed(2)}%` },
      {
        label: 'Graph Slope (dx_m / dm)',
        value: `${summary.fit.slopeMmPerOrder.toFixed(3)} mm/order`,
      },
    ];
  }, [summary]);

  const nextUnrecordedMin = useMemo(() => {
    const used = new Set(readings.map((r) => r.order));
    return (
      live.minimaPositionsMm.find((item) => item.inScreen && !used.has(item.order))?.order ??
      1
    );
  }, [live.minimaPositionsMm, readings]);

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span
          className={
            !live.powerOn
              ? 'text-rose-300'
              : live.alignedMinimumOrder !== null
              ? 'text-emerald-300'
              : 'text-amber-300'
          }
        >
          {!live.powerOn
            ? 'OFF'
            : live.alignedMinimumOrder !== null
            ? `m=${live.alignedMinimumOrder}`
            : 'SCAN'}
        </span>
        <span className="text-sky-300">
          x={live.eyepiecePosMm >= 0 ? '+' : ''}
          {live.eyepiecePosMm.toFixed(2)}mm
        </span>
        <span className="text-slate-300" data-testid="ssd-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
            powerOn
              ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => handleSeekMinimum(nextUnrecordedMin)}
          className="flex-1 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/60 border border-sky-500/50 text-sky-200 cursor-pointer"
        >
          Seek m={nextUnrecordedMin}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={SINGLE_SLIT_TEXTS.title}
      subtitle={SINGLE_SLIT_TEXTS.subtitle}
      footerFormula={SINGLE_SLIT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827]/90 p-4 sm:p-5"
          data-testid="ssd-objective"
        >
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-wider mb-1.5">
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>Objective</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{SINGLE_SLIT_TEXTS.objective}</p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={SINGLE_SLIT_TEXTS.title}
          subtitle={SINGLE_SLIT_TEXTS.subtitle}
          tableHeading="Observation Table — Single-Slit Dark Minima Positions"
          content={SINGLE_SLIT_REPORT}
          columns={[
            '#',
            'Order m',
            'Slit a (mm)',
            'Dist D (m)',
            'x_L (mm)',
            'x_R (mm)',
            'x_m (mm)',
            'sin θ',
          ]}
          rows={reportRows}
          graph={{
            title: 'Dark Minimum Position x_m vs Order m',
            xLabel: 'Dark Minimum Order m',
            yLabel: 'Mean Half-Distance x_m (mm)',
            series: reportGraphSeries,
            emptyNote: 'Record at least 2 dark minimum orders to plot x_m vs m.',
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram (isolated so sticky docking triggers cleanly on phone) */}
      <section id="apparatus" className="scroll-mt-20">
        <SingleSlitDiffractionSvg live={live} />
      </section>

      {/* Interactive Optical Bench Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">
              Optical Bench & Single-Slit Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: Power, Light Source, Slit Width a */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400">
              1. Monochromatic Light Source Power
            </label>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="ssd-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-semibold border inline-flex items-center justify-center gap-2 cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950/80'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Light Source ON' : 'Light Source OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ssd-source-select" className="block text-xs font-mono text-slate-400">
              2. Monochromatic Source
            </label>
            <select
              id="ssd-source-select"
              data-testid="ssd-source-select"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value as SingleSlitSourceId)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {SINGLE_SLIT_SOURCE_LIST.map((src) => (
                <option key={src.id} value={src.id}>
                  {src.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ssd-a-input" className="block text-xs font-mono text-slate-400">
              3. Single Slit Width a — Student Entry ({SINGLE_SLIT_A_MIN_MM.toFixed(2)}–{SINGLE_SLIT_A_MAX_MM.toFixed(2)} mm)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ssd-a-input"
                type="number"
                step="0.01"
                min={SINGLE_SLIT_A_MIN_MM}
                max={SINGLE_SLIT_A_MAX_MM}
                value={slitWidthInput}
                onChange={(e) => setSlitWidthInput(e.target.value)}
                onBlur={handleSlitWidthBlur}
                data-testid="ssd-a-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-amber-300 focus:outline-none focus:border-amber-500"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">mm</span>
            </div>
          </div>
        </div>

        {/* Row 2: Screen Distance D */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="ssd-d-slider" className="text-slate-400">
              4. Slit-to-Screen Distance D ({SINGLE_SLIT_D_MIN_M.toFixed(2)}–{SINGLE_SLIT_D_MAX_M.toFixed(2)} m)
            </label>
            <span className="text-sky-300 font-bold">D = {screenDistanceM.toFixed(2)} m</span>
          </div>
          <input
            id="ssd-d-slider"
            type="range"
            min={SINGLE_SLIT_D_MIN_M}
            max={SINGLE_SLIT_D_MAX_M}
            step="0.05"
            value={screenDistanceM}
            onChange={(e) => setScreenDistanceM(clampScreenDistanceM(Number(e.target.value)))}
            data-testid="ssd-d-slider"
            className="w-full accent-sky-400 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {DISTANCE_PRESETS_M.map((dVal) => (
              <button
                key={dVal}
                type="button"
                onClick={() => setScreenDistanceM(dVal)}
                data-testid={`ssd-d-preset-${dVal.toFixed(2)}`}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  Math.abs(screenDistanceM - dVal) < 1e-6
                    ? 'bg-sky-950/70 border-sky-400 text-sky-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {dVal.toFixed(2)} m
              </button>
            ))}
          </div>
        </div>

        {/* Setup Mismatch Freeze Warning */}
        {summary.hasSetupMismatch &&
          summary.recordedSlitWidthMm !== null &&
          summary.recordedScreenDistanceM !== null && (
            <div
              data-testid="ssd-constant-warning"
              className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-start gap-2 text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Constants changed after recording. Your {readings.length} recorded reading(s) and final result remain visible and frozen at{' '}
                  <strong className="font-mono">
                    a = {summary.recordedSlitWidthMm.toFixed(2)} mm, D ={' '}
                    {summary.recordedScreenDistanceM.toFixed(2)} m
                  </strong>
                  . Restore the recorded setup to add more readings, or clear the table to start a new setup.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="ssd-restore-setup"
                className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono font-bold hover:bg-amber-400 cursor-pointer shrink-0"
              >
                Restore Recorded Setup
              </button>
            </div>
          )}

        {/* Row 3: Micrometer Eyepiece Position & Quick Seek Minima */}
        <div className="space-y-2 pt-1 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="ssd-pos-slider" className="text-slate-400">
              5. Micrometer Eyepiece Position x (−{SINGLE_SLIT_SCREEN_HALF_MM} to +
              {SINGLE_SLIT_SCREEN_HALF_MM} mm)
            </label>
            <span className="text-sky-300 font-bold">
              x = {live.eyepiecePosMm >= 0 ? '+' : ''}
              {live.eyepiecePosMm.toFixed(2)} mm
            </span>
          </div>
          <input
            id="ssd-pos-slider"
            type="range"
            min={-SINGLE_SLIT_SCREEN_HALF_MM}
            max={SINGLE_SLIT_SCREEN_HALF_MM}
            step="0.02"
            value={eyepiecePosMm}
            onChange={(e) => setEyepiecePosMm(Number(e.target.value))}
            data-testid="ssd-pos-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-mono text-slate-400 mr-1">Seek Dark Minimum:</span>
              {live.minimaPositionsMm
                .filter((item) => item.inScreen)
                .map((item) => {
                  const isActive = live.alignedMinimumOrder === item.order;
                  return (
                    <button
                      key={item.order}
                      type="button"
                      onClick={() => handleSeekMinimum(item.order)}
                      data-testid={`ssd-seek-min-${item.order}`}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      m = {item.order}
                    </button>
                  );
                })}
            </div>
            <span className="text-xs font-mono text-slate-400">
              Visible orders on screen: {live.minimaPositionsMm.filter((i) => i.inScreen).length}
            </span>
          </div>
        </div>

        {/* Status Feedback + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="ssd-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok ? (
              <span className="text-slate-400" data-testid="ssd-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="ssd-gate-reason">
                Dark minimum m = {live.alignedMinimumOrder} aligned — ready to record symmetric pair (x_L, x_R).
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="ssd-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Dark Minimum
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — Symmetric Dark Minima Positions
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="ssd-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired})
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="ssd-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Order m</th>
                <th className="py-2.5 px-3">Slit a (mm)</th>
                <th className="py-2.5 px-3">Dist D (m)</th>
                <th className="py-2.5 px-3">Left x_L (mm)</th>
                <th className="py-2.5 px-3">Right x_R (mm)</th>
                <th className="py-2.5 px-3">Mean x_m (mm)</th>
                <th className="py-2.5 px-3">sin θ</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch ON the light source, align the crosswire on dark minima m = 1, 2, 3..., and click Record Dark Minimum.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-bold">{r.order}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.slitWidthMm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.screenDistanceM.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.xLeftMm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-200">+{r.xRightMm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-amber-200 font-bold">{r.xMeanMm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-emerald-300">{r.sinTheta.toFixed(6)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading order ${r.order}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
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
      </section>

      {/* Live Graph */}
      <SingleSlitGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={SINGLE_SLIT_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record dark minimum orders in the table above to calculate x_m = (x_R − x_L) / 2, slope dx_m / dm, and monochromatic wavelength λ."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.hasSetupMismatch &&
          summary.recordedSlitWidthMm !== null &&
          summary.recordedScreenDistanceM !== null
            ? `Showing frozen result from your ${summary.totalReadings} recorded reading(s) at a = ${summary.recordedSlitWidthMm.toFixed(2)} mm, D = ${summary.recordedScreenDistanceM.toFixed(2)} m. Current setup controls differ — restore the recorded setup above to add more orders.`
            : undefined
        }
        items={[
          {
            label: 'Measured Wavelength λ (from Slope)',
            value:
              summary.isUnlocked && summary.lambdaSlopeNm !== null
                ? `${summary.lambdaSlopeNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.lambdaRowMeanNm !== null
                ? `Row-mean a·sin θ/m = ${summary.lambdaRowMeanNm.toFixed(1)} nm`
                : undefined,
            tone: 'emerald',
            testId: 'ssd-result-lambda',
          },
          {
            label: 'Standard Source Wavelength',
            value:
              summary.isUnlocked && summary.standardLambdaNm !== null
                ? `${summary.standardLambdaNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.recordedSourceId
                ? SINGLE_SLIT_SOURCES[summary.recordedSourceId].revealedName
                : 'Revealed after 3+ readings',
            tone: 'amber',
            testId: 'ssd-result-std',
          },
          {
            label: 'Percentage Error',
            value:
              summary.isUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Slope = ${summary.fit.slopeMmPerOrder.toFixed(3)} mm/order`
                : `${summary.totalReadings} recorded (min ${summary.minReadingsRequired})`,
            tone: 'sky',
            testId: 'ssd-result-err',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.lambdaSlopeNm !== null &&
          summary.standardLambdaNm !== null &&
          summary.percentError !== null &&
          summary.recordedSourceId ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Source Comparison:</strong> Measured wavelength λ ={' '}
                <span className="font-mono text-emerald-300">
                  {summary.lambdaSlopeNm.toFixed(1)} nm
                </span>{' '}
                compared with the standard{' '}
                {SINGLE_SLIT_SOURCES[summary.recordedSourceId].revealedName} wavelength (
                {summary.standardLambdaNm.toFixed(1)} nm), giving a percentage error of{' '}
                <span className="font-mono text-sky-300">{summary.percentError.toFixed(2)}%</span>.
              </p>
              <p>
                Central bright maximum full width (2 x₁) ≈{' '}
                <span className="font-mono text-amber-300">
                  {((summary.centralMaxHalfWidthMm ?? 0) * 2).toFixed(2)} mm
                </span>
                , twice the spacing between adjacent higher-order minima.
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={SINGLE_SLIT_TEXTS.precautions} />

      {/* 8 Viva Voce Questions */}
      <GenericVivaSection
        heading={SINGLE_SLIT_TEXTS.vivaHeading}
        questions={SINGLE_SLIT_VIVA}
      />
    </ExperimentShell>
  );
};
