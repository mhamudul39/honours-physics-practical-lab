import React, { useEffect, useMemo, useState } from 'react';
import {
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
import { PolarimeterSvg } from '../components/PolarimeterSvg';
import { PolarimeterGraphSection } from '../components/PolarimeterGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  MIN_POLARIMETER_SOLUTIONS,
  POLARIMETER_CONCENTRATIONS_GML,
  POLARIMETER_MAX_ANGLE_DEG,
  POLARIMETER_MIN_ANGLE_DEG,
  POLARIMETER_TUBE_LENGTHS_DM,
  PolarimeterReading,
  PolarimeterTubeLengthDm,
  computePolarimeterSummary,
  evaluateHalfShadeField,
  validatePolarimeterReading,
} from '../utils/polarimeter';
import {
  POLARIMETER_REPORT,
  POLARIMETER_TEXTS,
  POLARIMETER_VIVA,
} from '../data/content/polarimeter';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'specific-rotation-polarimeter';

interface PolarimeterPageProps {
  onBackHome: () => void;
}

type StoredPolarimeterSettings = {
  isWaterBlank: boolean;
  tubeLengthDm: PolarimeterTubeLengthDm;
  concentrationGml: number;
  analyzerDeg: number;
  blankAngleDeg: number | null;
};

const DEFAULT_SETTINGS: StoredPolarimeterSettings = {
  isWaterBlank: true,
  tubeLengthDm: 2.0,
  concentrationGml: 0.05,
  analyzerDeg: 0.0,
  blankAngleDeg: null,
};

export const PolarimeterPage: React.FC<PolarimeterPageProps> = ({ onBackHome }) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredPolarimeterSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Sodium lamp always starts OFF on page load / reload
  const [lampOn, setLampOn] = useState(false);
  const [isWaterBlank, setIsWaterBlank] = useState<boolean>(initial.isWaterBlank);
  const [tubeLengthDm, setTubeLengthDm] = useState<PolarimeterTubeLengthDm>(initial.tubeLengthDm);
  const [concentrationGml, setConcentrationGml] = useState<number>(initial.concentrationGml);
  const [analyzerDeg, setAnalyzerDeg] = useState<number>(initial.analyzerDeg);
  const [blankAngleDeg, setBlankAngleDeg] = useState<number | null>(initial.blankAngleDeg);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<PolarimeterReading>(EXPERIMENT_ID);

  usePersistExperimentSettings<StoredPolarimeterSettings>(EXPERIMENT_ID, {
    isWaterBlank,
    tubeLengthDm,
    concentrationGml,
    analyzerDeg,
    blankAngleDeg,
  });

  useEffect(() => {
    setStatusMessage(null);
  }, [lampOn, isWaterBlank, tubeLengthDm, concentrationGml, analyzerDeg]);

  const activeConc = isWaterBlank ? 0 : concentrationGml;
  const fieldState = useMemo(
    () => evaluateHalfShadeField(analyzerDeg, activeConc, tubeLengthDm),
    [analyzerDeg, activeConc, tubeLengthDm]
  );

  const validation = useMemo(
    () =>
      validatePolarimeterReading({
        lampOn,
        isWaterBlank,
        matched: fieldState.matched,
        blankAngleDeg,
        tubeLengthDm,
        concentrationGml: activeConc,
        existingReadings: readings,
      }),
    [lampOn, isWaterBlank, fieldState.matched, blankAngleDeg, tubeLengthDm, activeConc, readings]
  );

  const summary = useMemo(
    () =>
      computePolarimeterSummary({
        readings,
        blankAngleDeg,
        tubeLengthDm,
      }),
    [readings, blankAngleDeg, tubeLengthDm]
  );

  const handleRecordActive = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this measurement yet.');
      return;
    }
    if (isWaterBlank) {
      const val = Number(analyzerDeg.toFixed(1));
      setBlankAngleDeg(val);
      setStatusMessage(
        `Recorded Distilled Water Blank angle θ₀ = ${val.toFixed(1)}°. Now select a sugar solution concentration.`
      );
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry: PolarimeterReading = {
      id: `pol-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      tubeLengthDm,
      concentrationGml,
      analyzerAngleDeg: Number(analyzerDeg.toFixed(1)),
    };
    setReadings((prev) => [...prev, entry]);
    const rot = blankAngleDeg !== null ? entry.analyzerAngleDeg - blankAngleDeg : 0;
    setStatusMessage(
      `Recorded c = ${entry.concentrationGml.toFixed(2)} g/mL: θ_read = ${entry.analyzerAngleDeg.toFixed(1)}°, net rotation θ = ${rot.toFixed(1)}°.`
    );
  };

  const handleFineMatch = () => {
    if (!lampOn) {
      setStatusMessage('Switch ON the sodium lamp first to view the half-shade field.');
      return;
    }
    setAnalyzerDeg(fieldState.targetAngleDeg);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setBlankAngleDeg(null);
    setStatusMessage('Cleared water blank and all sugar solution readings.');
  };

  const handleResetBench = () => {
    setLampOn(false);
    setIsWaterBlank(true);
    setAnalyzerDeg(0.0);
    setStatusMessage(null);
  };

  const calculationSteps = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.blankAngleDeg === null ||
      summary.slopeDegPerGml === null ||
      summary.measuredSpecificRotation === null
    ) {
      return [];
    }
    return [
      {
        title: '1. Zero Correction (Water Blank) & Sample Tube Path Length',
        expression: `Water blank θ₀ = ${summary.blankAngleDeg.toFixed(1)}°  |  Tube length l = ${summary.tubeLengthDm.toFixed(1)} dm  |  θ = θ_read − θ₀`,
        result: `${summary.activeRows.length} sugar concentrations corrected`,
      },
      {
        title: '2. OLS Graph Slope of Rotation θ vs Concentration c',
        expression: `Slope = Δθ / Δc = [α] · l  (from ${summary.activeRows.length} distinct concentrations)`,
        result: `Slope = ${summary.slopeDegPerGml.toFixed(2)} °/(g/mL)`,
      },
      {
        title: '3. Specific Rotation [α] of Cane Sugar Solution',
        expression: `[α] = Slope / l = ${summary.slopeDegPerGml.toFixed(2)} / ${summary.tubeLengthDm.toFixed(1)} dm`,
        result: `[α] = +${summary.measuredSpecificRotation.toFixed(2)} ° dm⁻¹ (g/mL)⁻¹`,
      },
    ];
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.measuredSpecificRotation === null ||
      summary.percentageError === null
    ) {
      return [];
    }
    return [
      `Measured Specific Rotation [α] = +${summary.measuredSpecificRotation.toFixed(2)} ° dm⁻¹ (g/mL)⁻¹`,
      `Mean Individual [α]_i = +${(summary.meanIndividualSpecificRotation ?? 0).toFixed(2)} ° dm⁻¹ (g/mL)⁻¹`,
      `Standard Sucrose Reference = +${summary.standardSpecificRotation.toFixed(1)} ° dm⁻¹ (g/mL)⁻¹ · Error = ${summary.percentageError.toFixed(2)}%`,
    ];
  }, [summary]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.activeRows.map((r) => ({ x: r.concentrationGml, y: r.rotationDeg }));
    const s: PrintGraphSeries[] = [
      {
        name: `Sugar Solutions (l = ${summary.tubeLengthDm.toFixed(1)} dm)`,
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (
      summary.unlocked &&
      summary.slopeDegPerGml !== null &&
      summary.interceptDeg !== null &&
      pts.length >= 2
    ) {
      const x0 = pts[0].x;
      const x1 = pts[pts.length - 1].x;
      s.push({
        name: `OLS Fit (Slope = ${summary.slopeDegPerGml.toFixed(2)} °/(g/mL))`,
        color: '#047857',
        points: [
          { x: x0, y: summary.interceptDeg + summary.slopeDegPerGml * x0 },
          { x: x1, y: summary.interceptDeg + summary.slopeDegPerGml * x1 },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={POLARIMETER_TEXTS.title}
      subtitle={POLARIMETER_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={POLARIMETER_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="polarimeter-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {POLARIMETER_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">{POLARIMETER_TEXTS.formulaBanner}</p>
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
                {isWaterBlank ? 'Water Blank' : `c=${concentrationGml.toFixed(2)}`} · θ={analyzerDeg.toFixed(1)}°
              </span>
              <span className="text-slate-400">
                {summary.completedGates}/{summary.totalGates}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="pol-mobile-lamp"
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
                onClick={handleRecordActive}
                aria-disabled={!validation.canRecord}
                data-testid="pol-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  validation.canRecord
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <Plus className="w-4 h-4" />
                {validation.canRecord
                  ? isWaterBlank
                    ? 'Record Blank θ₀'
                    : `Add c=${concentrationGml.toFixed(2)} g/mL`
                  : !lampOn
                  ? 'Switch Lamp ON First'
                  : 'Match Half-Shade First'}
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
          title={POLARIMETER_TEXTS.title}
          subtitle={POLARIMETER_TEXTS.subtitle}
          tableHeading={POLARIMETER_TEXTS.tableHeading}
          content={POLARIMETER_REPORT}
          columns={[
            '#',
            'Length l (dm)',
            'Conc. c (g/mL)',
            'Analyzer θ_read (°)',
            'Rotation θ (°)',
            '[α]_i (° dm⁻¹ (g/mL)⁻¹)',
          ]}
          rows={summary.activeRows.map((r, i) => [
            String(i + 1),
            r.tubeLengthDm.toFixed(1),
            r.concentrationGml.toFixed(2),
            r.analyzerAngleDeg.toFixed(1),
            r.rotationDeg.toFixed(1),
            r.specificRotation.toFixed(2),
          ])}
          graph={{
            title: 'Optical Rotation θ (°) vs Sugar Concentration c (g/mL)',
            xLabel: 'Concentration c (g/mL)',
            yLabel: 'Optical Rotation θ (°)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.unlocked &&
            summary.measuredSpecificRotation !== null &&
            summary.slopeDegPerGml !== null &&
            summary.percentageError !== null
              ? [
                  {
                    label: 'Specific Rotation [α]',
                    value: `+${summary.measuredSpecificRotation.toFixed(2)} ° dm⁻¹ (g/mL)⁻¹`,
                  },
                  {
                    label: 'Graph Slope ([α] · l)',
                    value: `${summary.slopeDegPerGml.toFixed(2)} °/(g/mL)`,
                  },
                  {
                    label: 'Percentage Error (vs +66.5)',
                    value: `${summary.percentageError.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value: summary.lockReason ?? 'Record water blank and at least 3 concentrations.',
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
            Labelled Laurent Half-Shade Polarimeter
          </h2>
          <span className="text-xs font-mono text-slate-400" data-testid="pol-progress-badge">
            Progress: {summary.completedGates}/{summary.totalGates} gates
          </span>
        </div>

        <PolarimeterSvg
          lampOn={lampOn}
          isWaterBlank={isWaterBlank}
          tubeLengthDm={tubeLengthDm}
          concentrationGml={concentrationGml}
          analyzerDeg={analyzerDeg}
          blankAngleDeg={blankAngleDeg}
          fieldState={fieldState}
        />
      </section>

      {/* Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Polarimeter Controls</h2>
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
          {/* Lamp, Tube Length, Blank/Solution Mode */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">1. Sodium Lamp Power</span>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="pol-lamp-toggle"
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
              <span className="text-xs font-mono text-slate-400">2. Tube Length l (dm)</span>
              <div className="grid grid-cols-2 gap-1.5">
                {POLARIMETER_TUBE_LENGTHS_DM.map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setTubeLengthDm(len)}
                    data-testid={`pol-tube-${len}`}
                    className={`min-h-[42px] px-2 py-2 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      tubeLengthDm === len
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    l = {len.toFixed(1)} dm ({len * 10} cm)
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">3. Sample in Tube</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsWaterBlank(true)}
                  data-testid="pol-mode-blank"
                  className={`min-h-[42px] px-2 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    isWaterBlank
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Water Blank {blankAngleDeg !== null ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setIsWaterBlank(false)}
                  data-testid="pol-mode-sugar"
                  className={`min-h-[42px] px-2 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    !isWaterBlank
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Sugar Solution
                </button>
              </div>
            </div>
          </div>

          {/* Sugar Concentration Picker */}
          {!isWaterBlank && (
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400">
                4. Select Sugar Solution Concentration c (g/mL)
              </span>
              <div className="flex flex-wrap gap-2">
                {POLARIMETER_CONCENTRATIONS_GML.map((c) => {
                  const recorded = summary.activeRows.some(
                    (r) => Math.abs(r.concentrationGml - c) < 0.001
                  );
                  const active = Math.abs(concentrationGml - c) < 0.001;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setConcentrationGml(c)}
                      data-testid={`pol-conc-${c.toFixed(2)}`}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : recorded
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {c.toFixed(2)} g/mL{recorded ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Analyzer Rotation & Fine-Match */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="pol-angle-slider" className="text-sm font-medium text-slate-200">
                Rotate Analyzer Vernier Scale (LC = 0.1°)
              </label>
              <span className="text-sm font-mono font-semibold text-amber-300" data-testid="pol-live-angle">
                θ_read = {analyzerDeg.toFixed(1)}° ·{' '}
                <span className={lampOn && fieldState.matched ? 'text-emerald-300' : 'text-sky-300'}>
                  {lampOn ? fieldState.statusLabel : 'Lamp OFF'}
                </span>
              </span>
            </div>
            <input
              id="pol-angle-slider"
              type="range"
              min={POLARIMETER_MIN_ANGLE_DEG}
              max={POLARIMETER_MAX_ANGLE_DEG}
              step={0.1}
              value={analyzerDeg}
              onChange={(e) => setAnalyzerDeg(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleFineMatch}
                data-testid="pol-fine-match"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-emerald-300 hover:border-emerald-400 cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5" />
                Fine-Match Half-Shade Equal Dim Field
              </button>
              <span className="text-xs font-mono text-slate-400" data-testid="pol-blank-badge">
                Recorded Water Blank θ₀:{' '}
                <strong className="text-emerald-300">
                  {blankAngleDeg !== null ? `${blankAngleDeg.toFixed(1)}°` : 'Not recorded'}
                </strong>
              </span>
            </div>
          </div>

          {/* Action Row + Clear Disabled Reason */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={handleRecordActive}
              data-testid="pol-add-reading-btn"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {isWaterBlank
                ? `Record Water Blank θ₀ (${analyzerDeg.toFixed(1)}°)`
                : `Add Solution Reading (c = ${concentrationGml.toFixed(2)} g/mL)`}
            </button>

            <div className="text-xs font-mono" data-testid="pol-status-note">
              {statusMessage ? (
                <span className="text-amber-300">{statusMessage}</span>
              ) : validation.reason ? (
                <span className="text-slate-400">Reason: {validation.reason}</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Half-shade field matched — ready to record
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
              {POLARIMETER_TEXTS.tableHeading} (l = {tubeLengthDm.toFixed(1)} dm)
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <LocalSaveNote />
            <ConfirmClearButton
              count={readings.length + (blankAngleDeg !== null ? 1 : 0)}
              onConfirmClear={handleClearAll}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="pol-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Length l (dm)</th>
                <th className="py-2.5 px-3">Conc. c (g/mL)</th>
                <th className="py-2.5 px-3">Analyzer θ_read (°)</th>
                <th className="py-2.5 px-3">Rotation θ (°)</th>
                <th className="py-2.5 px-3">[α]_i = θ/(l·c)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.activeRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No sugar solution readings recorded yet for tube length l = {tubeLengthDm.toFixed(1)} dm.
                  </td>
                </tr>
              ) : (
                summary.activeRows.map((r, idx) => (
                  <tr key={r.id} className="border-b border-slate-800/70 font-mono text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3">{r.tubeLengthDm.toFixed(1)}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.concentrationGml.toFixed(2)}</td>
                    <td className="py-2 px-3">{r.analyzerAngleDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">
                      {blankAngleDeg !== null ? `${r.rotationDeg.toFixed(1)}°` : '—'}
                    </td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">
                      {blankAngleDeg !== null ? `+${r.specificRotation.toFixed(2)}` : '—'}
                    </td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete concentration ${r.concentrationGml.toFixed(2)}`}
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
      <PolarimeterGraphSection summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="[α] = θ / (l · c)   |   Slope (θ vs c) = [α] · l   ⇒   [α] = Slope / l"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Record the water blank θ₀ and at least ${MIN_POLARIMETER_SOLUTIONS} distinct sugar concentrations to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.completedGates}
        minReadings={summary.totalGates}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        requirementLabel="required measurements (1 water blank θ₀ + 3 distinct sugar concentrations)"
        items={[
          {
            label: 'Specific Rotation [α]',
            value:
              summary.unlocked && summary.measuredSpecificRotation !== null
                ? `+${summary.measuredSpecificRotation.toFixed(2)} ° dm⁻¹ (g/mL)⁻¹`
                : '—',
            subValue:
              summary.unlocked && summary.percentageError !== null
                ? `Ref (Sucrose, 20°C Na D): +${summary.standardSpecificRotation.toFixed(1)} · |[α] − 66.5| / 66.5 = ${summary.percentageError.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'pol-result-alpha',
          },
          {
            label: 'Graph Slope ([α] · l)',
            value:
              summary.unlocked && summary.slopeDegPerGml !== null
                ? `${summary.slopeDegPerGml.toFixed(2)} °/(g/mL)`
                : '—',
            subValue: summary.unlocked
              ? `Tube length l = ${summary.tubeLengthDm.toFixed(1)} dm`
              : undefined,
            tone: 'amber',
            testId: 'pol-result-slope',
          },
          {
            label: 'Water Blank Zero Angle θ₀',
            value: blankAngleDeg !== null ? `${blankAngleDeg.toFixed(1)}°` : 'Not recorded',
            subValue: `${summary.distinctConcCount}/${MIN_POLARIMETER_SOLUTIONS} sugar concentrations`,
            tone: 'sky',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          summary.unlocked &&
          summary.measuredSpecificRotation !== null &&
          summary.slopeDegPerGml !== null &&
          summary.percentageError !== null ? (
            <p>
              <strong>Result Summary:</strong> After subtracting the distilled water blank{' '}
              <strong>θ₀ = {summary.blankAngleDeg?.toFixed(1)}°</strong> across{' '}
              {summary.activeRows.length} sugar concentrations in a{' '}
              <strong>l = {summary.tubeLengthDm.toFixed(1)} dm</strong> tube, the linear graph of
              optical rotation θ versus concentration c gives slope{' '}
              <strong>{summary.slopeDegPerGml.toFixed(2)} °/(g/mL)</strong>. Dividing by l yields
              specific rotation{' '}
              <strong>[α] = +{summary.measuredSpecificRotation.toFixed(2)} ° dm⁻¹ (g/mL)⁻¹</strong>{' '}
              (percentage error |[α]_measured − 66.5| / 66.5 × 100% ={' '}
              {summary.percentageError.toFixed(2)}% against the standard sucrose reference +66.5 °
              dm⁻¹ (g/mL)⁻¹).
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={POLARIMETER_TEXTS.precautions} />
      <GenericVivaSection
        heading={POLARIMETER_TEXTS.vivaHeading}
        questions={POLARIMETER_VIVA}
      />
    </ExperimentShell>
  );
};
