import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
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
import { YoungsDoubleSlitSvg } from '../components/YoungsDoubleSlitSvg';
import { YoungsDoubleSlitGraph } from '../components/YoungsDoubleSlitGraph';
import type { PrintGraphSeries } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  YOUNGS_DOUBLE_SLIT_REPORT,
  YOUNGS_DOUBLE_SLIT_TEXTS,
  YOUNGS_DOUBLE_SLIT_VIVA,
} from '../data/content/youngs-double-slit';
import {
  YOUNGS_CENTRAL_ZERO_MM,
  YOUNGS_DEFAULT_D_SLIT_MM,
  YOUNGS_DEFAULT_SCREEN_DIST_CM,
  YOUNGS_DEFAULT_SOURCE,
  YOUNGS_LIGHT_SOURCES,
  YOUNGS_MAX_D_SLIT_MM,
  YOUNGS_MAX_SCREEN_DIST_CM,
  YOUNGS_MICROMETER_MAX_MM,
  YOUNGS_MICROMETER_MIN_MM,
  YOUNGS_MIN_D_SLIT_MM,
  YOUNGS_MIN_SCREEN_DIST_CM,
  YoungsLightSourceId,
  YoungsReading,
  computeYoungsSummary,
  evaluateYoungsLiveState,
  getBrightFringePositionMm,
  roundToMicrometer,
  validateYoungsReading,
} from '../utils/youngsDoubleSlit';

interface YoungsDoubleSlitPageProps {
  onBackHome: () => void;
}

const SCREEN_DIST_PRESETS_CM = [60, 80, 100, 120, 140];
const SOURCE_IDS: YoungsLightSourceId[] = ['sodium', 'helium-neon', 'mercury-green'];

export const YoungsDoubleSlitPage: React.FC<YoungsDoubleSlitPageProps> = ({ onBackHome }) => {
  const initialSetup = useMemo(
    () =>
      loadInitialSettings('youngs-double-slit', {
        sourceId: YOUNGS_DEFAULT_SOURCE as YoungsLightSourceId,
        slitSepInput: YOUNGS_DEFAULT_D_SLIT_MM.toFixed(2),
        screenDistCm: YOUNGS_DEFAULT_SCREEN_DIST_CM,
      }),
    []
  );
  // Always starts Power OFF on initial mount and after page reload
  const [powerOn, setPowerOn] = useState(false);
  const [sourceId, setSourceId] = useState<YoungsLightSourceId>(initialSetup.sourceId);
  const [slitSepInput, setSlitSepInput] = useState<string>(initialSetup.slitSepInput);
  const [screenDistCm, setScreenDistCm] = useState<number>(initialSetup.screenDistCm);
  const [micrometerMm, setMicrometerMm] = useState<number>(YOUNGS_CENTRAL_ZERO_MM);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<YoungsReading>('youngs-double-slit', {
      dedupeKey: (r) => String(r.fringeOrder),
    });

  usePersistExperimentSettings('youngs-double-slit', {
    sourceId,
    slitSepInput,
    screenDistCm,
  });

  const parsedD = Number(slitSepInput);
  const effectiveSlitSepMm =
    Number.isFinite(parsedD) && parsedD >= YOUNGS_MIN_D_SLIT_MM && parsedD <= YOUNGS_MAX_D_SLIT_MM
      ? parsedD
      : YOUNGS_DEFAULT_D_SLIT_MM;
  const isDInputValid =
    Number.isFinite(parsedD) && parsedD >= YOUNGS_MIN_D_SLIT_MM && parsedD <= YOUNGS_MAX_D_SLIT_MM;

  const live = useMemo(
    () =>
      evaluateYoungsLiveState({
        powerOn,
        sourceId,
        slitSepMm: effectiveSlitSepMm,
        screenDistCm,
        micrometerMm,
      }),
    [powerOn, sourceId, effectiveSlitSepMm, screenDistCm, micrometerMm]
  );

  const summary = useMemo(
    () =>
      computeYoungsSummary(readings, {
        sourceId,
        slitSepMm: effectiveSlitSepMm,
        screenDistCm,
      }),
    [readings, sourceId, effectiveSlitSepMm, screenDistCm]
  );

  const validation = useMemo(
    () =>
      isDInputValid
        ? validateYoungsReading(live, readings)
        : {
            ok: false,
            reason: `Enter a valid slit separation d between ${YOUNGS_MIN_D_SLIT_MM.toFixed(2)} mm and ${YOUNGS_MAX_D_SLIT_MM.toFixed(2)} mm.`,
          },
    [isDInputValid, live, readings]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Monochromatic light source switched ON. Turn the micrometer screw to center a bright fringe on the vertical cross-wire.'
          : 'Light source switched OFF.'
      );
      return next;
    });
  };

  const handleNudgeMicrometer = (deltaMm: number) => {
    setMicrometerMm((prev) => {
      const next = roundToMicrometer(
        Math.max(YOUNGS_MICROMETER_MIN_MM, Math.min(YOUNGS_MICROMETER_MAX_MM, prev + deltaMm))
      );
      return next;
    });
    setStatusMessage(null);
  };

  const handleStepBrightFringe = (stepDir: -1 | 1) => {
    if (!powerOn) {
      setStatusMessage(
        'Switch ON the monochromatic light source first to see bright fringes in the eyepiece.'
      );
      return;
    }
    const targetOrder = live.isCenteredOnBrightFringe
      ? live.nearestOrder + stepDir
      : stepDir > 0
      ? Math.ceil(live.fractionalOrder + 0.05)
      : Math.floor(live.fractionalOrder - 0.05);
    const clampedOrder = Math.max(-6, Math.min(6, targetOrder));
    const targetPos = getBrightFringePositionMm(clampedOrder, live.trueBetaMm);
    setMicrometerMm(targetPos);
    const label = clampedOrder > 0 ? `+${clampedOrder}` : `${clampedOrder}`;
    setStatusMessage(
      `Aligned cross-wire onto bright fringe order n = ${label} (x = ${targetPos.toFixed(2)} mm).`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading yet.');
      return;
    }

    const newReading: YoungsReading = {
      id: `yds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sourceId,
      slitSepMm: Number(effectiveSlitSepMm.toFixed(3)),
      screenDistCm: Number(screenDistCm.toFixed(1)),
      fringeOrder: live.nearestOrder,
      positionMm: Number(live.micrometerMm.toFixed(2)),
    };

    setReadings((prev) => [...prev, newReading]);
    const label = live.nearestOrder > 0 ? `+${live.nearestOrder}` : `${live.nearestOrder}`;
    setStatusMessage(
      `Recorded bright fringe order n = ${label} at x = ${newReading.positionMm.toFixed(2)} mm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from the observation table.');
  };

  const handleRestoreRecordedSetup = () => {
    if (
      summary.datasetSourceId &&
      summary.datasetSlitSepMm !== null &&
      summary.datasetScreenDistCm !== null
    ) {
      setSourceId(summary.datasetSourceId);
      setSlitSepInput(summary.datasetSlitSepMm.toFixed(2));
      setScreenDistCm(summary.datasetScreenDistCm);
      setStatusMessage(
        `Restored setup to match recorded readings (d = ${summary.datasetSlitSepMm.toFixed(2)} mm, D = ${summary.datasetScreenDistCm.toFixed(1)} cm, ${YOUNGS_LIGHT_SOURCES[summary.datasetSourceId].shortLabel}).`
      );
    }
  };

  const handleResetSetup = () => {
    setPowerOn(false);
    setSourceId(YOUNGS_DEFAULT_SOURCE);
    setSlitSepInput(YOUNGS_DEFAULT_D_SLIT_MM.toFixed(2));
    setScreenDistCm(YOUNGS_DEFAULT_SCREEN_DIST_CM);
    setMicrometerMm(YOUNGS_CENTRAL_ZERO_MM);
    setStatusMessage('Optical bench reset. Light source is OFF.');
  };

  // Step-by-Step Calculation from actual recorded readings (no leakage before unlock!)
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];
    const sorted = [...summary.evaluatedReadings].sort((a, b) => a.fringeOrder - b.fringeOrder);

    if (sorted.length >= 2) {
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const spanOrders = last.fringeOrder - first.fringeOrder;
      if (spanOrders > 0) {
        const spanBeta = (last.positionMm - first.positionMm) / spanOrders;
        steps.push({
          title: `1. Average Fringe Width across Recorded Span (n = ${first.fringeOrder} to n = ${last.fringeOrder})`,
          expression: `β_span = (x_${last.fringeOrder} − x_${first.fringeOrder}) / (${last.fringeOrder} − (${first.fringeOrder})) = (${last.positionMm.toFixed(2)} − ${first.positionMm.toFixed(2)}) / ${spanOrders}`,
          result: `β_span = ${spanBeta.toFixed(4)} mm`,
        });
      }
    }

    if (summary.isUnlocked && summary.slopeFit) {
      steps.push({
        title: `2. Straight-Line Slope of Fringe Position x_n vs Order n (${summary.slopeFit.pointCount} Points)`,
        expression: `x_n = x₀ + β · n  ⇒  x₀ = ${summary.slopeFit.interceptMm.toFixed(3)} mm,  Slope β = Σ(n_i − n̄)(x_i − x̄) / Σ(n_i − n̄)²  (R² = ${summary.slopeFit.rSquared.toFixed(5)})`,
        result: `β = ${summary.slopeFit.slopeBetaMm.toFixed(4)} mm/fringe`,
      });
    }

    if (summary.isUnlocked && summary.slopeFit && summary.wavelengthNm !== null) {
      const dMm = summary.datasetSlitSepMm ?? effectiveSlitSepMm;
      const distCm = summary.datasetScreenDistCm ?? screenDistCm;
      const distMm = distCm * 10;
      steps.push({
        title: '3. Wavelength of Monochromatic Light from λ = β · d / D (Recorded Setup)',
        expression: `λ = (${summary.slopeFit.slopeBetaMm.toFixed(4)} mm × ${dMm.toFixed(2)} mm) / ${distMm.toFixed(0)} mm × 10⁶ nm/mm`,
        result: `λ = ${summary.wavelengthNm.toFixed(1)} nm`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.wavelengthNm !== null &&
      summary.referenceWavelengthNm !== null &&
      summary.percentError !== null &&
      summary.referenceLabel !== null
    ) {
      steps.push({
        title: `4. Percentage Error vs ${summary.referenceLabel} (${summary.referenceWavelengthNm.toFixed(1)} nm)`,
        expression: `% Error = |${summary.wavelengthNm.toFixed(1)} − ${summary.referenceWavelengthNm.toFixed(1)}| / ${summary.referenceWavelengthNm.toFixed(1)} × 100%`,
        result: `${summary.percentError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary, effectiveSlitSepMm, screenDistCm]);

  const calculationSummary = useMemo(() => {
    if (
      !summary.isUnlocked ||
      !summary.slopeFit ||
      summary.wavelengthNm === null ||
      summary.referenceWavelengthNm === null ||
      summary.percentError === null ||
      summary.referenceLabel === null
    ) {
      return [];
    }
    const frozenD = summary.datasetSlitSepMm ?? effectiveSlitSepMm;
    const frozenDist = summary.datasetScreenDistCm ?? screenDistCm;
    return [
      `Fringe Width from x_n vs n slope: β = ${summary.slopeFit.slopeBetaMm.toFixed(4)} mm/fringe (R² = ${summary.slopeFit.rSquared.toFixed(5)})`,
      `Determined Wavelength: λ = ${summary.wavelengthNm.toFixed(1)} nm (frozen recorded setup: d = ${frozenD.toFixed(2)} mm, D = ${frozenDist.toFixed(1)} cm)`,
      `Reference (${summary.referenceLabel}): ${summary.referenceWavelengthNm.toFixed(1)} nm · Percentage Error: ${summary.percentError.toFixed(2)}%`,
    ];
  }, [summary, effectiveSlitSepMm, screenDistCm]);

  // Direct PDF Report Data
  const pdfGraphSeries: PrintGraphSeries[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const pts = [...summary.evaluatedReadings]
      .sort((a, b) => a.fringeOrder - b.fringeOrder)
      .map((r) => ({ x: r.fringeOrder, y: Number(r.positionMm.toFixed(2)) }));
    return [
      {
        name: 'Bright Fringe Position x_n (mm)',
        color: '#d97706',
        points: pts,
        kind: 'scatter',
      },
    ];
  }, [summary.evaluatedReadings]);

  const pdfColumns: string[] = [
    '#',
    'Fringe Order (n)',
    'Position x_n (mm)',
    'Slit Sep. d (mm)',
    'Screen Dist D (cm)',
    'Δx/Δn (mm)',
  ];

  const pdfRows = summary.evaluatedReadings.map((r) => [
    String(r.seq),
    r.fringeOrder > 0 ? `+${r.fringeOrder}` : String(r.fringeOrder),
    r.positionMm.toFixed(2),
    r.slitSepMm.toFixed(2),
    r.screenDistCm.toFixed(1),
    r.spacingFromPrevMm !== null ? r.spacingFromPrevMm.toFixed(3) : '—',
  ]);

  const pdfResultItems =
    summary.isUnlocked &&
    summary.slopeFit &&
    summary.wavelengthNm !== null &&
    summary.referenceWavelengthNm !== null &&
    summary.percentError !== null &&
    summary.referenceLabel !== null
      ? [
          {
            label: 'Fringe Width (β from Slope)',
            value: `${summary.slopeFit.slopeBetaMm.toFixed(4)} mm`,
          },
          {
            label: 'Measured Wavelength (λ)',
            value: `${summary.wavelengthNm.toFixed(1)} nm`,
          },
          {
            label: `Standard (${summary.referenceLabel})`,
            value: `${summary.referenceWavelengthNm.toFixed(1)} nm (${summary.percentError.toFixed(2)}% error)`,
          },
        ]
      : [
          {
            label: 'Result Status',
            value:
              summary.unlockReason ??
              'Incomplete — record at least 3 distinct bright fringe orders.',
          },
        ];

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-xs font-mono">
        <span
          className={
            !powerOn
              ? 'text-rose-400 font-semibold'
              : live.isCenteredOnBrightFringe
              ? 'text-emerald-400 font-semibold'
              : 'text-amber-300 font-semibold'
          }
        >
          {!powerOn
            ? 'SOURCE OFF'
            : live.isCenteredOnBrightFringe
            ? `n=${live.nearestOrder > 0 ? `+${live.nearestOrder}` : live.nearestOrder}`
            : 'ALIGNING'}
        </span>
        <span className="text-sky-300">
          {powerOn ? `x=${live.micrometerMm.toFixed(2)}mm` : `d=${effectiveSlitSepMm.toFixed(2)}mm`}
        </span>
        <span className="text-slate-300" data-testid="yds-mobile-progress">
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
          onClick={() => handleStepBrightFringe(1)}
          className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-sky-500/15 border border-sky-500/40 text-sky-200 cursor-pointer flex items-center justify-center gap-1"
        >
          Next Fringe
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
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
      experimentId="youngs-double-slit"
      title={YOUNGS_DOUBLE_SLIT_TEXTS.title}
      subtitle={YOUNGS_DOUBLE_SLIT_TEXTS.subtitle}
      footerFormula={YOUNGS_DOUBLE_SLIT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setShowPrintModal(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827]/90 px-4 py-3 text-sm text-slate-200 space-y-1"
          data-testid="yds-objective"
        >
          <div>
            <span className="font-semibold text-amber-400">Objective: </span>
            {YOUNGS_DOUBLE_SLIT_TEXTS.objective}
          </div>
          <div className="text-xs font-mono text-sky-300">
            {YOUNGS_DOUBLE_SLIT_TEXTS.formulaBanner}
          </div>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={showPrintModal}
          onClose={() => setShowPrintModal(false)}
          experimentId="youngs-double-slit"
          title={YOUNGS_DOUBLE_SLIT_TEXTS.title}
          subtitle={YOUNGS_DOUBLE_SLIT_TEXTS.subtitle}
          content={YOUNGS_DOUBLE_SLIT_REPORT}
          tableHeading={YOUNGS_DOUBLE_SLIT_TEXTS.tableHeading}
          columns={pdfColumns}
          rows={pdfRows}
          graph={{
            title: 'Fringe Position x_n (mm) vs Fringe Order n',
            xLabel: 'Fringe Order n (integer)',
            yLabel: 'Fringe Position x_n (mm)',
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
        <YoungsDoubleSlitSvg live={live} />
      </section>

      {/* Interactive Optical Bench & Micrometer Eyepiece Controls */}
      <section className="space-y-4">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">
                Optical Bench &amp; Micrometer Eyepiece Controls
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

          {/* Row 1: Power, Monochromatic Source, Student-Entered Slit Separation d */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Light Source Power */}
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-slate-400">1. Monochromatic Source Power</div>
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="yds-power-toggle"
                className={`w-full py-2.5 px-3.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  powerOn
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {powerOn ? 'Light Source ON' : 'Light Source OFF'}
              </button>
            </div>

            {/* 2. Monochromatic Lamp Selection (no nm wavelength leakage!) */}
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-slate-400">2. Monochromatic Light Source</div>
              <div className="grid grid-cols-3 gap-1.5">
                {SOURCE_IDS.map((id) => {
                  const spec = YOUNGS_LIGHT_SOURCES[id];
                  const active = sourceId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSourceId(id);
                        setStatusMessage(null);
                      }}
                      data-testid={`yds-source-${id}`}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {spec.shortLabel.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-400 font-mono">
                Active: {YOUNGS_LIGHT_SOURCES[sourceId].label}
              </p>
            </div>

            {/* 3. Slit Separation d (entered by student) */}
            <div className="space-y-1.5">
              <label
                htmlFor="yds-slit-sep-input"
                className="block text-xs font-mono text-slate-400"
              >
                3. Slit Separation d (mm) — Student Entry
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="yds-slit-sep-input"
                  type="number"
                  step="0.05"
                  min={YOUNGS_MIN_D_SLIT_MM}
                  max={YOUNGS_MAX_D_SLIT_MM}
                  value={slitSepInput}
                  onChange={(e) => setSlitSepInput(e.target.value)}
                  data-testid="yds-d-input"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b1120] border border-slate-700 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400">mm</span>
              </div>
              {!isDInputValid && (
                <p className="text-[11px] font-mono text-rose-400">
                  Enter d between {YOUNGS_MIN_D_SLIT_MM.toFixed(2)} and {YOUNGS_MAX_D_SLIT_MM.toFixed(2)} mm.
                </p>
              )}
            </div>
          </div>

          {/* Setup constant mismatch warning — NEVER hides previously recorded readings! */}
          {summary.hasSetupMismatch && (
            <div
              data-testid="yds-constant-warning"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-start gap-2 text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Setup constant changed ({summary.mismatchDetails.join(', ')}) after recording{' '}
                  {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'}. Recorded
                  readings and the calculated result stay visible and frozen at d ={' '}
                  {summary.datasetSlitSepMm?.toFixed(2)} mm, D ={' '}
                  {summary.datasetScreenDistCm?.toFixed(1)} cm. Restore the recorded setup to add
                  more fringes, or clear readings to start a new setup.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="yds-restore-setup"
                className="px-2.5 py-1 rounded-md border border-amber-400/50 bg-amber-500/20 text-amber-100 font-mono text-xs hover:bg-amber-500/30 cursor-pointer"
              >
                Restore Recorded Setup
              </button>
            </div>
          )}

          {/* Row 2: Slit-to-Eyepiece Distance D (cm) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <label htmlFor="yds-screen-dist-slider" className="text-slate-400">
                4. Slit-to-Eyepiece Distance D ({YOUNGS_MIN_SCREEN_DIST_CM} – {YOUNGS_MAX_SCREEN_DIST_CM} cm)
              </label>
              <span className="text-sky-300 font-semibold">
                D = {screenDistCm.toFixed(1)} cm ({(screenDistCm / 100).toFixed(2)} m)
              </span>
            </div>
            <input
              id="yds-screen-dist-slider"
              type="range"
              min={YOUNGS_MIN_SCREEN_DIST_CM}
              max={YOUNGS_MAX_SCREEN_DIST_CM}
              step={5}
              value={screenDistCm}
              onChange={(e) => {
                setScreenDistCm(Number(e.target.value));
                setStatusMessage(null);
              }}
              data-testid="yds-dist-slider"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {SCREEN_DIST_PRESETS_CM.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => {
                    setScreenDistCm(dist);
                    setStatusMessage(null);
                  }}
                  data-testid={`yds-dist-preset-${dist}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    Math.abs(screenDistCm - dist) < 0.1
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                      : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {dist} cm
                </button>
              ))}
            </div>
          </div>

          {/* Row 3: Micrometer Eyepiece Cross-Wire Screw Position x (mm) */}
          <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <label htmlFor="yds-micrometer-slider" className="text-slate-400">
                5. Travelling Microscope Micrometer Position x ({YOUNGS_MICROMETER_MIN_MM.toFixed(0)} – {YOUNGS_MICROMETER_MAX_MM.toFixed(0)} mm, LC 0.01 mm)
              </label>
              <span className="text-white font-semibold">
                x = {live.micrometerMm.toFixed(2)} mm
              </span>
            </div>
            <input
              id="yds-micrometer-slider"
              type="range"
              min={YOUNGS_MICROMETER_MIN_MM}
              max={YOUNGS_MICROMETER_MAX_MM}
              step={0.01}
              value={micrometerMm}
              onChange={(e) => {
                setMicrometerMm(roundToMicrometer(Number(e.target.value)));
                setStatusMessage(null);
              }}
              data-testid="yds-micrometer-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Fine micrometer screw adjustments */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[-0.1, -0.01, 0.01, 0.1].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => handleNudgeMicrometer(delta)}
                    className="px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-900/80 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
                  >
                    {delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)} mm
                  </button>
                ))}
              </div>

              {/* Traverse to previous / next bright fringe */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepBrightFringe(-1)}
                  data-testid="yds-prev-fringe"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 text-xs font-mono text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Prev Bright
                </button>
                <button
                  type="button"
                  onClick={() => handleStepBrightFringe(1)}
                  data-testid="yds-next-fringe"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 text-xs font-mono text-sky-200 hover:bg-sky-500/25 cursor-pointer"
                >
                  Next Bright
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Action Bar: Live Status Reason + Record Reading */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="text-xs font-mono min-h-[20px]">
              {statusMessage ? (
                <span className="text-amber-200" data-testid="yds-status-msg">
                  {statusMessage}
                </span>
              ) : !validation.ok ? (
                <span className="text-slate-400" data-testid="yds-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300" data-testid="yds-gate-reason">
                  Cross-wire centered on bright fringe n ={' '}
                  {live.nearestOrder > 0 ? `+${live.nearestOrder}` : live.nearestOrder} at x ={' '}
                  {live.micrometerMm.toFixed(2)} mm. Ready to record.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="yds-add-reading"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold'
                  : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              Record Fringe Position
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
              {YOUNGS_DOUBLE_SLIT_TEXTS.tableHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="yds-readings-progress"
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
                setStatusMessage('Cleared all recorded bright fringe readings.');
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="yds-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Source</th>
                <th className="py-2.5 px-3">Order n</th>
                <th className="py-2.5 px-3">Position x_n (mm)</th>
                <th className="py-2.5 px-3">Slit d (mm)</th>
                <th className="py-2.5 px-3">Dist D (cm)</th>
                <th className="py-2.5 px-3">Δx / Δn (mm)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No readings recorded yet. Switch ON the light source, align the cross-wire on a bright fringe, and click Record Fringe Position.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3 text-slate-200">
                      {YOUNGS_LIGHT_SOURCES[row.sourceId].shortLabel}
                    </td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">
                      {row.fringeOrder > 0 ? `+${row.fringeOrder}` : row.fringeOrder}
                    </td>
                    <td className="py-2.5 px-3 text-white font-semibold">
                      {row.positionMm.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{row.slitSepMm.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{row.screenDistCm.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-emerald-300">
                      {row.spacingFromPrevMm !== null ? row.spacingFromPrevMm.toFixed(3) : '—'}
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

      {/* Live Graph: Fringe Position x_n vs Fringe Order n */}
      <YoungsDoubleSlitGraph sourceId={sourceId} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={YOUNGS_DOUBLE_SLIT_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record bright fringe positions in the table above to compute fringe width β and wavelength λ step by step."
      />

      {/* Result & Percentage Error (frozen on recorded setup when constants change) */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.hasSetupMismatch &&
          summary.datasetSlitSepMm !== null &&
          summary.datasetScreenDistCm !== null
            ? `Showing frozen result from your ${summary.totalReadings} recorded fringe(s) at d = ${summary.datasetSlitSepMm.toFixed(2)} mm, D = ${summary.datasetScreenDistCm.toFixed(1)} cm. Current setup controls differ — restore the recorded setup above to add more fringes.`
            : undefined
        }
        items={[
          {
            label: 'Measured Wavelength (λ)',
            value:
              summary.isUnlocked && summary.wavelengthNm !== null
                ? `${summary.wavelengthNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.percentError !== null
                ? `(${summary.percentError.toFixed(2)}% err)`
                : undefined,
            tone: 'emerald',
            testId: 'yds-result-lambda',
          },
          {
            label: 'Fringe Width β (Slope)',
            value:
              summary.isUnlocked && summary.slopeFit
                ? `${summary.slopeFit.slopeBetaMm.toFixed(4)} mm`
                : '—',
            subValue:
              summary.isUnlocked && summary.slopeFit
                ? `R² = ${summary.slopeFit.rSquared.toFixed(5)}`
                : 'Slope of x_n vs n',
            tone: 'amber',
            testId: 'yds-result-beta',
          },
          {
            label: 'Readings Recorded',
            value: `${summary.totalReadings}`,
            subValue:
              summary.isUnlocked && summary.referenceWavelengthNm !== null
                ? `Ref: ${summary.referenceWavelengthNm.toFixed(1)} nm`
                : `min ${summary.minReadingsRequired} distinct`,
            tone: 'sky',
            alwaysShowValue: true,
            testId: 'yds-result-count',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.wavelengthNm !== null &&
          summary.referenceWavelengthNm !== null &&
          summary.percentError !== null &&
          summary.referenceLabel !== null ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">
                  Standard Reference ({summary.referenceLabel}):
                </strong>{' '}
                λ_std = {summary.referenceWavelengthNm.toFixed(1)} nm.
              </p>
              <p>
                Percentage error = |{summary.wavelengthNm.toFixed(1)} −{' '}
                {summary.referenceWavelengthNm.toFixed(1)}| /{' '}
                {summary.referenceWavelengthNm.toFixed(1)} × 100% ={' '}
                <span className="font-mono text-emerald-300">
                  {summary.percentError.toFixed(2)}%
                </span>
                .
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={YOUNGS_DOUBLE_SLIT_TEXTS.precautions} />

      {/* 8 Viva Questions (answers hidden until clicked) */}
      <GenericVivaSection
        heading={YOUNGS_DOUBLE_SLIT_TEXTS.vivaHeading}
        questions={YOUNGS_DOUBLE_SLIT_VIVA}
      />
    </ExperimentShell>
  );
};
