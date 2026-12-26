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
import { BiprismApparatusSvg } from '../components/BiprismApparatusSvg';
import { BiprismGraphSection } from '../components/BiprismGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  BIPRISM_LENS_FOCAL_CM,
  BIPRISM_PRISM_POS_CM,
  BIPRISM_SLIT_POS_CM,
  BIPRISM_SOURCES,
  BIPRISM_ZERO_POS_MM,
  BiprismFringeReading,
  BiprismLabStep,
  BiprismSourceId,
  MIN_BIPRISM_FRINGE_READINGS,
  computeBiprismSummary,
  computeFringePositionMm,
  evaluateLensFocusState,
  evaluateMicrometerAlignment,
  getBiprismSource,
  validateBiprismFringeReading,
} from '../utils/biprismWavelength';
import { BIPRISM_REPORT, BIPRISM_TEXTS, BIPRISM_VIVA } from '../data/content/biprism';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'wavelength-biprism';

interface BiprismWavelengthPageProps {
  onBackHome: () => void;
}

type StoredBiprismSettings = {
  step: BiprismLabStep;
  sourceId: BiprismSourceId;
  distanceDCm: number;
  micrometerMm: number;
  lensPosCm: number;
  d1Mm: number | null;
  d2Mm: number | null;
};

const DEFAULT_SETTINGS: StoredBiprismSettings = {
  step: 'fringe-width',
  sourceId: 'sodium',
  distanceDCm: 100,
  micrometerMm: BIPRISM_ZERO_POS_MM,
  lensPosCm: 50,
  d1Mm: null,
  d2Mm: null,
};

const FRINGE_PRESETS = [0, 2, 4, 6, 8, 10];
const SOURCE_ORDER: BiprismSourceId[] = ['sodium', 'mercury-green', 'helium-red'];

export const BiprismWavelengthPage: React.FC<BiprismWavelengthPageProps> = ({
  onBackHome,
}) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredBiprismSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Light source always starts OFF on page load / reload
  const [lampOn, setLampOn] = useState(false);
  const [slitAligned, setSlitAligned] = useState(true);
  const [step, setStep] = useState<BiprismLabStep>(initial.step);
  const [sourceId, setSourceId] = useState<BiprismSourceId>(initial.sourceId);
  const [distanceDCm, setDistanceDCm] = useState<number>(initial.distanceDCm);
  const [micrometerMm, setMicrometerMm] = useState<number>(initial.micrometerMm);
  const [lensPosCm, setLensPosCm] = useState<number>(initial.lensPosCm);
  const [d1Mm, setD1Mm] = useState<number | null>(initial.d1Mm);
  const [d2Mm, setD2Mm] = useState<number | null>(initial.d2Mm);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<BiprismFringeReading>(EXPERIMENT_ID);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  usePersistExperimentSettings<StoredBiprismSettings>(EXPERIMENT_ID, {
    step,
    sourceId,
    distanceDCm,
    micrometerMm,
    lensPosCm,
    d1Mm,
    d2Mm,
  });

  useEffect(() => {
    setStatusMessage(null);
  }, [lampOn, slitAligned, step, sourceId, distanceDCm, micrometerMm, lensPosCm]);

  const source = useMemo(() => getBiprismSource(sourceId), [sourceId]);
  const alignment = useMemo(
    () => evaluateMicrometerAlignment(micrometerMm, sourceId, distanceDCm),
    [micrometerMm, sourceId, distanceDCm]
  );
  const lensState = useMemo(
    () => evaluateLensFocusState(lensPosCm, distanceDCm),
    [lensPosCm, distanceDCm]
  );

  const fringeValidation = useMemo(
    () =>
      validateBiprismFringeReading({
        lampOn,
        slitAligned,
        alignedToFringe: alignment.aligned,
        fringeNumber: alignment.nearestFringe,
        sourceId,
        distanceDCm,
        existingReadings: readings,
      }),
    [lampOn, slitAligned, alignment, sourceId, distanceDCm, readings]
  );

  const summary = useMemo(
    () =>
      computeBiprismSummary({
        readings,
        sourceId,
        distanceDCm,
        d1Mm,
        d2Mm,
      }),
    [readings, sourceId, distanceDCm, d1Mm, d2Mm]
  );

  const handleRecordFringe = () => {
    if (!fringeValidation.canRecord) {
      setStatusMessage(fringeValidation.reason ?? 'Cannot record this fringe reading yet.');
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry: BiprismFringeReading = {
      id: `bp-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      sourceId,
      fringeNumber: alignment.nearestFringe,
      positionMm: Number(micrometerMm.toFixed(2)),
      distanceDCm,
    };
    setReadings((prev) => [...prev, entry]);
    setStatusMessage(
      `Recorded fringe n = ${entry.fringeNumber} at x = ${entry.positionMm.toFixed(2)} mm.`
    );
  };

  const handleRecordDisplacement = () => {
    if (!lampOn) {
      setStatusMessage('Switch ON the light source before measuring image separation.');
      return;
    }
    if (lensState.nearPos1) {
      setD1Mm(lensState.conjugates.d1Mm);
      setStatusMessage(
        `Recorded magnified separation d₁ = ${lensState.conjugates.d1Mm.toFixed(2)} mm at lens position ${lensPosCm.toFixed(1)} cm.`
      );
      return;
    }
    if (lensState.nearPos2) {
      setD2Mm(lensState.conjugates.d2Mm);
      setStatusMessage(
        `Recorded diminished separation d₂ = ${lensState.conjugates.d2Mm.toFixed(2)} mm at lens position ${lensPosCm.toFixed(1)} cm.`
      );
      return;
    }
    setStatusMessage(
      'Images are blurred. Slide the convex lens to either sharp conjugate focus position first.'
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setD1Mm(null);
    setD2Mm(null);
    setStatusMessage('Cleared all fringe readings and displacement measurements.');
  };

  const handleResetBench = () => {
    setLampOn(false);
    setSlitAligned(true);
    setStep('fringe-width');
    setDistanceDCm(100);
    setMicrometerMm(BIPRISM_ZERO_POS_MM);
    setLensPosCm(50);
    setStatusMessage(null);
  };

  const handleChangeDistance = (nextD: number) => {
    setDistanceDCm(nextD);
    setD1Mm(null);
    setD2Mm(null);
    setMicrometerMm(BIPRISM_ZERO_POS_MM);
  };

  const calculationSteps = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.slopeBetaMm === null ||
      summary.dMm === null ||
      summary.measuredLambdaNm === null
    ) {
      return [];
    }
    return [
      {
        title: '1. Fringe Width β from Graph Slope (x_n vs n)',
        expression: `β = Δx_n / Δn (OLS slope of ${summary.activeReadings.length} readings at D = ${summary.distanceDCm.toFixed(1)} cm)`,
        result: `β = ${summary.slopeBetaMm.toFixed(4)} mm`,
      },
      {
        title: '2. Virtual Source Separation d (Displacement Method)',
        expression: `d = √(d₁ · d₂) = √(${summary.d1Mm?.toFixed(2)} mm × ${summary.d2Mm?.toFixed(2)} mm)`,
        result: `d = ${summary.dMm.toFixed(3)} mm`,
      },
      {
        title: '3. Wavelength of Monochromatic Light λ',
        expression: `λ = (β · d / D) × 10⁶ = (${summary.slopeBetaMm.toFixed(4)} × ${summary.dMm.toFixed(3)} / ${(summary.distanceDCm * 10).toFixed(1)}) × 10⁶`,
        result: `λ = ${summary.measuredLambdaNm.toFixed(1)} nm`,
      },
    ];
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.unlocked ||
      summary.measuredLambdaNm === null ||
      summary.percentageError === null
    ) {
      return [];
    }
    return [
      `Measured λ = ${summary.measuredLambdaNm.toFixed(1)} nm (${source.shortLabel})`,
      `Standard reference (${source.referenceLabel}) = ${summary.standardLambdaNm.toFixed(1)} nm`,
      `Percentage error = |λ − λ_ref| / λ_ref × 100% = ${summary.percentageError.toFixed(2)}%`,
    ];
  }, [summary, source]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.activeReadings.map((r) => ({ x: r.fringeNumber, y: r.positionMm }));
    const s: PrintGraphSeries[] = [
      {
        name: `Fringe Positions (${source.shortLabel})`,
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (summary.slopeBetaMm !== null && summary.interceptMm !== null && pts.length >= 2) {
      const x0 = pts[0].x;
      const x1 = pts[pts.length - 1].x;
      s.push({
        name: `OLS Fit (β = ${summary.slopeBetaMm.toFixed(4)} mm)`,
        color: '#047857',
        points: [
          { x: x0, y: summary.interceptMm + summary.slopeBetaMm * x0 },
          { x: x1, y: summary.interceptMm + summary.slopeBetaMm * x1 },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary, source.shortLabel]);

  const activeAddReason =
    step === 'fringe-width'
      ? fringeValidation.reason
      : !lampOn
      ? 'Switch ON the light source first.'
      : !lensState.nearPos1 && !lensState.nearPos2
      ? 'Move the convex lens to a sharp focus position (Pos 1 or Pos 2).'
      : null;

  const canActiveRecord =
    step === 'fringe-width'
      ? fringeValidation.canRecord
      : lampOn && (lensState.nearPos1 || lensState.nearPos2);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="Wavelength by Biprism"
      subtitle="Determine monochromatic light wavelength using Fresnel’s biprism and the convex lens displacement method."
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={BIPRISM_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="biprism-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {BIPRISM_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">{BIPRISM_TEXTS.formulaBanner}</p>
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
                {step === 'fringe-width'
                  ? `n=${alignment.nearestFringe} · x=${micrometerMm.toFixed(2)} mm`
                  : `Lens ${lensPosCm.toFixed(1)} cm · d₁=${d1Mm !== null ? d1Mm.toFixed(2) : '—'} d₂=${d2Mm !== null ? d2Mm.toFixed(2) : '—'}`}
              </span>
              <span className="text-slate-400">
                {summary.completedGates}/{summary.totalGates}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="biprism-mobile-lamp"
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
                onClick={step === 'fringe-width' ? handleRecordFringe : handleRecordDisplacement}
                aria-disabled={!canActiveRecord}
                data-testid="biprism-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  canActiveRecord
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <Plus className="w-4 h-4" />
                {step === 'fringe-width'
                  ? canActiveRecord
                    ? `Add Fringe n=${alignment.nearestFringe}`
                    : !lampOn
                    ? 'Switch Lamp ON First'
                    : 'Align Fringe / No Dup'
                  : lensState.nearPos1
                  ? 'Record d₁'
                  : lensState.nearPos2
                  ? 'Record d₂'
                  : 'Focus Lens First'}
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
          title="Wavelength by Biprism"
          subtitle="Fresnel Biprism Fringe Width & Displacement Method"
          tableHeading="Observation Table: Fringe Micrometer Positions"
          content={BIPRISM_REPORT}
          columns={['#', 'Source', 'D (cm)', 'Fringe n', 'Position x_n (mm)']}
          rows={summary.activeReadings.map((r, i) => [
            String(i + 1),
            getBiprismSource(r.sourceId).shortLabel,
            r.distanceDCm.toFixed(1),
            String(r.fringeNumber),
            r.positionMm.toFixed(2),
          ])}
          graph={{
            title: 'Fringe Position x_n (mm) vs Fringe Number n',
            xLabel: 'Fringe Number n',
            yLabel: 'Position x_n (mm)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.unlocked &&
            summary.measuredLambdaNm !== null &&
            summary.slopeBetaMm !== null &&
            summary.dMm !== null &&
            summary.percentageError !== null
              ? [
                  {
                    label: `Wavelength λ (${source.shortLabel})`,
                    value: `${summary.measuredLambdaNm.toFixed(1)} nm`,
                  },
                  {
                    label: 'Fringe Width β',
                    value: `${summary.slopeBetaMm.toFixed(4)} mm`,
                  },
                  {
                    label: 'Virtual Source Separation d',
                    value: `${summary.dMm.toFixed(3)} mm`,
                  },
                  {
                    label: `Percentage Error (vs ${source.referenceLabel})`,
                    value: `${summary.percentageError.toFixed(2)}%`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value: summary.lockReason ?? 'Complete all required measurements to unlock results.',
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
            Apparatus Setup — Fresnel Biprism Optical Bench
          </h2>
          <span className="text-xs font-mono text-slate-400" data-testid="biprism-progress-badge">
            Progress: {summary.completedGates}/{summary.totalGates} gates
          </span>
        </div>

        <BiprismApparatusSvg
          lampOn={lampOn}
          slitAligned={slitAligned}
          step={step}
          source={source}
          distanceDCm={distanceDCm}
          micrometerMm={micrometerMm}
          lensPosCm={lensPosCm}
          d1Mm={d1Mm}
          d2Mm={d2Mm}
        />
      </section>

      {/* Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Optical Bench Controls</h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Bench
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Power & Mode Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">1. Light Source Power</span>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="biprism-lamp-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  lampOn
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50'
                }`}
              >
                <Power className="w-4 h-4" />
                {lampOn ? 'Light Source: ON' : 'Light Source: OFF (Switch ON)'}
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">2. Monochromatic Source</span>
              <div className="grid grid-cols-3 gap-1.5">
                {SOURCE_ORDER.map((id) => {
                  const spec = BIPRISM_SOURCES[id];
                  const active = sourceId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSourceId(id)}
                      className={`px-2 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {spec.shortLabel.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-mono uppercase text-slate-400">3. Bench Stage</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setStep('fringe-width')}
                  data-testid="biprism-step-fringe"
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    step === 'fringe-width'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Step 1: Fringe β
                </button>
                <button
                  type="button"
                  onClick={() => setStep('displacement')}
                  data-testid="biprism-step-displacement"
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    step === 'displacement'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Step 2: Lens d₁, d₂
                </button>
              </div>
            </div>
          </div>

          {/* Bench Distance D */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label htmlFor="bp-distance-slider" className="font-medium text-slate-200">
                Slit-to-Eyepiece Distance D (must be &gt; 4f = {4 * BIPRISM_LENS_FOCAL_CM} cm)
              </label>
              <span className="font-mono font-semibold text-sky-300">
                D = {distanceDCm.toFixed(1)} cm (Slit {BIPRISM_SLIT_POS_CM} cm → Eyepiece {(BIPRISM_SLIT_POS_CM + distanceDCm).toFixed(0)} cm)
              </span>
            </div>
            <input
              id="bp-distance-slider"
              type="range"
              min={90}
              max={130}
              step={5}
              value={distanceDCm}
              onChange={(e) => handleChangeDistance(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>

          {step === 'fringe-width' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="bp-micro-slider" className="text-sm font-medium text-slate-200">
                  Eyepiece Micrometer Screw Position x (LC = 0.01 mm)
                </label>
                <span className="text-sm font-mono font-semibold text-amber-300" data-testid="biprism-live-micro">
                  x = {micrometerMm.toFixed(2)} mm · Nearest Fringe n = {alignment.nearestFringe}
                </span>
              </div>
              <input
                id="bp-micro-slider"
                type="range"
                min={11.8}
                max={15.2}
                step={0.01}
                value={micrometerMm}
                onChange={(e) => setMicrometerMm(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Traverse to bright fringe:</span>
                {FRINGE_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setMicrometerMm(computeFringePositionMm(sourceId, distanceDCm, n))}
                    data-testid={`biprism-fringe-preset-${n}`}
                    className="px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-amber-400 cursor-pointer"
                  >
                    n = {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSlitAligned((v) => !v)}
                  className={`ml-auto px-2.5 py-1.5 rounded-md border text-xs font-mono cursor-pointer ${
                    slitAligned
                      ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                      : 'border-rose-500/50 bg-rose-950/40 text-rose-300'
                  }`}
                >
                  Slit-Biprism Edge: {slitAligned ? 'Parallel ✓' : 'Tilted (Fix)'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="bp-lens-slider" className="text-sm font-medium text-slate-200">
                  Convex Lens Position on Bench (f = {BIPRISM_LENS_FOCAL_CM} cm)
                </label>
                <span className="text-sm font-mono font-semibold text-emerald-300">
                  x_lens = {lensPosCm.toFixed(1)} cm · Sharpness {Math.round(lensState.sharpness * 100)}%
                </span>
              </div>
              <input
                id="bp-lens-slider"
                type="range"
                min={BIPRISM_PRISM_POS_CM + 2}
                max={BIPRISM_SLIT_POS_CM + distanceDCm - 12}
                step={0.1}
                value={lensPosCm}
                onChange={(e) => setLensPosCm(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLensPosCm(lensState.conjugates.lensPos1Cm)}
                  data-testid="biprism-focus-pos1"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-sky-300 hover:border-sky-400 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Focus Position 1 (Magnified)
                </button>
                <button
                  type="button"
                  onClick={() => setLensPosCm(lensState.conjugates.lensPos2Cm)}
                  data-testid="biprism-focus-pos2"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-emerald-300 hover:border-emerald-400 cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Focus Position 2 (Diminished)
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5">
                  <div className="text-slate-400">Recorded d₁ (Pos 1)</div>
                  <div className="text-sm font-semibold text-sky-300" data-testid="biprism-d1-val">
                    {d1Mm !== null ? `${d1Mm.toFixed(2)} mm` : 'Not recorded'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5">
                  <div className="text-slate-400">Recorded d₂ (Pos 2)</div>
                  <div className="text-sm font-semibold text-emerald-300" data-testid="biprism-d2-val">
                    {d2Mm !== null ? `${d2Mm.toFixed(2)} mm` : 'Not recorded'}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 col-span-2 sm:col-span-1">
                  <div className="text-slate-400">d = √(d₁ · d₂)</div>
                  <div className="text-sm font-semibold text-amber-300" data-testid="biprism-d-val">
                    {summary.dMm !== null ? `${summary.dMm.toFixed(3)} mm` : 'Measure d₁ & d₂'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Row + Clear Disabled Reason */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={step === 'fringe-width' ? handleRecordFringe : handleRecordDisplacement}
              data-testid="biprism-add-reading-btn"
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                canActiveRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {step === 'fringe-width'
                ? `Add Fringe Reading (n = ${alignment.nearestFringe})`
                : lensState.nearPos1
                ? 'Record Magnified Separation d₁'
                : lensState.nearPos2
                ? 'Record Diminished Separation d₂'
                : 'Record Image Separation (Focus Lens First)'}
            </button>

            <div className="text-xs font-mono" data-testid="biprism-status-note">
              {statusMessage ? (
                <span className="text-amber-300">{statusMessage}</span>
              ) : activeAddReason ? (
                <span className="text-slate-400">Reason: {activeAddReason}</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ready to record measurement
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Observation Data Table (Fringe Positions)</h2>
          </div>
          <div className="flex items-center gap-3">
            <LocalSaveNote />
            <ConfirmClearButton
              count={readings.length + (d1Mm !== null ? 1 : 0) + (d2Mm !== null ? 1 : 0)}
              onConfirmClear={handleClearAll}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="biprism-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Source</th>
                <th className="py-2.5 px-3">D (cm)</th>
                <th className="py-2.5 px-3">Fringe n</th>
                <th className="py-2.5 px-3">Position x_n (mm)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.activeReadings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No fringe readings recorded yet for {source.shortLabel} at D = {distanceDCm.toFixed(1)} cm.
                  </td>
                </tr>
              ) : (
                summary.activeReadings.map((r, idx) => (
                  <tr key={r.id} className="border-b border-slate-800/70 font-mono text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3">{getBiprismSource(r.sourceId).shortLabel}</td>
                    <td className="py-2 px-3">{r.distanceDCm.toFixed(1)}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.fringeNumber}</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.positionMm.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete fringe n=${r.fringeNumber}`}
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
      <BiprismGraphSection source={source} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="λ = (β · d) / D   |   d = √(d₁ · d₂)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Record at least ${MIN_BIPRISM_FRINGE_READINGS} distinct fringe positions plus d₁ and d₂ to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.completedGates}
        minReadings={summary.totalGates}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        requirementLabel="required measurements (3 distinct fringe positions + magnified d₁ + diminished d₂)"
        items={[
          {
            label: `Measured Wavelength λ (${source.shortLabel})`,
            value:
              summary.unlocked && summary.measuredLambdaNm !== null
                ? `${summary.measuredLambdaNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.unlocked && summary.percentageError !== null
                ? `Ref (${source.referenceLabel}): ${summary.standardLambdaNm.toFixed(1)} nm · |λ − λ_ref| / λ_ref = ${summary.percentageError.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'biprism-result-lambda',
          },
          {
            label: 'Fringe Width β (Slope)',
            value:
              summary.unlocked && summary.slopeBetaMm !== null
                ? `${summary.slopeBetaMm.toFixed(4)} mm`
                : '—',
            subValue:
              summary.unlocked
                ? `From ${summary.activeReadings.length} fringes at D = ${summary.distanceDCm.toFixed(1)} cm`
                : undefined,
            tone: 'amber',
            testId: 'biprism-result-beta',
          },
          {
            label: 'Virtual Source Separation d',
            value: summary.dMm !== null ? `${summary.dMm.toFixed(3)} mm` : '—',
            subValue:
              summary.d1Mm !== null && summary.d2Mm !== null
                ? `d₁ = ${summary.d1Mm.toFixed(2)} mm · d₂ = ${summary.d2Mm.toFixed(2)} mm`
                : 'Record d₁ and d₂ in Step 2',
            tone: 'sky',
            testId: 'biprism-result-d',
            alwaysShowValue: summary.dMm !== null,
          },
        ]}
        discussion={
          summary.unlocked &&
          summary.measuredLambdaNm !== null &&
          summary.slopeBetaMm !== null &&
          summary.dMm !== null &&
          summary.percentageError !== null ? (
            <p>
              <strong>Result Summary:</strong> From the linear fit of fringe position x_n vs fringe
              number n at bench distance D = {summary.distanceDCm.toFixed(1)} cm, the fringe width
              is <strong>β = {summary.slopeBetaMm.toFixed(4)} mm</strong>. The lens displacement
              method gave d₁ = {summary.d1Mm?.toFixed(2)} mm and d₂ = {summary.d2Mm?.toFixed(2)} mm,
              yielding virtual source separation <strong>d = {summary.dMm.toFixed(3)} mm</strong>.
              Therefore, the measured wavelength for {source.shortLabel} is{' '}
              <strong>λ = {summary.measuredLambdaNm.toFixed(1)} nm</strong> (percentage error
              |λ_measured − λ_ref| / λ_ref × 100% = {summary.percentageError.toFixed(2)}% against{' '}
              {source.referenceLabel} = {summary.standardLambdaNm.toFixed(1)} nm).
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={BIPRISM_TEXTS.precautions} />
      <GenericVivaSection
        heading="Viva Voce — Wavelength by Biprism"
        questions={BIPRISM_VIVA}
      />
    </ExperimentShell>
  );
};
