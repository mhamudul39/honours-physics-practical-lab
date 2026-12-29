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
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { HydrogenBalmerGraph } from '../components/HydrogenBalmerGraph';
import { HydrogenBalmerSvg } from '../components/HydrogenBalmerSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  HYDROGEN_BALMER_PRECAUTIONS,
  HYDROGEN_BALMER_REPORT,
  HYDROGEN_BALMER_TEXTS,
  HYDROGEN_BALMER_VIVA,
} from '../data/content/atomic-spectra-hydrogen-balmer';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  BALMER_ANGLE_MAX_DEG,
  BALMER_ANGLE_MIN_DEG,
  BALMER_LINES,
  BALMER_MIN_READINGS,
  BalmerReading,
  GRATINGS,
  GRATING_LIST,
  GratingId,
  ORDER_OPTIONS,
  RYDBERG_STD_PER_M,
  computeBalmerLiveState,
  computeBalmerSummary,
  computeDiffractionAngleDeg,
  createBalmerReading,
  makeBalmerSetupSignature,
  roundTo,
  validateBalmerReading,
} from '../utils/hydrogenBalmer';

const EXPERIMENT_ID = 'atomic-spectra-hydrogen-balmer';

export const HydrogenBalmerPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<BalmerReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|line=${r.lineId}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        gratingId: (readings[0]?.gratingId ?? 'g-600') as GratingId,
        orderM: readings[0]?.orderM ?? 1,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Hydrogen discharge tube ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [gratingId, setGratingId] = useState<GratingId>(
    GRATINGS[initialSettings.gratingId] ? initialSettings.gratingId : 'g-600'
  );
  const [orderM, setOrderM] = useState<number>(initialSettings.orderM === 2 ? 2 : 1);
  const [angleDeg, setAngleDeg] = useState<number>(10.0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { gratingId, orderM });

  const live = useMemo(
    () => computeBalmerLiveState({ powerOn, gratingId, orderM, angleDeg }),
    [powerOn, gratingId, orderM, angleDeg]
  );

  const currentSig = useMemo(
    () => makeBalmerSetupSignature(gratingId, orderM),
    [gratingId, orderM]
  );

  const validation = useMemo(() => validateBalmerReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeBalmerSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeGrating = GRATINGS[gratingId];
  const recordedGrating = summary.recordedSetup
    ? GRATINGS[summary.recordedSetup.gratingId]
    : activeGrating;
  const recordedOrder = summary.recordedSetup?.orderM ?? orderM;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Hydrogen Discharge Tube ON (${activeGrating.shortLabel}, m = ${orderM}). Rotate telescope to align H-α, H-β, H-γ, and H-δ lines.`
          : 'Hydrogen Discharge Tube switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectGrating = (id: GratingId) => {
    setGratingId(id);
    const nextSig = makeBalmerSetupSignature(id, orderM);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Diffraction grating changed after recording. Existing spectral lines and Result stay visible and frozen.'
      );
    } else {
      setStatusMessage(`Mounted ${GRATINGS[id].label}.`);
    }
  };

  const handleSelectOrder = (m: number) => {
    setOrderM(m);
    const nextSig = makeBalmerSetupSignature(gratingId, m);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Diffraction order changed after recording. Existing spectral lines and Result stay visible and frozen.'
      );
    } else {
      setStatusMessage(`Selected diffraction order m = ${m}.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedSetup) return;
    setGratingId(summary.recordedSetup.gratingId);
    setOrderM(summary.recordedSetup.orderM);
    setStatusMessage(
      `Restored recorded setup: ${GRATINGS[summary.recordedSetup.gratingId].shortLabel} · m = ${summary.recordedSetup.orderM}.`
    );
  };

  const adjustAngle = (delta: number) => {
    setAngleDeg((prev) =>
      roundTo(Math.min(BALMER_ANGLE_MAX_DEG, Math.max(BALMER_ANGLE_MIN_DEG, prev + delta)), 2)
    );
  };

  // Sweep telescope to the angular neighborhood of the next unrecorded visible line (only when Power ON)
  const handleSweepToNextLine = () => {
    if (!powerOn) {
      setStatusMessage('Switch ON the Hydrogen Discharge Tube first to search for spectral lines.');
      return;
    }
    const available = BALMER_LINES.map((line) => ({
      line,
      theta: computeDiffractionAngleDeg(gratingId, orderM, line.trueWavelengthNm),
    })).filter((item): item is { line: (typeof BALMER_LINES)[number]; theta: number } => item.theta !== null);

    // Find next spectral angle greater than current angleDeg + 0.2°, wrapping around
    const next =
      available.sort((a, b) => a.theta - b.theta).find((item) => item.theta > angleDeg + 0.2) ??
      available[0];

    if (next) {
      setAngleDeg(roundTo(next.theta, 2));
      setStatusMessage(
        `Aligned telescope crosswire on ${next.line.symbol} (${next.line.colorName}, n = ${next.line.nUpper} → 2) at θ = ${next.theta.toFixed(2)}°.`
      );
    }
  };

  const handleFineCenterVisible = () => {
    if (!powerOn || live.visibleLines.length === 0) {
      setStatusMessage('Rotate the telescope until a glowing line enters the eyepiece before fine-centering.');
      return;
    }
    const nearest = live.visibleLines[0];
    setAngleDeg(nearest.targetAngleDeg);
    setStatusMessage(`Fine tangent screw centered ${nearest.line.symbol} on crosswire at θ = ${nearest.targetAngleDeg.toFixed(2)}°.`);
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record spectral line yet.');
      return;
    }
    const row = createBalmerReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded ${row.symbol} (n = ${row.nUpper}): θ = ${row.angleDeg.toFixed(2)}°, λ = ${row.wavelengthNm.toFixed(2)} nm, 1/λ = ${row.invLambdaPerUm.toFixed(4)} µm⁻¹.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed spectral line from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded hydrogen Balmer lines.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setAngleDeg(10.0);
    setStatusMessage('Reset spectrometer bench. Hydrogen Discharge Tube is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || !summary.fit || summary.measuredRydbergPerM === null) return [];
    const linesPreview = summary.sortedReadings
      .map((r) => `${r.symbol}: ${r.wavelengthNm.toFixed(1)} nm`)
      .join(', ');
    return [
      {
        title: `1. Wavelengths via Grating Equation λ = d sin(θ) / m (d = ${recordedGrating.dNm.toFixed(1)} nm, m = ${recordedOrder})`,
        expression: linesPreview,
        result: `${summary.distinctReadingsCount} lines`,
      },
      {
        title: '2. Linear Regression of 1/λ (µm⁻¹) vs (1/4 − 1/n²)',
        expression: `1/λ = ${summary.fit.slopePerUm.toFixed(4)} · (1/4 − 1/n²) + (${summary.fit.interceptPerUm.toFixed(4)})   [R² = ${summary.fit.rSquared.toFixed(6)}]`,
        result: `Slope = ${summary.fit.slopePerUm.toFixed(4)} µm⁻¹`,
      },
      {
        title: '3. Rydberg Constant R_H = Slope × 10⁶ m⁻¹',
        expression: `R_H = ${summary.fit.slopePerUm.toFixed(4)} × 10⁶ m⁻¹   |   Mean ratio R_H = ${(summary.meanRydbergPerM! / 1e7).toFixed(5)} × 10⁷ m⁻¹`,
        result: `${(summary.measuredRydbergPerM / 1e7).toFixed(5)} × 10⁷ m⁻¹`,
      },
      {
        title: '4. Percentage Error vs Standard Hydrogen Rydberg Constant',
        expression: `|${summary.measuredRydbergPerM.toExponential(5)} − ${RYDBERG_STD_PER_M.toExponential(5)}| / ${RYDBERG_STD_PER_M.toExponential(5)} × 100%`,
        result: `${summary.pctErrorRydberg!.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedGrating.dNm, recordedOrder]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredRydbergPerM === null) return [];
    return [
      `Measured Balmer wavelengths: ${summary.sortedReadings.map((r) => `${r.symbol} = ${r.wavelengthNm.toFixed(2)} nm`).join(', ')}.`,
      `Experimental Rydberg Constant R_H = ${(summary.measuredRydbergPerM / 1e7).toFixed(5)} × 10⁷ m⁻¹ (Standard 1.09678 × 10⁷ m⁻¹, Error ${summary.pctErrorRydberg!.toFixed(2)}%).`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Line (n → 2)',
    'Angle θ (°)',
    'sin(θ)',
    'λ (nm)',
    '1/λ (µm⁻¹)',
    '1/4 − 1/n²',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    `${r.symbol} (n=${r.nUpper})`,
    r.angleDeg.toFixed(2),
    r.sinTheta.toFixed(5),
    r.wavelengthNm.toFixed(2),
    r.invLambdaPerUm.toFixed(4),
    r.balmerFactor.toFixed(5),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Hydrogen Balmer Plot: 1/λ vs (1/4 − 1/n²) — ${recordedGrating.shortLabel}, m = ${recordedOrder}`,
      xLabel: 'Quantum Factor (1/4 − 1/n²)',
      yLabel: 'Wavenumber 1/λ (µm⁻¹)',
      series: [
        {
          name: 'Balmer Emission Lines',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.balmerFactor, y: r.invLambdaPerUm })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedGrating.shortLabel, recordedOrder]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'H₂ ON' : 'H₂ OFF'}
        </span>
        <span className="text-amber-300">θ={live.angleDeg.toFixed(2)}°</span>
        <span className={live.alignedLine ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
          {live.alignedLine ? live.alignedLine.line.symbol : 'Align'}
        </span>
        <span className="text-slate-300" data-testid="hb-mobile-progress">
          {summary.totalReadings} lines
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
          onClick={handleSweepToNextLine}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          Next Line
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
          + Record {live.alignedLine ? live.alignedLine.line.symbol : 'Line'}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={HYDROGEN_BALMER_TEXTS.title}
      subtitle="Diffraction Grating Spectrometer — Visible Balmer Lines (H-α, H-β, H-γ, H-δ) & Rydberg Constant R_H"
      footerFormula={HYDROGEN_BALMER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="hb-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {HYDROGEN_BALMER_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={HYDROGEN_BALMER_TEXTS.title}
          subtitle={`${recordedGrating.label} · Order m = ${recordedOrder}`}
          tableHeading="Observation Table: Hydrogen Balmer Spectral Lines (θ, λ, 1/λ & 1/4 − 1/n²)"
          content={HYDROGEN_BALMER_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredRydbergPerM !== null
              ? [
                  {
                    label: 'Experimental Rydberg Constant R_H',
                    value: `${(summary.measuredRydbergPerM / 1e7).toFixed(5)} × 10⁷ m⁻¹ (Std 1.09678 × 10⁷ m⁻¹, Error ${summary.pctErrorRydberg!.toFixed(2)}%)`,
                  },
                  {
                    label: 'Measured Balmer Wavelengths',
                    value: summary.sortedReadings
                      .map((r) => `${r.symbol}: ${r.wavelengthNm.toFixed(1)} nm`)
                      .join(' · '),
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct Balmer lines to compute R_H.',
                  },
                ]
          }
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20">
        <HydrogenBalmerSvg live={live} />
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Grating Spectrometer</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="hb-power-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'H₂ Discharge: ON' : 'H₂ Discharge: OFF'}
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
            data-testid="hb-setup-mismatch"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Grating or order changed after recording. Existing table and Result remain frozen
                under{' '}
                <strong>
                  {recordedGrating.shortLabel} · m = {recordedOrder}
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="hb-restore-setup"
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              1. Plane Diffraction Grating (d = 1/N)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {GRATING_LIST.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectGrating(g.id)}
                  data-testid={`hb-grating-${g.id}`}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer ${
                    gratingId === g.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{g.shortLabel}</div>
                  <div className="text-[10px] text-slate-400">d = {g.dNm.toFixed(1)} nm</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              2. Diffraction Order (m)
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ORDER_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectOrder(m)}
                  data-testid={`hb-order-${m}`}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border text-center transition-colors cursor-pointer ${
                    orderM === m
                      ? 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Order m = {m} ({m === 1 ? '1st Order' : '2nd Order'})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Vernier Telescope Rotation Controls */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              3. Telescope Vernier Angle θ:{' '}
              <strong className="text-amber-300" data-testid="hb-angle-value">
                {live.angleDeg.toFixed(2)}°
              </strong>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustAngle(-0.5)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.5°
              </button>
              <button
                type="button"
                onClick={() => adjustAngle(-0.05)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.05°
              </button>
              <button
                type="button"
                onClick={() => adjustAngle(0.05)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +0.05°
              </button>
              <button
                type="button"
                onClick={() => adjustAngle(0.5)}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +0.5°
              </button>
              <button
                type="button"
                onClick={handleFineCenterVisible}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950/70 border border-emerald-500/50 text-xs font-mono text-emerald-200 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Fine Center
              </button>
              <button
                type="button"
                onClick={handleSweepToNextLine}
                data-testid="hb-next-line-btn"
                className="px-2.5 py-1 rounded bg-sky-950/80 border border-sky-500/60 text-xs font-mono font-bold text-sky-200 cursor-pointer"
              >
                Sweep Next Spectral Line →
              </button>
            </div>
          </div>

          <input
            type="range"
            min={BALMER_ANGLE_MIN_DEG}
            max={BALMER_ANGLE_MAX_DEG}
            step={0.05}
            value={angleDeg}
            onChange={(e) => setAngleDeg(roundTo(Number(e.target.value), 2))}
            aria-label="Spectrometer telescope angle in degrees"
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="hb-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Spectral Line {live.alignedLine ? `(${live.alignedLine.line.symbol})` : ''}
            </button>
            <span className="text-xs font-mono text-slate-400" data-testid="hb-progress-counter">
              {summary.totalReadings} recorded · min {BALMER_MIN_READINGS} distinct
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="hb-status-message"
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
                <th className="py-2.5 px-3">Line (n→2)</th>
                <th className="py-2.5 px-3">Angle θ (°)</th>
                <th className="py-2.5 px-3">sin(θ)</th>
                <th className="py-2.5 px-3">λ (nm)</th>
                <th className="py-2.5 px-3">1/λ (µm⁻¹)</th>
                <th className="py-2.5 px-3">1/4 − 1/n²</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="hb-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No Balmer lines recorded yet. Switch H₂ Discharge Tube ON and align H-α, H-β, and H-γ on the crosswire.
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-amber-300 font-bold">
                      {r.symbol} (n={r.nUpper})
                    </td>
                    <td className="py-2 px-3">{r.angleDeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-slate-300">{r.sinTheta.toFixed(5)}</td>
                    <td className="py-2 px-3 text-emerald-300 font-bold">{r.wavelengthNm.toFixed(2)}</td>
                    <td className="py-2 px-3 text-sky-300">{r.invLambdaPerUm.toFixed(4)}</td>
                    <td className="py-2 px-3">{r.balmerFactor.toFixed(5)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete ${r.symbol}`}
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

      <HydrogenBalmerGraph summary={summary} />

      <CalculationSection
        formula={HYDROGEN_BALMER_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Balmer Wavelengths & Rydberg Constant R_H)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${BALMER_MIN_READINGS} distinct Balmer lines to compute R_H.`
        }
      />

      <ResultSection
        readingsCount={summary.sortedReadings.length}
        minReadings={BALMER_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${BALMER_MIN_READINGS} distinct Balmer spectral lines to unlock R_H.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({recordedGrating.shortLabel} · m = {recordedOrder}).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Rydberg Constant R_H',
            value:
              summary.isUnlocked && summary.measuredRydbergPerM !== null
                ? `${(summary.measuredRydbergPerM / 1e7).toFixed(5)} × 10⁷ m⁻¹`
                : '—',
            subValue:
              summary.isUnlocked && summary.pctErrorRydberg !== null
                ? `Std 1.09678 × 10⁷ m⁻¹ · Error: ${summary.pctErrorRydberg.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'hb-result-rydberg',
          },
          {
            label: 'Measured Lines',
            value:
              summary.isUnlocked
                ? summary.sortedReadings.map((r) => `${r.symbol} ${r.wavelengthNm.toFixed(1)}nm`).join(' · ')
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Linearity R² = ${summary.fit.rSquared.toFixed(6)}`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'hb-result-lines',
          },
        ]}
      />

      <PrecautionsSection items={HYDROGEN_BALMER_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Atomic Spectra of Hydrogen (Balmer Series)"
        questions={HYDROGEN_BALMER_VIVA}
      />
    </ExperimentShell>
  );
};
