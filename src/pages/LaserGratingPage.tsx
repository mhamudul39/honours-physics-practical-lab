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
import { LaserGratingSvg } from '../components/LaserGratingSvg';
import { LaserGratingGraph } from '../components/LaserGratingGraph';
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
  LASER_GRATING_PRECAUTIONS,
  LASER_GRATING_REPORT,
  LASER_GRATING_TEXTS,
  LASER_GRATING_VIVA,
} from '../data/content/laser-wavelength-diffraction-grating';
import {
  GRATING_PRESETS_LPMM,
  LASER_MAX_LPMM,
  LASER_MAX_SCREEN_CM,
  LASER_MIN_LPMM,
  LASER_MIN_READINGS,
  LASER_MIN_SCREEN_CM,
  LASER_SOURCES,
  LASER_SOURCE_LIST,
  LaserGratingReading,
  LaserGratingSetup,
  LaserSourceId,
  clampLinesPerMm,
  clampScreenDistanceCm,
  computeGratingSpacingNm,
  computeLaserLiveState,
  createLaserReading,
  roundTo,
  summarizeLaserGrating,
  validateLaserRecord,
} from '../utils/laserGrating';

interface LaserGratingPageProps {
  onBackHome: () => void;
}

const STORAGE_KEY = 'laser-wavelength-diffraction-grating';

interface StoredLaserSettings extends Record<string, unknown> {
  laserId: LaserSourceId;
  linesPerMm: number;
  screenDistanceCm: number;
  cursorYCm: number;
}

const DEFAULT_SETTINGS: StoredLaserSettings = {
  laserId: 'source-a',
  linesPerMm: 300,
  screenDistanceCm: 100.0,
  cursorYCm: 0,
};

export const LaserGratingPage: React.FC<LaserGratingPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () => loadStoredSettings<StoredLaserSettings>(STORAGE_KEY, DEFAULT_SETTINGS),
    []
  );

  // Power ALWAYS starts OFF on fresh page load / reload
  const [powerOn, setPowerOn] = useState(false);
  const [laserId, setLaserId] = useState<LaserSourceId>(initialSettings.laserId ?? 'source-a');
  const [linesPerMm, setLinesPerMm] = useState<number>(
    clampLinesPerMm(initialSettings.linesPerMm ?? 300)
  );
  const [screenDistanceCm, setScreenDistanceCm] = useState<number>(
    clampScreenDistanceCm(initialSettings.screenDistanceCm ?? 100)
  );
  const [cursorYCm, setCursorYCm] = useState<number>(
    Number.isFinite(initialSettings.cursorYCm) ? initialSettings.cursorYCm : 0
  );
  const [readings, setReadings] = useState<LaserGratingReading[]>(() =>
    loadStoredReadings<LaserGratingReading>(STORAGE_KEY)
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const currentSetup: LaserGratingSetup = useMemo(
    () => ({ laserId, linesPerMm, screenDistanceCm }),
    [laserId, linesPerMm, screenDistanceCm]
  );

  useEffect(() => {
    saveStoredReadings<LaserGratingReading>(STORAGE_KEY, readings);
  }, [readings]);

  useEffect(() => {
    saveStoredSettings<StoredLaserSettings>(STORAGE_KEY, {
      laserId,
      linesPerMm,
      screenDistanceCm,
      cursorYCm,
    });
  }, [laserId, linesPerMm, screenDistanceCm, cursorYCm]);

  const live = useMemo(
    () => computeLaserLiveState(powerOn, currentSetup, cursorYCm),
    [powerOn, currentSetup, cursorYCm]
  );

  const summary = useMemo(
    () => summarizeLaserGrating(readings, currentSetup),
    [readings, currentSetup]
  );

  const validation = useMemo(() => validateLaserRecord(live, readings), [live, readings]);

  const recordedSetup = summary.recordedSetup ?? currentSetup;
  const recordedDNm = computeGratingSpacingNm(recordedSetup.linesPerMm);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Laser Power ON. Align the screen cursor onto bright spots (m = 1, 2, 3...) to record.'
          : 'Laser Power OFF.'
      );
      return next;
    });
  };

  const handleNextSpot = () => {
    if (!powerOn) {
      setStatusMessage('Switch Laser Power ON first to see the diffraction spots on the screen.');
      return;
    }
    if (live.spots.length === 0) {
      setStatusMessage('No higher-order spots visible for this N. Lower lines/mm.');
      return;
    }
    // Prefer next unrecorded visible order; otherwise cycle through visible spots
    const unrecorded = live.spots.find((s) => !readings.some((r) => r.order === s.order));
    if (unrecorded) {
      setCursorYCm(unrecorded.yCm);
      setStatusMessage(`Cursor aligned on spot m = ${unrecorded.order} (y = ${unrecorded.yCm.toFixed(2)} cm).`);
      return;
    }
    const curIdx = live.spots.findIndex((s) => s.order === live.alignedOrder);
    const nextSpot = live.spots[(curIdx + 1) % live.spots.length];
    setCursorYCm(nextSpot.yCm);
    setStatusMessage(`Cursor moved to spot m = ${nextSpot.order} (y = ${nextSpot.yCm.toFixed(2)} cm).`);
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading.');
      return;
    }
    const row = createLaserReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded m = ${row.order}: y = ${row.yCm.toFixed(2)} cm, θ = ${row.thetaDeg.toFixed(2)}°, sin(θ) = ${row.sinTheta.toFixed(5)}.`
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
    setLaserId(summary.recordedSetup.laserId);
    setLinesPerMm(summary.recordedSetup.linesPerMm);
    setScreenDistanceCm(summary.recordedSetup.screenDistanceCm);
    setStatusMessage('Restored the recorded laser, grating ruling, and screen distance.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setCursorYCm(0);
    setStatusMessage('Bench reset (Laser OFF, cursor at central spot y = 0.00 cm).');
  };

  // Step-by-step calculation strictly from displayed recorded readings
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.isUnlocked || !summary.fit || summary.wavelengthSlopeNm === null) return [];
    const steps: CalculationStep[] = [
      {
        title: '1. Grating Element (Slit Spacing d)',
        expression: `d = 1 / N = 10⁶ nm / ${recordedSetup.linesPerMm} lines/mm`,
        result: `${recordedDNm.toFixed(2)} nm`,
      },
    ];
    summary.sortedReadings.forEach((r) => {
      steps.push({
        title: `Order m = ${r.order} (y = ${r.yCm.toFixed(2)} cm, L = ${r.screenDistanceCm.toFixed(1)} cm)`,
        expression: `tan(θ) = ${r.yCm.toFixed(2)} / ${r.screenDistanceCm.toFixed(1)} = ${r.tanTheta.toFixed(5)}  ⇒  θ = ${r.thetaDeg.toFixed(2)}°,  λ_${r.order} = ${recordedDNm.toFixed(2)} × ${r.sinTheta.toFixed(5)} / ${r.order}`,
        result: `${r.wavelengthNm.toFixed(2)} nm`,
      });
    });
    steps.push({
      title: 'Linear Regression Slope (sin θ vs m)',
      expression: `Slope S = λ / d = ${summary.fit.slope.toFixed(6)}   (R² = ${summary.fit.rSquared.toFixed(6)})`,
      result: `λ = ${summary.wavelengthSlopeNm.toFixed(2)} nm`,
    });
    return steps;
  }, [summary, recordedSetup.linesPerMm, recordedDNm]);

  const calculationSummary: string[] = useMemo(() => {
    if (!summary.isUnlocked || summary.wavelengthSlopeNm === null || !summary.referenceWavelengthNm) {
      return [];
    }
    return [
      `Wavelength from sin(θ) vs m slope: λ = d × S = ${summary.wavelengthSlopeNm.toFixed(2)} nm (Mean of orders: ${summary.wavelengthMeanNm!.toFixed(2)} nm)`,
      `Identified Visible Band: ${summary.identifiedColour} | Reference: ${summary.referenceName} | % Error: ${summary.pctError!.toFixed(2)}%`,
    ];
  }, [summary]);

  const printGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2 || !summary.fit) return undefined;
    const minM = summary.sortedReadings[0].order;
    const maxM = summary.sortedReadings[summary.sortedReadings.length - 1].order;
    return {
      title: 'sin(θ) vs Diffraction Order m',
      xLabel: 'Diffraction Order m',
      yLabel: 'sin(θ)',
      series: [
        {
          name: 'Recorded (m, sin θ)',
          kind: 'scatter',
          color: '#0f172a',
          points: summary.sortedReadings.map((r) => ({ x: r.order, y: r.sinTheta })),
        },
        {
          name: 'Best-Fit Line (Slope = λ/d)',
          kind: 'line',
          color: '#059669',
          points: [
            { x: minM, y: summary.fit.slope * minM + summary.fit.intercept },
            { x: maxM, y: summary.fit.slope * maxM + summary.fit.intercept },
          ],
        },
      ],
    };
  }, [summary]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId="laser-wavelength-diffraction-grating"
      title={LASER_GRATING_TEXTS.title}
      subtitle=""
      tableHeading="Diffraction Order Observations"
      content={LASER_GRATING_REPORT}
      columns={['Order m', 'y (cm)', 'L (cm)', 'tan(θ)', 'θ (°)', 'sin(θ)', 'λ (nm)']}
      rows={summary.sortedReadings.map((r) => [
        String(r.order),
        r.yCm.toFixed(2),
        r.screenDistanceCm.toFixed(1),
        r.tanTheta.toFixed(5),
        r.thetaDeg.toFixed(2),
        r.sinTheta.toFixed(5),
        r.wavelengthNm.toFixed(2),
      ])}
      resultItems={
        summary.isUnlocked && summary.wavelengthSlopeNm !== null
          ? [
              {
                label: 'Grating Ruling & Distance',
                value: `N = ${recordedSetup.linesPerMm} lines/mm (d = ${recordedDNm.toFixed(2)} nm), L = ${recordedSetup.screenDistanceCm.toFixed(1)} cm`,
              },
              {
                label: 'Laser Wavelength λ (Slope)',
                value: `${summary.wavelengthSlopeNm.toFixed(2)} nm`,
              },
              {
                label: 'Known Laser & % Error',
                value: `${summary.referenceName} (Error: ${summary.pctError!.toFixed(2)}%)`,
              },
            ]
          : [
              {
                label: 'Status',
                value: 'Record at least 3 distinct diffraction orders to complete λ determination.',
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
          {powerOn ? (live.alignedOrder !== null ? `m=${live.alignedOrder}` : 'ON') : 'OFF'}
        </span>
        <span className="text-amber-300">
          y={powerOn ? `${live.cursorYCm.toFixed(1)}cm` : '—'}
        </span>
        <span className="text-sky-300">
          sinθ={live.sinTheta !== null ? live.sinTheta.toFixed(3) : '—'}
        </span>
        <span className="text-slate-300" data-testid="lg-mobile-progress">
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
          onClick={handleNextSpot}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          Next Spot
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record {live.alignedOrder !== null ? `(m=${live.alignedOrder})` : ''}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="laser-wavelength-diffraction-grating"
      title={LASER_GRATING_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={LASER_GRATING_TEXTS.formulaBanner}
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="lg-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {LASER_GRATING_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Readout */}
      <section id="apparatus" className="scroll-mt-20">
        <LaserGratingSvg live={live} />
      </section>

      {/* Interactive Optical Bench Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Laser Diffraction Bench</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              aria-pressed={powerOn}
              data-testid="lg-power-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              Laser Power: {powerOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleResetBench}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.recordedSetup && (
          <div
            data-testid="lg-setup-mismatch"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Setup changed after recording ({LASER_SOURCES[summary.recordedSetup.laserId].selectorLabel}{' '}
                · {summary.recordedSetup.linesPerMm} lines/mm · L ={' '}
                {summary.recordedSetup.screenDistanceCm.toFixed(1)} cm). Existing results remain
                frozen until restored or cleared.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="lg-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Laser Selector + Grating Lines/mm + Screen Distance L */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Laser Source (no exact nm leakage!) */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Laser Source (Unknown λ)
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {LASER_SOURCE_LIST.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setLaserId(src.id)}
                  data-testid={`lg-laser-${src.id}`}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    laserId === src.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{src.selectorLabel}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: src.beamHex }}
                    />
                    {src.beamHueLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Transmission Grating Lines/mm (enterable!) */}
          <div className="space-y-2">
            <label
              htmlFor="lg-lpmm-input"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              2. Grating Ruling N (lines/mm)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="lg-lpmm-input"
                type="number"
                min={LASER_MIN_LPMM}
                max={LASER_MAX_LPMM}
                step={50}
                value={linesPerMm}
                onChange={(e) => setLinesPerMm(clampLinesPerMm(Number(e.target.value)))}
                data-testid="lg-lpmm-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-sky-300 focus:border-sky-400 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-400 whitespace-nowrap">lines/mm</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GRATING_PRESETS_LPMM.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setLinesPerMm(n)}
                  data-testid={`lg-lpmm-${n}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    linesPerMm === n
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              d = 1/N = {live.gratingSpacingNm.toFixed(1)} nm ({live.gratingSpacingUm.toFixed(3)} µm)
            </div>
          </div>

          {/* 3. Screen Distance L (cm) */}
          <div className="space-y-2">
            <label
              htmlFor="lg-screen-l-input"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              3. Screen Distance L (cm)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="lg-screen-l-input"
                type="number"
                min={LASER_MIN_SCREEN_CM}
                max={LASER_MAX_SCREEN_CM}
                step={5}
                value={screenDistanceCm}
                onChange={(e) => setScreenDistanceCm(clampScreenDistanceCm(Number(e.target.value)))}
                data-testid="lg-screen-l-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-amber-300 focus:border-amber-400 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-400">cm</span>
            </div>
            <input
              type="range"
              min={LASER_MIN_SCREEN_CM}
              max={LASER_MAX_SCREEN_CM}
              step={1}
              value={screenDistanceCm}
              onChange={(e) => setScreenDistanceCm(clampScreenDistanceCm(Number(e.target.value)))}
              aria-label="Screen distance L in centimeters"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="text-[11px] font-mono text-slate-400">
              Range: {LASER_MIN_SCREEN_CM} – {LASER_MAX_SCREEN_CM} cm
            </div>
          </div>
        </div>

        {/* Row 2: Screen Spot Position Cursor */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              4. Screen Spot Cursor Position y:{' '}
              <strong className="text-amber-300" data-testid="lg-cursor-value">
                {cursorYCm.toFixed(2)} cm
              </strong>
              {powerOn && live.alignedOrder !== null && (
                <span className="ml-2 text-emerald-300 font-bold">
                  (Aligned on Order m = {live.alignedOrder})
                </span>
              )}
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCursorYCm((y) => roundTo(Math.max(0, y - 0.5), 2))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.5 cm
              </button>
              <button
                type="button"
                onClick={() => setCursorYCm((y) => roundTo(Math.min(180, y + 0.5), 2))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +0.5 cm
              </button>
              <button
                type="button"
                onClick={handleNextSpot}
                data-testid="lg-next-spot-btn"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-sky-950/80 border border-sky-500/70 text-xs font-mono font-semibold text-sky-200 hover:bg-sky-900/60 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Align Next Bright Spot →
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={Math.max(
              80,
              live.spots.length > 0 ? Math.ceil(live.spots[live.spots.length - 1].yCm + 10) : 100
            )}
            step={0.05}
            value={cursorYCm}
            onChange={(e) => setCursorYCm(roundTo(Number(e.target.value), 2))}
            aria-label="Screen cursor distance y in centimeters"
            className="w-full accent-emerald-400 cursor-pointer"
          />

          {powerOn && live.maxVisibleOrder < LASER_MIN_READINGS && (
            <p className="text-xs font-mono text-amber-300">
              Note: Only {live.maxVisibleOrder} diffraction order(s) exist for N = {linesPerMm}{' '}
              lines/mm. Lower N (e.g., 300–500 lines/mm) to observe ≥ {LASER_MIN_READINGS} orders.
            </p>
          )}
        </div>

        {/* Record Button & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="lg-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Spot {live.alignedOrder !== null ? `(m = ${live.alignedOrder})` : ''}
            </button>

            <span className="text-xs font-mono text-slate-400" data-testid="lg-progress-counter">
              {summary.totalReadings} recorded · min {LASER_MIN_READINGS} distinct orders
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="lg-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Observation Table */}
      <section id="data" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Table</h2>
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
                <th className="py-2.5 px-3">Order m</th>
                <th className="py-2.5 px-3">y (cm)</th>
                <th className="py-2.5 px-3">tan(θ) = y/L</th>
                <th className="py-2.5 px-3">Angle θ (°)</th>
                <th className="py-2.5 px-3">sin(θ)</th>
                <th className="py-2.5 px-3">λ = d·sinθ/m (nm)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="lg-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No diffraction orders recorded yet. Switch Laser Power ON and record at least 3
                    distinct orders (m = 1, 2, 3...).
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-amber-300 font-bold">m = {r.order}</td>
                    <td className="py-2 px-3">{r.yCm.toFixed(2)}</td>
                    <td className="py-2 px-3 text-slate-300">{r.tanTheta.toFixed(5)}</td>
                    <td className="py-2 px-3 text-sky-300">{r.thetaDeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">
                      {r.sinTheta.toFixed(5)}
                    </td>
                    <td className="py-2 px-3 text-amber-200 font-bold">
                      {r.wavelengthNm.toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete order ${r.order}`}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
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
      <LaserGratingGraph summary={summary} />

      {/* Calculation Section */}
      <CalculationSection
        formula={LASER_GRATING_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Laser Wavelength λ)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${LASER_MIN_READINGS} distinct diffraction orders to compute λ.`
        }
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.distinctOrders}
        minReadings={LASER_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${LASER_MIN_READINGS} distinct diffraction orders to unlock λ.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({LASER_SOURCES[recordedSetup.laserId].selectorLabel} · N
              = {recordedSetup.linesPerMm} lines/mm · L = {recordedSetup.screenDistanceCm.toFixed(1)}{' '}
              cm).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Laser Wavelength λ (Slope)',
            value:
              summary.isUnlocked && summary.wavelengthSlopeNm !== null
                ? `${summary.wavelengthSlopeNm.toFixed(2)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.wavelengthMeanNm !== null
                ? `Mean of orders: ${summary.wavelengthMeanNm.toFixed(2)} nm`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'lg-result-lambda',
          },
          {
            label: 'Known Laser Colour',
            value:
              summary.isUnlocked && summary.identifiedColour ? summary.identifiedColour : '—',
            subValue:
              summary.isUnlocked && summary.referenceName
                ? `Ref: ${summary.referenceName}`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'lg-result-colour',
          },
          {
            label: 'Percentage Error',
            value:
              summary.isUnlocked && summary.pctError !== null
                ? `${summary.pctError.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Linearity R² = ${summary.fit.rSquared.toFixed(6)}`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'lg-result-error',
          },
        ]}
      />

      <PrecautionsSection items={LASER_GRATING_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Laser Wavelength by Diffraction Grating"
        questions={LASER_GRATING_VIVA}
      />
    </ExperimentShell>
  );
};
