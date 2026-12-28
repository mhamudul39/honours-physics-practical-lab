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
import { ExperimentShell } from '../components/ExperimentShell';
import { FourProbeGraph } from '../components/FourProbeGraph';
import { FourProbeSvg } from '../components/FourProbeSvg';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  FOUR_PROBE_PRECAUTIONS,
  FOUR_PROBE_REPORT,
  FOUR_PROBE_TEXTS,
  FOUR_PROBE_VIVA,
} from '../data/content/four-probe-resistivity';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  FOUR_PROBE_CURRENT_MAX_MA,
  FOUR_PROBE_CURRENT_MIN_MA,
  FOUR_PROBE_MIN_READINGS,
  FOUR_PROBE_SPACING_MAX_CM,
  FOUR_PROBE_SPACING_MIN_CM,
  FOUR_PROBE_THICKNESS_MAX_MM,
  FOUR_PROBE_THICKNESS_MIN_MM,
  FourProbeReading,
  PROBE_SPACING_PRESETS_CM,
  THICKNESS_PRESETS_MM,
  WAFER_SAMPLES,
  WAFER_SAMPLE_LIST,
  WaferSampleId,
  computeFourProbeLiveState,
  computeFourProbeSummary,
  createFourProbeReading,
  makeFourProbeSetupSignature,
  roundTo,
  validateFourProbeReading,
} from '../utils/fourProbe';

const EXPERIMENT_ID = 'four-probe-resistivity';

export const FourProbePage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<FourProbeReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|I=${r.currentMa.toFixed(2)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        sampleId: (readings[0]?.sampleId ?? 'si-n') as WaferSampleId,
        spacingInput: String(readings[0]?.probeSpacingCm ?? 0.2),
        thicknessInput: String(readings[0]?.thicknessMm ?? 0.5),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Constant Current Source ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [sampleId, setSampleId] = useState<WaferSampleId>(initialSettings.sampleId);
  const [spacingInput, setSpacingInput] = useState<string>(initialSettings.spacingInput);
  const [thicknessInput, setThicknessInput] = useState<string>(initialSettings.thicknessInput);
  const [currentMa, setCurrentMa] = useState<number>(2.0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { sampleId, spacingInput, thicknessInput });

  const parsedSpacing = spacingInput.trim() === '' ? Number.NaN : Number(spacingInput);
  const parsedThickness = thicknessInput.trim() === '' ? Number.NaN : Number(thicknessInput);

  const live = useMemo(
    () =>
      computeFourProbeLiveState({
        powerOn,
        sampleId,
        probeSpacingCm: parsedSpacing,
        thicknessMm: parsedThickness,
        currentMa,
      }),
    [powerOn, sampleId, parsedSpacing, parsedThickness, currentMa]
  );

  const currentSig = useMemo(
    () => makeFourProbeSetupSignature(sampleId, live.probeSpacingCm, live.thicknessMm),
    [sampleId, live.probeSpacingCm, live.thicknessMm]
  );

  const validation = useMemo(() => validateFourProbeReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeFourProbeSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeSample = WAFER_SAMPLES[sampleId];
  const recordedSample = summary.recordedSetup
    ? WAFER_SAMPLES[summary.recordedSetup.sampleId]
    : activeSample;
  const recordedSpacing = summary.recordedSetup?.probeSpacingCm ?? live.probeSpacingCm;
  const recordedThickness = summary.recordedSetup?.thicknessMm ?? live.thicknessMm;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Constant Current Supply ON — ${activeSample.shortLabel}, W = ${live.thicknessMm.toFixed(2)} mm, s = ${live.probeSpacingCm.toFixed(2)} cm. Vary current I and record V.`
          : 'Constant Current Supply switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectSample = (id: WaferSampleId) => {
    setSampleId(id);
    const nextSig = makeFourProbeSetupSignature(id, live.probeSpacingCm, live.thicknessMm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Wafer sample changed after recording. Existing readings and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Mounted ${WAFER_SAMPLES[id].name} on insulating base.`);
    }
  };

  const handleSelectThickness = (wMm: number) => {
    setThicknessInput(String(wMm));
    const nextSig = makeFourProbeSetupSignature(sampleId, live.probeSpacingCm, wMm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Wafer thickness W changed after recording. Existing readings and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set wafer thickness W = ${wMm.toFixed(2)} mm.`);
    }
  };

  const handleSelectSpacing = (sCm: number) => {
    setSpacingInput(String(sCm));
    const nextSig = makeFourProbeSetupSignature(sampleId, sCm, live.thicknessMm);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Probe spacing s changed after recording. Existing readings and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set collinear probe spacing s = ${sCm.toFixed(2)} cm.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSetup) {
      const rs = summary.recordedSetup;
      setSampleId(rs.sampleId);
      setSpacingInput(String(rs.probeSpacingCm));
      setThicknessInput(String(rs.thicknessMm));
      setStatusMessage(
        `Restored recorded setup: ${WAFER_SAMPLES[rs.sampleId].shortLabel} · W = ${rs.thicknessMm.toFixed(2)} mm · s = ${rs.probeSpacingCm.toFixed(2)} cm.`
      );
    }
  };

  const adjustCurrent = (delta: number) => {
    setCurrentMa((prev) =>
      roundTo(
        Math.min(FOUR_PROBE_CURRENT_MAX_MA, Math.max(FOUR_PROBE_CURRENT_MIN_MA, prev + delta)),
        2
      )
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createFourProbeReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded I = ${row.currentMa.toFixed(2)} mA, V = ${row.voltageMv.toFixed(2)} mV (V/I = ${row.vOverIOhm.toFixed(3)} Ω).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded four-probe readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setCurrentMa(2.0);
    setStatusMessage('Four-probe workbench reset. Constant Current Supply is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0 || !summary.recordedSetup) return [];
    const rs = summary.recordedSetup;
    const wCm = rs.thicknessMm / 10;
    const wOverS = wCm / rs.probeSpacingCm;
    const g7 = summary.recordedG7Factor ?? 1;
    const corrF = summary.recordedCorrectionFactor ?? 1;

    const steps: CalculationStep[] = [
      {
        title: '1. Wafer Thickness Ratio (W/s) & Valdes Correction Factor F(W/s)',
        expression: `W = ${rs.thicknessMm.toFixed(2)} mm = ${wCm.toFixed(4)} cm, s = ${rs.probeSpacingCm.toFixed(2)} cm ⇒ W/s = ${wOverS.toFixed(4)}, G₇(W/s) = ${g7.toFixed(4)}, F(W/s) = 1 / G₇(W/s)`,
        result: `F = ${corrF.toFixed(5)}`,
      },
    ];

    if (summary.slopeOhm !== null && summary.interceptMv !== null && summary.sortedReadings.length >= 2) {
      const n = summary.sortedReadings.length;
      const sumI = summary.sortedReadings.reduce((a, r) => a + r.currentMa, 0);
      const sumV = summary.sortedReadings.reduce((a, r) => a + r.voltageMv, 0);
      const sumII = summary.sortedReadings.reduce((a, r) => a + r.currentMa * r.currentMa, 0);
      const sumIV = summary.sortedReadings.reduce((a, r) => a + r.currentMa * r.voltageMv, 0);

      steps.push({
        title: `2. Straight-Line Slope m = dV/dI from V vs I Graph (${n} Readings)`,
        expression: `m = (N·ΣIV − ΣI·ΣV) / (N·ΣI² − (ΣI)²) = (${n}×${sumIV.toFixed(2)} − ${sumI.toFixed(2)}×${sumV.toFixed(2)}) / (${n}×${sumII.toFixed(2)} − (${sumI.toFixed(2)})²)`,
        result: `${summary.slopeOhm.toFixed(4)} Ω (mV/mA)`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.slopeOhm !== null &&
      summary.rhoFromSlopeOhmCm !== null &&
      summary.conductivitySCm !== null &&
      summary.referenceRhoOhmCm !== null &&
      summary.pctError !== null
    ) {
      steps.push({
        title: '3. Resistivity ρ from Four-Probe Formula with Thickness Correction',
        expression: `ρ = 2π · s · (dV/dI) · F(W/s) = 2π × ${rs.probeSpacingCm.toFixed(2)} × ${summary.slopeOhm.toFixed(4)} × ${corrF.toFixed(5)}`,
        result: `${summary.rhoFromSlopeOhmCm.toFixed(4)} Ω·cm`,
      });
      steps.push({
        title: '4. Electrical Conductivity σ = 1 / ρ',
        expression: `σ = 1 / ρ = 1 / ${summary.rhoFromSlopeOhmCm.toFixed(4)}`,
        result: `${summary.conductivitySCm.toFixed(4)} S/cm`,
      });
      steps.push({
        title: '5. Percentage Error vs Standard Wafer Resistivity',
        expression: `% Error = |${summary.rhoFromSlopeOhmCm.toFixed(4)} − ${summary.referenceRhoOhmCm.toFixed(4)}| / ${summary.referenceRhoOhmCm.toFixed(4)} × 100%`,
        result: `${summary.pctError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.rhoFromSlopeOhmCm === null ||
      summary.conductivitySCm === null ||
      summary.referenceRhoOhmCm === null ||
      summary.pctError === null
    ) {
      return [];
    }
    return [
      `Measured semiconductor wafer resistivity: ρ = ${summary.rhoFromSlopeOhmCm.toFixed(4)} Ω·cm (reference ${summary.referenceRhoOhmCm.toFixed(4)} Ω·cm, error ${summary.pctError.toFixed(2)}%).`,
      `Electrical conductivity: σ = 1/ρ = ${summary.conductivitySCm.toFixed(4)} S/cm.`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Obs.',
    'Current I (mA)',
    'Voltage V (mV)',
    'V / I (Ω)',
    'F(W/s)',
    'ρ = 2πs(V/I)F (Ω·cm)',
  ];

  const reportTableRows = summary.sortedReadings.map((r, idx) => {
    const corrF = summary.recordedCorrectionFactor ?? r.correctionFactor;
    const vi = r.voltageMv / r.currentMa;
    const rhoRow = 2 * Math.PI * r.probeSpacingCm * vi * corrF;
    return [
      String(idx + 1),
      r.currentMa.toFixed(2),
      r.voltageMv.toFixed(2),
      vi.toFixed(4),
      corrF.toFixed(5),
      rhoRow.toFixed(4),
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (
      summary.sortedReadings.length < 2 ||
      summary.slopeOhm === null ||
      summary.interceptMv === null
    ) {
      return undefined;
    }
    const xs = summary.sortedReadings.map((r) => r.currentMa);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    return {
      title: `Four-Probe V vs I Graph — ${recordedSample.shortLabel} (W = ${recordedThickness.toFixed(2)} mm, s = ${recordedSpacing.toFixed(2)} cm)`,
      xLabel: 'Current I (mA)',
      yLabel: 'Inner-Probe Voltage V (mV)',
      series: [
        {
          name: `Best-Fit Line (slope = ${summary.slopeOhm.toFixed(3)} Ω)`,
          kind: 'line',
          color: '#0284c7',
          points: [
            { x: minX, y: summary.slopeOhm * minX + summary.interceptMv },
            { x: maxX, y: summary.slopeOhm * maxX + summary.interceptMv },
          ],
        },
        {
          name: 'Recorded (I, V) Points',
          kind: 'scatter',
          color: '#d97706',
          points: summary.sortedReadings.map((r) => ({ x: r.currentMa, y: r.voltageMv })),
        },
      ],
    };
  }, [
    summary.sortedReadings,
    summary.slopeOhm,
    summary.interceptMv,
    recordedSample.shortLabel,
    recordedThickness,
    recordedSpacing,
  ]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'PWR ON' : 'PWR OFF'}
        </span>
        <span className="text-sky-300">I={live.currentMa.toFixed(1)} mA</span>
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
          {powerOn && live.voltageMv !== null ? `${live.voltageMv.toFixed(1)} mV` : '—'}
        </span>
        <span className="text-slate-300" data-testid="fp-mobile-progress">
          {summary.totalReadings} rows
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
          onClick={() => adjustCurrent(2)}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          +2 mA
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
          + Record ({live.currentMa.toFixed(1)} mA)
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Four Probe Resistivity"
      subtitle="Semiconductor Wafer Resistivity ρ and Conductivity σ by Collinear Four-Probe Method"
      footerFormula={FOUR_PROBE_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="fp-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {FOUR_PROBE_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Four Probe Resistivity"
          subtitle={`${recordedSample.name} · W = ${recordedThickness.toFixed(2)} mm · s = ${recordedSpacing.toFixed(2)} cm`}
          tableHeading="Observation Table: Four-Probe Current I, Inner Voltage V, Thickness Correction F(W/s) & Resistivity ρ"
          content={FOUR_PROBE_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.rhoFromSlopeOhmCm !== null &&
            summary.conductivitySCm !== null &&
            summary.pctError !== null
              ? [
                  {
                    label: 'Electrical Resistivity ρ',
                    value: `${summary.rhoFromSlopeOhmCm.toFixed(4)} Ω·cm (${summary.pctError.toFixed(2)}% error vs ${summary.referenceRhoOhmCm!.toFixed(4)} Ω·cm)`,
                  },
                  {
                    label: 'Electrical Conductivity σ',
                    value: `${summary.conductivitySCm.toFixed(4)} S/cm`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct (I, V) pairs to compute wafer resistivity ρ and conductivity σ.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Four-Probe Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <FourProbeSvg live={live} />
      </section>

      {/* Interactive Four-Probe Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Four-Probe Bench Controls — Current Source, Wafer Thickness W &amp; Spacing s
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: Power Supply, Wafer Sample, Thickness W, Probe Spacing s */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Constant Current Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="fp-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Current Supply ON' : 'Current Supply OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              2. Semiconductor Wafer
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {WAFER_SAMPLE_LIST.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleSelectSample(w.id)}
                  data-testid={`fp-sample-${w.id}`}
                  className={`px-2 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    sampleId === w.id
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {w.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fp-thickness-input" className="block text-xs font-mono text-slate-400">
              3. Wafer Thickness W (mm)
            </label>
            <div className="flex flex-wrap gap-1 mb-1">
              {THICKNESS_PRESETS_MM.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => handleSelectThickness(w)}
                  data-testid={`fp-thickness-${w}`}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                    Math.abs(parsedThickness - w) < 0.005
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {w} mm
                </button>
              ))}
            </div>
            <input
              id="fp-thickness-input"
              type="number"
              step="0.05"
              min={FOUR_PROBE_THICKNESS_MIN_MM}
              max={FOUR_PROBE_THICKNESS_MAX_MM}
              value={thicknessInput}
              onChange={(e) => setThicknessInput(e.target.value)}
              data-testid="fp-thickness-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fp-spacing-input" className="block text-xs font-mono text-slate-400">
              4. Probe Spacing s (cm)
            </label>
            <div className="flex flex-wrap gap-1 mb-1">
              {PROBE_SPACING_PRESETS_CM.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSelectSpacing(s)}
                  data-testid={`fp-spacing-${s}`}
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold border cursor-pointer transition-colors ${
                    Math.abs(parsedSpacing - s) < 0.005
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {s.toFixed(2)} cm
                </button>
              ))}
            </div>
            <input
              id="fp-spacing-input"
              type="number"
              step="0.01"
              min={FOUR_PROBE_SPACING_MIN_CM}
              max={FOUR_PROBE_SPACING_MAX_CM}
              value={spacingInput}
              onChange={(e) => setSpacingInput(e.target.value)}
              data-testid="fp-spacing-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="fp-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Wafer, thickness W, or spacing s changed after recording {summary.totalReadings}{' '}
                reading(s). <strong>{summary.mismatchDetail}</strong> Existing rows and Result stay
                visible and frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="fp-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Outer-Probe Constant Current Control */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="fp-current-slider" className="text-slate-300 font-semibold">
              5. Adjust Constant Current I through Outer Probes 1 &amp; 4 ({FOUR_PROBE_CURRENT_MIN_MA.toFixed(1)} to {FOUR_PROBE_CURRENT_MAX_MA.toFixed(1)} mA)
            </label>
            <span className="text-sky-300 font-bold" data-testid="fp-live-readout">
              I = {live.currentMa.toFixed(2)} mA · Inner V ={' '}
              <span className={live.powerOn ? 'text-emerald-300' : 'text-slate-400'}>
                {live.powerOn && live.voltageMv !== null ? `${live.voltageMv.toFixed(2)} mV` : '—'}
              </span>{' '}
              · F(W/s) = <span className="text-amber-300">{live.correctionFactor.toFixed(4)}</span>
            </span>
          </div>

          <input
            id="fp-current-slider"
            type="range"
            min={FOUR_PROBE_CURRENT_MIN_MA}
            max={FOUR_PROBE_CURRENT_MAX_MA}
            step={0.5}
            value={live.currentMa}
            onChange={(e) => setCurrentMa(Number(e.target.value))}
            data-testid="fp-current-slider"
            className="w-full accent-sky-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {[-2, -1, -0.5, 0.5, 1, 2].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => adjustCurrent(d)}
                  data-testid={`fp-step-${d}`}
                  className="px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
                >
                  {d > 0 ? `+${d} mA` : `${d} mA`}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 ml-1 text-slate-400">
                <span>I (mA):</span>
                <input
                  type="number"
                  step="0.5"
                  min={FOUR_PROBE_CURRENT_MIN_MA}
                  max={FOUR_PROBE_CURRENT_MAX_MA}
                  value={currentMa}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setCurrentMa(v);
                  }}
                  data-testid="fp-current-input"
                  className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                />
              </label>
            </div>

            <span className="text-xs font-mono text-slate-400">
              W/s = {live.wOverS.toFixed(3)} · G₇ = {live.g7Factor.toFixed(3)}
            </span>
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
                data-testid="fp-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="fp-gate-reason"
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
            data-testid="fp-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Reading (I = {live.currentMa.toFixed(2)} mA)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="fp-readings-progress">
            Recorded readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {FOUR_PROBE_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — {recordedSample.shortLabel} (W = {recordedThickness.toFixed(2)} mm, s = {recordedSpacing.toFixed(2)} cm)
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="fp-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Current I (mA)</th>
                  <th className="py-2.5 px-3">Voltage V (mV)</th>
                  <th className="py-2.5 px-3">V / I (Ω)</th>
                  <th className="py-2.5 px-3">Correction F(W/s)</th>
                  <th className="py-2.5 px-3">ρ (Ω·cm)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No current-voltage readings recorded yet. Switch the Constant Current Supply ON, adjust current I across at least 3 distinct values, and record each steady inner-probe voltage V.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r, idx) => {
                    const corrF = summary.recordedCorrectionFactor ?? r.correctionFactor;
                    const vi = r.voltageMv / r.currentMa;
                    const rhoRow = 2 * Math.PI * r.probeSpacingCm * vi * corrF;
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3 text-sky-300 font-bold">{r.currentMa.toFixed(2)}</td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">{r.voltageMv.toFixed(2)}</td>
                        <td className="py-2 px-3 text-slate-200">{vi.toFixed(4)}</td>
                        <td className="py-2 px-3 text-amber-300">{corrF.toFixed(5)}</td>
                        <td className="py-2 px-3 text-emerald-200 font-bold">{rhoRow.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete reading ${idx + 1} at current ${r.currentMa.toFixed(2)} mA`}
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

      {/* Live V vs I Straight-Line Graph */}
      <FourProbeGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={FOUR_PROBE_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch the Constant Current Supply ON and record at least 3 distinct (I, V) pairs to determine wafer resistivity ρ and conductivity σ."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={FOUR_PROBE_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct (I, V) readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded readings
              and Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Resistivity ρ (Ω·cm)',
            value:
              summary.isUnlocked && summary.rhoFromSlopeOhmCm !== null
                ? `${summary.rhoFromSlopeOhmCm.toFixed(4)} Ω·cm`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.referenceRhoOhmCm !== null &&
              summary.pctError !== null
                ? `Reference ρ = ${summary.referenceRhoOhmCm.toFixed(4)} Ω·cm · Error: ${summary.pctError.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'fp-result-rho',
          },
          {
            label: 'Conductivity σ (S/cm)',
            value:
              summary.isUnlocked && summary.conductivitySCm !== null
                ? `${summary.conductivitySCm.toFixed(4)} S/cm`
                : '—',
            subValue:
              summary.isUnlocked && summary.referenceConductivitySCm !== null
                ? `Reference σ = ${summary.referenceConductivitySCm.toFixed(4)} S/cm · Slope dV/dI = ${summary.slopeOhm!.toFixed(4)} Ω`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'fp-result-sigma',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.rhoFromSlopeOhmCm !== null &&
          summary.conductivitySCm !== null &&
          summary.pctError !== null &&
          summary.slopeOhm !== null &&
          summary.recordedCorrectionFactor !== null ? (
            <p>
              <strong className="text-slate-100">Four-Probe Analysis:</strong> From{' '}
              {summary.distinctReadingsCount} distinct current-voltage pairs on{' '}
              <strong className="text-slate-100">{recordedSample.name}</strong> (W ={' '}
              {recordedThickness.toFixed(2)} mm, s = {recordedSpacing.toFixed(2)} cm, F(W/s) ={' '}
              {summary.recordedCorrectionFactor.toFixed(5)}), the linear V vs I slope of{' '}
              {summary.slopeOhm.toFixed(4)} Ω yielded a bulk resistivity of{' '}
              <strong className="text-emerald-300">
                {summary.rhoFromSlopeOhmCm.toFixed(4)} Ω·cm
              </strong>{' '}
              ({summary.pctError.toFixed(2)}% error vs standard{' '}
              {summary.referenceRhoOhmCm!.toFixed(4)} Ω·cm) and electrical conductivity{' '}
              <strong className="text-amber-300">{summary.conductivitySCm.toFixed(4)} S/cm</strong>.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={FOUR_PROBE_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Four Probe Resistivity"
        questions={FOUR_PROBE_VIVA}
      />
    </ExperimentShell>
  );
};
