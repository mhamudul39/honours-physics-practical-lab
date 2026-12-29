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
import { SolenoidHallSvg } from '../components/SolenoidHallSvg';
import { SolenoidHallGraph } from '../components/SolenoidHallGraph';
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
  SOLENOID_HALL_PRECAUTIONS,
  SOLENOID_HALL_REPORT,
  SOLENOID_HALL_TEXTS,
  SOLENOID_HALL_VIVA,
} from '../data/content/magnetic-field-solenoid-hall-probe';
import {
  SOLENOID_LENGTH_PRESETS_CM,
  SOLENOID_MAX_CURRENT_A,
  SOLENOID_MAX_LENGTH_CM,
  SOLENOID_MAX_POS_CM,
  SOLENOID_MAX_RADIUS_CM,
  SOLENOID_MAX_TURNS,
  SOLENOID_MIN_CURRENT_A,
  SOLENOID_MIN_LENGTH_CM,
  SOLENOID_MIN_POS_CM,
  SOLENOID_MIN_RADIUS_CM,
  SOLENOID_MIN_READINGS,
  SOLENOID_MIN_TURNS,
  SOLENOID_RADIUS_PRESETS_CM,
  SOLENOID_TURNS_PRESETS,
  SUGGESTED_CURRENTS_A,
  SolenoidAxialReading,
  SolenoidCoilSetup,
  SolenoidCurrentReading,
  SolenoidSweepMode,
  buildTheoreticalAxialCurve,
  clampCurrentA,
  clampLengthCm,
  clampPositionCm,
  clampRadiusCm,
  clampTurns,
  computeSolenoidLiveState,
  computeTurnDensityPerM,
  createAxialReading,
  createCurrentReading,
  getSuggestedAxialPositions,
  summarizeSolenoid,
  validateAxialRecord,
  validateCurrentRecord,
} from '../utils/solenoidHall';

interface SolenoidHallPageProps {
  onBackHome: () => void;
}

const STORAGE_KEY = 'magnetic-field-solenoid-hall-probe';

interface StoredSolenoidSettings extends Record<string, unknown> {
  mode: SolenoidSweepMode;
  turnsN: number;
  lengthCm: number;
  radiusCm: number;
  currentA: number;
  positionCm: number;
}

const DEFAULT_SETTINGS: StoredSolenoidSettings = {
  mode: 'axial',
  turnsN: 600,
  lengthCm: 30.0,
  radiusCm: 2.5,
  currentA: 2.0,
  positionCm: 0.0,
};

export const SolenoidHallPage: React.FC<SolenoidHallPageProps> = ({ onBackHome }) => {
  const initialSettings = useMemo(
    () => loadStoredSettings<StoredSolenoidSettings>(STORAGE_KEY, DEFAULT_SETTINGS),
    []
  );

  // Power ALWAYS starts OFF on fresh page load / reload
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<SolenoidSweepMode>(
    initialSettings.mode === 'current' ? 'current' : 'axial'
  );
  const [turnsN, setTurnsN] = useState<number>(clampTurns(initialSettings.turnsN ?? 600));
  const [lengthCm, setLengthCm] = useState<number>(clampLengthCm(initialSettings.lengthCm ?? 30));
  const [radiusCm, setRadiusCm] = useState<number>(clampRadiusCm(initialSettings.radiusCm ?? 2.5));
  const [currentA, setCurrentA] = useState<number>(clampCurrentA(initialSettings.currentA ?? 2.0));
  const [positionCm, setPositionCm] = useState<number>(
    clampPositionCm(initialSettings.positionCm ?? 0.0)
  );
  const [axialReadings, setAxialReadings] = useState<SolenoidAxialReading[]>(() =>
    loadStoredReadings<SolenoidAxialReading>(STORAGE_KEY)
  );
  const [currentReadings, setCurrentReadings] = useState<SolenoidCurrentReading[]>(() =>
    loadStoredReadings<SolenoidCurrentReading>(STORAGE_KEY, 'current')
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const coil: SolenoidCoilSetup = useMemo(
    () => ({ turnsN, lengthCm, radiusCm }),
    [turnsN, lengthCm, radiusCm]
  );

  useEffect(() => {
    saveStoredReadings<SolenoidAxialReading>(STORAGE_KEY, axialReadings);
  }, [axialReadings]);

  useEffect(() => {
    saveStoredReadings<SolenoidCurrentReading>(STORAGE_KEY, currentReadings, 'current');
  }, [currentReadings]);

  useEffect(() => {
    saveStoredSettings<StoredSolenoidSettings>(STORAGE_KEY, {
      mode,
      turnsN,
      lengthCm,
      radiusCm,
      currentA,
      positionCm,
    });
  }, [mode, turnsN, lengthCm, radiusCm, currentA, positionCm]);

  const live = useMemo(
    () => computeSolenoidLiveState(powerOn, mode, coil, currentA, positionCm),
    [powerOn, mode, coil, currentA, positionCm]
  );

  const summary = useMemo(
    () => summarizeSolenoid(axialReadings, currentReadings, coil, currentA),
    [axialReadings, currentReadings, coil, currentA]
  );

  const activeValidation = useMemo(() => {
    return mode === 'axial'
      ? validateAxialRecord(live, axialReadings, summary.recordedCoil)
      : validateCurrentRecord(live, currentReadings, summary.recordedCoil);
  }, [mode, live, axialReadings, currentReadings, summary.recordedCoil]);

  const recordedCoil = summary.recordedCoil ?? coil;
  const recordedTurnDensity = computeTurnDensityPerM(recordedCoil);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'DC Solenoid Supply ON. Record axial B(x) points or switch to B vs I sweep at x = 0.'
          : 'DC Solenoid Supply OFF. Gaussmeter zeroed at 0.000 mT.'
      );
      return next;
    });
  };

  const handleSwitchMode = (nextMode: SolenoidSweepMode) => {
    setMode(nextMode);
    if (nextMode === 'current') {
      setPositionCm(0.0);
      setStatusMessage('Current Sweep (B vs I) selected. Hall probe positioned at solenoid centre x = 0.0 cm.');
    } else {
      if (summary.recordedAxialCurrentA !== null) {
        setCurrentA(summary.recordedAxialCurrentA);
      }
      setStatusMessage('Axial Profile (B vs x) selected. Slide the Hall probe across the solenoid axis.');
    }
  };

  const handleStepNext = () => {
    if (!powerOn) {
      setStatusMessage('Switch the DC Solenoid Supply ON first.');
      return;
    }
    if (mode === 'axial') {
      const targets = getSuggestedAxialPositions(lengthCm);
      const unrecorded = targets.find(
        (x) => !axialReadings.some((r) => Math.abs(r.positionCm - x) < 0.05)
      );
      const nextX = unrecorded ?? targets[(targets.findIndex((x) => Math.abs(x - positionCm) < 0.05) + 1) % targets.length];
      setPositionCm(nextX);
      setStatusMessage(`Hall probe moved to x = ${nextX >= 0 ? '+' : ''}${nextX.toFixed(1)} cm.`);
    } else {
      setPositionCm(0.0);
      const unrecorded = SUGGESTED_CURRENTS_A.find(
        (c) => !currentReadings.some((r) => Math.abs(r.currentA - c) < 0.01)
      );
      const nextI =
        unrecorded ??
        SUGGESTED_CURRENTS_A[
          (SUGGESTED_CURRENTS_A.findIndex((c) => Math.abs(c - currentA) < 0.01) + 1) %
            SUGGESTED_CURRENTS_A.length
        ];
      setCurrentA(nextI);
      setStatusMessage(`DC current set to I = ${nextI.toFixed(2)} A at centre x = 0.0 cm.`);
    }
  };

  const handleRecordReading = () => {
    if (!activeValidation.ok) {
      setStatusMessage(activeValidation.reason ?? 'Cannot record this reading.');
      return;
    }
    if (mode === 'axial') {
      const row = createAxialReading(live);
      setAxialReadings((prev) => [...prev, row]);
      setStatusMessage(
        `Recorded axial point: x = ${row.positionCm >= 0 ? '+' : ''}${row.positionCm.toFixed(1)} cm, B = ${row.fieldMt.toFixed(3)} mT.`
      );
    } else {
      const row = createCurrentReading(live);
      setCurrentReadings((prev) => [...prev, row]);
      setStatusMessage(
        `Recorded centre sweep: I = ${row.currentA.toFixed(2)} A, B = ${row.fieldMt.toFixed(3)} mT.`
      );
    }
  };

  const handleRestoreCoil = () => {
    if (summary.recordedCoil) {
      setTurnsN(summary.recordedCoil.turnsN);
      setLengthCm(summary.recordedCoil.lengthCm);
      setRadiusCm(summary.recordedCoil.radiusCm);
    }
    if (mode === 'axial' && summary.recordedAxialCurrentA !== null) {
      setCurrentA(summary.recordedAxialCurrentA);
    }
    setStatusMessage('Restored the recorded solenoid coil geometry and current.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setPositionCm(0.0);
    setStatusMessage('Bench reset (DC Supply OFF, Hall probe at centre x = 0.0 cm).');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.isUnlocked || summary.measuredCentreMt === null || summary.comparisonCurrentA === null) {
      return [];
    }
    const steps: CalculationStep[] = [
      {
        title: '1. Solenoid Turn Density (n = N / L)',
        expression: `n = ${recordedCoil.turnsN} turns / ${(recordedCoil.lengthCm / 100).toFixed(3)} m`,
        result: `${recordedTurnDensity.toFixed(1)} turns/m`,
      },
      {
        title: `2. Infinite-Solenoid Centre Prediction (I = ${summary.comparisonCurrentA.toFixed(2)} A)`,
        expression: `B_centre = μ₀ n I = (4π × 10⁻⁷) × ${recordedTurnDensity.toFixed(1)} × ${summary.comparisonCurrentA.toFixed(2)}`,
        result: `${summary.theoreticalInfiniteCentreMt!.toFixed(3)} mT`,
      },
      {
        title: '3. Exact Finite-Solenoid Centre Prediction B(0)',
        expression: `B(0) = μ₀ n I × (L/2) / √((L/2)² + R²),  L/2 = ${(recordedCoil.lengthCm / 2).toFixed(1)} cm, R = ${recordedCoil.radiusCm.toFixed(1)} cm`,
        result: `${summary.theoreticalFiniteCentreMt!.toFixed(3)} mT`,
      },
    ];

    if (summary.currentFit) {
      steps.push({
        title: '4. Linear Regression Slope (B vs I at x = 0)',
        expression: `Experimental slope dB/dI = ${summary.currentFit.slope.toFixed(4)} mT/A (Theoretical finite: ${summary.theoreticalSlopeMtPerA!.toFixed(4)} mT/A, R² = ${summary.currentFit.rSquared.toFixed(6)})`,
        result: `${summary.currentFit.slope.toFixed(4)} mT/A`,
      });
    }

    steps.push({
      title: 'Centre Magnetic Field Comparison',
      expression: `Measured B = ${summary.measuredCentreMt.toFixed(3)} mT vs Theoretical B(0) = ${summary.theoreticalFiniteCentreMt!.toFixed(3)} mT`,
      result: `Error = ${summary.pctErrorVsFinite!.toFixed(2)}%`,
    });

    return steps;
  }, [summary, recordedCoil, recordedTurnDensity]);

  const calculationSummary: string[] = useMemo(() => {
    if (!summary.isUnlocked || summary.measuredCentreMt === null) return [];
    return [
      `Measured Centre Field: ${summary.measuredCentreMt.toFixed(3)} mT (${(summary.measuredCentreMt * 10).toFixed(2)} G) at I = ${summary.comparisonCurrentA!.toFixed(2)} A`,
      `Finite Theory B(0) = ${summary.theoreticalFiniteCentreMt!.toFixed(3)} mT (% Error: ${summary.pctErrorVsFinite!.toFixed(2)}%) | Infinite μ₀nI = ${summary.theoreticalInfiniteCentreMt!.toFixed(3)} mT (% Error: ${summary.pctErrorVsInfinite!.toFixed(2)}%)`,
    ];
  }, [summary]);

  const printGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedAxial.length >= 2 && summary.recordedCoil && summary.recordedAxialCurrentA !== null) {
      const minX = summary.sortedAxial[0].positionCm;
      const maxX = summary.sortedAxial[summary.sortedAxial.length - 1].positionCm;
      return {
        title: `Axial Magnetic Field B (mT) vs Position x (cm) at I = ${summary.recordedAxialCurrentA.toFixed(2)} A`,
        xLabel: 'Position from Centre x (cm)',
        yLabel: 'Magnetic Field B (mT)',
        series: [
          {
            name: 'Finite Solenoid Theory',
            kind: 'line',
            color: '#0284c7',
            points: buildTheoreticalAxialCurve(
              summary.recordedCoil,
              summary.recordedAxialCurrentA,
              minX,
              maxX,
              100
            ),
          },
          {
            name: 'Hall Probe Readings',
            kind: 'scatter',
            color: '#d97706',
            points: summary.sortedAxial.map((r) => ({ x: r.positionCm, y: r.fieldMt })),
          },
        ],
      };
    }
    if (summary.sortedCurrent.length >= 2 && summary.currentFit) {
      const minI = summary.sortedCurrent[0].currentA;
      const maxI = summary.sortedCurrent[summary.sortedCurrent.length - 1].currentA;
      return {
        title: 'Centre Magnetic Field B (mT) vs Current I (A)',
        xLabel: 'Current I (A)',
        yLabel: 'Centre Field B (mT)',
        series: [
          {
            name: 'Hall Probe Centre Readings',
            kind: 'scatter',
            color: '#0f172a',
            points: summary.sortedCurrent.map((r) => ({ x: r.currentA, y: r.fieldMt })),
          },
          {
            name: 'Best-Fit Line (B ∝ I)',
            kind: 'line',
            color: '#059669',
            points: [
              { x: minI, y: summary.currentFit.slope * minI + summary.currentFit.intercept },
              { x: maxI, y: summary.currentFit.slope * maxI + summary.currentFit.intercept },
            ],
          },
        ],
      };
    }
    return undefined;
  }, [summary]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId="magnetic-field-solenoid-hall-probe"
      title={SOLENOID_HALL_TEXTS.title}
      subtitle=""
      tableHeading="Solenoid Hall Probe Observations (Axial & Centre Current Sweep)"
      content={SOLENOID_HALL_REPORT}
      columns={['Series', 'Position x (cm)', 'Current I (A)', 'Measured B (mT)', 'Theory B(x) (mT)']}
      rows={[
        ...summary.sortedAxial.map((r) => [
          'Axial (B vs x)',
          `${r.positionCm >= 0 ? '+' : ''}${r.positionCm.toFixed(1)}`,
          r.currentA.toFixed(2),
          r.fieldMt.toFixed(3),
          r.theoreticalFiniteMt.toFixed(3),
        ]),
        ...summary.sortedCurrent.map((r) => [
          'Centre (B vs I)',
          '0.0',
          r.currentA.toFixed(2),
          r.fieldMt.toFixed(3),
          r.theoreticalFiniteMt.toFixed(3),
        ]),
      ]}
      resultItems={
        summary.isUnlocked && summary.measuredCentreMt !== null
          ? [
              {
                label: 'Solenoid Coil',
                value: `N = ${recordedCoil.turnsN} turns, L = ${recordedCoil.lengthCm.toFixed(1)} cm, R = ${recordedCoil.radiusCm.toFixed(1)} cm (n = ${recordedTurnDensity.toFixed(1)} m⁻¹)`,
              },
              {
                label: 'Measured Centre Field',
                value: `${summary.measuredCentreMt.toFixed(3)} mT (${(summary.measuredCentreMt * 10).toFixed(2)} G) at I = ${summary.comparisonCurrentA!.toFixed(2)} A`,
              },
              {
                label: 'Theoretical & % Error',
                value: `Finite B(0) = ${summary.theoreticalFiniteCentreMt!.toFixed(3)} mT (Error: ${summary.pctErrorVsFinite!.toFixed(2)}%) | Infinite μ₀nI = ${summary.theoreticalInfiniteCentreMt!.toFixed(3)} mT`,
              },
            ]
          : [
              {
                label: 'Status',
                value: 'Record at least 3 distinct readings to complete solenoid verification.',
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
          {powerOn ? `I=${live.currentA.toFixed(2)}A` : 'OFF'}
        </span>
        <span className="text-amber-300">
          x={live.positionCm >= 0 ? '+' : ''}
          {live.positionCm.toFixed(1)}cm
        </span>
        <span className="text-sky-300">B={live.measuredFieldMt.toFixed(2)}mT</span>
        <span className="text-slate-300" data-testid="sol-mobile-progress">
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
          onClick={handleStepNext}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          Next {mode === 'axial' ? 'x' : 'I'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record {mode === 'axial' ? 'B(x)' : 'B(I)'}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="magnetic-field-solenoid-hall-probe"
      title={SOLENOID_HALL_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={SOLENOID_HALL_TEXTS.formulaBanner}
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="sol-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SOLENOID_HALL_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Readout */}
      <section id="apparatus" className="scroll-mt-20">
        <SolenoidHallSvg live={live} />
      </section>

      {/* Interactive Solenoid & Hall Probe Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Solenoid &amp; Hall Probe Controls</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              aria-pressed={powerOn}
              data-testid="sol-power-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              DC Power: {powerOn ? 'ON' : 'OFF'}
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
        {(summary.coilMismatch || (mode === 'axial' && summary.axialCurrentMismatch)) &&
          summary.recordedCoil && (
            <div
              data-testid="sol-setup-mismatch"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {summary.coilMismatch
                    ? `Solenoid parameters changed after recording (N = ${summary.recordedCoil.turnsN}, L = ${summary.recordedCoil.lengthCm.toFixed(1)} cm, R = ${summary.recordedCoil.radiusCm.toFixed(1)} cm). Results remain frozen until restored or cleared.`
                    : `Axial profile readings were taken at I = ${summary.recordedAxialCurrentA!.toFixed(2)} A. Restore I to add more axial points, or switch to Current Sweep (B vs I).`}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreCoil}
                data-testid="sol-restore-setup"
                className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
              >
                Restore Recorded Setup
              </button>
            </div>
          )}

        {/* Row 1: Solenoid Geometry Inputs (Turns N, Length L, Radius R) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Turns N */}
          <div className="space-y-2">
            <label htmlFor="sol-turns-input" className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Solenoid Turns N
            </label>
            <input
              id="sol-turns-input"
              type="number"
              min={SOLENOID_MIN_TURNS}
              max={SOLENOID_MAX_TURNS}
              step={50}
              value={turnsN}
              onChange={(e) => setTurnsN(clampTurns(Number(e.target.value)))}
              data-testid="sol-turns-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-sky-300 focus:border-sky-400 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {SOLENOID_TURNS_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTurnsN(n)}
                  data-testid={`sol-turns-${n}`}
                  className={`px-2 py-1 rounded text-xs font-mono border cursor-pointer ${
                    turnsN === n
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Length L */}
          <div className="space-y-2">
            <label htmlFor="sol-length-input" className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              2. Solenoid Length L (cm)
            </label>
            <input
              id="sol-length-input"
              type="number"
              min={SOLENOID_MIN_LENGTH_CM}
              max={SOLENOID_MAX_LENGTH_CM}
              step={5}
              value={lengthCm}
              onChange={(e) => setLengthCm(clampLengthCm(Number(e.target.value)))}
              data-testid="sol-length-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-amber-300 focus:border-amber-400 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {SOLENOID_LENGTH_PRESETS_CM.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLengthCm(l)}
                  className={`px-2 py-1 rounded text-xs font-mono border cursor-pointer ${
                    Math.abs(lengthCm - l) < 1e-6
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {l} cm
                </button>
              ))}
            </div>
          </div>

          {/* Radius R */}
          <div className="space-y-2">
            <label htmlFor="sol-radius-input" className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              3. Coil Mean Radius R (cm)
            </label>
            <input
              id="sol-radius-input"
              type="number"
              min={SOLENOID_MIN_RADIUS_CM}
              max={SOLENOID_MAX_RADIUS_CM}
              step={0.5}
              value={radiusCm}
              onChange={(e) => setRadiusCm(clampRadiusCm(Number(e.target.value)))}
              data-testid="sol-radius-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-emerald-300 focus:border-emerald-400 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {SOLENOID_RADIUS_PRESETS_CM.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRadiusCm(r)}
                  className={`px-2 py-1 rounded text-xs font-mono border cursor-pointer ${
                    Math.abs(radiusCm - r) < 1e-6
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {r.toFixed(1)} cm
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Measurement Mode Switcher (Axial Profile vs Current Sweep) */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSwitchMode('axial')}
            data-testid="sol-mode-axial"
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
              mode === 'axial'
                ? 'bg-sky-950/70 border-sky-400 text-sky-100'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            Mode A: Axial Profile (B vs x) · {summary.axialCount} pts
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('current')}
            data-testid="sol-mode-current"
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
              mode === 'current'
                ? 'bg-emerald-950/70 border-emerald-400 text-emerald-100'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            Mode B: Centre Current Sweep (B vs I) · {summary.currentCount} pts
          </button>
        </div>

        {/* Row 3: Hall Probe Position x & DC Current I Sliders */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border border-slate-800 bg-slate-900/60 p-3.5">
          {/* Hall Probe Position x */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-300">
                4. Hall Probe Position x:{' '}
                <strong className="text-amber-300" data-testid="sol-pos-value">
                  {positionCm >= 0 ? '+' : ''}
                  {positionCm.toFixed(1)} cm
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setPositionCm(0.0)}
                className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px] text-sky-300 cursor-pointer"
              >
                Center (x = 0)
              </button>
            </div>
            <input
              type="range"
              min={SOLENOID_MIN_POS_CM}
              max={SOLENOID_MAX_POS_CM}
              step={0.5}
              value={positionCm}
              onChange={(e) => setPositionCm(clampPositionCm(Number(e.target.value)))}
              aria-label="Hall probe axial position x in centimeters"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>{SOLENOID_MIN_POS_CM} cm</span>
              <span>Ends at ±{(lengthCm / 2).toFixed(1)} cm</span>
              <span>+{SOLENOID_MAX_POS_CM} cm</span>
            </div>
          </div>

          {/* DC Solenoid Current I */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-300">
                5. DC Solenoid Current I:{' '}
                <strong className="text-emerald-300" data-testid="sol-current-value">
                  {currentA.toFixed(2)} A
                </strong>
              </span>
              <button
                type="button"
                onClick={handleStepNext}
                data-testid="sol-step-next-btn"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-sky-950/80 border border-sky-500/70 text-[11px] font-semibold text-sky-200 cursor-pointer"
              >
                <Crosshair className="w-3 h-3" aria-hidden="true" />
                {mode === 'axial' ? 'Next Position x →' : 'Next Current I →'}
              </button>
            </div>
            <input
              type="range"
              min={SOLENOID_MIN_CURRENT_A}
              max={SOLENOID_MAX_CURRENT_A}
              step={0.25}
              value={currentA}
              onChange={(e) => setCurrentA(clampCurrentA(Number(e.target.value)))}
              aria-label="DC solenoid current I in amperes"
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>{SOLENOID_MIN_CURRENT_A.toFixed(2)} A</span>
              <span>Turn density n = {live.turnDensityPerM.toFixed(0)} m⁻¹</span>
              <span>{SOLENOID_MAX_CURRENT_A.toFixed(2)} A</span>
            </div>
          </div>
        </div>

        {/* Record Button & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="sol-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                activeValidation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {mode === 'axial'
                ? `Record Axial Point (x = ${positionCm >= 0 ? '+' : ''}${positionCm.toFixed(1)} cm)`
                : `Record Centre Field (I = ${currentA.toFixed(2)} A)`}
            </button>

            <span className="text-xs font-mono text-slate-400" data-testid="sol-progress-counter">
              Axial: {summary.axialCount} · Current: {summary.currentCount} · min {SOLENOID_MIN_READINGS}
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="sol-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Observation Tables (Axial B vs x AND Centre B vs I) */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Tables</h2>
          </div>
          {summary.totalReadings > 0 && (
            <ConfirmClearButton
              onConfirm={() => {
                setAxialReadings([]);
                setCurrentReadings([]);
                clearStoredExperiment(STORAGE_KEY, { clearAll: false });
                clearStoredExperiment(STORAGE_KEY, { subKey: 'current', clearAll: false });
                setStatusMessage('All solenoid observation tables cleared.');
              }}
              count={summary.totalReadings}
              label="Clear All"
            />
          )}
        </div>

        <LocalSaveNote />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Table A: Axial Profile */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-300 font-bold">
                Table A: Axial Profile (B vs x)
              </span>
              {axialReadings.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAxialReadings([])}
                  className="text-rose-300 hover:underline cursor-pointer"
                >
                  Clear Axial ({axialReadings.length})
                </button>
              )}
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <th className="py-2 px-2.5">x (cm)</th>
                    <th className="py-2 px-2.5">I (A)</th>
                    <th className="py-2 px-2.5">B (mT)</th>
                    <th className="py-2 px-2.5">Theory (mT)</th>
                    <th className="py-2 px-2.5 text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70" data-testid="sol-axial-table">
                  {summary.sortedAxial.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-5 text-center text-slate-500">
                        No axial points yet. Switch DC Power ON and record B(x) across x.
                      </td>
                    </tr>
                  ) : (
                    summary.sortedAxial.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                        <td className="py-2 px-2.5 text-amber-300 font-bold">
                          {r.positionCm >= 0 ? '+' : ''}
                          {r.positionCm.toFixed(1)}
                        </td>
                        <td className="py-2 px-2.5">{r.currentA.toFixed(2)}</td>
                        <td className="py-2 px-2.5 text-emerald-300 font-semibold">
                          {r.fieldMt.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5 text-sky-300">
                          {r.theoreticalFiniteMt.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setAxialReadings((prev) => prev.filter((item) => item.id !== r.id))
                            }
                            aria-label={`Delete axial position ${r.positionCm} cm`}
                            className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table B: Centre Current Sweep */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-300 font-bold">
                Table B: Centre Current Sweep (B vs I at x = 0)
              </span>
              {currentReadings.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentReadings([])}
                  className="text-rose-300 hover:underline cursor-pointer"
                >
                  Clear Sweep ({currentReadings.length})
                </button>
              )}
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                    <th className="py-2 px-2.5">I (A)</th>
                    <th className="py-2 px-2.5">Measured B (mT)</th>
                    <th className="py-2 px-2.5">Finite B(0)</th>
                    <th className="py-2 px-2.5">μ₀nI (mT)</th>
                    <th className="py-2 px-2.5 text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70" data-testid="sol-current-table">
                  {summary.sortedCurrent.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-5 text-center text-slate-500">
                        No centre current points yet. Switch to Mode B (B vs I) at x = 0.0 cm.
                      </td>
                    </tr>
                  ) : (
                    summary.sortedCurrent.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                        <td className="py-2 px-2.5 text-emerald-300 font-bold">
                          {r.currentA.toFixed(2)}
                        </td>
                        <td className="py-2 px-2.5 text-amber-300 font-semibold">
                          {r.fieldMt.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5 text-sky-300">
                          {r.theoreticalFiniteMt.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5 text-slate-300">
                          {r.theoreticalInfiniteMt.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setCurrentReadings((prev) => prev.filter((item) => item.id !== r.id))
                            }
                            aria-label={`Delete current ${r.currentA} A`}
                            className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
      </section>

      {/* Dual Live Graphs (B vs x AND B vs I) */}
      <SolenoidHallGraph summary={summary} />

      {/* Calculation Section */}
      <CalculationSection
        formula={SOLENOID_HALL_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Solenoid Centre Magnetic Field)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${SOLENOID_MIN_READINGS} distinct readings to compute the solenoid centre field.`
        }
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={Math.max(summary.axialCount, summary.currentCount)}
        minReadings={SOLENOID_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${SOLENOID_MIN_READINGS} distinct readings to unlock centre field results.`
        }
        notice={
          summary.coilMismatch ? (
            <span>
              Frozen under recorded coil (N = {recordedCoil.turnsN}, L ={' '}
              {recordedCoil.lengthCm.toFixed(1)} cm, R = {recordedCoil.radiusCm.toFixed(1)} cm).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Measured Centre Field B',
            value:
              summary.isUnlocked && summary.measuredCentreMt !== null
                ? `${summary.measuredCentreMt.toFixed(3)} mT`
                : '—',
            subValue:
              summary.isUnlocked && summary.comparisonCurrentA !== null
                ? `${(summary.measuredCentreMt! * 10).toFixed(2)} G at I = ${summary.comparisonCurrentA.toFixed(2)} A`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'sol-result-measured',
          },
          {
            label: 'Theoretical Centre Field',
            value:
              summary.isUnlocked && summary.theoreticalFiniteCentreMt !== null
                ? `${summary.theoreticalFiniteCentreMt.toFixed(3)} mT`
                : '—',
            subValue:
              summary.isUnlocked && summary.theoreticalInfiniteCentreMt !== null
                ? `Infinite μ₀nI = ${summary.theoreticalInfiniteCentreMt.toFixed(3)} mT`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'sol-result-theory',
          },
          {
            label: 'Percentage Error (vs Finite)',
            value:
              summary.isUnlocked && summary.pctErrorVsFinite !== null
                ? `${summary.pctErrorVsFinite.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.pctErrorVsInfinite !== null
                ? `vs μ₀nI: ${summary.pctErrorVsInfinite.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'sol-result-error',
          },
        ]}
      />

      <PrecautionsSection items={SOLENOID_HALL_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Magnetic Field of Solenoid by Hall Probe"
        questions={SOLENOID_HALL_VIVA}
      />
    </ExperimentShell>
  );
};
