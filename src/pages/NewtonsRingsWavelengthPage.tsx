import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { NewtonsRingsSvg } from '../components/NewtonsRingsSvg';
import { NewtonsRingsGraphSection } from '../components/NewtonsRingsGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  MIN_NEWTON_RING_READINGS,
  NEWTON_CENTER_X_CM,
  NEWTON_MAX_X_CM,
  NEWTON_MIN_X_CM,
  NEWTON_RING_PRESETS,
  NewtonRingReading,
  SODIUM_WAVELENGTH_NM,
  buildNewtonRingReading,
  computeNewtonWavelengthSummary,
  computeRingTangentPositionsCm,
  parseKnownRadiusCm,
  validateNewtonRingReading,
} from '../utils/newtonsRings';
import {
  NEWTONS_RINGS_WAVELENGTH_REPORT,
  NEWTONS_RINGS_WAVELENGTH_TEXTS,
  NEWTONS_RINGS_WAVELENGTH_VIVA,
} from '../data/content/newtons-rings-wavelength';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'newtons-rings-wavelength';

interface NewtonsRingsWavelengthPageProps {
  onBackHome: () => void;
}

type StoredNewtonWavelengthSettings = {
  knownRadiusInput: string;
  selectedRing: number;
  microscopeXCm: number;
};

const DEFAULT_SETTINGS: StoredNewtonWavelengthSettings = {
  knownRadiusInput: '100',
  selectedRing: 4,
  microscopeXCm: NEWTON_CENTER_X_CM,
};

export const NewtonsRingsWavelengthPage: React.FC<NewtonsRingsWavelengthPageProps> = ({
  onBackHome,
}) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredNewtonWavelengthSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Sodium lamp always starts OFF on page load / reload
  const [lampOn, setLampOn] = useState(false);
  const [knownRadiusInput, setKnownRadiusInput] = useState<string>(initial.knownRadiusInput);
  const [selectedRing, setSelectedRing] = useState<number>(initial.selectedRing);
  const [microscopeXCm, setMicroscopeXCm] = useState<number>(initial.microscopeXCm);
  const [capturedLeftCm, setCapturedLeftCm] = useState<number | null>(null);
  const [capturedRightCm, setCapturedRightCm] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<NewtonRingReading>(EXPERIMENT_ID, {
      dedupeKey: (r) => String(r.ringNumber),
    });

  usePersistExperimentSettings<StoredNewtonWavelengthSettings>(EXPERIMENT_ID, {
    knownRadiusInput,
    selectedRing,
    microscopeXCm,
  });

  const knownRadiusCm = useMemo(() => parseKnownRadiusCm(knownRadiusInput), [knownRadiusInput]);
  const physicalRadiusCm = knownRadiusCm ?? 100;
  const lensKey = knownRadiusCm !== null ? `R-${knownRadiusCm.toFixed(2)}` : 'invalid';

  useEffect(() => {
    setCapturedLeftCm(null);
    setCapturedRightCm(null);
  }, [selectedRing, knownRadiusCm]);

  // Freeze dataset on the first recorded R so changing Known R never hides or recomputes recorded rows
  const recordedRadiusCm = useMemo(() => {
    if (readings.length === 0) return null;
    const match = /^R-([0-9.]+)$/.exec(readings[0].lensKey);
    if (!match) return knownRadiusCm;
    const parsed = Number(match[1]);
    return Number.isFinite(parsed) ? parsed : knownRadiusCm;
  }, [readings, knownRadiusCm]);

  const hasRadiusMismatch =
    readings.length > 0 &&
    recordedRadiusCm !== null &&
    (knownRadiusCm === null || Math.abs(knownRadiusCm - recordedRadiusCm) > 0.01);

  const frozenRadiusCm = recordedRadiusCm ?? knownRadiusCm;

  const targetTangents = useMemo(
    () => computeRingTangentPositionsCm(selectedRing, physicalRadiusCm, SODIUM_WAVELENGTH_NM),
    [selectedRing, physicalRadiusCm]
  );

  const nearLeft = Math.abs(microscopeXCm - targetTangents.xLeftCm) <= 0.004;
  const nearRight = Math.abs(microscopeXCm - targetTangents.xRightCm) <= 0.004;

  const validation = useMemo(() => {
    if (hasRadiusMismatch && recordedRadiusCm !== null) {
      return {
        canRecord: false,
        reason: `Known radius R changed from ${recordedRadiusCm.toFixed(2)} cm — restore R = ${recordedRadiusCm.toFixed(2)} cm to record more rings, or clear readings.`,
      };
    }
    return validateNewtonRingReading({
      lampOn,
      ringNumber: selectedRing,
      xLeftCm: capturedLeftCm,
      xRightCm: capturedRightCm,
      lensKey: readings[0]?.lensKey ?? lensKey,
      existingReadings: readings,
      knownRadiusValid: knownRadiusCm !== null,
    });
  }, [
    hasRadiusMismatch,
    recordedRadiusCm,
    lampOn,
    selectedRing,
    capturedLeftCm,
    capturedRightCm,
    lensKey,
    readings,
    knownRadiusCm,
  ]);

  const summary = useMemo(
    () =>
      computeNewtonWavelengthSummary({
        readings,
        knownRadiusCm: frozenRadiusCm,
      }),
    [readings, frozenRadiusCm]
  );

  const handleRestoreRecordedRadius = () => {
    if (recordedRadiusCm !== null) {
      setKnownRadiusInput(String(recordedRadiusCm));
      setStatusMessage(`Restored recorded known lens radius R = ${recordedRadiusCm.toFixed(2)} cm.`);
    }
  };

  const handleCaptureLeft = () => {
    if (knownRadiusCm === null) {
      setStatusMessage('Enter a valid known lens radius R (40–250 cm) before measuring rings.');
      return;
    }
    if (!lampOn) {
      setStatusMessage('Switch ON the sodium lamp before capturing microscope tangents.');
      return;
    }
    if (!nearLeft) {
      setStatusMessage(
        `Move the microscope crosswire to the Left tangent of dark ring n = ${selectedRing} first.`
      );
      return;
    }
    const val = Number(microscopeXCm.toFixed(3));
    setCapturedLeftCm(val);
    setStatusMessage(`Captured Left tangent x_L = ${val.toFixed(3)} cm for ring n = ${selectedRing}.`);
  };

  const handleCaptureRight = () => {
    if (knownRadiusCm === null) {
      setStatusMessage('Enter a valid known lens radius R (40–250 cm) before measuring rings.');
      return;
    }
    if (!lampOn) {
      setStatusMessage('Switch ON the sodium lamp before capturing microscope tangents.');
      return;
    }
    if (!nearRight) {
      setStatusMessage(
        `Move the microscope crosswire to the Right tangent of dark ring n = ${selectedRing} first.`
      );
      return;
    }
    const val = Number(microscopeXCm.toFixed(3));
    setCapturedRightCm(val);
    setStatusMessage(`Captured Right tangent x_R = ${val.toFixed(3)} cm for ring n = ${selectedRing}.`);
  };

  const handleAddReading = () => {
    if (!validation.canRecord || capturedLeftCm === null || capturedRightCm === null) {
      setStatusMessage(validation.reason ?? 'Cannot record this ring reading yet.');
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry = buildNewtonRingReading({
      id: `nrw-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      lensKey,
      ringNumber: selectedRing,
      xLeftCm: capturedLeftCm,
      xRightCm: capturedRightCm,
    });
    setReadings((prev) => [...prev, entry]);
    setCapturedLeftCm(null);
    setCapturedRightCm(null);
    setStatusMessage(
      `Recorded dark ring n = ${entry.ringNumber}: D_n = ${entry.diameterCm.toFixed(3)} cm, D_n² = ${entry.diameterSqCm2.toFixed(5)} cm².`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setCapturedLeftCm(null);
    setCapturedRightCm(null);
    setStatusMessage('Cleared all recorded ring diameters.');
  };

  const handleResetBench = () => {
    setLampOn(false);
    setSelectedRing(4);
    setMicroscopeXCm(NEWTON_CENTER_X_CM);
    setCapturedLeftCm(null);
    setCapturedRightCm(null);
    setStatusMessage(null);
  };

  const calculationSteps = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.slopeCm2PerRing === null ||
      summary.measuredLambdaNm === null ||
      summary.knownRadiusCm === null
    ) {
      return [];
    }
    const steps = [];
    if (summary.pairwiseSample) {
      const pw = summary.pairwiseSample;
      steps.push({
        title: `1. Difference Formula Check (n = ${pw.nLow} to n + p = ${pw.nHigh}, p = ${pw.p})`,
        expression: `λ_diff = (D_${pw.nHigh}² − D_${pw.nLow}²) / (4 p R) = (${pw.dHighSq.toFixed(5)} − ${pw.dLowSq.toFixed(5)}) / (4 × ${pw.p} × ${summary.knownRadiusCm.toFixed(2)}) × 10⁷`,
        result: `λ_diff = ${pw.lambdaNm.toFixed(1)} nm`,
      });
    }
    steps.push({
      title: '2. OLS Graph Slope of D_n² vs n (Slope = 4 λ R)',
      expression: `Slope m = Δ(D_n²) / Δn from ${summary.activeReadings.length} dark rings`,
      result: `m = ${summary.slopeCm2PerRing.toFixed(5)} cm²/ring`,
    });
    steps.push({
      title: '3. Wavelength λ from Graph Slope',
      expression: `λ = [m / (4 R)] × 10⁷ = [${summary.slopeCm2PerRing.toFixed(5)} / (4 × ${summary.knownRadiusCm.toFixed(2)})] × 10⁷`,
      result: `λ = ${summary.measuredLambdaNm.toFixed(1)} nm`,
    });
    return steps;
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.measuredLambdaNm === null ||
      summary.percentageError === null ||
      summary.knownRadiusCm === null
    ) {
      return [];
    }
    return [
      `Entered Known Lens Radius R = ${summary.knownRadiusCm.toFixed(2)} cm`,
      `Measured Sodium Wavelength λ = ${summary.measuredLambdaNm.toFixed(1)} nm`,
      `Standard Sodium Reference = ${summary.standardLambdaNm.toFixed(1)} nm · Error = |λ − λ_ref|/λ_ref × 100% = ${summary.percentageError.toFixed(2)}%`,
    ];
  }, [summary]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.activeReadings.map((r) => ({ x: r.ringNumber, y: r.diameterSqCm2 }));
    const s: PrintGraphSeries[] = [
      {
        name: 'Measured Dark Rings',
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (
      summary.unlocked &&
      summary.slopeCm2PerRing !== null &&
      summary.interceptCm2 !== null &&
      pts.length >= 2
    ) {
      const x0 = pts[0].x;
      const x1 = pts[pts.length - 1].x;
      s.push({
        name: `OLS Fit (Slope = ${summary.slopeCm2PerRing.toFixed(5)} cm²)`,
        color: '#047857',
        points: [
          { x: x0, y: summary.interceptCm2 + summary.slopeCm2PerRing * x0 },
          { x: x1, y: summary.interceptCm2 + summary.slopeCm2PerRing * x1 },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={NEWTONS_RINGS_WAVELENGTH_TEXTS.title}
      subtitle={NEWTONS_RINGS_WAVELENGTH_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={NEWTONS_RINGS_WAVELENGTH_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="nrw-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {NEWTONS_RINGS_WAVELENGTH_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">
            {NEWTONS_RINGS_WAVELENGTH_TEXTS.formulaBanner}
          </p>
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={lampOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {lampOn ? 'LAMP ON' : 'LAMP OFF'}
              </span>
              <span className="text-sky-300">
                R={knownRadiusCm !== null ? `${knownRadiusCm} cm` : '—'} · n={selectedRing}
              </span>
              <span className="text-slate-400">
                {summary.completedGates}/{summary.totalGates}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="nrw-mobile-lamp"
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  lampOn
                    ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/50'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/60'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {lampOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.canRecord}
                data-testid="nrw-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  validation.canRecord
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <Plus className="w-4 h-4" />
                {validation.canRecord
                  ? `Add Ring n=${selectedRing}`
                  : !lampOn
                  ? 'Switch Lamp ON First'
                  : 'Capture x_L & x_R First'}
              </button>
            </div>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={showReport}
          onClose={() => setShowReport(false)}
          experimentId={EXPERIMENT_ID}
          title={NEWTONS_RINGS_WAVELENGTH_TEXTS.title}
          subtitle={NEWTONS_RINGS_WAVELENGTH_TEXTS.subtitle}
          tableHeading={NEWTONS_RINGS_WAVELENGTH_TEXTS.tableHeading}
          content={NEWTONS_RINGS_WAVELENGTH_REPORT}
          columns={['#', 'Ring n', 'Left x_L (cm)', 'Right x_R (cm)', 'Diameter D_n (cm)', 'D_n² (cm²)']}
          rows={summary.activeReadings.map((r, i) => [
            String(i + 1),
            String(r.ringNumber),
            r.xLeftCm.toFixed(3),
            r.xRightCm.toFixed(3),
            r.diameterCm.toFixed(3),
            r.diameterSqCm2.toFixed(5),
          ])}
          graph={{
            title: 'Squared Dark Ring Diameter D_n² (cm²) vs Ring Number n',
            xLabel: 'Dark Ring Order n',
            yLabel: 'D_n² (cm²)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.unlocked &&
            summary.measuredLambdaNm !== null &&
            summary.slopeCm2PerRing !== null &&
            summary.percentageError !== null
              ? [
                  {
                    label: 'Measured Sodium Wavelength λ',
                    value: `${summary.measuredLambdaNm.toFixed(1)} nm`,
                  },
                  {
                    label: 'Graph Slope (4λR)',
                    value: `${summary.slopeCm2PerRing.toFixed(5)} cm²/ring`,
                  },
                  {
                    label: 'Percentage Error (vs 589 nm)',
                    value: `${summary.percentageError.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value: summary.lockReason ?? 'Enter known R and record at least 3 distinct dark rings.',
                  },
                ]
          }
        />
      }
    >
      {/* Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Labelled Newton&apos;s Rings Optical Apparatus
          </h2>
          <span className="text-xs font-mono text-slate-400" data-testid="nrw-progress-badge">
            Progress: {summary.completedGates}/{summary.totalGates} gates
          </span>
        </div>

        <NewtonsRingsSvg
          lampOn={lampOn}
          physicalRadiusCm={physicalRadiusCm}
          microscopeXCm={microscopeXCm}
          selectedRing={selectedRing}
          capturedLeftCm={capturedLeftCm}
          capturedRightCm={capturedRightCm}
          lensDisplayLabel={
            knownRadiusCm !== null
              ? `Known Lens (R = ${knownRadiusCm.toFixed(1)} cm)`
              : 'Plano-Convex Lens'
          }
        />
      </section>

      {/* Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Travelling Microscope Controls</h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Setup
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Power & Student-Entered Known R */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">
                1. Monochromatic Sodium Lamp Power
              </span>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="nrw-lamp-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  lampOn
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50'
                }`}
              >
                <Power className="w-4 h-4" />
                {lampOn ? 'Sodium Lamp: ON' : 'Sodium Lamp: OFF (Switch ON)'}
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="nrw-known-r-input" className="block text-xs font-mono text-slate-400">
                2. Enter Known Lens Radius of Curvature R (cm)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="nrw-known-r-input"
                  type="number"
                  min={40}
                  max={250}
                  step={1}
                  value={knownRadiusInput}
                  onChange={(e) => setKnownRadiusInput(e.target.value)}
                  data-testid="nrw-known-r-input"
                  placeholder="40 to 250 cm"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-slate-700 bg-slate-950 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400 shrink-0">cm</span>
              </div>
              {knownRadiusCm === null && (
                <p className="text-[11px] font-mono text-rose-400">
                  Enter a valid lens radius between 40 cm and 250 cm.
                </p>
              )}
            </div>
          </div>

          {hasRadiusMismatch && recordedRadiusCm !== null && (
            <div
              data-testid="nrw-radius-warning"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-start gap-2 text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Known radius R changed after recording {readings.length} ring{readings.length === 1 ? '' : 's'}. Your recorded readings and wavelength result remain visible and frozen at{' '}
                  <strong className="font-mono">R = {recordedRadiusCm.toFixed(2)} cm</strong>. Restore R = {recordedRadiusCm.toFixed(2)} cm to add more rings, or clear the table to measure with a different R.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedRadius}
                data-testid="nrw-restore-radius"
                className="px-2.5 py-1 rounded-md border border-amber-400/50 bg-amber-500/20 text-amber-100 font-mono text-xs hover:bg-amber-500/30 cursor-pointer"
              >
                Restore R = {recordedRadiusCm.toFixed(1)} cm
              </button>
            </div>
          )}

          {/* Dark Ring Order Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-mono uppercase text-slate-400">
              3. Choose Dark Ring Order n to Measure
            </span>
            <div className="flex flex-wrap gap-2">
              {NEWTON_RING_PRESETS.map((n) => {
                const recorded = summary.activeReadings.some((r) => r.ringNumber === n);
                const active = selectedRing === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSelectedRing(n)}
                    data-testid={`nrw-ring-${n}`}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : recorded
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    n = {n}{recorded ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Travelling Microscope Vernier Carriage */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="nrw-micro-slider" className="text-sm font-medium text-slate-200">
                4. Travelling Microscope Horizontal Vernier x (LC = 0.001 cm)
              </label>
              <span className="text-sm font-mono font-semibold text-amber-300" data-testid="nrw-live-x">
                x = {microscopeXCm.toFixed(3)} cm
              </span>
            </div>
            <input
              id="nrw-micro-slider"
              type="range"
              min={NEWTON_MIN_X_CM}
              max={NEWTON_MAX_X_CM}
              step={0.001}
              value={microscopeXCm}
              onChange={(e) => setMicroscopeXCm(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicroscopeXCm(targetTangents.xLeftCm)}
                  data-testid="nrw-align-left"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-sky-300 hover:border-sky-400 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Move to Left Edge (n={selectedRing})
                </button>
                <button
                  type="button"
                  onClick={handleCaptureLeft}
                  data-testid="nrw-capture-left"
                  className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    capturedLeftCm !== null
                      ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                      : lampOn && nearLeft
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  {capturedLeftCm !== null ? `x_L=${capturedLeftCm.toFixed(3)}` : 'Capture x_L'}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMicroscopeXCm(targetTangents.xRightCm)}
                  data-testid="nrw-align-right"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-sky-300 hover:border-sky-400 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Move to Right Edge (n={selectedRing})
                </button>
                <button
                  type="button"
                  onClick={handleCaptureRight}
                  data-testid="nrw-capture-right"
                  className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    capturedRightCm !== null
                      ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                      : lampOn && nearRight
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  {capturedRightCm !== null ? `x_R=${capturedRightCm.toFixed(3)}` : 'Capture x_R'}
                </button>
              </div>
            </div>
          </div>

          {/* Add Reading Row + Explicit Dead-Button Reason */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="nrw-add-reading-btn"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              Add Ring n = {selectedRing} to Table
            </button>

            <div className="text-xs font-mono" data-testid="nrw-status-note">
              {statusMessage ? (
                <span className="text-amber-300">{statusMessage}</span>
              ) : validation.reason ? (
                <span className="text-slate-400">Reason: {validation.reason}</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready: D_{selectedRing} = {Math.abs((capturedRightCm ?? 0) - (capturedLeftCm ?? 0)).toFixed(3)} cm
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">
              {NEWTONS_RINGS_WAVELENGTH_TEXTS.tableHeading}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <LocalSaveNote />
            <ConfirmClearButton count={readings.length} onConfirmClear={handleClearAll} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="nrw-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Ring n</th>
                <th className="py-2.5 px-3">Left x_L (cm)</th>
                <th className="py-2.5 px-3">Right x_R (cm)</th>
                <th className="py-2.5 px-3">D_n (cm)</th>
                <th className="py-2.5 px-3">D_n² (cm²)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.activeReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No dark ring readings recorded yet for R = {knownRadiusCm ?? '—'} cm.
                  </td>
                </tr>
              ) : (
                summary.activeReadings.map((r, idx) => (
                  <tr key={r.id} className="border-b border-slate-800/70 font-mono text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.ringNumber}</td>
                    <td className="py-2 px-3">{r.xLeftCm.toFixed(3)}</td>
                    <td className="py-2 px-3">{r.xRightCm.toFixed(3)}</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.diameterCm.toFixed(3)}</td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">{r.diameterSqCm2.toFixed(5)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete ring n=${r.ringNumber}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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

      {/* Live Graph */}
      <NewtonsRingsGraphSection
        readings={summary.activeReadings}
        slopeCm2PerRing={summary.slopeCm2PerRing}
        interceptCm2={summary.interceptCm2}
        unlocked={summary.unlocked}
        subtitleLabel={frozenRadiusCm !== null ? `R = ${frozenRadiusCm.toFixed(1)} cm` : 'Enter R'}
      />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="λ = (D_{n+p}² − D_n²) / (4 p R)   |   λ = Slope / (4 R)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Enter known R and record at least ${MIN_NEWTON_RING_READINGS} distinct dark rings to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.completedGates}
        minReadings={summary.totalGates}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        notice={
          hasRadiusMismatch && recordedRadiusCm !== null
            ? `Showing frozen result from your ${summary.distinctRingCount} recorded dark ring(s) at R = ${recordedRadiusCm.toFixed(2)} cm. Current Known R input differs — restore R = ${recordedRadiusCm.toFixed(2)} cm above to record additional rings.`
            : undefined
        }
        requirementLabel="required items (1 known radius R + 3 distinct dark ring diameters)"
        items={[
          {
            label: 'Measured Sodium Wavelength λ',
            value:
              summary.unlocked && summary.measuredLambdaNm !== null
                ? `${summary.measuredLambdaNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.unlocked && summary.percentageError !== null
                ? `Ref (Sodium D-line): ${summary.standardLambdaNm.toFixed(0)} nm · |λ − 589| / 589 = ${summary.percentageError.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'nrw-result-lambda',
          },
          {
            label: 'Graph Slope (4 λ R)',
            value:
              summary.unlocked && summary.slopeCm2PerRing !== null
                ? `${summary.slopeCm2PerRing.toFixed(5)} cm²/ring`
                : '—',
            subValue:
              summary.unlocked && summary.pairwiseSample
                ? `Pairwise λ = ${summary.pairwiseSample.lambdaNm.toFixed(1)} nm`
                : undefined,
            tone: 'amber',
            testId: 'nrw-result-slope',
          },
          {
            label: hasRadiusMismatch ? 'Recorded Known Radius R' : 'Entered Known Radius R',
            value: frozenRadiusCm !== null ? `${frozenRadiusCm.toFixed(2)} cm` : 'Not set',
            subValue: hasRadiusMismatch ? 'Frozen from recorded rings' : 'Student-supplied lens value',
            tone: 'sky',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          summary.unlocked &&
          summary.measuredLambdaNm !== null &&
          summary.slopeCm2PerRing !== null &&
          summary.percentageError !== null &&
          summary.knownRadiusCm !== null ? (
            <p>
              <strong>Result Summary:</strong> Using the known plano-convex lens radius{' '}
              <strong>R = {summary.knownRadiusCm.toFixed(2)} cm</strong>, the D_n² vs n graph gives
              a linear slope of <strong>{summary.slopeCm2PerRing.toFixed(5)} cm²/ring</strong>,
              yielding monochromatic sodium wavelength{' '}
              <strong>λ = {summary.measuredLambdaNm.toFixed(1)} nm</strong> (percentage error
              |λ_measured − 589| / 589 × 100% = {summary.percentageError.toFixed(2)}% against the
              standard sodium reference 589 nm).
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={NEWTONS_RINGS_WAVELENGTH_TEXTS.precautions} />
      <GenericVivaSection
        heading={NEWTONS_RINGS_WAVELENGTH_TEXTS.vivaHeading}
        questions={NEWTONS_RINGS_WAVELENGTH_VIVA}
      />
    </ExperimentShell>
  );
};
