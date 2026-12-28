import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Crosshair,
  Gauge,
  Plus,
  Power,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { SPECIFIC_RESISTANCE_REPORT, SPECIFIC_RESISTANCE_TEXTS, SPECIFIC_RESISTANCE_VIVA } from '../data/content/specific-resistance';
import {
  BRIDGE_BALANCE_NOISE_CM,
  MIN_READINGS_FOR_SPECIFIC_RESISTANCE,
  RESISTANCE_BOX_OPTIONS_OHM,
  SCREW_GAUGE_LC_MM,
  SCREW_GAUGE_NOISE_MM,
  ScrewGaugeMeasurement,
  SpecificResistanceReading,
  WIRE_LENGTH_OPTIONS_CM,
  WIRE_MATERIALS,
  WIRE_MATERIAL_LIST,
  WireMaterialId,
  clamp,
  computeSpecificResistanceSummary,
  createSpecificResistanceReading,
  evaluateBridgeState,
  formatSci,
  isSpecificResistanceUnlocked,
  makeSpecificResistanceSettingKey,
  measureWireDiameter,
  roundTo,
  validateSpecificResistanceReading,
} from '../utils/specificResistance';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { SpecificResistanceSvg } from '../components/SpecificResistanceSvg';
import { SpecificResistanceGraphSection } from '../components/SpecificResistanceGraphSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import {
  CalculationSection,
  CalculationStep,
} from '../components/CalculationSection';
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

interface SpecificResistancePageProps {
  onBackHome: () => void;
}

const SLUG = 'specific-resistance-wire';

export const SpecificResistancePage: React.FC<SpecificResistancePageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        materialId: 'constantan' as WireMaterialId,
        lengthCm: 40 as number,
        knownSOhm: WIRE_MATERIALS.constantan.defaultResistanceBoxOhm as number,
        jockeyCm: 50.0 as number,
        diameterMeasurement: null as ScrewGaugeMeasurement | null,
      }),
    []
  );

  const [materialId, setMaterialId] = useState<WireMaterialId>(
    initialSettings.materialId
  );
  const [lengthCm, setLengthCm] = useState<number>(initialSettings.lengthCm);
  const [knownSOhm, setKnownSOhm] = useState<number>(initialSettings.knownSOhm);
  const [jockeyCm, setJockeyCm] = useState<number>(initialSettings.jockeyCm);
  // Plug key always starts OPEN for circuit safety, including after reload
  const [keyClosed, setKeyClosed] = useState<boolean>(false);
  const [diameterMeasurement, setDiameterMeasurement] =
    useState<ScrewGaugeMeasurement | null>(initialSettings.diameterMeasurement);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SpecificResistanceReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    materialId,
    lengthCm,
    knownSOhm,
    jockeyCm,
    diameterMeasurement,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const state = useMemo(
    () =>
      evaluateBridgeState(
        materialId,
        lengthCm,
        knownSOhm,
        jockeyCm,
        keyClosed
      ),
    [materialId, lengthCm, knownSOhm, jockeyCm, keyClosed]
  );

  const activeDiameter =
    diameterMeasurement && diameterMeasurement.materialId === materialId
      ? diameterMeasurement
      : null;

  const liveValidation = useMemo(
    () => validateSpecificResistanceReading(state, activeDiameter, readings),
    [state, activeDiameter, readings]
  );

  const summary = useMemo(
    () => computeSpecificResistanceSummary(readings),
    [readings]
  );
  const resultUnlocked = isSpecificResistanceUnlocked(summary);
  const activeSpec = WIRE_MATERIALS[materialId];

  const recordedKeys = useMemo(
    () =>
      new Set(
        readings.map((r) =>
          makeSpecificResistanceSettingKey(r.materialId, r.lengthCm)
        )
      ),
    [readings]
  );

  const handleSelectMaterial = (nextMat: WireMaterialId) => {
    setMaterialId(nextMat);
    setKnownSOhm(WIRE_MATERIALS[nextMat].defaultResistanceBoxOhm);
    setJockeyCm(50.0);
    if (diameterMeasurement?.materialId !== nextMat) {
      setDiameterMeasurement(null);
    }
    setWarningMsg(null);
  };

  const handleMeasureDiameter = () => {
    const measured = measureWireDiameter(materialId);
    setDiameterMeasurement(measured);
    setWarningMsg(null);
  };

  const handleSelectLength = (nextLen: number) => {
    setLengthCm(nextLen);
    setWarningMsg(null);
  };

  const handleSelectKnownS = (nextS: number) => {
    setKnownSOhm(nextS);
    setWarningMsg(null);
  };

  const handleSetJockey = (nextCm: number) => {
    setJockeyCm(roundTo(clamp(nextCm, 1, 99), 1));
    setWarningMsg(null);
  };

  const handleFineTuneNull = () => {
    if (!keyClosed) {
      setWarningMsg(
        'Cannot find null balance while Battery Plug Key K is open. Close the plug key first.'
      );
      return;
    }
    setJockeyCm(roundTo(clamp(state.trueBalanceCm, 1, 99), 1));
    setWarningMsg(null);
  };

  const handleToggleKey = () => {
    setKeyClosed((prev) => !prev);
    setWarningMsg(null);
  };

  const handleResetBridge = () => {
    setLengthCm(40);
    setKnownSOhm(activeSpec.defaultResistanceBoxOhm);
    setJockeyCm(50.0);
    setKeyClosed(true);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validateSpecificResistanceReading(
      state,
      activeDiameter,
      readings
    );
    if (!check.allowed || !activeDiameter) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `sr-${Date.now()}-${seq}`;
    const row = createSpecificResistanceReading(
      id,
      readings.length + 1,
      state,
      activeDiameter
    );
    setReadings((prev) => [...prev, { ...row, index: prev.length + 1 }]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, index: idx + 1 }))
    );
    setWarningMsg(null);
  };

  const handleClearReadings = () => {
    clearReadings();
    nextSeqRef.current = 1;
    setWarningMsg(null);
  };

  // Step-by-step calculation strictly from actual recorded readings
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    const first = readings[0];
    const dMeters = first.diameterMm / 1000;
    const steps: CalculationStep[] = [
      {
        title: `Cross-Sectional Area of ${WIRE_MATERIALS[first.materialId].label} from Screw Gauge`,
        expression: `d = ${first.diameterMm.toFixed(3)} mm = ${dMeters.toExponential(3)} m  ⇒  A = π · d² / 4`,
        result: `A = ${formatSci(first.areaM2, 'm²')}`,
      },
      ...readings.map((r) => ({
        title: `Reading #${r.index} (L = ${r.lengthCm} cm = ${r.lengthM.toFixed(2)} m, S = ${r.knownSOhm} Ω)`,
        expression: `R_${r.index} = S · ℓ / (100 − ℓ) = ${r.knownSOhm} × ${r.balanceCm.toFixed(1)} / ${r.complementaryCm.toFixed(1)}`,
        result: `R_${r.index} = ${r.resistanceOhm.toFixed(3)} Ω`,
      })),
    ];

    if (
      !resultUnlocked ||
      summary.slopeRPerM === null ||
      summary.rhoFromSlopeOhmM === null ||
      summary.meanAreaM2 === null
    ) {
      steps.push({
        title: 'Graph Slope m = ΔR/ΔL, Resistivity ρ & Error — Pending',
        expression: `Record at least ${MIN_READINGS_FOR_SPECIFIC_RESISTANCE} distinct wire lengths L for the same wire material (current: ${summary.distinctCount}/${MIN_READINGS_FOR_SPECIFIC_RESISTANCE}) to unlock R vs L slope, specific resistance ρ = m · A, and percentage error.`,
        result: 'Locked',
      });
      return steps;
    }

    const sumLR = readings.reduce((a, r) => a + r.lengthM * r.resistanceOhm, 0);
    const sumL2 = readings.reduce((a, r) => a + r.lengthM * r.lengthM, 0);
    steps.push({
      title: `Slope of R vs L Straight Line through Origin (${summary.distinctCount} distinct lengths)`,
      expression: `m = Σ(L · R) / Σ(L²) = ${sumLR.toFixed(4)} / ${sumL2.toFixed(4)}`,
      result: `m = ${summary.slopeRPerM.toFixed(3)} Ω/m`,
    });

    steps.push({
      title: 'Specific Resistance (Resistivity) from Slope',
      expression: `ρ = m · A = ${summary.slopeRPerM.toFixed(3)} Ω/m × ${formatSci(summary.meanAreaM2, 'm²')}`,
      result: `ρ = ${formatSci(summary.rhoFromSlopeOhmM, 'Ω·m')}`,
    });

    if (
      summary.standardRhoOhmM !== null &&
      summary.percentErrorSlope !== null
    ) {
      steps.push({
        title: `Percentage Error vs Standard ${WIRE_MATERIALS[first.materialId].shortLabel} Resistivity`,
        expression: `Error = |${formatSci(summary.rhoFromSlopeOhmM, '')} − ${formatSci(summary.standardRhoOhmM, '')}| / ${formatSci(summary.standardRhoOhmM, '')} × 100%`,
        result: `${summary.percentErrorSlope.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.slopeRPerM === null ||
      summary.rhoFromSlopeOhmM === null ||
      summary.meanAreaM2 === null
    ) {
      return [];
    }
    const lines = [
      `Cross-Sectional Area (A = πd² / 4): ${formatSci(summary.meanAreaM2, 'm²')} (mean d = ${summary.meanDiameterMm?.toFixed(3)} mm)`,
      `R vs L Graph Slope through Origin (m = ΔR / ΔL): ${summary.slopeRPerM.toFixed(3)} Ω/m${
        summary.rSquared !== null
          ? `  (Linearity R² = ${summary.rSquared.toFixed(4)})`
          : ''
      }`,
      `Specific Resistance from Slope (ρ = m · A): ${formatSci(summary.rhoFromSlopeOhmM, 'Ω·m')}`,
    ];
    if (
      summary.standardRhoOhmM !== null &&
      summary.percentErrorSlope !== null
    ) {
      lines.push(
        `Standard ρ₀ = ${formatSci(summary.standardRhoOhmM, 'Ω·m')}  ·  Percentage Error = ${summary.percentErrorSlope.toFixed(2)}%`
      );
    }
    return lines;
  }, [resultUnlocked, summary]);

  // Direct PDF report graph series
  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Resistance Points (L, R)',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({ x: r.lengthM, y: r.resistanceOhm })),
      },
    ];
    if (resultUnlocked && summary.slopeRPerM !== null && readings.length > 0) {
      const maxL = Math.max(...readings.map((r) => r.lengthM)) * 1.1;
      series.push({
        name: `Best-Fit Line through Origin (m = ${summary.slopeRPerM.toFixed(3)} Ω/m)`,
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: 0 },
          { x: roundTo(maxL, 3), y: roundTo(summary.slopeRPerM * maxL, 3) },
        ],
      });
    }
    return series;
  }, [readings, resultUnlocked, summary.slopeRPerM]);

  const unlockedSpec = summary.materialId
    ? WIRE_MATERIALS[summary.materialId]
    : null;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={SPECIFIC_RESISTANCE_TEXTS.title}
      subtitle={SPECIFIC_RESISTANCE_TEXTS.subtitle}
      printButtonLabel={SPECIFIC_RESISTANCE_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="A = πd² / 4   ·   R = S·ℓ / (100 − ℓ)   ·   ρ = (ΔR / ΔL)·A"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="sr-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{SPECIFIC_RESISTANCE_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SPECIFIC_RESISTANCE_TEXTS.title}
          subtitle={SPECIFIC_RESISTANCE_TEXTS.subtitle}
          tableHeading={SPECIFIC_RESISTANCE_TEXTS.tableHeading}
          content={SPECIFIC_RESISTANCE_REPORT}
          columns={[
            '#',
            'Wire',
            'L (m)',
            'd (mm)',
            'S (Ω)',
            'ℓ (cm)',
            '100−ℓ (cm)',
            'R (Ω)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            WIRE_MATERIALS[r.materialId].shortLabel,
            r.lengthM.toFixed(2),
            r.diameterMm.toFixed(3),
            r.knownSOhm.toFixed(1),
            r.balanceCm.toFixed(1),
            r.complementaryCm.toFixed(1),
            r.resistanceOhm.toFixed(3),
          ])}
          graph={{
            title: 'Specific Resistance Graph: Wire Resistance R (Ω) vs Length L (m)',
            xLabel: 'Wire Length L (m)',
            yLabel: 'Wire Resistance R (Ω)',
            xDomain: [
              0,
              Math.max(1.4, ...readings.map((r) => roundTo(r.lengthM * 1.15, 2))),
            ],
            yDomain: [
              0,
              Math.max(
                1.0,
                ...readings.map((r) => roundTo(r.resistanceOhm * 1.2, 2))
              ),
            ],
            emptyNote:
              'Measure wire diameter with the screw gauge and record at least 3 distinct lengths L on the Meter Bridge to plot R vs L and calculate specific resistance ρ = m · A.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Specific Resistance ρ (from Slope)',
              value:
                resultUnlocked && summary.rhoFromSlopeOhmM !== null
                  ? formatSci(summary.rhoFromSlopeOhmM, 'Ω·m')
                  : '—',
            },
            {
              label: 'Graph Slope (m = ΔR / ΔL)',
              value:
                resultUnlocked && summary.slopeRPerM !== null
                  ? `${summary.slopeRPerM.toFixed(3)} Ω/m`
                  : '—',
            },
            {
              label: unlockedSpec
                ? `Standard ρ₀ (${unlockedSpec.shortLabel})`
                : 'Standard ρ₀',
              value:
                resultUnlocked && summary.standardRhoOhmM !== null
                  ? formatSci(summary.standardRhoOhmM, 'Ω·m')
                  : '—',
            },
            {
              label: 'Percentage Error',
              value:
                resultUnlocked && summary.percentErrorSlope !== null
                  ? `${summary.percentErrorSlope.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span
                className={
                  state.isBalanced ? 'text-emerald-300 font-semibold' : 'text-sky-300'
                }
              >
                G {state.galvanometerDiv > 0 ? '+' : ''}
                {state.galvanometerDiv.toFixed(1)}
              </span>
              <span className="text-amber-300">ℓ {state.jockeyCm.toFixed(1)}cm</span>
            </div>
            <input
              type="range"
              aria-label="Meter bridge jockey position in cm"
              min={1}
              max={99}
              step={0.1}
              value={jockeyCm}
              onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFineTuneNull}
              data-testid="sr-mobile-null"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Null</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="sr-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SPECIFIC_RESISTANCE_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {SPECIFIC_RESISTANCE_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            100 cm Bridge Wire · Left Gap: {activeSpec.shortLabel} ({lengthCm} cm) · Right Gap: S = {knownSOhm} Ω
          </span>
        </div>

        <SpecificResistanceSvg
          state={state}
          diameterMeasurement={activeDiameter}
        />
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetBridge}
            data-testid="sr-reset-bridge"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bridge
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Live Galvanometer, Jockey & Plug Key Readouts (NEVER leaks R_true or ρ₀) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Compass className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Galvanometer Deflection (G)</span>
              </div>
              <div
                data-testid="sr-live-galv"
                className={`mt-1 text-xl font-mono font-bold tabular-nums ${
                  !keyClosed
                    ? 'text-slate-400'
                    : state.isBalanced
                    ? 'text-emerald-300'
                    : 'text-sky-300'
                }`}
              >
                {state.galvanometerDiv > 0 ? '+' : ''}
                {state.galvanometerDiv.toFixed(1)} div
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {!keyClosed
                  ? 'Plug key is open (no bridge current)'
                  : state.isBalanced
                  ? 'Null point reached — ready to record'
                  : state.jockeyCm < state.trueBalanceCm
                  ? 'Slide jockey right (higher cm) toward 0'
                  : 'Slide jockey left (lower cm) toward 0'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Ruler className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Bridge Balance Position (ℓ)</span>
              </div>
              <div
                data-testid="sr-live-jockey"
                className="mt-1 text-xl font-mono font-bold text-amber-300 tabular-nums"
              >
                ℓ = {state.jockeyCm.toFixed(1)} cm
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                100 − ℓ = {(100 - state.jockeyCm).toFixed(1)} cm · S = {knownSOhm} Ω
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Battery Plug Key (K)</span>
                <span
                  data-testid="sr-key-status"
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded ${
                    keyClosed
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  }`}
                >
                  {keyClosed ? 'CLOSED' : 'OPEN'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleKey}
                data-testid="sr-toggle-key"
                className={`mt-2 w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  keyClosed
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                }`}
              >
                <Power className="w-4 h-4" aria-hidden="true" />
                {keyClosed ? 'Open Plug Key (OFF)' : 'Close Plug Key (ON)'}
              </button>
            </div>
          </div>

          {/* Step A: Wire Material Selector (NEVER leaks ρ₀!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-200">
                1. Select Test Wire Material
              </span>
              <span className="text-xs text-slate-400">
                Measure diameter d and resistance R across 3+ lengths to find ρ
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {WIRE_MATERIAL_LIST.map((spec) => {
                const active = spec.id === materialId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSelectMaterial(spec.id)}
                    data-testid={`sr-material-${spec.id}`}
                    aria-pressed={active}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-700/90 bg-[#0b1120] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{spec.label}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-500 shrink-0"
                        style={{ backgroundColor: spec.wireHex }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {spec.gaugeNote}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step B: Micrometer Screw Gauge Diameter Measurement */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200">
                  <Gauge className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>2. Measure Wire Diameter with Micrometer Screw Gauge (LC = {SCREW_GAUGE_LC_MM} mm)</span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Averages 3 perpendicular screw gauge readings to compute cross-sectional area A = πd² / 4.
                </p>
              </div>
              <button
                type="button"
                onClick={handleMeasureDiameter}
                data-testid="sr-measure-diameter"
                className={`sm:shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                  activeDiameter
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                }`}
              >
                <Gauge className="w-4 h-4" aria-hidden="true" />
                {activeDiameter
                  ? 'Re-measure Diameter (Screw Gauge)'
                  : 'Measure Wire Diameter (Screw Gauge)'}
              </button>
            </div>

            {activeDiameter ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs font-mono">
                <div className="rounded-md border border-slate-800 bg-[#111827] px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    3 Perpendicular Readings
                  </div>
                  <div className="text-slate-200 mt-0.5 tabular-nums">
                    {activeDiameter.readingsMm.map((v) => v.toFixed(2)).join(' , ')} mm
                  </div>
                </div>
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    Mean Diameter (d)
                  </div>
                  <div
                    data-testid="sr-measured-diameter"
                    className="text-emerald-300 font-semibold mt-0.5 tabular-nums"
                  >
                    d = {activeDiameter.meanDiameterMm.toFixed(3)} mm
                  </div>
                </div>
                <div className="rounded-md border border-sky-500/30 bg-sky-500/5 px-3 py-2">
                  <div className="text-slate-400 font-sans text-[11px]">
                    Cross-Sectional Area (A = πd² / 4)
                  </div>
                  <div
                    data-testid="sr-measured-area"
                    className="text-sky-300 font-semibold mt-0.5 tabular-nums"
                  >
                    {formatSci(activeDiameter.areaM2, 'm²')}
                  </div>
                </div>
              </div>
            ) : (
              <div
                data-testid="sr-diameter-missing-note"
                className="text-xs text-amber-300/90 flex items-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  Measure {activeSpec.shortLabel} diameter d with the Screw Gauge before recording Meter Bridge readings.
                </span>
              </div>
            )}
          </div>

          {/* Step C: Wire Length L & Known Resistance Box S */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-200">
                  3. Active Wire Length (L)
                </span>
                <span className="text-xs font-mono text-amber-300">
                  L = {lengthCm} cm ({(lengthCm / 100).toFixed(2)} m)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WIRE_LENGTH_OPTIONS_CM.map((len) => {
                  const active = len === lengthCm;
                  const alreadySaved = recordedKeys.has(
                    makeSpecificResistanceSettingKey(materialId, len)
                  );
                  return (
                    <button
                      key={len}
                      type="button"
                      onClick={() => handleSelectLength(len)}
                      data-testid={`sr-len-${len}`}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                          : alreadySaved
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      <span>{len} cm</span>
                      {alreadySaved && (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-200">
                  4. Known Resistance Box (S)
                </span>
                <span className="text-xs font-mono text-sky-300">
                  S = {knownSOhm} Ω
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RESISTANCE_BOX_OPTIONS_OHM.map((sVal) => {
                  const active = Math.abs(knownSOhm - sVal) < 1e-6;
                  return (
                    <button
                      key={sVal}
                      type="button"
                      onClick={() => handleSelectKnownS(sVal)}
                      data-testid={`sr-s-${sVal}`}
                      aria-pressed={active}
                      className={`min-h-[38px] px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-sky-500/40'
                      }`}
                    >
                      {sVal} Ω
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step D: Sliding Jockey Control */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sr-jockey-slider"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-200"
              >
                <SlidersHorizontal className="w-4 h-4 text-amber-400" aria-hidden="true" />
                <span>5. Slide Jockey along 100 cm Bridge Wire to Find Null Point (G = 0)</span>
              </label>
              <span
                data-testid="sr-jockey-readout"
                className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
              >
                ℓ = {jockeyCm.toFixed(1)} cm
              </span>
            </div>

            <input
              id="sr-jockey-slider"
              data-testid="sr-jockey-slider"
              type="range"
              min={1}
              max={99}
              step={0.1}
              value={jockeyCm}
              onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[-1.0, -0.1, 0.1, 1.0].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => handleSetJockey(jockeyCm + delta)}
                    className="min-h-[34px] px-2.5 py-1 text-xs font-mono rounded-md border border-slate-700 bg-[#0b1120] text-slate-200 hover:border-amber-500/40 cursor-pointer tabular-nums"
                  >
                    {delta > 0 ? `+${delta.toFixed(1)}` : delta.toFixed(1)} cm
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleFineTuneNull}
                data-testid="sr-find-null"
                aria-disabled={!keyClosed}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  keyClosed
                    ? 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Fine-Tune to Null (G = 0)
              </button>
            </div>
          </div>

          {/* End-error zone notice when jockey is outside 15–85 cm */}
          {state.inEndErrorZone && (
            <div
              role="status"
              data-testid="sr-end-error-notice"
              className="flex items-start gap-2.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs text-sky-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>End-error tip:</strong> The balance position is close to the wire end ({state.jockeyCm.toFixed(1)} cm). Adjusting known resistance S so the null point falls near 20–80 cm gives better accuracy.
              </span>
            </div>
          )}

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="sr-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {SPECIFIC_RESISTANCE_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !/duplicate|already recorded/i.test(liveValidation.warning) && (
                <span
                  data-testid="sr-add-disabled-reason"
                  className="text-xs text-amber-300/90 leading-snug"
                >
                  {liveValidation.warning}
                </span>
              )}
          </div>

          {/* Explicit Click Alert */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="sr-warning"
              className="flex items-start gap-2.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{warningMsg}</span>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {SPECIFIC_RESISTANCE_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct lengths: {summary.distinctCount}/{MIN_READINGS_FOR_SPECIFIC_RESISTANCE} min
            </span>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse"
              data-testid="sr-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Wire</th>
                  <th className="py-2.5 px-3">L (m)</th>
                  <th className="py-2.5 px-3">d (mm)</th>
                  <th className="py-2.5 px-3">S (Ω)</th>
                  <th className="py-2.5 px-3">ℓ (cm)</th>
                  <th className="py-2.5 px-3">100−ℓ (cm)</th>
                  <th className="py-2.5 px-3">R = Sℓ/(100−ℓ) (Ω)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No readings recorded yet. Measure the wire diameter with the Screw Gauge, find the null point (G = 0) on the Meter Bridge, and click &quot;Add Reading&quot; for at least {MIN_READINGS_FOR_SPECIFIC_RESISTANCE} distinct wire lengths.
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 px-3 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-3 font-sans text-slate-200">
                        {WIRE_MATERIALS[r.materialId].shortLabel}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.lengthM.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300">
                        {r.diameterMm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.knownSOhm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300">
                        {r.balanceCm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {r.complementaryCm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.resistanceOhm.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <LocalSaveNote />
          <NoiseNotice
            toleranceText={`±${BRIDGE_BALANCE_NOISE_CM.toFixed(2)} cm bridge balance scatter, ±${SCREW_GAUGE_NOISE_MM.toFixed(3)} mm micrometer reading scatter`}
          />
        </div>
      </section>

      {/* Section 4: Live R vs L Graph */}
      <SpecificResistanceGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={SPECIFIC_RESISTANCE_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 3 distinct wire lengths */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_READINGS_FOR_SPECIFIC_RESISTANCE}
        locked={!resultUnlocked}
        requirementLabel="distinct wire lengths"
        items={[
          {
            label: 'Specific Resistance ρ (from Slope)',
            value:
              resultUnlocked && summary.rhoFromSlopeOhmM !== null
                ? formatSci(summary.rhoFromSlopeOhmM, 'Ω·m')
                : '—',
            subValue:
              resultUnlocked && summary.slopeRPerM !== null
                ? `(Slope m = ${summary.slopeRPerM.toFixed(3)} Ω/m)`
                : undefined,
            tone: 'amber',
            testId: 'sr-result-rho',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentErrorSlope !== null
                ? `${summary.percentErrorSlope.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.standardRhoOhmM !== null && unlockedSpec
                ? `(Standard ${unlockedSpec.shortLabel} ρ₀ = ${formatSci(summary.standardRhoOhmM, 'Ω·m')})`
                : undefined,
            tone: 'emerald',
            testId: 'sr-result-error',
          },
          {
            label: 'Distinct Lengths',
            value: `${summary.distinctCount}/${MIN_READINGS_FOR_SPECIFIC_RESISTANCE}`,
            tone: 'slate',
            testId: 'sr-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          unlockedSpec &&
          summary.slopeRPerM !== null &&
          summary.rhoFromSlopeOhmM !== null &&
          summary.meanAreaM2 !== null &&
          summary.standardRhoOhmM !== null &&
          summary.percentErrorSlope !== null ? (
            <p>
              <strong>Verification Summary:</strong> For {unlockedSpec.label}, measured resistance R increases linearly with wire length L through the origin
              {summary.rSquared !== null ? ` (R² = ${summary.rSquared.toFixed(4)})` : ''}, yielding slope m = ΔR / ΔL = {summary.slopeRPerM.toFixed(3)} Ω/m. Multiplying by the micrometer-measured cross-sectional area A = {formatSci(summary.meanAreaM2, 'm²')} gives specific resistance ρ = m · A = {formatSci(summary.rhoFromSlopeOhmM, 'Ω·m')}, agreeing with the standard value ρ₀ = {formatSci(summary.standardRhoOhmM, 'Ω·m')} within {summary.percentErrorSlope.toFixed(2)}% error.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SPECIFIC_RESISTANCE_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={SPECIFIC_RESISTANCE_TEXTS.vivaHeading}
        questions={SPECIFIC_RESISTANCE_VIVA}
      />
    </ExperimentShell>
  );
};
