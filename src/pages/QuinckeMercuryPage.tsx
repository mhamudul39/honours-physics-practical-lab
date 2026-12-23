import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Minus,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  QUINCKE_REPORT,
  QUINCKE_TEXTS,
  QUINCKE_VIVA,
} from '../data/experimentsContent';
import {
  DROP_DIAMETER_LIMITS_CM,
  DROP_SIZE_PRESETS,
  GLASS_PLATE_REF_MM,
  GRAVITY_MS2,
  MERCURY_CONTACT_ANGLE_DEG,
  MERCURY_DENSITY_KG_M3,
  MERCURY_STANDARD_T_NM,
  MICROSCOPE_HEIGHT_LIMITS_MM,
  MICROSCOPE_JITTER_MM,
  MIN_FLAT_DROP_DIAMETER_CM,
  QuinckeReading,
  calculateDropHeightMm,
  clamp,
  computeQuinckeSummary,
  createQuinckeReading,
  formatSurfaceTensionMNm,
  formatSurfaceTensionNm,
  getQuinckeAngleFactor,
  isDropLargeEnough,
  isMicroscopeAligned,
  roundTo,
  validateQuinckeReading,
} from '../utils/quinckeMercury';
import { ExperimentShell } from '../components/ExperimentShell';
import { QuinckeMercurySvg } from '../components/QuinckeMercurySvg';
import { QuinckeGraphSection } from '../components/QuinckeGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { NoiseNotice } from '../components/NoiseNotice';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  MIN_READINGS_FOR_RESULT,
  hasEnoughReadings,
} from '../utils/readingValidation';

interface QuinckeMercuryPageProps {
  onBackHome: () => void;
}

const SLUG = 'surface-tension-mercury-quincke';

export const QuinckeMercuryPage: React.FC<QuinckeMercuryPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(() => {
    const defaultH = roundTo(
      calculateDropHeightMm(DROP_DIAMETER_LIMITS_CM.default),
      2
    );
    return loadInitialSettings(SLUG, {
      diameterCm: DROP_DIAMETER_LIMITS_CM.default,
      microscopeHeightMm: defaultH,
    });
  }, []);

  const [diameterCm, setDiameterCm] = useState<number>(
    initialSettings.diameterCm
  );
  const [microscopeHeightMm, setMicroscopeHeightMm] = useState<number>(
    initialSettings.microscopeHeightMm
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<QuinckeReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    diameterCm,
    microscopeHeightMm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const dropLargeEnough = isDropLargeEnough(diameterCm);

  const trueHeightMm = useMemo(
    () => calculateDropHeightMm(diameterCm),
    [diameterCm]
  );

  const aligned = useMemo(
    () => isMicroscopeAligned(microscopeHeightMm, trueHeightMm),
    [microscopeHeightMm, trueHeightMm]
  );

  const summary = useMemo(() => computeQuinckeSummary(readings), [readings]);

  const hasEnoughDistinctDrops = summary.distinctDiameterCount >= 2;
  const resultUnlocked =
    hasEnoughReadings(readings.length) && hasEnoughDistinctDrops;

  const angleFactor = getQuinckeAngleFactor(MERCURY_CONTACT_ANGLE_DEG);

  const handleAlignMicroscope = () => {
    setMicroscopeHeightMm(
      clamp(
        roundTo(trueHeightMm, 2),
        MICROSCOPE_HEIGHT_LIMITS_MM.min,
        MICROSCOPE_HEIGHT_LIMITS_MM.max
      )
    );
    setWarningMsg(null);
  };

  const handleMicroscopeStep = (deltaMm: number) => {
    setMicroscopeHeightMm((prev) =>
      clamp(
        roundTo(prev + deltaMm, 2),
        MICROSCOPE_HEIGHT_LIMITS_MM.min,
        MICROSCOPE_HEIGHT_LIMITS_MM.max
      )
    );
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateQuinckeReading(
      diameterCm,
      microscopeHeightMm,
      readings
    );
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `qm-${Date.now()}-${seq}`;
    const nextReading = createQuinckeReading(
      id,
      readings.length + 1,
      diameterCm
    );
    setReadings((prev) => [...prev, { ...nextReading, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [
      {
        title: `Mercury & Contact Angle Constants (θ = ${MERCURY_CONTACT_ANGLE_DEG}°)`,
        expression: `ρ = ${MERCURY_DENSITY_KG_M3} kg/m³,  g = ${GRAVITY_MS2} m/s²,  2(1 − cos ${MERCURY_CONTACT_ANGLE_DEG}°) = 4 sin²(70°) = ${angleFactor.toFixed(4)}`,
        result: `ρ·g / [4 sin²(70°)] = ${((MERCURY_DENSITY_KG_M3 * GRAVITY_MS2) / angleFactor).toFixed(1)} N/m³`,
      },
    ];

    readings.forEach((r) => {
      const hM = r.heightMm / 1000;
      steps.push({
        title: `Reading #${r.index} (Drop D = ${r.diameterCm.toFixed(1)} cm)`,
        expression: `h = R₁ − R₀ = ${r.topReadingMm.toFixed(3)} − ${r.plateReadingMm.toFixed(3)} = ${r.heightMm.toFixed(3)} mm (h² = ${r.heightSqMm2.toFixed(3)} mm²) → T = (${MERCURY_DENSITY_KG_M3} × ${GRAVITY_MS2} × (${hM.toFixed(6)})²) / ${angleFactor.toFixed(4)}`,
        result: `T = ${formatSurfaceTensionNm(r.calculatedTNm)}`,
      });
    });

    if (
      summary.meanHeightMm !== null &&
      summary.meanHeightSqMm2 !== null &&
      summary.meanTNm !== null
    ) {
      const meanH2M2 = summary.meanHeightSqMm2 * 1e-6;
      steps.push({
        title: 'Mean Flat-Drop Plateau Calculation (Exact Quincke Formula)',
        expression: `Mean h = ${summary.meanHeightMm.toFixed(3)} mm,  Mean h² = ${summary.meanHeightSqMm2.toFixed(3)} mm² = ${meanH2M2.toExponential(4)} m² → T = (${MERCURY_DENSITY_KG_M3} × ${GRAVITY_MS2} × ${meanH2M2.toExponential(4)}) / ${angleFactor.toFixed(4)}`,
        result: `T = ${formatSurfaceTensionNm(summary.meanTNm)}`,
      });
    }

    return steps;
  }, [readings, summary, angleFactor]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.meanTNm === null ||
      summary.meanHeightSqMm2 === null ||
      summary.percentError === null
    ) {
      return [];
    }
    const lines = [
      `Mean h² = ${summary.meanHeightSqMm2.toFixed(3)} mm²  |  T (exact Quincke, θ = ${MERCURY_CONTACT_ANGLE_DEG}°) = ${formatSurfaceTensionNm(summary.meanTNm)} (${formatSurfaceTensionMNm(summary.meanTNm)})`,
      `Standard T₀ (pure mercury) = ${formatSurfaceTensionNm(MERCURY_STANDARD_T_NM)}  |  Percentage Error = ${summary.percentError.toFixed(2)}%`,
    ];
    if (summary.approxTNm !== null) {
      lines.push(
        `Without angle correction (ρgh²/4): ${formatSurfaceTensionNm(summary.approxTNm)} (underestimates T because θ ≈ 140° < 180°)`
      );
    }
    return lines;
  }, [resultUnlocked, summary]);

  // Print-report graph series strictly from student readings
  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    if (readings.length > 0) {
      const sorted = [...readings].sort((a, b) => a.diameterCm - b.diameterCm);
      series.push({
        name: 'Measured (D, h²)',
        kind: 'scatter',
        color: '#0f172a',
        points: sorted.map((r) => ({ x: r.diameterCm, y: r.heightSqMm2 })),
      });
    }

    if (summary.meanHeightSqMm2 !== null && readings.length >= 2) {
      const maxD = Math.max(6.0, ...readings.map((r) => r.diameterCm));
      series.push({
        name: `Mean h² = ${summary.meanHeightSqMm2.toFixed(3)} mm²`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: summary.meanHeightSqMm2 },
          { x: maxD, y: summary.meanHeightSqMm2 },
        ],
      });
    }

    return series;
  }, [readings, summary.meanHeightSqMm2]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={QUINCKE_TEXTS.title}
      subtitle={QUINCKE_TEXTS.subtitle}
      printButtonLabel={QUINCKE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T = (ρ·g·h²) / [2·(1 − cos θ)] = (ρ·g·h²) / [4·sin²(θ/2)]  ·  θ ≈ 140°  ·  Safety: Mercury vapour is toxic"
      topSlot={
        <div className="space-y-2.5">
          <section
            aria-label="Experiment Objective"
            data-testid="quincke-objective"
            className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
          >
            <span className="font-semibold text-amber-400 mr-2">Objective:</span>
            <span>{QUINCKE_TEXTS.objective}</span>
          </section>
          <div
            role="note"
            data-testid="quincke-safety-banner"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs sm:text-sm text-red-200 leading-relaxed"
          >
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-red-300">Lab Safety:</strong> Mercury vapour is toxic. Always handle mercury with extreme care over a spill tray in a ventilated room, and never touch mercury with bare hands.
            </span>
          </div>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={QUINCKE_TEXTS.title}
          subtitle={QUINCKE_TEXTS.subtitle}
          tableHeading={QUINCKE_TEXTS.tableHeading}
          content={QUINCKE_REPORT}
          columns={['#', 'D (cm)', 'R₀ (mm)', 'R₁ (mm)', 'h (mm)', 'h² (mm²)', 'T (N/m)']}
          rows={readings.map((r) => [
            r.index,
            r.diameterCm.toFixed(1),
            r.plateReadingMm.toFixed(3),
            r.topReadingMm.toFixed(3),
            r.heightMm.toFixed(3),
            r.heightSqMm2.toFixed(3),
            r.calculatedTNm.toFixed(4),
          ])}
          graph={{
            title: 'Squared Height h² (mm²) vs Mercury Drop Diameter D (cm)',
            xLabel: 'Drop Diameter D (cm)',
            yLabel: 'Squared Height h² (mm²)',
            emptyNote: 'Add readings at different large drop diameters to display the h² vs D graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Constants Used',
              value: `ρ = ${MERCURY_DENSITY_KG_M3} kg/m³, θ = ${MERCURY_CONTACT_ANGLE_DEG}°, 4 sin²(70°) = ${angleFactor.toFixed(4)}`,
            },
            {
              label: 'Mean h² (Plateau)',
              value:
                resultUnlocked && summary.meanHeightSqMm2 !== null
                  ? `${summary.meanHeightSqMm2.toFixed(3)} mm² (h = ${summary.meanHeightMm?.toFixed(3)} mm)`
                  : '—',
            },
            {
              label: 'Surface Tension T',
              value:
                resultUnlocked && summary.meanTNm !== null
                  ? `${formatSurfaceTensionNm(summary.meanTNm)} (${formatSurfaceTensionMNm(summary.meanTNm)})`
                  : '—',
            },
            {
              label: 'Percentage Error',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-sky-300">D:{diameterCm.toFixed(1)}cm</span>
              <span className={aligned && dropLargeEnough ? 'text-emerald-300' : 'text-amber-300'}>
                h:{microscopeHeightMm.toFixed(2)}mm
              </span>
            </div>
            <input
              type="range"
              aria-label="Travelling microscope height in mm"
              min={MICROSCOPE_HEIGHT_LIMITS_MM.min}
              max={MICROSCOPE_HEIGHT_LIMITS_MM.max}
              step={MICROSCOPE_HEIGHT_LIMITS_MM.step}
              value={microscopeHeightMm}
              onChange={(e) => {
                setMicroscopeHeightMm(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAlignMicroscope}
              data-testid="qm-mobile-align"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-200 active:bg-sky-500/25 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Align</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="qm-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{QUINCKE_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {QUINCKE_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              D: <strong className="text-sky-300">{diameterCm.toFixed(1)} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              h:{' '}
              <strong className={aligned && dropLargeEnough ? 'text-emerald-300' : 'text-amber-400'}>
                {microscopeHeightMm.toFixed(2)} mm
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <QuinckeMercurySvg
              diameterCm={diameterCm}
              trueHeightMm={trueHeightMm}
              microscopeHeightMm={microscopeHeightMm}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row 1: Mercury Drop Size Selector */}
          <div className="space-y-3 pb-4 border-b border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Select Mercury Drop Size (Diameter D)
              </span>
              <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                D = {diameterCm.toFixed(1)} cm ({dropLargeEnough ? 'Flat Top' : 'Too Small — Curved'})
              </span>
            </div>

            <div
              className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
              role="group"
              aria-label="Mercury drop size presets"
            >
              {DROP_SIZE_PRESETS.map((preset) => {
                const active = Math.abs(diameterCm - preset.diameterCm) < 0.05;
                const isTooSmall = preset.diameterCm < MIN_FLAT_DROP_DIAMETER_CM;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`qm-drop-${preset.diameterCm.toFixed(1)}`}
                    onClick={() => {
                      setDiameterCm(preset.diameterCm);
                      setWarningMsg(null);
                    }}
                    className={`min-h-[44px] px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? isTooSmall
                          ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                          : 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                        : 'border-slate-700 bg-[#0b1120] text-slate-200 hover:border-sky-500/50'
                    }`}
                  >
                    <div className="text-[11px] leading-tight">{preset.label}</div>
                    <div
                      className={`text-xs font-mono tabular-nums ${
                        active
                          ? 'text-slate-950 font-bold'
                          : isTooSmall
                          ? 'text-amber-300'
                          : 'text-sky-300'
                      }`}
                    >
                      {preset.diameterCm.toFixed(1)} cm
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1">
              <span className="sr-only">Mercury drop diameter D in cm</span>
              <input
                type="range"
                data-testid="qm-diameter-slider"
                min={DROP_DIAMETER_LIMITS_CM.min}
                max={DROP_DIAMETER_LIMITS_CM.max}
                step={DROP_DIAMETER_LIMITS_CM.step}
                value={diameterCm}
                onChange={(e) => {
                  setDiameterCm(parseFloat(e.target.value));
                  setWarningMsg(null);
                }}
                className="lab-slider w-full cursor-pointer"
              />
            </label>

            {!dropLargeEnough && (
              <div
                role="alert"
                data-testid="qm-small-drop-warning"
                className="flex items-start gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Drop diameter D = {diameterCm.toFixed(1)} cm is too small to form a flat upper surface. Increase D to at least {MIN_FLAT_DROP_DIAMETER_CM.toFixed(1)} cm so Quincke&apos;s flat-drop equation applies accurately.
                </span>
              </div>
            )}
          </div>

          {/* Row 2: Travelling Microscope Vertical Vernier Control */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Travelling Microscope Vertical Position (h = R₁ − R₀)
              </span>
              <span
                data-testid="qm-alignment-status"
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                  aligned && dropLargeEnough ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {aligned && dropLargeEnough ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Cross-wire aligned on flat top
                  </>
                ) : !dropLargeEnough ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Drop too small (select D ≥ {MIN_FLAT_DROP_DIAMETER_CM.toFixed(1)} cm)
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {microscopeHeightMm < trueHeightMm
                      ? 'Raise microscope to reach flat top'
                      : 'Lower microscope to reach flat top'}
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleMicroscopeStep(-0.1)}
                data-testid="qm-microscope-down"
                className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-2 text-xs font-mono font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-500/50 cursor-pointer whitespace-nowrap"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                0.10 mm
              </button>
              <button
                type="button"
                onClick={() => handleMicroscopeStep(0.1)}
                data-testid="qm-microscope-up"
                className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-2 text-xs font-mono font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-500/50 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                0.10 mm
              </button>
              <button
                type="button"
                onClick={handleAlignMicroscope}
                data-testid="qm-align-top"
                className="flex-1 sm:flex-none sm:ml-auto inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border border-sky-500/55 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Align Cross-wire to Drop Top
              </button>
            </div>

            <input
              type="range"
              aria-label="Travelling microscope vertical height h in mm"
              data-testid="qm-microscope-slider"
              min={MICROSCOPE_HEIGHT_LIMITS_MM.min}
              max={MICROSCOPE_HEIGHT_LIMITS_MM.max}
              step={MICROSCOPE_HEIGHT_LIMITS_MM.step}
              value={microscopeHeightMm}
              onChange={(e) => {
                setMicroscopeHeightMm(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Live Readout Strip (Zero Answer Leakage — only measurable quantities shown) */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">Drop Diameter D</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {diameterCm.toFixed(1)} cm
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                θ ≈ {MERCURY_CONTACT_ANGLE_DEG}°
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Height h = R₁ − R₀</div>
              <div
                data-testid="qm-live-height"
                className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${
                  aligned && dropLargeEnough ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {microscopeHeightMm.toFixed(2)} mm
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                R₁ = {(GLASS_PLATE_REF_MM + microscopeHeightMm).toFixed(2)} mm
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Squared h²</div>
              <div className="text-base font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                {(microscopeHeightMm * microscopeHeightMm).toFixed(2)} mm²
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                R₀ = {GLASS_PLATE_REF_MM.toFixed(2)} mm
              </div>
            </div>
          </div>

          {warningMsg && (
            <div
              role="alert"
              data-testid="qm-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="qm-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {QUINCKE_TEXTS.addReadingButton} (D = {diameterCm.toFixed(1)} cm)
          </button>

          <NoiseNotice toleranceText={`±${MICROSCOPE_JITTER_MM.toFixed(3)} mm`} />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {QUINCKE_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="qm-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">D (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">R₀ (mm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">R₁ (mm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">h (mm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">h² (mm²)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">T (N/m)</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-3 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500"
                    >
                      — No readings yet. Select a large flat-topped mercury drop, align microscope, and add a reading —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums"
                    >
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400">
                        {r.index}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-100">
                        {r.diameterCm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.plateReadingMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.topReadingMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">
                        {r.heightMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-200">
                        {r.heightSqMm2.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {r.calculatedTNm.toFixed(4)}
                      </td>
                      <td className="py-2 px-1 sm:py-3 sm:px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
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
        </div>
      </section>

      {/* Section 4: Live Auto-Scaled h² vs Drop Diameter D Graph */}
      <QuinckeGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={QUINCKE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctDrops && (
        <div
          role="alert"
          data-testid="qm-distinct-drops-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          All recorded readings use the same drop diameter D. Record readings for at least two different large drop sizes to verify the flat-top plateau and unlock the final result.
        </div>
      )}
      <ResultSection
        readingsCount={
          hasEnoughDistinctDrops
            ? readings.length
            : Math.min(readings.length, MIN_READINGS_FOR_RESULT - 1)
        }
        minReadings={MIN_READINGS_FOR_RESULT}
        items={[
          {
            label: `Surface Tension T (θ = ${MERCURY_CONTACT_ANGLE_DEG}°)`,
            value:
              resultUnlocked && summary.meanTNm !== null
                ? formatSurfaceTensionNm(summary.meanTNm)
                : '—',
            subValue:
              resultUnlocked && summary.meanTNm !== null
                ? `(${formatSurfaceTensionMNm(summary.meanTNm)})`
                : undefined,
            tone: 'amber',
            testId: 'qm-result-t',
          },
          {
            label: 'Mean h² (Flat-Drop Plateau)',
            value:
              resultUnlocked && summary.meanHeightSqMm2 !== null
                ? `${summary.meanHeightSqMm2.toFixed(3)} mm²`
                : '—',
            subValue:
              resultUnlocked && summary.meanHeightMm !== null
                ? `(Mean h = ${summary.meanHeightMm.toFixed(3)} mm)`
                : undefined,
            tone: 'sky',
            testId: 'qm-result-h2',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.approxTNm !== null
                ? `(ρgh²/4 = ${summary.approxTNm.toFixed(4)} N/m)`
                : undefined,
            tone: 'emerald',
            testId: 'qm-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.meanTNm !== null ? (
            <p>
              <strong>Discussion:</strong> Standard surface tension of pure mercury is{' '}
              <span className="font-mono text-sky-300">
                T₀ = {formatSurfaceTensionNm(MERCURY_STANDARD_T_NM)}
              </span>{' '}
              (ρ = {MERCURY_DENSITY_KG_M3} kg/m³, contact angle θ ≈ {MERCURY_CONTACT_ANGLE_DEG}°).
              Using the exact Quincke angle-corrected formula{' '}
              <span className="font-mono text-slate-200">
                T = ρgh² / [4 sin²(70°)]
              </span>{' '}
              on your mean plateau h² = {summary.meanHeightSqMm2?.toFixed(3)} mm²,
              your measured value is{' '}
              <span className="font-mono text-amber-300">
                T = {formatSurfaceTensionNm(summary.meanTNm)}
              </span>{' '}
              (error {summary.percentError?.toFixed(2)}%). By contrast, the uncorrected
              approximation ρgh²/4 gives {summary.approxTNm?.toFixed(4)} N/m, showing why
              the contact angle factor 2(1 − cos 140°) ≈ 3.532 is essential.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items including prominent Mercury Safety) */}
      <PrecautionsSection items={QUINCKE_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={QUINCKE_TEXTS.vivaHeading}
        questions={QUINCKE_VIVA}
      />
    </ExperimentShell>
  );
};
