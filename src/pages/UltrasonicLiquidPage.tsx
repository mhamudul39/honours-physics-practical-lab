import React, { useEffect, useMemo, useState } from 'react';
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
import { UltrasonicLiquidSvg } from '../components/UltrasonicLiquidSvg';
import { UltrasonicLiquidGraph } from '../components/UltrasonicLiquidGraph';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  clearStoredExperiment,
  loadStoredReadings,
  loadStoredSettings,
  saveStoredReadings,
  saveStoredSettings,
} from '../utils/experimentStorage';
import {
  ULTRASONIC_PRECAUTIONS,
  ULTRASONIC_REPORT,
  ULTRASONIC_TEXTS,
  ULTRASONIC_VIVA,
} from '../data/content/ultrasonic-velocity-liquid';
import {
  LIQUID_SAMPLES,
  LIQUID_SAMPLE_LIST,
  LiquidSampleId,
  ULTRASONIC_FREQ_PRESETS_MHZ,
  ULTRASONIC_MAX_FREQ_MHZ,
  ULTRASONIC_MAX_POS_MM,
  ULTRASONIC_MIN_FREQ_MHZ,
  ULTRASONIC_MIN_POS_MM,
  ULTRASONIC_MIN_READINGS,
  UltrasonicReading,
  UltrasonicSetup,
  buildStandingWaveCurve,
  clampFrequencyMHz,
  clampPositionMm,
  computeUltrasonicLiveState,
  createUltrasonicReading,
  findNextPeakPositionMm,
  summarizeUltrasonic,
  validateUltrasonicRecord,
} from '../utils/ultrasonicLiquid';

interface UltrasonicLiquidPageProps {
  onBackHome: () => void;
}

const STORAGE_KEY = 'ultrasonic-velocity-liquid';

interface StoredUltrasonicSettings extends Record<string, unknown> {
  liquidId: LiquidSampleId;
  frequencyMHz: number;
  positionMm: number;
}

const DEFAULT_SETTINGS: StoredUltrasonicSettings = {
  liquidId: 'water',
  frequencyMHz: 2.0,
  positionMm: 0.0,
};

export const UltrasonicLiquidPage: React.FC<UltrasonicLiquidPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () => loadStoredSettings<StoredUltrasonicSettings>(STORAGE_KEY, DEFAULT_SETTINGS),
    []
  );

  // Power ALWAYS starts OFF on fresh page load / reload
  const [powerOn, setPowerOn] = useState(false);
  const [liquidId, setLiquidId] = useState<LiquidSampleId>(initialSettings.liquidId ?? 'water');
  const [frequencyMHz, setFrequencyMHz] = useState<number>(
    clampFrequencyMHz(initialSettings.frequencyMHz ?? 2.0)
  );
  const [positionMm, setPositionMm] = useState<number>(
    clampPositionMm(initialSettings.positionMm ?? 0.0)
  );
  const [readings, setReadings] = useState<UltrasonicReading[]>(() =>
    loadStoredReadings<UltrasonicReading>(STORAGE_KEY)
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const currentSetup: UltrasonicSetup = useMemo(
    () => ({ liquidId, frequencyMHz }),
    [liquidId, frequencyMHz]
  );

  useEffect(() => {
    saveStoredReadings<UltrasonicReading>(STORAGE_KEY, readings);
  }, [readings]);

  useEffect(() => {
    saveStoredSettings<StoredUltrasonicSettings>(STORAGE_KEY, {
      liquidId,
      frequencyMHz,
      positionMm,
    });
  }, [liquidId, frequencyMHz, positionMm]);

  const live = useMemo(
    () => computeUltrasonicLiveState(powerOn, currentSetup, positionMm),
    [powerOn, currentSetup, positionMm]
  );

  const summary = useMemo(
    () => summarizeUltrasonic(readings, currentSetup),
    [readings, currentSetup]
  );

  const validation = useMemo(() => validateUltrasonicRecord(live, readings), [live, readings]);

  const recordedSetup = summary.recordedSetup ?? currentSetup;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'RF Ultrasonic Generator ON. Advance the micrometer to locate detector current maxima.'
          : 'RF Ultrasonic Generator OFF.'
      );
      return next;
    });
  };

  const handleNextMaximum = () => {
    if (!powerOn) {
      setStatusMessage('Switch the RF Ultrasonic Generator ON first to detect standing-wave maxima.');
      return;
    }
    const next = findNextPeakPositionMm(currentSetup, positionMm, readings);
    if (!next) {
      setStatusMessage('No further maxima within micrometer travel range.');
      return;
    }
    setPositionMm(next.positionMm);
    setStatusMessage(
      `Micrometer aligned on current maximum n = ${next.peakIndex} (x = ${next.positionMm.toFixed(3)} mm).`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading.');
      return;
    }
    const row = createUltrasonicReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded maximum n = ${row.peakIndex}: x = ${row.positionMm.toFixed(3)} mm, I = ${row.currentMicroA.toFixed(1)} µA.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    clearStoredExperiment(STORAGE_KEY, { clearAll: false });
    setStatusMessage('Observation table cleared.');
  };

  const handleRestoreSetup = () => {
    if (!summary.recordedSetup) return;
    setLiquidId(summary.recordedSetup.liquidId);
    setFrequencyMHz(summary.recordedSetup.frequencyMHz);
    setStatusMessage('Restored the recorded liquid sample and ultrasonic frequency.');
  };

  const handleResetApparatus = () => {
    setPowerOn(false);
    setPositionMm(0.0);
    setStatusMessage('Interferometer reset (RF Generator OFF, micrometer at 0.000 mm).');
  };

  // Step-by-step calculation strictly from recorded maxima
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.slopeHalfLambdaMm === null ||
      summary.wavelengthMm === null ||
      summary.velocityMs === null
    ) {
      return [];
    }
    const steps: CalculationStep[] = [];
    summary.gaps.forEach((g) => {
      steps.push({
        title: `Spacing between n = ${g.fromPeakIndex} and n = ${g.toPeakIndex}`,
        expression: `Δx / Δn = ${g.deltaXMm.toFixed(3)} mm / ${g.deltaN}`,
        result: `λ/2 = ${g.halfLambdaMm.toFixed(4)} mm`,
      });
    });
    steps.push({
      title: 'Mean Half-Wavelength Spacing (Slope dx / dn)',
      expression: `Linear fit slope dx / dn = ${summary.slopeHalfLambdaMm.toFixed(4)} mm  (R² = ${summary.fit!.rSquared.toFixed(6)})`,
      result: `λ = 2 × ${summary.slopeHalfLambdaMm.toFixed(4)} = ${summary.wavelengthMm.toFixed(4)} mm`,
    });
    steps.push({
      title: 'Ultrasonic Velocity in Liquid (v = f · λ)',
      expression: `v = (${recordedSetup.frequencyMHz.toFixed(2)} × 10⁶ Hz) × (${summary.wavelengthMm.toFixed(4)} × 10⁻³ m)`,
      result: `${summary.velocityMs.toFixed(1)} m/s`,
    });
    return steps;
  }, [summary, recordedSetup.frequencyMHz]);

  const calculationSummary: string[] = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.velocityMs === null ||
      summary.referenceName === null ||
      summary.pctError === null
    ) {
      return [];
    }
    return [
      `Wavelength λ = ${summary.wavelengthMm!.toFixed(4)} mm (Mean Δx = ${summary.meanHalfLambdaMm!.toFixed(4)} mm)`,
      `Measured Velocity v = ${summary.velocityMs.toFixed(1)} m/s | Reference: ${summary.referenceName} | % Error: ${summary.pctError.toFixed(2)}%`,
    ];
  }, [summary]);

  const printGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2 || !summary.recordedSetup) return undefined;
    const minX = summary.sortedReadings[0].positionMm;
    const maxX = summary.sortedReadings[summary.sortedReadings.length - 1].positionMm;
    const curve = buildStandingWaveCurve(summary.recordedSetup, minX, maxX, 160);
    return {
      title: 'Detector Current I (µA) vs Reflector Position x (mm)',
      xLabel: 'Reflector Position x (mm)',
      yLabel: 'Detector Current I (µA)',
      series: [
        {
          name: 'Standing-Wave I(x)',
          kind: 'line',
          color: '#0284c7',
          points: curve,
        },
        {
          name: 'Recorded Maxima',
          kind: 'scatter',
          color: '#d97706',
          points: summary.sortedReadings.map((r) => ({ x: r.positionMm, y: r.currentMicroA })),
        },
      ],
    };
  }, [summary]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId="ultrasonic-velocity-liquid"
      title={ULTRASONIC_TEXTS.title}
      subtitle=""
      tableHeading="Detector Current Maxima Observations"
      content={ULTRASONIC_REPORT}
      columns={['Peak n', 'Position xₙ (mm)', 'Current I (µA)', 'Spacing Δx/Δn (mm)']}
      rows={summary.sortedReadings.map((r, idx) => {
        const gap = idx > 0 ? summary.gaps[idx - 1] : null;
        return [
          String(r.peakIndex),
          r.positionMm.toFixed(3),
          r.currentMicroA.toFixed(1),
          gap ? gap.halfLambdaMm.toFixed(4) : '—',
        ];
      })}
      resultItems={
        summary.isUnlocked && summary.velocityMs !== null && summary.wavelengthMm !== null
          ? [
              {
                label: 'Liquid & Frequency',
                value: `${LIQUID_SAMPLES[recordedSetup.liquidId].selectorLabel} at f = ${recordedSetup.frequencyMHz.toFixed(2)} MHz`,
              },
              {
                label: 'Ultrasonic Wavelength λ',
                value: `${summary.wavelengthMm.toFixed(4)} mm (λ/2 = ${summary.slopeHalfLambdaMm!.toFixed(4)} mm)`,
              },
              {
                label: 'Ultrasonic Velocity v & % Error',
                value: `${summary.velocityMs.toFixed(1)} m/s | Ref: ${summary.referenceName} (Error: ${summary.pctError!.toFixed(2)}%)`,
              },
            ]
          : [
              {
                label: 'Status',
                value: 'Record at least 3 distinct current maxima to determine λ and velocity v.',
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={calculationSummary}
      graph={printGraph}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? (live.isAlignedOnPeak ? `Peak n=${live.nearestPeakIndex}` : 'ON') : 'OFF'}
        </span>
        <span className="text-amber-300">x={live.positionMm.toFixed(3)}mm</span>
        <span className="text-sky-300">I={live.currentMicroA.toFixed(1)}µA</span>
        <span className="text-slate-300" data-testid="us-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
            powerOn
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleNextMaximum}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          Next Peak
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record {live.isAlignedOnPeak ? `(n=${live.nearestPeakIndex})` : ''}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="ultrasonic-velocity-liquid"
      title={ULTRASONIC_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={ULTRASONIC_TEXTS.formulaBanner}
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="us-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {ULTRASONIC_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Readout */}
      <section id="apparatus" className="scroll-mt-20">
        <UltrasonicLiquidSvg live={live} />
      </section>

      {/* Interactive Interferometer Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Ultrasonic Interferometer</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              aria-pressed={powerOn}
              data-testid="us-power-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              RF Generator: {powerOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleResetApparatus}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Cell
            </button>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.recordedSetup && (
          <div
            data-testid="us-setup-mismatch"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Setup changed after recording ({LIQUID_SAMPLES[summary.recordedSetup.liquidId].selectorLabel}{' '}
                · f = {summary.recordedSetup.frequencyMHz.toFixed(2)} MHz). Existing results remain
                frozen until restored or cleared.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="us-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Liquid Sample + Ultrasonic Frequency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 1. Liquid Cell Sample (no velocity leakage!) */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Liquid Sample in Measuring Cell
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LIQUID_SAMPLE_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLiquidId(item.id)}
                  data-testid={`us-liquid-${item.id}`}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    liquidId === item.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{item.selectorLabel}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block shrink-0 ml-2"
                    style={{ backgroundColor: item.liquidTintHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* 2. Ultrasonic Generator Frequency f (MHz) */}
          <div className="space-y-2">
            <label
              htmlFor="us-freq-input"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              2. Ultrasonic Generator Frequency f (MHz)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="us-freq-input"
                type="number"
                min={ULTRASONIC_MIN_FREQ_MHZ}
                max={ULTRASONIC_MAX_FREQ_MHZ}
                step={0.25}
                value={frequencyMHz}
                onChange={(e) => setFrequencyMHz(clampFrequencyMHz(Number(e.target.value)))}
                data-testid="us-freq-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-sky-300 focus:border-sky-400 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-400 whitespace-nowrap">MHz</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ULTRASONIC_FREQ_PRESETS_MHZ.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFrequencyMHz(f)}
                  data-testid={`us-freq-${f}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    Math.abs(frequencyMHz - f) < 1e-6
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {f.toFixed(1)} MHz
                </button>
              ))}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              Crystal frequency range: {ULTRASONIC_MIN_FREQ_MHZ.toFixed(1)} – {ULTRASONIC_MAX_FREQ_MHZ.toFixed(1)} MHz
            </div>
          </div>
        </div>

        {/* Row 2: Micrometer Screw Reflector Position */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              3. Micrometer Reflector Position x:{' '}
              <strong className="text-amber-300" data-testid="us-pos-value">
                {positionMm.toFixed(3)} mm
              </strong>
              <span className="ml-2 text-sky-300">
                (I = {live.currentMicroA.toFixed(1)} µA)
              </span>
              {powerOn && live.isAlignedOnPeak && (
                <span className="ml-2 text-emerald-300 font-bold">
                  · Aligned on Maximum n = {live.nearestPeakIndex}
                </span>
              )}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPositionMm((x) => clampPositionMm(x - 0.01))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.01 mm
              </button>
              <button
                type="button"
                onClick={() => setPositionMm((x) => clampPositionMm(x + 0.01))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +0.01 mm
              </button>
              <button
                type="button"
                onClick={handleNextMaximum}
                data-testid="us-next-peak-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-sky-950/80 border border-sky-500/70 text-xs font-mono font-semibold text-sky-200 hover:bg-sky-900/60 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Find Next Maximum →
              </button>
            </div>
          </div>

          <input
            type="range"
            min={ULTRASONIC_MIN_POS_MM}
            max={ULTRASONIC_MAX_POS_MM}
            step={0.005}
            value={positionMm}
            onChange={(e) => setPositionMm(clampPositionMm(Number(e.target.value)))}
            aria-label="Micrometer reflector position x in millimeters"
            className="w-full accent-amber-400 cursor-pointer"
          />

          {/* Live microammeter resonance indicator bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Detector Microammeter Response</span>
              <span className={live.isAlignedOnPeak ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
                {live.currentMicroA.toFixed(1)} µA / 100 µA
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  live.isAlignedOnPeak ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, live.currentMicroA))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Record Button & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="us-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Maximum {live.isAlignedOnPeak ? `(n = ${live.nearestPeakIndex})` : ''}
            </button>

            <span className="text-xs font-mono text-slate-400" data-testid="us-progress-counter">
              {summary.totalReadings} recorded · min {ULTRASONIC_MIN_READINGS} distinct maxima
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="us-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Observation Table */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Table (Current Maxima)</h2>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              count={readings.length}
              label="Clear Table"
            />
          )}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">Maximum n</th>
                <th className="py-2.5 px-3">Position xₙ (mm)</th>
                <th className="py-2.5 px-3">Current I (µA)</th>
                <th className="py-2.5 px-3">Spacing Δx/Δn = λ/2 (mm)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="us-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No current maxima recorded yet. Switch the RF Generator ON and record at least 3
                    successive detector current maxima.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => {
                  const gap = idx > 0 ? summary.gaps[idx - 1] : null;
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                      <td className="py-2 px-3 text-amber-300 font-bold">n = {r.peakIndex}</td>
                      <td className="py-2 px-3">{r.positionMm.toFixed(3)}</td>
                      <td className="py-2 px-3 text-sky-300">{r.currentMicroA.toFixed(1)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-semibold">
                        {gap ? gap.halfLambdaMm.toFixed(4) : '—'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete maximum ${r.peakIndex}`}
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graph */}
      <UltrasonicLiquidGraph summary={summary} />

      {/* Calculation Section */}
      <CalculationSection
        formula={ULTRASONIC_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Wavelength λ & Velocity v)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${ULTRASONIC_MIN_READINGS} distinct maxima to compute ultrasonic velocity v.`
        }
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.distinctPeaks}
        minReadings={ULTRASONIC_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${ULTRASONIC_MIN_READINGS} distinct maxima to unlock v.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({LIQUID_SAMPLES[recordedSetup.liquidId].selectorLabel} · f
              = {recordedSetup.frequencyMHz.toFixed(2)} MHz).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Ultrasonic Wavelength λ',
            value:
              summary.isUnlocked && summary.wavelengthMm !== null
                ? `${summary.wavelengthMm.toFixed(4)} mm`
                : '—',
            subValue:
              summary.isUnlocked && summary.slopeHalfLambdaMm !== null
                ? `Spacing λ/2 = ${summary.slopeHalfLambdaMm.toFixed(4)} mm`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'us-result-lambda',
          },
          {
            label: 'Ultrasonic Velocity v',
            value:
              summary.isUnlocked && summary.velocityMs !== null
                ? `${summary.velocityMs.toFixed(1)} m/s`
                : '—',
            subValue:
              summary.isUnlocked && summary.referenceName
                ? `Ref: ${summary.referenceName}`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'us-result-velocity',
          },
          {
            label: 'Percentage Error',
            value:
              summary.isUnlocked && summary.pctError !== null
                ? `${summary.pctError.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Peak Fit R² = ${summary.fit.rSquared.toFixed(6)}`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'us-result-error',
          },
        ]}
      />

      <PrecautionsSection items={ULTRASONIC_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Ultrasonic Velocity in Liquid"
        questions={ULTRASONIC_VIVA}
      />
    </ExperimentShell>
  );
};
