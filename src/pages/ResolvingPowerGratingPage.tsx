import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { CalculationSection, type CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ResolvingPowerGratingSvg } from '../components/ResolvingPowerGratingSvg';
import { ResolvingPowerGraph } from '../components/ResolvingPowerGraph';
import type { PrintGraphSeries } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  RESOLVING_POWER_REPORT,
  RESOLVING_POWER_TEXTS,
  RESOLVING_POWER_VIVA,
} from '../data/content/resolving-power-grating';
import {
  GRATING_DEFAULT_LINES_PER_CM,
  GRATING_DEFAULT_WIDTH_CM,
  GRATING_MAX_LINES_PER_CM,
  GRATING_MAX_WIDTH_CM,
  GRATING_MIN_LINES_PER_CM,
  GRATING_MIN_WIDTH_CM,
  GRATING_SODIUM_D1_NM,
  GRATING_SODIUM_D2_NM,
  GRATING_SODIUM_DOUBLET_DELTA_NM,
  GratingReading,
  computeGratingOrderPhysics,
  computeGratingSummary,
  evaluateGratingLiveState,
  roundAngleDeg,
  validateGratingReading,
} from '../utils/resolvingPowerGrating';

interface ResolvingPowerGratingPageProps {
  onBackHome: () => void;
}

const WIDTH_PRESETS_CM = [0.1, 0.2, 0.3, 0.4, 0.5];

export const ResolvingPowerGratingPage: React.FC<ResolvingPowerGratingPageProps> = ({
  onBackHome,
}) => {
  const initialSetup = useMemo(
    () =>
      loadInitialSettings('resolving-power-grating', {
        linesPerCmInput: String(GRATING_DEFAULT_LINES_PER_CM),
        widthCm: GRATING_DEFAULT_WIDTH_CM,
      }),
    []
  );
  // Sodium lamp ALWAYS starts power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [linesPerCmInput, setLinesPerCmInput] = useState<string>(initialSetup.linesPerCmInput);
  const [widthCm, setWidthCm] = useState<number>(initialSetup.widthCm);
  const [telescopeAngleDeg, setTelescopeAngleDeg] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<GratingReading>('resolving-power-grating', {
      dedupeKey: (r) => String(r.order),
    });

  usePersistExperimentSettings('resolving-power-grating', {
    linesPerCmInput,
    widthCm,
  });

  const parsedN = Number(linesPerCmInput);
  const isNValid =
    Number.isFinite(parsedN) &&
    parsedN >= GRATING_MIN_LINES_PER_CM &&
    parsedN <= GRATING_MAX_LINES_PER_CM;
  const effectiveN = isNValid ? Math.round(parsedN) : GRATING_DEFAULT_LINES_PER_CM;

  const isWValid =
    Number.isFinite(widthCm) &&
    widthCm >= GRATING_MIN_WIDTH_CM &&
    widthCm <= GRATING_MAX_WIDTH_CM;

  const live = useMemo(
    () =>
      evaluateGratingLiveState({
        powerOn,
        linesPerCm: effectiveN,
        widthCm,
        telescopeAngleDeg,
      }),
    [powerOn, effectiveN, widthCm, telescopeAngleDeg]
  );

  const summary = useMemo(
    () =>
      computeGratingSummary(readings, {
        linesPerCm: effectiveN,
        widthCm,
      }),
    [readings, effectiveN, widthCm]
  );

  const validation = useMemo(
    () =>
      validateGratingReading({
        live,
        isNValid,
        isWValid,
        hasSetupMismatch: summary.hasSetupMismatch,
        existingReadings: readings,
      }),
    [live, isNValid, isWValid, summary.hasSetupMismatch, readings]
  );

  const observableOrderNumbers = useMemo(
    () => Array.from({ length: Math.min(5, live.maxObservableOrder) }, (_, i) => i + 1),
    [live.maxObservableOrder]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Sodium vapour lamp switched ON. Rotate the spectrometer telescope onto diffraction order m = 1, 2, or 3.'
          : 'Sodium vapour lamp switched OFF.'
      );
      return next;
    });
  };

  const handleSeekOrder = (order: number) => {
    if (!powerOn) {
      setStatusMessage(
        'Switch ON the sodium vapour lamp first to observe diffraction orders through the telescope.'
      );
      return;
    }
    const info = computeGratingOrderPhysics(order, effectiveN, widthCm);
    if (!info.observable || info.thetaCenterDeg === null) {
      setStatusMessage(`Order m = ${order} is beyond sin θ = 1 for N = ${effectiveN} lines/cm.`);
      return;
    }
    setTelescopeAngleDeg(info.thetaCenterDeg);
    setStatusMessage(
      info.isResolved
        ? `Telescope aligned on order m = ${order} (θ₂ = ${info.thetaD2Deg?.toFixed(3)}°, θ₁ = ${info.thetaD1Deg?.toFixed(3)}°). Doublet resolved.`
        : `Telescope aligned on order m = ${order} (θ = ${info.thetaCenterDeg.toFixed(3)}°). Lines merged — increase W or inspect higher order to resolve.`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok || !live.alignedOrder) {
      setStatusMessage(validation.reason ?? 'Cannot record this order yet.');
      return;
    }

    const ord = live.alignedOrder;
    const newReading: GratingReading = {
      id: `rpg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      linesPerCm: effectiveN,
      widthCm: Number(widthCm.toFixed(2)),
      order: ord.order,
      thetaD2Deg: ord.thetaD2Deg!,
      thetaD1Deg: ord.thetaD1Deg!,
      sinThetaD2: ord.sinThetaD2!,
      sinThetaD1: ord.sinThetaD1!,
      resolvedInOrder: ord.isResolved,
    };

    setReadings((prev) => [...prev, newReading]);
    setStatusMessage(
      `Recorded order m = ${ord.order}: θ_D2 = ${newReading.thetaD2Deg.toFixed(3)}°, θ_D1 = ${newReading.thetaD1Deg.toFixed(3)}°.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from the observation table.');
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedLinesPerCm !== null && summary.recordedWidthCm !== null) {
      setLinesPerCmInput(String(summary.recordedLinesPerCm));
      setWidthCm(summary.recordedWidthCm);
      setStatusMessage(
        `Restored recorded setup (N = ${summary.recordedLinesPerCm} lines/cm, W = ${summary.recordedWidthCm.toFixed(2)} cm).`
      );
    }
  };

  const handleResetSetup = () => {
    setPowerOn(false);
    setLinesPerCmInput(String(GRATING_DEFAULT_LINES_PER_CM));
    setWidthCm(GRATING_DEFAULT_WIDTH_CM);
    setTelescopeAngleDeg(0);
    setStatusMessage('Spectrometer reset. Sodium lamp is OFF.');
  };

  // Step-by-Step Calculation strictly from frozen recorded readings (gated while locked or mismatched)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const first = summary.evaluatedReadings[0];
    const gratingElemUm = 1e4 / first.linesPerCm; // (a+b) in µm

    steps.push({
      title: '1. Grating Element (a + b) & Total Illuminated Lines N_total (Frozen Recorded Setup)',
      expression: `(a + b) = 1 / N = 1 / ${first.linesPerCm} cm = ${gratingElemUm.toFixed(4)} µm   |   N_total = N × W = ${first.linesPerCm} × ${first.widthCm.toFixed(2)}`,
      result: `N_total = ${first.totalLines} lines`,
    });

    if (
      summary.isUnlocked &&
      summary.fitD2 &&
      summary.fitD1 &&
      summary.lambdaD2Nm !== null &&
      summary.lambdaD1Nm !== null &&
      summary.measuredDeltaLambdaNm !== null
    ) {
      const gratingElemNm = 1e7 / first.linesPerCm;
      steps.push({
        title: `2. Wavelengths from sin θ vs Order m Slopes (${summary.totalReadings} Orders)`,
        expression: `λ_D2 = Slope_D2 × (a + b) = ${summary.fitD2.slope.toFixed(5)} × ${gratingElemNm.toFixed(1)} nm   |   λ_D1 = Slope_D1 × (a + b) = ${summary.fitD1.slope.toFixed(5)} × ${gratingElemNm.toFixed(1)} nm`,
        result: `λ_D2 = ${summary.lambdaD2Nm.toFixed(2)} nm, λ_D1 = ${summary.lambdaD1Nm.toFixed(2)} nm (Δλ = ${summary.measuredDeltaLambdaNm.toFixed(2)} nm)`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.firstOrderR !== null &&
      summary.highestOrder !== null &&
      summary.highestOrderR !== null &&
      summary.minResolvableDeltaFirstNm !== null &&
      summary.minResolvableDeltaHighestNm !== null &&
      summary.meanLambdaNm !== null
    ) {
      steps.push({
        title: '3. Resolving Power R = m · N_total & Minimum Resolvable Δλ_min = λ / R',
        expression: `m = 1: R₁ = 1 × ${summary.totalLines} = ${summary.firstOrderR}, Δλ_min = ${summary.meanLambdaNm.toFixed(1)} / ${summary.firstOrderR} = ${summary.minResolvableDeltaFirstNm.toFixed(3)} nm   |   m = ${summary.highestOrder}: R_${summary.highestOrder} = ${summary.highestOrderR}, Δλ_min = ${summary.minResolvableDeltaHighestNm.toFixed(3)} nm`,
        result: summary.isDoubletResolvedFirstOrder
          ? 'Resolved in 1st & higher orders'
          : summary.isDoubletResolvedHighestOrder
          ? `Unresolved in m=1; Resolved in m=${summary.highestOrder}`
          : 'Not resolved in recorded orders',
      });
    }

    if (
      summary.isUnlocked &&
      summary.lambdaD2Nm !== null &&
      summary.lambdaD1Nm !== null &&
      summary.percentErrorD2 !== null &&
      summary.percentErrorD1 !== null
    ) {
      steps.push({
        title: `4. Percentage Error vs Standard Sodium Doublet (${GRATING_SODIUM_D2_NM.toFixed(1)} nm & ${GRATING_SODIUM_D1_NM.toFixed(1)} nm)`,
        expression: `%Err(D₂) = |${summary.lambdaD2Nm.toFixed(2)} − ${GRATING_SODIUM_D2_NM.toFixed(1)}| / ${GRATING_SODIUM_D2_NM.toFixed(1)} × 100%   |   %Err(D₁) = |${summary.lambdaD1Nm.toFixed(2)} − ${GRATING_SODIUM_D1_NM.toFixed(1)}| / ${GRATING_SODIUM_D1_NM.toFixed(1)} × 100%`,
        result: `D₂: ${summary.percentErrorD2.toFixed(2)}% · D₁: ${summary.percentErrorD1.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.lambdaD2Nm === null ||
      summary.lambdaD1Nm === null ||
      summary.firstOrderR === null ||
      summary.highestOrder === null ||
      summary.highestOrderR === null ||
      summary.minResolvableDeltaFirstNm === null ||
      summary.minResolvableDeltaHighestNm === null ||
      summary.percentErrorMean === null
    ) {
      return [];
    }
    return [
      `Sodium Doublet Wavelengths: λ_D2 = ${summary.lambdaD2Nm.toFixed(2)} nm, λ_D1 = ${summary.lambdaD1Nm.toFixed(2)} nm (Measured Δλ = ${(summary.measuredDeltaLambdaNm ?? 0).toFixed(2)} nm; Mean Error = ${summary.percentErrorMean.toFixed(2)}%)`,
      `1st-Order Resolving Power: R₁ = ${summary.firstOrderR} ⇒ Δλ_min = ${summary.minResolvableDeltaFirstNm.toFixed(3)} nm (${summary.isDoubletResolvedFirstOrder ? 'Sodium Doublet Resolved' : 'Not Resolved in 1st Order'})`,
      `Order m = ${summary.highestOrder} Resolving Power: R_${summary.highestOrder} = ${summary.highestOrderR} ⇒ Δλ_min = ${summary.minResolvableDeltaHighestNm.toFixed(3)} nm (${summary.isDoubletResolvedHighestOrder ? 'Sodium Doublet Resolved' : 'Not Resolved'})`,
    ];
  }, [summary]);

  // Direct PDF Report Data
  const pdfGraphSeries: PrintGraphSeries[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const sorted = [...summary.evaluatedReadings].sort((a, b) => a.order - b.order);
    return [
      {
        name: 'Line D₂ (sin θ₂)',
        color: '#d97706',
        points: sorted.map((r) => ({ x: r.order, y: Number(r.sinThetaD2.toFixed(5)) })),
        kind: 'scatter',
      },
      {
        name: 'Line D₁ (sin θ₁)',
        color: '#0284c7',
        points: sorted.map((r) => ({ x: r.order, y: Number(r.sinThetaD1.toFixed(5)) })),
        kind: 'scatter',
      },
    ];
  }, [summary.evaluatedReadings]);

  const pdfColumns: string[] = [
    '#',
    'Order m',
    'N (/cm)',
    'W (cm)',
    'θ_D2 (°)',
    'θ_D1 (°)',
    'sin θ_D2',
    'sin θ_D1',
    'Status',
  ];

  const pdfRows = summary.evaluatedReadings.map((r) => [
    String(r.seq),
    String(r.order),
    String(r.linesPerCm),
    r.widthCm.toFixed(2),
    r.thetaD2Deg.toFixed(3),
    r.thetaD1Deg.toFixed(3),
    r.sinThetaD2.toFixed(5),
    r.sinThetaD1.toFixed(5),
    r.resolvedInOrder ? 'Resolved' : 'Merged',
  ]);

  const pdfResultItems =
    summary.isUnlocked &&
    summary.firstOrderR !== null &&
    summary.highestOrderR !== null &&
    summary.highestOrder !== null &&
    summary.minResolvableDeltaFirstNm !== null &&
    summary.lambdaD2Nm !== null &&
    summary.lambdaD1Nm !== null
      ? [
          {
            label: `Resolving Power (m=1 / m=${summary.highestOrder})`,
            value: `R₁ = ${summary.firstOrderR} / R_${summary.highestOrder} = ${summary.highestOrderR}`,
          },
          {
            label: 'Min Resolvable Δλ_min (m=1)',
            value: `${summary.minResolvableDeltaFirstNm.toFixed(3)} nm (${summary.isDoubletResolvedFirstOrder ? 'Resolved' : 'Not Resolved'})`,
          },
          {
            label: 'Measured Sodium Doublet',
            value: `D₂ = ${summary.lambdaD2Nm.toFixed(2)} nm, D₁ = ${summary.lambdaD1Nm.toFixed(2)} nm`,
          },
        ]
      : [
          {
            label: 'Result Status',
            value:
              summary.unlockReason ??
              'Incomplete — record at least 3 distinct diffraction orders.',
          },
        ];

  const nextUnrecordedOrder = useMemo(() => {
    const recorded = new Set(readings.map((r) => r.order));
    return observableOrderNumbers.find((m) => !recorded.has(m)) ?? observableOrderNumbers[0] ?? 1;
  }, [readings, observableOrderNumbers]);

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-xs font-mono">
        <span
          className={
            !powerOn
              ? 'text-rose-400 font-semibold'
              : live.alignedOrder
              ? live.alignedOrder.isResolved
                ? 'text-emerald-400 font-semibold'
                : 'text-amber-300 font-semibold'
              : 'text-sky-300 font-semibold'
          }
        >
          {!powerOn
            ? 'LAMP OFF'
            : live.alignedOrder
            ? `m=${live.alignedOrder.order} ${live.alignedOrder.isResolved ? 'RES' : 'MRG'}`
            : `θ=${live.telescopeAngleDeg.toFixed(1)}°`}
        </span>
        <span className="text-amber-300">
          N_t={live.totalLines}
        </span>
        <span className="text-slate-300" data-testid="rpg-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer flex items-center gap-1.5 ${
            powerOn
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          }`}
        >
          <Power className="w-3.5 h-3.5" aria-hidden="true" />
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => handleSeekOrder(nextUnrecordedOrder)}
          className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-sky-500/15 border border-sky-500/40 text-sky-200 cursor-pointer"
        >
          Seek m={nextUnrecordedOrder}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer flex items-center justify-center gap-1 ${
            validation.ok
              ? 'bg-amber-500 text-slate-950 font-bold'
              : 'bg-slate-800 border border-slate-700 text-slate-400'
          }`}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="resolving-power-grating"
      title={RESOLVING_POWER_TEXTS.title}
      subtitle={RESOLVING_POWER_TEXTS.subtitle}
      footerFormula={RESOLVING_POWER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827]/90 px-4 py-3 text-sm text-slate-200 space-y-1"
          data-testid="rpg-objective"
        >
          <div>
            <span className="font-semibold text-amber-400">Objective: </span>
            {RESOLVING_POWER_TEXTS.objective}
          </div>
          <div className="text-xs font-mono text-sky-300">
            {RESOLVING_POWER_TEXTS.formulaBanner}
          </div>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId="resolving-power-grating"
          title={RESOLVING_POWER_TEXTS.title}
          subtitle={RESOLVING_POWER_TEXTS.subtitle}
          content={RESOLVING_POWER_REPORT}
          tableHeading={RESOLVING_POWER_TEXTS.tableHeading}
          columns={pdfColumns}
          rows={pdfRows}
          graph={{
            title: 'Diffraction Grating Plot: sin θ vs Order m',
            xLabel: 'Diffraction Order m (integer)',
            yLabel: 'sin θ (dimensionless)',
            series: pdfGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={pdfResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram (full width on phone, readout below, sticky while entering data) */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <ResolvingPowerGratingSvg live={live} />
      </section>

      {/* Interactive Spectrometer & Grating Controls */}
      <section className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">
                Spectrometer &amp; Plane Grating Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={handleResetSetup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/70 text-xs font-mono text-slate-300 hover:text-white hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>

          {/* Row 1: Lamp Power, Grating N (entered by student), Illuminated Width W */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Sodium Lamp Power */}
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-slate-400">1. Sodium Vapour Lamp Power</div>
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="rpg-power-toggle"
                className={`w-full py-2.5 px-3.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  powerOn
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {powerOn ? 'Sodium Lamp ON' : 'Sodium Lamp OFF'}
              </button>
            </div>

            {/* 2. Grating Ruling Density N (lines/cm) — entered by student */}
            <div className="space-y-1.5">
              <label
                htmlFor="rpg-lines-input"
                className="block text-xs font-mono text-slate-400"
              >
                2. Grating Lines/cm N — Student Entry
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="rpg-lines-input"
                  type="number"
                  step="100"
                  min={GRATING_MIN_LINES_PER_CM}
                  max={GRATING_MAX_LINES_PER_CM}
                  value={linesPerCmInput}
                  onChange={(e) => setLinesPerCmInput(e.target.value)}
                  data-testid="rpg-n-input"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400 shrink-0">lines/cm</span>
              </div>
              {!isNValid && (
                <p className="text-[11px] font-mono text-rose-400">
                  Enter N between {GRATING_MIN_LINES_PER_CM} and {GRATING_MAX_LINES_PER_CM} lines/cm.
                </p>
              )}
            </div>

            {/* 3. Illuminated Grating Width W (cm) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="rpg-width-slider" className="text-slate-400">
                  3. Illuminated Width W
                </label>
                <span className="text-sky-300 font-semibold">
                  {widthCm.toFixed(2)} cm (N_t = {live.totalLines})
                </span>
              </div>
              <input
                id="rpg-width-slider"
                type="range"
                min={GRATING_MIN_WIDTH_CM}
                max={GRATING_MAX_WIDTH_CM}
                step={0.05}
                value={widthCm}
                onChange={(e) => {
                  setWidthCm(Number(e.target.value));
                  setStatusMessage(null);
                }}
                data-testid="rpg-width-slider"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1">
                {WIDTH_PRESETS_CM.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setWidthCm(w);
                      setStatusMessage(null);
                    }}
                    data-testid={`rpg-width-preset-${w.toFixed(2)}`}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono border cursor-pointer ${
                      Math.abs(widthCm - w) < 0.005
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                        : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {w.toFixed(2)} cm
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Constant-change warning banner: NEVER hides or recomputes recorded rows; gates result until restore or clear */}
          {summary.hasSetupMismatch && (
            <div
              data-testid="rpg-constant-warning"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-start gap-2 text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Setup constant changed ({summary.mismatchDetails.join(', ')}) after recording{' '}
                  {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'}. Existing
                  readings and the final result stay visible and frozen at the recorded setup
                  (N = {summary.recordedLinesPerCm} lines/cm, W = {summary.recordedWidthCm?.toFixed(2)} cm).
                  Restore the recorded setup to record more orders, or clear readings to start fresh.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="rpg-restore-setup"
                className="px-2.5 py-1 rounded-md border border-amber-400/50 bg-amber-500/20 text-amber-100 font-mono text-xs hover:bg-amber-500/30 cursor-pointer"
              >
                Restore Recorded Setup
              </button>
            </div>
          )}

          {/* Row 2: Spectrometer Telescope Angle θ & Order Seek */}
          <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <label htmlFor="rpg-angle-slider" className="text-slate-400">
                4. Spectrometer Telescope Angle θ (0.0° – 78.0°)
              </label>
              <span className="text-white font-semibold">
                θ = {live.telescopeAngleDeg.toFixed(3)}°
              </span>
            </div>
            <input
              id="rpg-angle-slider"
              type="range"
              min={0}
              max={78}
              step={0.05}
              value={telescopeAngleDeg}
              onChange={(e) => {
                setTelescopeAngleDeg(roundAngleDeg(Number(e.target.value)));
                setStatusMessage(null);
              }}
              data-testid="rpg-angle-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-mono text-slate-400 mr-1">
                  Seek Diffraction Order:
                </span>
                {observableOrderNumbers.map((m) => {
                  const active = live.alignedOrder?.order === m;
                  const alreadyRecorded = readings.some((r) => r.order === m);
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleSeekOrder(m)}
                      data-testid={`rpg-seek-order-${m}`}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                          : alreadyRecorded
                          ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                          : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Order m = {m}
                      {alreadyRecorded ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Max observable order: m_max = {live.maxObservableOrder}
              </span>
            </div>
          </div>

          {/* Action Bar: Live Gate Reason + Record Order Reading */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="text-xs font-mono min-h-[20px]">
              {statusMessage ? (
                <span className="text-amber-200" data-testid="rpg-status-msg">
                  {statusMessage}
                </span>
              ) : !validation.ok ? (
                <span className="text-slate-400" data-testid="rpg-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300" data-testid="rpg-gate-reason">
                  Order m = {live.alignedOrder?.order} aligned (θ₂ ={' '}
                  {live.alignedOrder?.thetaD2Deg?.toFixed(3)}°, θ₁ ={' '}
                  {live.alignedOrder?.thetaD1Deg?.toFixed(3)}°). Ready to record.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="rpg-add-reading"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                  : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              Record Order Reading
            </button>
          </div>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              {RESOLVING_POWER_TEXTS.tableHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="rpg-readings-progress"
              className={`px-3 py-1 rounded-lg border text-xs font-mono ${
                summary.isUnlocked
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired})
            </span>

            <LocalSaveNote />

            <ConfirmClearButton
              count={readings.length}
              onConfirmClear={() => {
                clearReadings();
                setStatusMessage('Cleared all recorded diffraction order readings.');
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="rpg-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Order m</th>
                <th className="py-2.5 px-3">N (/cm)</th>
                <th className="py-2.5 px-3">W (cm)</th>
                <th className="py-2.5 px-3">θ_D2 (°)</th>
                <th className="py-2.5 px-3">θ_D1 (°)</th>
                <th className="py-2.5 px-3">sin θ_D2</th>
                <th className="py-2.5 px-3">sin θ_D1</th>
                <th className="py-2.5 px-3">Doublet</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No readings recorded yet. Switch ON the sodium lamp, seek an observable order (m = 1, 2, 3...), and click Record Order Reading.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">{row.order}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.linesPerCm}</td>
                    <td className="py-2.5 px-3 text-sky-300">{row.widthCm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-white font-semibold">
                      {row.thetaD2Deg.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-3 text-white font-semibold">
                      {row.thetaD1Deg.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-3 text-amber-200">{row.sinThetaD2.toFixed(5)}</td>
                    <td className="py-2.5 px-3 text-sky-200">{row.sinThetaD1.toFixed(5)}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs ${
                          row.resolvedInOrder
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {row.resolvedInOrder ? 'Resolved' : 'Merged'}
                      </span>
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

      {/* Live Graph: sin θ vs Order m & Doublet Split */}
      <ResolvingPowerGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={RESOLVING_POWER_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record diffraction order readings in the table above to compute resolving power R, Δλ_min, and sodium doublet wavelengths step by step."
      />

      {/* Result & Percentage Error (frozen on recorded setup when constants change) */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.hasSetupMismatch &&
          summary.recordedLinesPerCm !== null &&
          summary.recordedWidthCm !== null
            ? `Showing frozen result from your ${summary.totalReadings} recorded order(s) at N = ${summary.recordedLinesPerCm} lines/cm, W = ${summary.recordedWidthCm.toFixed(2)} cm. Current setup controls differ — restore the recorded setup above to add more orders.`
            : undefined
        }
        items={[
          {
            label:
              summary.highestOrder !== null
                ? `Resolving Power (m=1 / m=${summary.highestOrder})`
                : 'Resolving Power R = m · N_total',
            value:
              summary.isUnlocked &&
              summary.firstOrderR !== null &&
              summary.highestOrderR !== null
                ? `${summary.firstOrderR} / ${summary.highestOrderR}`
                : '—',
            subValue:
              summary.isUnlocked && summary.totalLines !== null
                ? `N_total = ${summary.totalLines} lines`
                : undefined,
            tone: 'emerald',
            testId: 'rpg-result-r',
          },
          {
            label: 'Min Resolvable Δλ_min (m=1)',
            value:
              summary.isUnlocked && summary.minResolvableDeltaFirstNm !== null
                ? `${summary.minResolvableDeltaFirstNm.toFixed(3)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.isDoubletResolvedFirstOrder !== null
                ? summary.isDoubletResolvedFirstOrder
                  ? 'Sodium Doublet: Resolved'
                  : summary.isDoubletResolvedHighestOrder
                  ? `Resolved at m = ${summary.highestOrder}`
                  : 'Sodium Doublet: Not Resolved'
                : undefined,
            tone: 'amber',
            testId: 'rpg-result-delta',
          },
          {
            label: 'Measured Sodium Doublet',
            value:
              summary.isUnlocked &&
              summary.lambdaD2Nm !== null &&
              summary.lambdaD1Nm !== null
                ? `${summary.lambdaD2Nm.toFixed(2)} / ${summary.lambdaD1Nm.toFixed(2)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.percentErrorMean !== null
                ? `Δλ = ${(summary.measuredDeltaLambdaNm ?? 0).toFixed(2)} nm (${summary.percentErrorMean.toFixed(2)}% err)`
                : `${summary.totalReadings} recorded (min ${summary.minReadingsRequired})`,
            tone: 'sky',
            testId: 'rpg-result-lambda',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.lambdaD2Nm !== null &&
          summary.lambdaD1Nm !== null &&
          summary.percentErrorD2 !== null &&
          summary.percentErrorD1 !== null &&
          summary.firstOrderR !== null &&
          summary.minResolvableDeltaFirstNm !== null ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Standard Sodium D Doublet Reference:</strong>{' '}
                λ_D2 = {GRATING_SODIUM_D2_NM.toFixed(1)} nm, λ_D1 ={' '}
                {GRATING_SODIUM_D1_NM.toFixed(1)} nm (Δλ_std ={' '}
                {GRATING_SODIUM_DOUBLET_DELTA_NM.toFixed(2)} nm).
              </p>
              <p>
                Percentage error vs standard: D₂ ={' '}
                <span className="font-mono text-emerald-300">
                  {summary.percentErrorD2.toFixed(2)}%
                </span>{' '}
                (|{summary.lambdaD2Nm.toFixed(2)} − {GRATING_SODIUM_D2_NM.toFixed(1)}| /{' '}
                {GRATING_SODIUM_D2_NM.toFixed(1)} × 100%), D₁ ={' '}
                <span className="font-mono text-emerald-300">
                  {summary.percentErrorD1.toFixed(2)}%
                </span>
                .
              </p>
              <p>
                <strong className="text-slate-100">Resolution Verdict:</strong> With R₁ ={' '}
                {summary.firstOrderR} (Δλ_min = {summary.minResolvableDeltaFirstNm.toFixed(3)} nm
                in 1st order), the sodium doublet ({GRATING_SODIUM_DOUBLET_DELTA_NM.toFixed(2)} nm)
                is{' '}
                <span className="font-mono text-amber-300">
                  {summary.isDoubletResolvedFirstOrder
                    ? 'RESOLVED in 1st and all higher orders'
                    : summary.isDoubletResolvedHighestOrder
                    ? `NOT resolved in 1st order, but RESOLVED in order m = ${summary.highestOrder}`
                    : 'NOT resolved in the recorded orders (increase illuminated width W or order m)'}
                </span>
                .
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={RESOLVING_POWER_TEXTS.precautions} />

      {/* 8 Viva Voce Questions (answers hidden until clicked) */}
      <GenericVivaSection
        heading={RESOLVING_POWER_TEXTS.vivaHeading}
        questions={RESOLVING_POWER_VIVA}
      />
    </ExperimentShell>
  );
};
