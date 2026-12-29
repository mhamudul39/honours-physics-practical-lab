import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FlaskConical,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { BeerLambertGraph } from '../components/BeerLambertGraph';
import { BeerLambertSvg } from '../components/BeerLambertSvg';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  BEER_LAMBERT_PRECAUTIONS,
  BEER_LAMBERT_REPORT,
  BEER_LAMBERT_TEXTS,
  BEER_LAMBERT_VIVA,
} from '../data/content/beer-lambert-law-spectrophotometer';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  BL_LAMBDA_MAX_NM,
  BL_LAMBDA_MIN_NM,
  BL_MIN_READINGS,
  BL_PATH_LENGTHS_CM,
  BeerLambertReading,
  SOLUTIONS,
  SOLUTION_LIST,
  SampleMode,
  SolutionId,
  UnknownCapture,
  computeBeerLambertLiveState,
  computeBeerLambertSummary,
  createBeerLambertReading,
  makeBeerLambertSetupSignature,
  validateBeerLambertReading,
} from '../utils/beerLambert';

const EXPERIMENT_ID = 'beer-lambert-law-spectrophotometer';

export const BeerLambertPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<BeerLambertReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|c=${r.concMm.toFixed(4)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        solutionId?: SolutionId;
        pathLengthCm?: number;
        wavelengthNm?: number;
        unknownCapture?: UnknownCapture | null;
      }>(EXPERIMENT_ID, {}),
    []
  );

  const initSol: SolutionId =
    initialSettings.solutionId && SOLUTIONS[initialSettings.solutionId]
      ? initialSettings.solutionId
      : readings[0]?.solutionId ?? 'kmno4';

  // Spectrophotometer ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [solutionId, setSolutionId] = useState<SolutionId>(initSol);
  const [pathLengthCm, setPathLengthCm] = useState<number>(
    initialSettings.pathLengthCm ?? readings[0]?.pathLengthCm ?? 1.0
  );
  const [wavelengthNm, setWavelengthNm] = useState<number>(
    initialSettings.wavelengthNm ?? readings[0]?.wavelengthNm ?? SOLUTIONS[initSol].lambdaMaxNm
  );
  const [sampleMode, setSampleMode] = useState<SampleMode>('standard');
  const [concMm, setConcMm] = useState<number>(SOLUTIONS[initSol].quickConcsMm[0]);
  const [unknownCapture, setUnknownCapture] = useState<UnknownCapture | null>(
    initialSettings.unknownCapture ?? null
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, {
    solutionId,
    pathLengthCm,
    wavelengthNm,
    unknownCapture,
  });

  const live = useMemo(
    () =>
      computeBeerLambertLiveState({
        powerOn,
        solutionId,
        pathLengthCm,
        wavelengthNm,
        sampleMode,
        concMm,
      }),
    [powerOn, solutionId, pathLengthCm, wavelengthNm, sampleMode, concMm]
  );

  const currentSig = useMemo(
    () => makeBeerLambertSetupSignature(solutionId, pathLengthCm, wavelengthNm),
    [solutionId, pathLengthCm, wavelengthNm]
  );

  const validation = useMemo(() => validateBeerLambertReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeBeerLambertSummary(readings, currentSig, unknownCapture),
    [readings, currentSig, unknownCapture]
  );

  const activeSpec = SOLUTIONS[solutionId];
  const recordedSpec = summary.recordedSetup
    ? SOLUTIONS[summary.recordedSetup.solutionId]
    : activeSpec;
  const recordedPathLength = summary.recordedSetup?.pathLengthCm ?? pathLengthCm;
  const recordedWavelength = summary.recordedSetup?.wavelengthNm ?? wavelengthNm;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `UV–Vis Spectrophotometer ON (${activeSpec.shortLabel}, λ = ${wavelengthNm} nm). Record ≥ 3 standard concentrations, then measure the Unknown Sample.`
          : 'Spectrophotometer switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectSolution = (id: SolutionId) => {
    const spec = SOLUTIONS[id];
    setSolutionId(id);
    setWavelengthNm(spec.lambdaMaxNm);
    setConcMm(spec.quickConcsMm[0]);
    setSampleMode('standard');
    const nextSig = makeBeerLambertSetupSignature(id, pathLengthCm, spec.lambdaMaxNm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Solution changed after recording. Existing standards and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Loaded ${spec.name} tuned to peak λ_max = ${spec.lambdaMaxNm} nm.`);
    }
  };

  const handleSelectPathLength = (lCm: number) => {
    setPathLengthCm(lCm);
    const nextSig = makeBeerLambertSetupSignature(solutionId, lCm, wavelengthNm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Cuvette path length changed after recording. Existing calibration table and Result remain frozen.'
      );
    } else {
      setStatusMessage(`Inserted l = ${lCm.toFixed(1)} cm optical cuvette.`);
    }
  };

  const handleChangeWavelength = (nm: number) => {
    setWavelengthNm(nm);
    const nextSig = makeBeerLambertSetupSignature(solutionId, pathLengthCm, nm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Wavelength changed after recording. Existing calibration table and Result remain frozen.'
      );
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedSetup) return;
    const rs = summary.recordedSetup;
    setSolutionId(rs.solutionId);
    setPathLengthCm(rs.pathLengthCm);
    setWavelengthNm(rs.wavelengthNm);
    setConcMm(SOLUTIONS[rs.solutionId].quickConcsMm[0]);
    setStatusMessage(
      `Restored recorded setup: ${SOLUTIONS[rs.solutionId].shortLabel} · l = ${rs.pathLengthCm.toFixed(1)} cm · λ = ${rs.wavelengthNm} nm.`
    );
  };

  const handleRecordStandard = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record standard solution yet.');
      return;
    }
    const row = createBeerLambertReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded c = ${row.concMm} mM: T = ${row.transmittancePct.toFixed(2)}%, A = ${row.absorbance.toFixed(4)}.`
    );
  };

  const handleCaptureUnknown = () => {
    if (!live.powerOn || live.absorbance === null || live.transmittancePct === null) {
      setStatusMessage('Switch ON the spectrophotometer before measuring the Unknown Sample.');
      return;
    }
    if (live.sampleMode !== 'unknown') {
      setStatusMessage('Switch the Cuvette Holder to "Unknown Sample (c_x)" first.');
      return;
    }
    if (readings.length > 0 && readings[0].setupSignature !== live.setupSignature) {
      setStatusMessage(
        'Restore the recorded calibration setup before measuring the Unknown Sample for this curve.'
      );
      return;
    }
    setUnknownCapture({
      setupSignature: live.setupSignature,
      transmittancePct: live.transmittancePct,
      absorbance: live.absorbance,
    });
    setStatusMessage(
      `Measured Unknown Sample: T_x = ${live.transmittancePct.toFixed(2)}%, A_x = ${live.absorbance.toFixed(4)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed standard concentration reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setUnknownCapture(null);
    setStatusMessage('Cleared all calibration readings and unknown capture.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setSampleMode('standard');
    setStatusMessage('Reset spectrophotometer bench. Instrument Power is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || !summary.fit || summary.measuredEpsilon === null) return [];
    const steps: CalculationStep[] = [
      {
        title: `1. Beer-Lambert Calibration Fit A vs c (${summary.distinctReadingsCount} Standards)`,
        expression: `A = ${summary.fit.slopePerMm.toFixed(5)} · c(mM) + (${summary.fit.intercept.toFixed(4)})   [R² = ${summary.fit.rSquared.toFixed(6)}]`,
        result: `Slope = ${summary.fit.slopePerMm.toFixed(5)} mM⁻¹`,
      },
      {
        title: '2. Molar Absorptivity ε = (Slope / l) × 1000',
        expression: `ε = (${summary.fit.slopePerMm.toFixed(5)} / ${recordedPathLength.toFixed(1)} cm) × 1000   |   Ref ε(${recordedWavelength} nm) = ${summary.referenceEpsilon!.toFixed(1)}`,
        result: `${summary.measuredEpsilon.toFixed(1)} L·mol⁻¹·cm⁻¹ (Err ${summary.pctErrorEpsilon!.toFixed(2)}%)`,
      },
    ];

    if (summary.unknownAbsorbance !== null && summary.measuredUnknownConcMm !== null) {
      steps.push({
        title: '3. Unknown Sample Concentration c_x = A_x / Slope',
        expression: `c_x = ${summary.unknownAbsorbance.toFixed(4)} / ${summary.fit.slopePerMm.toFixed(5)}   |   Ref c_x = ${summary.referenceUnknownConcMm} mM`,
        result: `${summary.measuredUnknownConcMm} mM (Err ${summary.pctErrorUnknown!.toFixed(2)}%)`,
      });
    } else {
      steps.push({
        title: '3. Unknown Sample Determination',
        expression: 'Switch the cuvette holder to "Unknown Sample (c_x)" and capture A_x to determine c_x = A_x / (ε·l).',
        result: 'Pending A_x',
      });
    }
    return steps;
  }, [summary, recordedPathLength, recordedWavelength]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredEpsilon === null) return [];
    const lines = [
      `Molar Absorptivity ε = ${summary.measuredEpsilon.toFixed(1)} L·mol⁻¹·cm⁻¹ at λ = ${recordedWavelength} nm (Ref ${summary.referenceEpsilon!.toFixed(1)}, Error ${summary.pctErrorEpsilon!.toFixed(2)}%).`,
    ];
    if (summary.measuredUnknownConcMm !== null && summary.unknownAbsorbance !== null) {
      lines.push(
        `Unknown Sample Concentration c_x = ${summary.measuredUnknownConcMm} mM from A_x = ${summary.unknownAbsorbance.toFixed(4)} (Ref ${summary.referenceUnknownConcMm} mM, Error ${summary.pctErrorUnknown!.toFixed(2)}%).`
      );
    }
    return lines;
  }, [summary, recordedWavelength]);

  const reportTableHeaders = [
    'Concentration c (mM)',
    'Transmittance %T',
    'Transmittance T',
    'Absorbance A = −log₁₀(T)',
  ];

  const reportTableRows = [
    ...summary.sortedReadings.map((r) => [
      String(r.concMm),
      `${r.transmittancePct.toFixed(2)}%`,
      r.transmittanceFrac.toFixed(4),
      r.absorbance.toFixed(4),
    ]),
    ...(summary.unknownAbsorbance !== null
      ? [
          [
            summary.measuredUnknownConcMm !== null
              ? `Unknown (c_x = ${summary.measuredUnknownConcMm} mM)`
              : 'Unknown Sample',
            `${(Math.pow(10, -summary.unknownAbsorbance) * 100).toFixed(2)}%`,
            Math.pow(10, -summary.unknownAbsorbance).toFixed(4),
            summary.unknownAbsorbance.toFixed(4),
          ],
        ]
      : []),
  ];

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Beer-Lambert Calibration Curve — ${recordedSpec.shortLabel} (λ = ${recordedWavelength} nm, l = ${recordedPathLength.toFixed(1)} cm)`,
      xLabel: 'Concentration c (mM)',
      yLabel: 'Absorbance A',
      series: [
        {
          name: 'Recorded Standards (A vs c)',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.concMm, y: r.absorbance })),
        },
        ...(summary.measuredUnknownConcMm !== null && summary.unknownAbsorbance !== null
          ? [
              {
                name: 'Unknown Sample (c_x, A_x)',
                kind: 'scatter' as const,
                color: '#d97706',
                points: [{ x: summary.measuredUnknownConcMm, y: summary.unknownAbsorbance }],
              },
            ]
          : []),
      ],
    };
  }, [
    summary.sortedReadings,
    summary.measuredUnknownConcMm,
    summary.unknownAbsorbance,
    recordedSpec.shortLabel,
    recordedWavelength,
    recordedPathLength,
  ]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'SPEC ON' : 'SPEC OFF'}
        </span>
        <span className="text-emerald-300">
          T={powerOn && live.transmittancePct !== null ? `${live.transmittancePct.toFixed(1)}%` : '—'}
        </span>
        <span className="text-amber-300">
          A={powerOn && live.absorbance !== null ? live.absorbance.toFixed(3) : '—'}
        </span>
        <span className="text-slate-300" data-testid="bl-mobile-progress">
          {summary.totalReadings} stds
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={sampleMode === 'unknown' ? handleCaptureUnknown : handleRecordStandard}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            powerOn
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          {sampleMode === 'unknown' ? 'Capture Unknown A_x' : `+ Record (c = ${live.concMm} mM)`}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={BEER_LAMBERT_TEXTS.title}
      subtitle="UV–Vis Absorbance A = εcl Verification, Molar Absorptivity ε & Unknown Concentration"
      footerFormula={BEER_LAMBERT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="bl-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {BEER_LAMBERT_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={BEER_LAMBERT_TEXTS.title}
          subtitle={`${recordedSpec.name} · λ = ${recordedWavelength} nm · l = ${recordedPathLength.toFixed(1)} cm`}
          tableHeading="Observation Table: Concentration (c), Transmittance (%T) & Absorbance (A)"
          content={BEER_LAMBERT_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredEpsilon !== null
              ? [
                  {
                    label: 'Molar Absorptivity ε',
                    value: `${summary.measuredEpsilon.toFixed(1)} L·mol⁻¹·cm⁻¹ (Ref ${summary.referenceEpsilon!.toFixed(1)}, Error ${summary.pctErrorEpsilon!.toFixed(2)}%)`,
                  },
                  {
                    label: 'Unknown Concentration c_x',
                    value:
                      summary.measuredUnknownConcMm !== null
                        ? `${summary.measuredUnknownConcMm} mM (A_x = ${summary.unknownAbsorbance!.toFixed(4)}, Error ${summary.pctErrorUnknown!.toFixed(2)}%)`
                        : 'Measure Unknown Sample cuvette to determine c_x',
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct standard concentrations to determine ε and c_x.',
                  },
                ]
          }
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20">
        <BeerLambertSvg live={live} />
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive UV–Vis Spectrophotometer</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="bl-power-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'Spectrophotometer: ON' : 'Spectrophotometer: OFF'}
            </button>
            <button
              type="button"
              onClick={handleResetWorkbench}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {summary.setupMismatch && summary.recordedSetup && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="bl-setup-mismatch"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Optical setup changed after recording. Calibration table and Result stay visible and
                frozen under{' '}
                <strong>
                  {recordedSpec.shortLabel} · l = {recordedPathLength.toFixed(1)} cm · λ ={' '}
                  {recordedWavelength} nm
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="bl-restore-setup"
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              1. Absorbing Solution System
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SOLUTION_LIST.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSolution(s.id)}
                  data-testid={`bl-sol-${s.id}`}
                  className={`px-2 py-2 rounded-lg text-xs font-mono border text-center transition-colors cursor-pointer ${
                    solutionId === s.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{s.shortLabel}</div>
                  <div className="text-[10px] text-slate-400">λ_max {s.lambdaMaxNm}nm</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              2. Cuvette Path Length l &amp; Wavelength λ ({wavelengthNm} nm)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {BL_PATH_LENGTHS_CM.map((lCm) => (
                <button
                  key={lCm}
                  type="button"
                  onClick={() => handleSelectPathLength(lCm)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer ${
                    pathLengthCm === lCm
                      ? 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  l = {lCm.toFixed(1)} cm
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleChangeWavelength(activeSpec.lambdaMaxNm)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-mono border border-emerald-500/50 bg-emerald-950/40 text-emerald-200 cursor-pointer"
              >
                Tune λ_max ({activeSpec.lambdaMaxNm} nm)
              </button>
            </div>
            <input
              type="range"
              min={BL_LAMBDA_MIN_NM}
              max={BL_LAMBDA_MAX_NM}
              step={5}
              value={wavelengthNm}
              onChange={(e) => handleChangeWavelength(Number(e.target.value))}
              aria-label="Monochromator wavelength in nanometers"
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Cuvette Sample Mode & Concentration Controls */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-sky-400" aria-hidden="true" />
              3. Cuvette Compartment Mode
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSampleMode('standard')}
                data-testid="bl-mode-standard"
                className={`px-3 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  sampleMode === 'standard'
                    ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                    : 'bg-slate-950 text-slate-300 border-slate-700'
                }`}
              >
                Standard Solution (Known c)
              </button>
              <button
                type="button"
                onClick={() => setSampleMode('unknown')}
                data-testid="bl-mode-unknown"
                className={`px-3 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  sampleMode === 'unknown'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-950 text-slate-300 border-slate-700'
                }`}
              >
                Unknown Sample (c_x)
              </button>
            </div>
          </div>

          {sampleMode === 'standard' ? (
            <>
              <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                <span>
                  Standard Concentration c:{' '}
                  <strong className="text-sky-300" data-testid="bl-conc-value">
                    {live.concMm} mM
                  </strong>
                </span>
                <span className="text-slate-400">
                  Range: {activeSpec.cMinMm} – {activeSpec.cMaxMm} mM
                </span>
              </div>
              <input
                type="range"
                min={activeSpec.cMinMm}
                max={activeSpec.cMaxMm}
                step={activeSpec.cStepMm}
                value={concMm}
                onChange={(e) => setConcMm(Number(e.target.value))}
                aria-label="Standard solution concentration in mM"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {activeSpec.quickConcsMm.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConcMm(c)}
                    data-testid={`bl-conc-${c}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(concMm - c) < 1e-4
                        ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                        : 'bg-slate-950/70 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {c} mM
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-200 bg-amber-950/25 border border-amber-500/30 rounded-lg p-3">
              <span>
                Unknown {activeSpec.shortLabel} cuvette inserted. Measure its absorbance A_x to
                determine c_x from your calibration line.
              </span>
              <button
                type="button"
                onClick={handleCaptureUnknown}
                data-testid="bl-capture-unknown-btn"
                className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                  powerOn
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                Capture Unknown Absorbance A_x
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRecordStandard}
              data-testid="bl-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Standard (c = {live.concMm} mM)
            </button>
            <span className="text-xs font-mono text-slate-400" data-testid="bl-progress-counter">
              {summary.totalReadings} recorded · min {BL_MIN_READINGS} distinct
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="bl-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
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
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Conc. c (mM)</th>
                <th className="py-2.5 px-3">Transmittance %T</th>
                <th className="py-2.5 px-3">Fraction T</th>
                <th className="py-2.5 px-3">Absorbance A</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="bl-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No standards recorded yet. Switch Spectrophotometer ON and record ≥ 3 standard concentrations.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.concMm}</td>
                    <td className="py-2 px-3 text-emerald-300">{r.transmittancePct.toFixed(2)}%</td>
                    <td className="py-2 px-3">{r.transmittanceFrac.toFixed(4)}</td>
                    <td className="py-2 px-3 text-amber-300 font-bold">{r.absorbance.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading ${idx + 1}`}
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

      <BeerLambertGraph summary={summary} />

      <CalculationSection
        formula={BEER_LAMBERT_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Molar Absorptivity ε & Unknown c_x)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${BL_MIN_READINGS} distinct standard concentrations to compute ε and c_x.`
        }
      />

      <ResultSection
        readingsCount={summary.sortedReadings.length}
        minReadings={BL_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${BL_MIN_READINGS} distinct standard concentrations to unlock Beer-Lambert results.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({recordedSpec.shortLabel} · l ={' '}
              {recordedPathLength.toFixed(1)} cm · λ = {recordedWavelength} nm).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Molar Absorptivity ε',
            value:
              summary.isUnlocked && summary.measuredEpsilon !== null
                ? `${summary.measuredEpsilon.toFixed(1)} L·mol⁻¹·cm⁻¹`
                : '—',
            subValue:
              summary.isUnlocked && summary.referenceEpsilon !== null
                ? `Ref ${summary.referenceEpsilon.toFixed(1)} · Error ${summary.pctErrorEpsilon!.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'bl-result-epsilon',
          },
          {
            label: 'Unknown Concentration c_x',
            value:
              summary.isUnlocked && summary.measuredUnknownConcMm !== null
                ? `${summary.measuredUnknownConcMm} mM`
                : summary.isUnlocked
                  ? 'Capture A_x'
                  : '—',
            subValue:
              summary.isUnlocked && summary.unknownAbsorbance !== null
                ? `From A_x = ${summary.unknownAbsorbance.toFixed(4)} · Ref ${summary.referenceUnknownConcMm} mM (Err ${summary.pctErrorUnknown!.toFixed(2)}%)`
                : summary.isUnlocked
                  ? 'Select Unknown Sample mode to measure A_x'
                  : undefined,
            tone: summary.isUnlocked && summary.measuredUnknownConcMm !== null ? 'amber' : 'slate',
            testId: 'bl-result-unknown',
          },
          {
            label: 'Calibration Fit R²',
            value:
              summary.isUnlocked && summary.fit ? summary.fit.rSquared.toFixed(6) : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Slope = ${summary.fit.slopePerMm.toFixed(5)} mM⁻¹`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'bl-result-r2',
          },
        ]}
      />

      <PrecautionsSection items={BEER_LAMBERT_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Beer-Lambert Law Spectrophotometer"
        questions={BEER_LAMBERT_VIVA}
      />
    </ExperimentShell>
  );
};
