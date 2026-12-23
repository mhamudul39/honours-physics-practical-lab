import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Minus,
  Plus,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  CAPILLARY_REPORT,
  CAPILLARY_TEXTS,
  CAPILLARY_VIVA,
} from '../data/experimentsContent';
import {
  CAPILLARY_TUBE_PRESETS,
  CapillaryReading,
  GRAVITY_MS2,
  MICROSCOPE_HEIGHT_LIMITS_CM,
  MICROSCOPE_JITTER_CM,
  POINTER_REF_CM,
  RADIUS_LIMITS_MM,
  TEMPERATURE_LIMITS,
  TEMPERATURE_PRESETS,
  WATER_CONTACT_ANGLE_DEG,
  calculateCapillaryRiseCm,
  clamp,
  computeCapillarySummary,
  createCapillaryReading,
  formatSurfaceTensionMNm,
  formatSurfaceTensionNm,
  getWaterDensityKgM3,
  isMicroscopeAligned,
  roundTo,
  validateCapillaryReading,
} from '../utils/capillaryRise';
import { ExperimentShell } from '../components/ExperimentShell';
import { CapillaryRiseSvg } from '../components/CapillaryRiseSvg';
import { CapillaryGraphSection } from '../components/CapillaryGraphSection';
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

interface CapillaryRisePageProps {
  onBackHome: () => void;
}

const SLUG = 'surface-tension-water-capillary';

export const CapillaryRisePage: React.FC<CapillaryRisePageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(() => {
    const defaultH = roundTo(
      calculateCapillaryRiseCm(RADIUS_LIMITS_MM.default, TEMPERATURE_LIMITS.default),
      2
    );
    return loadInitialSettings(SLUG, {
      radiusMm: RADIUS_LIMITS_MM.default,
      temperatureC: TEMPERATURE_LIMITS.default,
      microscopeHeightCm: defaultH,
    });
  }, []);

  const [radiusMm, setRadiusMm] = useState<number>(initialSettings.radiusMm);
  const [temperatureC, setTemperatureC] = useState<number>(
    initialSettings.temperatureC
  );
  const [microscopeHeightCm, setMicroscopeHeightCm] = useState<number>(
    initialSettings.microscopeHeightCm
  );

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<CapillaryReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    radiusMm,
    temperatureC,
    microscopeHeightCm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const densityKgM3 = useMemo(
    () => getWaterDensityKgM3(temperatureC),
    [temperatureC]
  );

  const trueHeightCm = useMemo(
    () => calculateCapillaryRiseCm(radiusMm, temperatureC),
    [radiusMm, temperatureC]
  );

  const aligned = useMemo(
    () => isMicroscopeAligned(microscopeHeightCm, trueHeightCm),
    [microscopeHeightCm, trueHeightCm]
  );

  const summary = useMemo(
    () => computeCapillarySummary(readings, temperatureC),
    [readings, temperatureC]
  );

  const hasTempMismatch =
    readings.length > 0 &&
    Math.abs(readings[0].temperatureC - temperatureC) >= 0.5;

  const hasEnoughDistinctRadii =
    summary.distinctRadiusCount >= MIN_READINGS_FOR_RESULT;
  const resultUnlocked =
    hasEnoughReadings(readings.length) && hasEnoughDistinctRadii;

  const syncMicroscopeToEquilibrium = (nextRadiusMm: number, nextTempC: number) => {
    const nextH = calculateCapillaryRiseCm(nextRadiusMm, nextTempC);
    setMicroscopeHeightCm(
      clamp(
        roundTo(nextH, 2),
        MICROSCOPE_HEIGHT_LIMITS_CM.min,
        MICROSCOPE_HEIGHT_LIMITS_CM.max
      )
    );
  };

  const handleSelectRadius = (nextRadiusMm: number) => {
    setRadiusMm(nextRadiusMm);
    syncMicroscopeToEquilibrium(nextRadiusMm, temperatureC);
    setWarningMsg(null);
  };

  const handleSelectTemperature = (nextTempC: number) => {
    setTemperatureC(nextTempC);
    syncMicroscopeToEquilibrium(radiusMm, nextTempC);
    setWarningMsg(null);
  };

  const handleAlignMicroscope = () => {
    syncMicroscopeToEquilibrium(radiusMm, temperatureC);
    setWarningMsg(null);
  };

  const handleMicroscopeStep = (deltaCm: number) => {
    setMicroscopeHeightCm((prev) =>
      clamp(
        roundTo(prev + deltaCm, 2),
        MICROSCOPE_HEIGHT_LIMITS_CM.min,
        MICROSCOPE_HEIGHT_LIMITS_CM.max
      )
    );
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateCapillaryReading(
      radiusMm,
      temperatureC,
      microscopeHeightCm,
      readings
    );
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `cap-${Date.now()}-${seq}`;
    const nextReading = createCapillaryReading(
      id,
      readings.length + 1,
      radiusMm,
      temperatureC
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
        title: `Water Constants at ${summary.temperatureC}°C`,
        expression: `ρ = ${summary.densityKgM3.toFixed(1)} kg/m³,  g = ${GRAVITY_MS2} m/s²,  θ = ${WATER_CONTACT_ANGLE_DEG}° (cos θ = 1.000)`,
        result: `ρ·g / (2·cos θ) = ${((summary.densityKgM3 * GRAVITY_MS2) / 2).toFixed(1)} N/m³`,
      },
    ];

    readings.forEach((r) => {
      const rM = r.radiusMm / 1000;
      const hM = r.heightCm / 100;
      steps.push({
        title: `Reading #${r.index} (r = ${r.radiusMm.toFixed(2)} mm, 1/r = ${r.invRadiusPerMm.toFixed(2)} mm⁻¹)`,
        expression: `h = R₁ − R₀ = ${r.meniscusReadingCm.toFixed(3)} − ${r.pointerReadingCm.toFixed(3)} = ${r.heightCm.toFixed(3)} cm → T = (${rM.toFixed(5)} × ${hM.toFixed(5)} × ${r.densityKgM3.toFixed(1)} × ${GRAVITY_MS2}) / (2 × 1)`,
        result: `T = ${formatSurfaceTensionNm(r.calculatedTNm)}`,
      });
    });

    if (
      resultUnlocked &&
      summary.slopeCmMm !== null &&
      summary.slopeM2 !== null &&
      summary.slopeTNm !== null
    ) {
      steps.push({
        title: 'Graph Slope Method (h vs 1/r)',
        expression: `Slope m = dh / d(1/r) = ${summary.slopeCmMm.toFixed(4)} cm·mm = ${summary.slopeM2.toExponential(4)} m² → T = (${summary.slopeM2.toExponential(4)} × ${summary.densityKgM3.toFixed(1)} × ${GRAVITY_MS2}) / (2 × 1)`,
        result: `T (slope) = ${formatSurfaceTensionNm(summary.slopeTNm)}`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.slopeTNm === null || summary.percentError === null) {
      return [];
    }
    const lines = [
      `Graph Slope dh/d(1/r) = ${summary.slopeCmMm?.toFixed(4)} cm·mm  |  T (from slope) = ${formatSurfaceTensionNm(summary.slopeTNm)} (${formatSurfaceTensionMNm(summary.slopeTNm)})`,
      `Standard T₀ (water at ${summary.temperatureC}°C) = ${formatSurfaceTensionNm(summary.standardTNm)}  |  Percentage Error = ${summary.percentError.toFixed(2)}%`,
    ];
    if (summary.averageTNm !== null) {
      lines.push(`Mean T (from individual readings) = ${formatSurfaceTensionNm(summary.averageTNm)}`);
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
      series.push({
        name: `Measured Points (${summary.temperatureC}°C)`,
        kind: 'scatter',
        color: '#0f172a',
        points: readings.map((r) => ({ x: r.invRadiusPerMm, y: r.heightCm })),
      });
    }

    if (
      resultUnlocked &&
      summary.slopeCmMm !== null &&
      summary.interceptCm !== null &&
      readings.length > 0
    ) {
      const maxInvR = Math.max(...readings.map((r) => r.invRadiusPerMm));
      series.push({
        name: `Best-Fit (slope ${summary.slopeCmMm.toFixed(4)} cm·mm)`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: Math.max(0, summary.interceptCm) },
          { x: maxInvR, y: Math.max(0, summary.interceptCm + summary.slopeCmMm * maxInvR) },
        ],
      });
    }

    return series;
  }, [readings, resultUnlocked, summary.slopeCmMm, summary.interceptCm, summary.temperatureC]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={CAPILLARY_TEXTS.title}
      subtitle={CAPILLARY_TEXTS.subtitle}
      printButtonLabel={CAPILLARY_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T = (r · h · ρ · g) / (2 · cos θ)  ·  h ∝ 1/r  ·  θ ≈ 0° for pure water in clean glass"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="capillary-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{CAPILLARY_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={CAPILLARY_TEXTS.title}
          subtitle={CAPILLARY_TEXTS.subtitle}
          tableHeading={CAPILLARY_TEXTS.tableHeading}
          content={CAPILLARY_REPORT}
          columns={['#', 'Temp (°C)', 'r (mm)', '1/r (mm⁻¹)', 'R₀ (cm)', 'R₁ (cm)', 'h (cm)', 'T (N/m)']}
          rows={readings.map((r) => [
            r.index,
            `${r.temperatureC}°C`,
            r.radiusMm.toFixed(2),
            r.invRadiusPerMm.toFixed(2),
            r.pointerReadingCm.toFixed(3),
            r.meniscusReadingCm.toFixed(3),
            r.heightCm.toFixed(3),
            r.calculatedTNm.toFixed(4),
          ])}
          graph={{
            title: `Capillary Rise h (cm) vs Inverse Radius 1/r (mm⁻¹) — Pure Water at ${summary.temperatureC}°C`,
            xLabel: 'Inverse Tube Radius 1/r (mm⁻¹)',
            yLabel: 'Capillary Rise h (cm)',
            emptyNote: 'Add readings with different capillary tube radii to display the h vs 1/r graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Water Temperature',
              value: `${summary.temperatureC}°C (ρ = ${summary.densityKgM3.toFixed(1)} kg/m³, θ ≈ 0°)`,
            },
            {
              label: 'Graph Slope dh/d(1/r)',
              value:
                resultUnlocked && summary.slopeCmMm !== null
                  ? `${summary.slopeCmMm.toFixed(4)} cm·mm`
                  : '—',
            },
            {
              label: 'Surface Tension T',
              value:
                resultUnlocked && summary.slopeTNm !== null
                  ? `${formatSurfaceTensionNm(summary.slopeTNm)} (${formatSurfaceTensionMNm(summary.slopeTNm)})`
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
              <span className="text-sky-300">r:{radiusMm.toFixed(2)}mm</span>
              <span className={aligned ? 'text-emerald-300' : 'text-amber-300'}>
                h:{microscopeHeightCm.toFixed(2)}cm
              </span>
            </div>
            <input
              type="range"
              aria-label="Travelling microscope height in cm"
              min={MICROSCOPE_HEIGHT_LIMITS_CM.min}
              max={MICROSCOPE_HEIGHT_LIMITS_CM.max}
              step={MICROSCOPE_HEIGHT_LIMITS_CM.step}
              value={microscopeHeightCm}
              onChange={(e) => {
                setMicroscopeHeightCm(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAlignMicroscope}
              data-testid="cap-mobile-align"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-200 active:bg-sky-500/25 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Align</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="cap-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{CAPILLARY_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {CAPILLARY_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              r: <strong className="text-sky-300">{radiusMm.toFixed(2)} mm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Temp: <strong className="text-amber-300">{temperatureC}°C</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              h:{' '}
              <strong className={aligned ? 'text-emerald-300' : 'text-amber-400'}>
                {microscopeHeightCm.toFixed(2)} cm
              </strong>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <CapillaryRiseSvg
              radiusMm={radiusMm}
              temperatureC={temperatureC}
              trueHeightCm={trueHeightCm}
              microscopeHeightCm={microscopeHeightCm}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Row 1: Capillary Tube Radius Selector (Presets + Fine Slider) */}
          <div className="space-y-3 pb-4 border-b border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Select Capillary Tube Inner Radius (r)
              </span>
              <span className="text-xs sm:text-sm font-mono font-semibold text-sky-300 tabular-nums">
                r = {radiusMm.toFixed(2)} mm · 1/r = {(1 / radiusMm).toFixed(2)} mm⁻¹
              </span>
            </div>

            <div
              className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
              role="group"
              aria-label="Capillary tube presets"
            >
              {CAPILLARY_TUBE_PRESETS.map((tube) => {
                const active = Math.abs(radiusMm - tube.radiusMm) < 0.005;
                return (
                  <button
                    key={tube.id}
                    type="button"
                    data-testid={`cap-tube-${tube.radiusMm.toFixed(2)}`}
                    onClick={() => handleSelectRadius(tube.radiusMm)}
                    className={`min-h-[42px] px-2 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                        : 'border-slate-700 bg-[#0b1120] text-slate-200 hover:border-sky-500/50'
                    }`}
                  >
                    <div className="text-[11px] leading-tight">{tube.label}</div>
                    <div
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-slate-950 font-bold' : 'text-sky-300'
                      }`}
                    >
                      {tube.radiusMm.toFixed(2)} mm
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="block space-y-1">
              <span className="sr-only">Capillary tube inner radius r in mm</span>
              <input
                type="range"
                data-testid="cap-radius-slider"
                min={RADIUS_LIMITS_MM.min}
                max={RADIUS_LIMITS_MM.max}
                step={RADIUS_LIMITS_MM.step}
                value={radiusMm}
                onChange={(e) => handleSelectRadius(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
            </label>
          </div>

          {/* Row 2: Water Temperature Control */}
          <div className="space-y-3 pb-4 border-b border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200">
                <Thermometer className="w-4 h-4 text-amber-400" aria-hidden="true" />
                Water Temperature
              </span>
              <span
                data-testid="cap-temp-readout"
                className="text-xs sm:text-sm font-mono font-semibold text-amber-300 tabular-nums"
              >
                {temperatureC}°C · ρ = {densityKgM3.toFixed(1)} kg/m³
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Water temperature presets">
              {TEMPERATURE_PRESETS.map((t) => {
                const active = temperatureC === t;
                return (
                  <button
                    key={t}
                    type="button"
                    data-testid={`cap-temp-${t}`}
                    onClick={() => handleSelectTemperature(t)}
                    className={`min-h-[36px] px-1.5 py-1 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950'
                        : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/50'
                    }`}
                  >
                    {t}°C
                  </button>
                );
              })}
            </div>

            <input
              type="range"
              aria-label="Water temperature in degrees Celsius"
              data-testid="cap-temp-slider"
              min={TEMPERATURE_LIMITS.min}
              max={TEMPERATURE_LIMITS.max}
              step={TEMPERATURE_LIMITS.step}
              value={temperatureC}
              onChange={(e) => handleSelectTemperature(parseInt(e.target.value, 10))}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {hasTempMismatch && (
            <div
              role="alert"
              data-testid="cap-temp-mismatch-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Water temperature ({temperatureC}°C) differs from the readings currently saved in the table ({readings[0].temperatureC}°C). Surface tension depends on temperature — restore {readings[0].temperatureC}°C or clear the table before adding new readings.
              </span>
            </div>
          )}

          {/* Row 3: Travelling Microscope Vertical Vernier Alignment */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Travelling Microscope Vertical Position (R₁ − R₀)
              </span>
              <span
                data-testid="cap-alignment-status"
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                  aligned ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {aligned ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Cross-wire aligned on meniscus
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    {microscopeHeightCm < trueHeightCm
                      ? 'Raise microscope to focus meniscus'
                      : 'Lower microscope to focus meniscus'}
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleMicroscopeStep(-0.1)}
                data-testid="cap-microscope-down"
                className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-2 text-xs font-mono font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-500/50 cursor-pointer whitespace-nowrap"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                0.10 cm
              </button>
              <button
                type="button"
                onClick={() => handleMicroscopeStep(0.1)}
                data-testid="cap-microscope-up"
                className="inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-2 text-xs font-mono font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-500/50 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                0.10 cm
              </button>
              <button
                type="button"
                onClick={handleAlignMicroscope}
                data-testid="cap-align-meniscus"
                className="flex-1 sm:flex-none sm:ml-auto inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border border-sky-500/55 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Align Cross-wire to Meniscus
              </button>
            </div>

            <input
              type="range"
              aria-label="Travelling microscope vertical height h in cm"
              data-testid="cap-microscope-slider"
              min={MICROSCOPE_HEIGHT_LIMITS_CM.min}
              max={MICROSCOPE_HEIGHT_LIMITS_CM.max}
              step={MICROSCOPE_HEIGHT_LIMITS_CM.step}
              value={microscopeHeightCm}
              onChange={(e) => {
                setMicroscopeHeightCm(parseFloat(e.target.value));
                setWarningMsg(null);
              }}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Live Readout Strip (No Answer Leakage — only measurable quantities shown) */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">Tube Radius r</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {radiusMm.toFixed(2)} mm
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                1/r = {(1 / radiusMm).toFixed(2)} mm⁻¹
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Microscope h = R₁ − R₀</div>
              <div
                data-testid="cap-live-height"
                className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${
                  aligned ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {microscopeHeightCm.toFixed(2)} cm
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                R₁ = {(POINTER_REF_CM + microscopeHeightCm).toFixed(2)} cm
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Water Temp / θ</div>
              <div className="text-base font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                {temperatureC}°C
              </div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums whitespace-nowrap">
                θ ≈ {WATER_CONTACT_ANGLE_DEG}° · cos θ=1
              </div>
            </div>
          </div>

          {warningMsg && (
            <div
              role="alert"
              data-testid="cap-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="cap-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {CAPILLARY_TEXTS.addReadingButton} (r = {radiusMm.toFixed(2)} mm, {temperatureC}°C)
          </button>

          <NoiseNotice toleranceText={`±${MICROSCOPE_JITTER_CM.toFixed(3)} cm`} />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {CAPILLARY_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="cap-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">r (mm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">1/r (mm⁻¹)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">R₀ (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">R₁ (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">h (cm)</th>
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
                      — No readings yet. Select a tube radius, focus on the meniscus, and add a reading —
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
                        {r.radiusMm.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-300">
                        {r.invRadiusPerMm.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.pointerReadingCm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.meniscusReadingCm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">
                        {r.heightCm.toFixed(3)}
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

      {/* Section 4: Live Auto-Scaled h vs 1/r Graph */}
      <CapillaryGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={CAPILLARY_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctRadii && (
        <div
          role="alert"
          data-testid="cap-distinct-radii-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Record readings for at least {MIN_READINGS_FOR_RESULT} different capillary tube radii to determine the h vs 1/r slope and final surface tension T.
        </div>
      )}
      <ResultSection
        readingsCount={summary.distinctRadiusCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        items={[
          {
            label: 'Surface Tension T (Slope)',
            value:
              resultUnlocked && summary.slopeTNm !== null
                ? formatSurfaceTensionNm(summary.slopeTNm)
                : '—',
            subValue:
              resultUnlocked && summary.slopeTNm !== null
                ? `(${formatSurfaceTensionMNm(summary.slopeTNm)})`
                : undefined,
            tone: 'amber',
            testId: 'cap-result-t-slope',
          },
          {
            label: 'Graph Slope dh/d(1/r)',
            value:
              resultUnlocked && summary.slopeCmMm !== null
                ? `${summary.slopeCmMm.toFixed(4)} cm·mm`
                : '—',
            subValue:
              resultUnlocked && summary.slopeM2 !== null
                ? `(${summary.slopeM2.toExponential(3)} m²)`
                : undefined,
            tone: 'sky',
            testId: 'cap-result-slope',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.averageTNm !== null
                ? `(Mean: ${formatSurfaceTensionNm(summary.averageTNm)})`
                : undefined,
            tone: 'emerald',
            testId: 'cap-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.slopeTNm !== null ? (
            <p>
              <strong>Discussion:</strong> Standard surface tension of pure water at{' '}
              <span className="font-mono text-slate-100">{summary.temperatureC}°C</span>{' '}
              (ρ = {summary.densityKgM3.toFixed(1)} kg/m³, θ ≈ 0°) is{' '}
              <span className="font-mono text-sky-300">
                T₀ = {formatSurfaceTensionNm(summary.standardTNm)}
              </span>
              . From your h vs 1/r graph slope ({summary.slopeCmMm?.toFixed(4)} cm·mm),
              your measured surface tension is{' '}
              <span className="font-mono text-amber-300">
                T = {formatSurfaceTensionNm(summary.slopeTNm)}
              </span>{' '}
              (error {summary.percentError?.toFixed(2)}%). Small focusing variations in
              the travelling microscope reading account for the residual difference, and
              changing the water temperature clearly shifts T as thermal agitation changes
              cohesive forces.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items) */}
      <PrecautionsSection items={CAPILLARY_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={CAPILLARY_TEXTS.vivaHeading}
        questions={CAPILLARY_VIVA}
      />
    </ExperimentShell>
  );
};
