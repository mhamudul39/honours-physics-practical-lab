import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  HelpCircle,
  Plus,
  RotateCcw,
  Thermometer,
  Trash2,
} from 'lucide-react';
import {
  PLATINUM_THERMOMETER_REPORT,
  PLATINUM_THERMOMETER_TEXTS,
  PLATINUM_THERMOMETER_VIVA,
} from '../data/experimentsContent';
import {
  BRIDGE_WIRE_LENGTH_CM,
  BRIDGE_WIRE_MID_CM,
  BRIDGE_WIRE_RHO_OHM_PER_CM,
  BathMode,
  KNOWN_BATH_PRESETS,
  KNOWN_BATH_TEMP_LIMITS,
  PlatinumReading,
  RESISTANCE_BOX_LIMITS,
  RESISTANCE_BOX_PRESETS,
  RESISTANCE_JITTER_OHM,
  calculateNullJockeyPos,
  calculatePlatinumTempFromFixedPoints,
  clamp,
  computePlatinumSummary,
  createPlatinumReading,
  evaluateBridgeState,
  formatAlpha,
  formatBathLabel,
  formatResistance,
  getRecommendedBoxResistance,
  roundTo,
  validatePlatinumReading,
} from '../utils/platinumThermometer';
import { ExperimentShell } from '../components/ExperimentShell';
import { PlatinumThermometerSvg } from '../components/PlatinumThermometerSvg';
import { PlatinumThermometerGraphSection } from '../components/PlatinumThermometerGraphSection';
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

interface PlatinumThermometerPageProps {
  onBackHome: () => void;
}

const SLUG = 'platinum-resistance-thermometer';

export const PlatinumThermometerPage: React.FC<PlatinumThermometerPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        bathMode: 'known' as BathMode,
        knownTempC: KNOWN_BATH_TEMP_LIMITS.default,
        boxResistanceOhm: RESISTANCE_BOX_LIMITS.default,
        jockeyPosCm: 64.0,
      }),
    []
  );

  const [bathMode, setBathMode] = useState<BathMode>(initialSettings.bathMode);
  const [knownTempC, setKnownTempC] = useState<number>(initialSettings.knownTempC);
  const [boxResistanceOhm, setBoxResistanceOhm] = useState<number>(
    initialSettings.boxResistanceOhm
  );
  const [jockeyPosCm, setJockeyPosCm] = useState<number>(initialSettings.jockeyPosCm);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<PlatinumReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    bathMode,
    knownTempC,
    boxResistanceOhm,
    jockeyPosCm,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const bridge = useMemo(
    () => evaluateBridgeState(bathMode, knownTempC, boxResistanceOhm, jockeyPosCm),
    [bathMode, knownTempC, boxResistanceOhm, jockeyPosCm]
  );

  const summary = useMemo(() => computePlatinumSummary(readings), [readings]);

  const distinctBathCount =
    summary.distinctKnownTempCount + (summary.unknownReadingsCount > 0 ? 1 : 0);
  const hasEnoughDistinctKnown = summary.distinctKnownTempCount >= 2;
  const resultUnlocked =
    hasEnoughReadings(distinctBathCount) && hasEnoughDistinctKnown;

  // Select bath temperature — intentionally keep jockey off-null if switching bath so student balances bridge
  const handleSelectKnownBath = (tempC: number) => {
    setBathMode('known');
    setKnownTempC(tempC);
    setWarningMsg(null);
  };

  const handleSelectUnknownBath = () => {
    setBathMode('unknown');
    setWarningMsg(null);
  };

  const handleSelectBoxResistance = (ohm: number) => {
    setBoxResistanceOhm(ohm);
    setWarningMsg(null);
  };

  const handleSetJockey = (nextPos: number) => {
    setJockeyPosCm(roundTo(clamp(nextPos, 0, BRIDGE_WIRE_LENGTH_CM), 2));
    setWarningMsg(null);
  };

  const handleNudgeJockey = (deltaCm: number) => {
    handleSetJockey(jockeyPosCm + deltaCm);
  };

  const handleFindNull = () => {
    let targetBox = boxResistanceOhm;
    let targetNull = bridge.exactNullPosCm;
    if (targetNull < 20 || targetNull > 80) {
      targetBox = getRecommendedBoxResistance(bridge.trueResistanceOhm);
      targetNull = calculateNullJockeyPos(bridge.trueResistanceOhm, targetBox);
      setBoxResistanceOhm(targetBox);
    }
    setJockeyPosCm(roundTo(clamp(targetNull, 0, BRIDGE_WIRE_LENGTH_CM), 2));
    setWarningMsg(null);
  };

  const handleResetBridge = () => {
    setBoxResistanceOhm(RESISTANCE_BOX_LIMITS.default);
    setJockeyPosCm(64.0);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validatePlatinumReading(bathMode, knownTempC, bridge, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(check.warning);

    const seq = nextSeqRef.current++;
    const id = `prt-${Date.now()}-${seq}`;
    const nextReading = createPlatinumReading(
      id,
      readings.length + 1,
      bathMode,
      knownTempC,
      boxResistanceOhm,
      jockeyPosCm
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
    const steps: CalculationStep[] = [];

    readings.forEach((r) => {
      const shift = r.jockeyPosCm - BRIDGE_WIRE_MID_CM;
      const signStr = shift >= 0 ? '+' : '−';
      steps.push({
        title: `Reading #${r.index} — ${r.bathLabel}`,
        expression: `Rₜ = R_box + 2ρ(l − 50) = ${r.boxResistanceOhm.toFixed(1)} + 2(${BRIDGE_WIRE_RHO_OHM_PER_CM.toFixed(2)})(${signStr}${Math.abs(shift).toFixed(2)})`,
        result: `R_${r.index} = ${formatResistance(r.measuredResistanceOhm)}`,
      });
    });

    if (resultUnlocked && summary.slopeOhmPerC !== null && summary.interceptR0 !== null) {
      steps.push({
        title: `Straight-Line Fit of R vs t (${summary.knownReadingsCount} known-bath readings across ${summary.distinctKnownTempCount} temperatures)`,
        expression: `R(t) = R₀_fit + m·t  ⇒  slope m = dR/dt = ${summary.slopeOhmPerC.toFixed(5)} Ω/°C,  intercept R₀_fit = ${summary.interceptR0.toFixed(3)} Ω`,
        result: `m = ${summary.slopeOhmPerC.toFixed(5)} Ω/°C`,
      });
    }

    if (
      resultUnlocked &&
      summary.alphaPerC !== null &&
      summary.effectiveR0 !== null &&
      summary.slopeOhmPerC !== null
    ) {
      const r0Label = summary.measuredR0 !== null ? 'R₀ (measured at 0°C)' : 'R₀ (graph intercept)';
      steps.push({
        title: `Temperature Coefficient of Resistance α (using graph slope & ${r0Label})`,
        expression: `α = slope / R₀ = ${summary.slopeOhmPerC.toFixed(5)} / ${summary.effectiveR0.toFixed(3)}`,
        result: `α = ${formatAlpha(summary.alphaPerC)}`,
      });
    }

    if (resultUnlocked && summary.measuredUnknownR !== null && summary.unknownTempC !== null) {
      if (summary.usedDirectFixedPoints && summary.measuredR0 !== null && summary.measuredR100 !== null) {
        steps.push({
          title: 'Unknown Bath Temperature (from Ice Point R₀ and Steam Point R₁₀₀)',
          expression: `t = 100 × (Rₜ − R₀) / (R₁₀₀ − R₀) = 100 × (${summary.measuredUnknownR.toFixed(3)} − ${summary.measuredR0.toFixed(3)}) / (${summary.measuredR100.toFixed(3)} − ${summary.measuredR0.toFixed(3)})`,
          result: `t = ${summary.unknownTempC.toFixed(2)}°C`,
        });
      } else if (summary.slopeOhmPerC !== null && summary.interceptR0 !== null) {
        steps.push({
          title: 'Unknown Bath Temperature (from R vs t Calibration Line)',
          expression: `t = (Rₜ − R₀_fit) / slope = (${summary.measuredUnknownR.toFixed(3)} − ${summary.interceptR0.toFixed(3)}) / ${summary.slopeOhmPerC.toFixed(5)}`,
          result: `t = ${summary.unknownTempC.toFixed(2)}°C`,
        });
      }
    } else if (resultUnlocked && summary.measuredR0 !== null && summary.measuredR100 !== null) {
      // Demonstrate platinum scale check on an intermediate known bath reading if present
      const mid = readings.find(
        (r) => r.bathMode === 'known' && r.knownTempC !== null && r.knownTempC > 5 && r.knownTempC < 95
      );
      if (mid && mid.knownTempC !== null) {
        const tp = calculatePlatinumTempFromFixedPoints(
          mid.measuredResistanceOhm,
          summary.measuredR0,
          summary.measuredR100
        );
        if (tp !== null) {
          steps.push({
            title: `Platinum Scale Check for ${mid.bathLabel}`,
            expression: `t_p = 100 × (Rₜ − R₀) / (R₁₀₀ − R₀) = 100 × (${mid.measuredResistanceOhm.toFixed(3)} − ${summary.measuredR0.toFixed(3)}) / (${summary.measuredR100.toFixed(3)} − ${summary.measuredR0.toFixed(3)})`,
            result: `t_p = ${tp.toFixed(2)}°C (bath = ${mid.knownTempC.toFixed(1)}°C)`,
          });
        }
      }
    }

    if (
      resultUnlocked &&
      summary.alphaPerC !== null &&
      summary.percentErrorAlpha !== null
    ) {
      steps.push({
        title: `Percentage Error (Standard Pure Platinum: α₀ = ${summary.standardAlpha} °C⁻¹)`,
        expression: `% Error = |${summary.alphaPerC.toFixed(5)} − ${summary.standardAlpha}| / ${summary.standardAlpha} × 100`,
        result: `${summary.percentErrorAlpha.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings, summary, resultUnlocked]);

  const calculationSummary = useMemo(() => {
    if (!resultUnlocked) return [];
    const lines: string[] = [];
    if (summary.slopeOhmPerC !== null && summary.alphaPerC !== null) {
      lines.push(
        `Graph slope dR/dt = ${summary.slopeOhmPerC.toFixed(5)} Ω/°C  ·  Temperature coefficient α = ${formatAlpha(summary.alphaPerC)}`
      );
    }
    if (summary.unknownTempC !== null && summary.measuredUnknownR !== null) {
      lines.push(
        `Unknown bath resistance Rₜ = ${formatResistance(summary.measuredUnknownR)}  ⇒  Unknown temperature t = ${summary.unknownTempC.toFixed(2)}°C`
      );
    }
    if (summary.percentErrorAlpha !== null) {
      lines.push(
        `Standard platinum α₀ = ${summary.standardAlpha} °C⁻¹  ·  Percentage Error = ${summary.percentErrorAlpha.toFixed(2)}%`
      );
    }
    return lines;
  }, [summary, resultUnlocked]);

  const printGraphSeries = useMemo(() => {
    const series: Array<{
      name: string;
      kind: 'line' | 'scatter';
      color: string;
      points: Array<{ x: number; y: number }>;
    }> = [];

    const known = readings.filter(
      (r): r is PlatinumReading & { knownTempC: number } =>
        r.bathMode === 'known' && r.knownTempC !== null
    );

    if (known.length > 0) {
      series.push({
        name: 'Measured Known Baths (t, R)',
        kind: 'scatter',
        color: '#0f172a',
        points: known.map((r) => ({ x: r.knownTempC, y: r.measuredResistanceOhm })),
      });
    }

    if (resultUnlocked && summary.slopeOhmPerC !== null && summary.interceptR0 !== null) {
      const maxT = Math.max(
        100,
        ...known.map((r) => r.knownTempC),
        summary.unknownTempC ?? 0
      );
      series.push({
        name: `Best-Fit Line (slope = ${summary.slopeOhmPerC.toFixed(5)} Ω/°C)`,
        kind: 'line',
        color: '#b45309',
        points: [
          { x: 0, y: roundTo(summary.interceptR0, 3) },
          { x: maxT, y: roundTo(summary.interceptR0 + summary.slopeOhmPerC * maxT, 3) },
        ],
      });
    }

    if (resultUnlocked && summary.unknownTempC !== null && summary.measuredUnknownR !== null) {
      series.push({
        name: `Unknown Bath (t = ${summary.unknownTempC.toFixed(1)}°C)`,
        kind: 'scatter',
        color: '#059669',
        points: [{ x: roundTo(summary.unknownTempC, 2), y: summary.measuredUnknownR }],
      });
    }

    return series;
  }, [readings, resultUnlocked, summary]);

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={PLATINUM_THERMOMETER_TEXTS.title}
      subtitle={PLATINUM_THERMOMETER_TEXTS.subtitle}
      printButtonLabel={PLATINUM_THERMOMETER_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Rₜ = R_box + 2ρ(l − 50)  ·  t = 100(Rₜ − R₀)/(R₁₀₀ − R₀)  ·  α = slope / R₀"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="prt-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{PLATINUM_THERMOMETER_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={PLATINUM_THERMOMETER_TEXTS.title}
          subtitle={PLATINUM_THERMOMETER_TEXTS.subtitle}
          tableHeading={PLATINUM_THERMOMETER_TEXTS.tableHeading}
          content={PLATINUM_THERMOMETER_REPORT}
          columns={[
            '#',
            'Bath',
            't (°C)',
            'R_box (Ω)',
            'Jockey l (cm)',
            'l − 50 (cm)',
            'Rₜ (Ω)',
          ]}
          rows={readings.map((r) => {
            const shift = r.jockeyPosCm - BRIDGE_WIRE_MID_CM;
            return [
              r.index,
              r.bathLabel,
              r.knownTempC !== null ? r.knownTempC.toFixed(1) : 'Unknown',
              r.boxResistanceOhm.toFixed(1),
              r.jockeyPosCm.toFixed(2),
              `${shift >= 0 ? '+' : ''}${shift.toFixed(2)}`,
              r.measuredResistanceOhm.toFixed(3),
            ];
          })}
          graph={{
            title: 'Platinum Coil Resistance (R) vs Bath Temperature (t)',
            xLabel: 'Bath Temperature t (°C)',
            yLabel: 'Platinum Resistance R (Ω)',
            emptyNote:
              'Balance the Callendar–Griffiths bridge at known bath temperatures (e.g., 0°C, 50°C, 100°C) to plot the R vs t straight-line graph here.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Temperature Coefficient α',
              value:
                resultUnlocked && summary.alphaPerC !== null
                  ? formatAlpha(summary.alphaPerC)
                  : '—',
            },
            {
              label: 'Graph Slope (dR/dt)',
              value:
                resultUnlocked && summary.slopeOhmPerC !== null
                  ? `${summary.slopeOhmPerC.toFixed(5)} Ω/°C`
                  : '—',
            },
            {
              label: 'Unknown Bath Temperature t',
              value:
                resultUnlocked && summary.unknownTempC !== null
                  ? `${summary.unknownTempC.toFixed(2)}°C`
                  : '—',
            },
            {
              label: 'Percentage Error (α)',
              value:
                resultUnlocked && summary.percentErrorAlpha !== null
                  ? `${summary.percentErrorAlpha.toFixed(2)}%`
                  : '—',
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-slate-200">{jockeyPosCm.toFixed(1)}cm</span>
              <span className={bridge.isBalanced ? 'text-emerald-300' : 'text-amber-300'}>
                {bridge.isBalanced ? 'Null' : `${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(1)}`}
              </span>
            </div>
            <input
              type="range"
              aria-label="Bridge jockey position in centimetres"
              min={0}
              max={BRIDGE_WIRE_LENGTH_CM}
              step={0.05}
              value={jockeyPosCm}
              onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFindNull}
              data-testid="prt-mobile-null"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-emerald-500/50 bg-emerald-500/15 text-emerald-200 active:bg-emerald-500/25 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Null</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="prt-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{PLATINUM_THERMOMETER_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {PLATINUM_THERMOMETER_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              Bath:{' '}
              <strong className={bathMode === 'unknown' ? 'text-indigo-300' : 'text-sky-300'}>
                {bathMode === 'unknown'
                  ? 'Unknown (?°C)'
                  : formatBathLabel(bathMode, knownTempC)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              R_box: <strong className="text-amber-300">{boxResistanceOhm.toFixed(1)} Ω</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              l: <strong className="text-slate-200">{jockeyPosCm.toFixed(2)} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className={bridge.isBalanced ? 'text-emerald-300 font-semibold' : 'text-amber-300'}>
              {bridge.isBalanced
                ? 'Balanced (Null)'
                : `G = ${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(2)} div`}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <PlatinumThermometerSvg
              bathMode={bathMode}
              knownTempC={knownTempC}
              boxResistanceOhm={boxResistanceOhm}
              jockeyPosCm={jockeyPosCm}
              bridge={bridge}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5 space-y-5">
          {/* Step A: Bath Temperature Selection */}
          <div className="space-y-3 pb-4 border-b border-slate-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="prt-bath-slider"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200"
              >
                <Thermometer className="w-4 h-4 text-sky-400" aria-hidden="true" />
                Select Bath Temperature
              </label>
              <span
                data-testid="prt-active-bath"
                className={`text-xs sm:text-sm font-mono font-semibold tabular-nums ${
                  bathMode === 'unknown' ? 'text-indigo-300' : 'text-sky-300'
                }`}
              >
                {bathMode === 'unknown'
                  ? 'Unknown Bath (?°C — balance bridge to find t)'
                  : formatBathLabel(bathMode, knownTempC)}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {KNOWN_BATH_PRESETS.map((tVal) => {
                const active =
                  bathMode === 'known' && Math.abs(knownTempC - tVal) < 0.5;
                const label =
                  tVal === 0
                    ? 'Ice Point (0°C)'
                    : tVal === 100
                    ? 'Steam Point (100°C)'
                    : `${tVal}°C`;
                return (
                  <button
                    key={tVal}
                    type="button"
                    data-testid={`prt-bath-${tVal}`}
                    onClick={() => handleSelectKnownBath(tVal)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                        : 'bg-[#0b1120] border-slate-700/80 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}

              <button
                type="button"
                data-testid="prt-bath-unknown"
                onClick={handleSelectUnknownBath}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer whitespace-nowrap ${
                  bathMode === 'unknown'
                    ? 'bg-indigo-500/25 border-indigo-400 text-indigo-200 font-semibold'
                    : 'bg-[#0b1120] border-indigo-500/40 text-indigo-300 hover:border-indigo-400'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Unknown Bath (?°C)
              </button>
            </div>

            {bathMode === 'known' && (
              <div className="space-y-1.5 pt-1">
                <input
                  id="prt-bath-slider"
                  data-testid="prt-bath-slider"
                  type="range"
                  min={KNOWN_BATH_TEMP_LIMITS.min}
                  max={KNOWN_BATH_TEMP_LIMITS.max}
                  step={KNOWN_BATH_TEMP_LIMITS.step}
                  value={knownTempC}
                  onChange={(e) => handleSelectKnownBath(parseFloat(e.target.value))}
                  className="lab-slider w-full cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-500">
                  <span>0°C (Ice Point R₀)</span>
                  <span>60°C (Water Bath)</span>
                  <span>100°C (Steam R₁₀₀)</span>
                  <span>120°C (Oil Bath)</span>
                </div>
              </div>
            )}
          </div>

          {/* Step B: Callendar & Griffiths Bridge Balance Controls */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-sm font-medium text-slate-200">
                  Callendar &amp; Griffiths Bridge Balance
                </span>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose Resistance Box R so null sits near 50 cm, then slide the jockey until Galvanometer G reads 0.00 div.
                </p>
              </div>
              <span
                data-testid="prt-balance-status"
                className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                  bridge.isBalanced
                    ? 'text-emerald-300'
                    : !bridge.isNullInRange
                    ? 'text-red-300'
                    : 'text-amber-300'
                }`}
              >
                {bridge.isBalanced && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                {bridge.isBalanced
                  ? 'Balanced (Null)'
                  : !bridge.isNullInRange
                  ? 'Out of Wire Range — Change R_box'
                  : `G = ${bridge.galvanometerDiv >= 0 ? '+' : ''}${bridge.galvanometerDiv.toFixed(2)} div`}
              </span>
            </div>

            {/* Resistance Box R_box */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Resistance Box (R_box)
                </span>
                <span className="text-xs font-mono font-semibold text-amber-300 tabular-nums">
                  {boxResistanceOhm.toFixed(1)} Ω
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {RESISTANCE_BOX_PRESETS.map((rVal) => {
                  const active = Math.abs(boxResistanceOhm - rVal) < 0.05;
                  return (
                    <button
                      key={rVal}
                      type="button"
                      data-testid={`prt-box-${rVal}`}
                      onClick={() => handleSelectBoxResistance(rVal)}
                      className={`px-2.5 py-1.5 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                          : 'bg-[#111827] border-slate-700/80 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {rVal} Ω
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliding Jockey Position l */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="prt-jockey-slider"
                  className="text-xs font-medium text-slate-300"
                >
                  Sliding Jockey Position (l on 100 cm wire)
                </label>
                <span
                  data-testid="prt-live-jockey"
                  className="text-xs sm:text-sm font-mono font-semibold text-slate-100 tabular-nums"
                >
                  l = {jockeyPosCm.toFixed(2)} cm (l − 50 = {jockeyPosCm - 50 >= 0 ? '+' : ''}
                  {(jockeyPosCm - 50).toFixed(2)} cm)
                </span>
              </div>
              <input
                id="prt-jockey-slider"
                data-testid="prt-jockey-slider"
                type="range"
                min={0}
                max={BRIDGE_WIRE_LENGTH_CM}
                step={0.05}
                value={jockeyPosCm}
                onChange={(e) => handleSetJockey(parseFloat(e.target.value))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '−0.5 cm', delta: -0.5 },
                    { label: '−0.05 cm', delta: -0.05 },
                    { label: '+0.05 cm', delta: 0.05 },
                    { label: '+0.5 cm', delta: 0.5 },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => handleNudgeJockey(btn.delta)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-mono border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 cursor-pointer"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleFindNull}
                    data-testid="prt-find-null"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md border border-emerald-500/55 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 transition-colors cursor-pointer"
                  >
                    <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                    Find Null Point
                  </button>
                  <button
                    type="button"
                    onClick={handleResetBridge}
                    data-testid="prt-reset-bridge"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* Live Bridge Equation Readout */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-800/80 text-xs font-mono tabular-nums text-slate-300">
              <span>
                R_box: <strong className="text-amber-300">{boxResistanceOhm.toFixed(1)} Ω</strong>
              </span>
              <span>
                2ρ(l − 50):{' '}
                <strong className="text-sky-300">
                  {jockeyPosCm - 50 >= 0 ? '+' : ''}
                  {(2 * BRIDGE_WIRE_RHO_OHM_PER_CM * (jockeyPosCm - 50)).toFixed(3)} Ω
                </strong>
              </span>
              <span>
                Bridge Reading:{' '}
                <strong
                  data-testid="prt-live-resistance"
                  className={bridge.isBalanced ? 'text-emerald-300' : 'text-slate-300'}
                >
                  {bridge.bridgeResistanceOhm.toFixed(3)} Ω
                </strong>
              </span>
            </div>
          </div>

          {/* Validation / Duplicate Warning */}
          {warningMsg && (
            <div
              role="alert"
              data-testid="prt-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200 leading-relaxed"
            >
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{warningMsg}</span>
            </div>
          )}

          {/* Primary Add Reading Button */}
          <button
            type="button"
            onClick={handleAddReading}
            data-testid="prt-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {PLATINUM_THERMOMETER_TEXTS.addReadingButton} (
            {bathMode === 'unknown' ? 'Unknown Bath' : `${knownTempC.toFixed(0)}°C`}, R ={' '}
            {bridge.bridgeResistanceOhm.toFixed(3)} Ω)
          </button>

          <NoiseNotice
            toleranceText={`±${RESISTANCE_JITTER_OHM.toFixed(3)} Ω Callendar–Griffiths bridge null precision`}
          />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">
                {PLATINUM_THERMOMETER_TEXTS.tableHeading}
              </h2>
              <LocalSaveNote />
            </div>
            <ConfirmClearButton
              count={readings.length}
              onConfirm={handleClearReadings}
            />
          </div>

          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse" data-testid="prt-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Bath</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">t (°C)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">R_box (Ω)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3 hidden sm:table-cell">l (cm)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Rₜ (Ω)</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-3 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500"
                    >
                      — No readings yet. Balance the bridge at Ice Point (0°C), Steam Point (100°C), and Unknown Bath (?°C) to record R₀, R₁₀₀, and Rₜ —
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
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-200">
                        {r.bathLabel}
                      </td>
                      <td
                        className={`py-2.5 px-2 sm:py-3 sm:px-3 ${
                          r.knownTempC === null ? 'text-indigo-300' : 'text-sky-300'
                        }`}
                      >
                        {r.knownTempC !== null ? r.knownTempC.toFixed(1) : '?'}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-300 hidden sm:table-cell">
                        {r.boxResistanceOhm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400 hidden sm:table-cell">
                        {r.jockeyPosCm.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">
                        {r.measuredResistanceOhm.toFixed(3)}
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

      {/* Section 4: Live Auto-Scaled Graph (Resistance vs Temperature) */}
      <PlatinumThermometerGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={PLATINUM_THERMOMETER_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result with Percentage Error */}
      {hasEnoughReadings(readings.length) && !hasEnoughDistinctKnown && (
        <div
          role="alert"
          data-testid="prt-distinct-temps-warning"
          className="rounded-lg border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-200"
        >
          Measure resistance at least at two different known bath temperatures (such as Ice Point 0°C and Steam Point 100°C) to determine the R vs t slope, α, and unknown temperature.
        </div>
      )}
      <ResultSection
        readingsCount={distinctBathCount}
        minReadings={MIN_READINGS_FOR_RESULT}
        locked={!resultUnlocked}
        lockReason={
          !hasEnoughDistinctKnown
            ? `Recorded ${distinctBathCount} bath(s), but at least two known reference bath temperatures (e.g., Ice Point 0°C and Steam Point 100°C) are required to unlock α and t.`
            : `Record at least ${MIN_READINGS_FOR_RESULT} distinct bath readings (current: ${distinctBathCount}/${MIN_READINGS_FOR_RESULT}) to unlock α and t.`
        }
        requirementLabel="distinct bath readings (including at least 2 known reference baths)"
        items={[
          {
            label: 'Temperature Coefficient α',
            value:
              resultUnlocked && summary.alphaPerC !== null
                ? formatAlpha(summary.alphaPerC)
                : '—',
            subValue:
              resultUnlocked && summary.slopeOhmPerC !== null
                ? `(Slope = ${summary.slopeOhmPerC.toFixed(5)} Ω/°C)`
                : undefined,
            tone: 'amber',
            testId: 'prt-result-alpha',
          },
          {
            label: 'Unknown Bath Temp t',
            value:
              resultUnlocked && summary.unknownTempC !== null
                ? `${summary.unknownTempC.toFixed(2)}°C`
                : '—',
            subValue:
              resultUnlocked
                ? summary.unknownTempC !== null && summary.measuredUnknownR !== null
                  ? `(Rₜ = ${summary.measuredUnknownR.toFixed(3)} Ω)`
                  : '(Record Unknown Bath to compute t)'
                : undefined,
            tone: 'sky',
            testId: 'prt-result-temp',
          },
          {
            label: 'Percentage Error (α)',
            value:
              resultUnlocked && summary.percentErrorAlpha !== null
                ? `${summary.percentErrorAlpha.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked
                ? `(vs standard Pt α₀ = ${summary.standardAlpha} °C⁻¹: |α − α₀| / α₀ × 100)`
                : undefined,
            tone: 'emerald',
            testId: 'prt-result-error',
          },
        ]}
        discussion={
          resultUnlocked && summary.alphaPerC !== null ? (
            <p>
              <strong>Discussion:</strong> Standard temperature coefficient of resistance
              for pure platinum is{' '}
              <span className="font-mono text-sky-300">
                α₀ ≈ {summary.standardAlpha} °C⁻¹
              </span>
              . From your straight-line{' '}
              <span className="font-mono text-slate-100">R vs t</span> plot (slope{' '}
              <span className="font-mono text-amber-300">
                {summary.slopeOhmPerC?.toFixed(5)} Ω/°C
              </span>
              ), your measured value is{' '}
              <span className="font-mono text-amber-300">
                α = {formatAlpha(summary.alphaPerC)}
              </span>{' '}
              (error {summary.percentErrorAlpha?.toFixed(2)}%).
              {summary.unknownTempC !== null && (
                <>
                  {' '}
                  Using{' '}
                  <span className="font-mono text-slate-100">
                    t = 100(Rₜ − R₀)/(R₁₀₀ − R₀)
                  </span>
                  , the unknown bath temperature is{' '}
                  <span className="font-mono text-emerald-300">
                    {summary.unknownTempC.toFixed(2)}°C
                  </span>
                  .
                </>
              )}{' '}
              Compensating dummy leads cancel lead resistance across temperatures, and
              keeping the bridge current very small (~5 mA) prevents Joule self-heating
              of the platinum wire.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions (6 items, explicitly highlighting small current / self-heating) */}
      <PrecautionsSection items={PLATINUM_THERMOMETER_REPORT.precautions} />

      {/* Section 8: Viva Questions (8 questions, answers hidden until clicked) */}
      <GenericVivaSection
        heading={PLATINUM_THERMOMETER_TEXTS.vivaHeading}
        questions={PLATINUM_THERMOMETER_VIVA}
      />
    </ExperimentShell>
  );
};
