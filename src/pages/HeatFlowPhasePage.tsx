import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Flame,
  Plus,
  Power,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { HeatFlowSvg } from '../components/HeatFlowSvg';
import { HeatFlowGraph } from '../components/HeatFlowGraph';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  BAR_PAIRS,
  BAR_PAIR_LIST,
  HEAT_MIN_BAR_POINTS,
  HEAT_MIN_CURVE_POINTS,
  HEAT_TIME_STEP_SEC,
  PHASE_SAMPLES,
  PHASE_SAMPLE_LIST,
  evaluateCompositeBarTemp,
  evaluateHeatingCurveTemp,
  isDuplicateBarPosition,
  isDuplicateCurveTime,
  summarizeHeatFlowExperiment,
  type BarPairId,
  type BarReading,
  type CurveReading,
  type HeatFlowReading,
  type PhaseSampleId,
} from '../utils/heatFlowPhase';
import {
  HEAT_FLOW_PRECAUTIONS,
  HEAT_FLOW_REPORT,
  HEAT_FLOW_TEXTS,
  HEAT_FLOW_VIVA,
} from '../data/content/heat-flow-phase-transitions';

const EXPERIMENT_ID = 'heat-flow-phase-transitions';
const POWER_OPTIONS = [45, 55, 65] as const;
const TIME_SLOTS = Array.from({ length: 17 }, (_, i) => i * HEAT_TIME_STEP_SEC); // 0..480 s every 30 s

interface HeatFlowPhasePageProps {
  onBackHome: () => void;
}

export const HeatFlowPhasePage: React.FC<HeatFlowPhasePageProps> = ({
  onBackHome,
}) => {
  // Heaters ALWAYS start power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [barPairId, setBarPairId] = useState<BarPairId>('cu-al');
  const [heaterPowerW, setHeaterPowerW] = useState<number>(55);
  const [selectedPosCm, setSelectedPosCm] = useState<number>(2);
  const [phaseSampleId, setPhaseSampleId] = useState<PhaseSampleId>('wax');
  const [timeSec, setTimeSec] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const [readings, setReadings] = useExperimentReadings<HeatFlowReading>(EXPERIMENT_ID);

  const barSpec = BAR_PAIRS[barPairId];
  const phaseSpec = PHASE_SAMPLES[phaseSampleId];

  const liveBarTempC = useMemo(
    () => evaluateCompositeBarTemp(barPairId, heaterPowerW, selectedPosCm, powerOn),
    [barPairId, heaterPowerW, selectedPosCm, powerOn]
  );

  const liveCurve = useMemo(
    () => evaluateHeatingCurveTemp(phaseSampleId, timeSec, powerOn),
    [phaseSampleId, timeSec, powerOn]
  );

  const summary = useMemo(
    () =>
      summarizeHeatFlowExperiment(readings, {
        barPairId,
        heaterPowerW,
        phaseSampleId,
      }),
    [readings, barPairId, heaterPowerW, phaseSampleId]
  );

  const recordedBarSpec = BAR_PAIRS[summary.recordedSetup.barPairId];
  const recordedPhaseSpec = PHASE_SAMPLES[summary.recordedSetup.phaseSampleId];

  const barReadings = useMemo(
    () =>
      readings
        .filter((r): r is BarReading => r.kind === 'bar')
        .sort((a, b) => a.positionCm - b.positionCm),
    [readings]
  );

  const curveReadings = useMemo(
    () =>
      readings
        .filter((r): r is CurveReading => r.kind === 'curve')
        .sort((a, b) => a.timeSec - b.timeSec),
    [readings]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? 'Heaters energized and cooling water flowing. Caution: metal bar and melting crucible are hot (70–120 °C). Record all 6 bar thermocouples (Part A) and ≥ 12 heating-curve points every 30 s (Part B).'
          : 'All heaters powered OFF.'
      );
      return next;
    });
  };

  const handleRestoreSetup = () => {
    setBarPairId(summary.recordedSetup.barPairId);
    setHeaterPowerW(summary.recordedSetup.heaterPowerW);
    setPhaseSampleId(summary.recordedSetup.phaseSampleId);
    setStatusTone('info');
    setStatusMessage(
      `Restored setup to ${recordedBarSpec.shortName} (${summary.recordedSetup.heaterPowerW} W) and ${recordedPhaseSpec.shortName}.`
    );
  };

  const handleRecordBarTemp = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Heaters are OFF. Turn ON apparatus power before recording steady-state bar temperatures.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Setup changed while existing readings belong to ${recordedBarSpec.shortName} (${summary.recordedSetup.heaterPowerW} W) & ${recordedPhaseSpec.shortName}. Click "Restore" or clear the tables first.`
      );
      return;
    }
    if (isDuplicateBarPosition(readings, selectedPosCm)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate thermocouple reading refused: x = ${selectedPosCm} cm is already recorded. Select another thermocouple position.`
      );
      return;
    }

    const entry: BarReading = {
      kind: 'bar',
      id: `hf-bar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      barPairId,
      heaterPowerW,
      phaseSampleId,
      positionCm: selectedPosCm,
      rodIndex: selectedPosCm < 10 ? 1 : 2,
      temperatureC: liveBarTempC,
    };

    setReadings((prev) => [...prev, entry]);
    setStatusTone('ok');
    setStatusMessage(
      `Recorded Part A thermocouple at x = ${selectedPosCm} cm (${entry.rodIndex === 1 ? barSpec.knownMetal : barSpec.unknownMetal}): T = ${liveBarTempC.toFixed(2)} °C.`
    );
  };

  const handleRecordCurvePoint = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Heaters are OFF. Turn ON apparatus power before recording the heating curve.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Setup changed while existing readings belong to ${recordedBarSpec.shortName} & ${recordedPhaseSpec.shortName}. Click "Restore" or clear the tables first.`
      );
      return;
    }
    if (isDuplicateCurveTime(readings, timeSec)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate timestamp refused: t = ${timeSec} s is already recorded. Advance to the next 30 s mark.`
      );
      return;
    }

    const entry: CurveReading = {
      kind: 'curve',
      id: `hf-curve-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      barPairId,
      heaterPowerW,
      phaseSampleId,
      timeSec,
      temperatureC: liveCurve.temperatureC,
    };

    setReadings((prev) => [...prev, entry]);
    setStatusTone('ok');
    setStatusMessage(
      `Recorded Part B heating point at t = ${timeSec} s: T = ${liveCurve.temperatureC.toFixed(2)} °C.`
    );
    // Advance stopwatch by 30 s automatically for smooth lab flow
    if (timeSec + HEAT_TIME_STEP_SEC <= phaseSpec.maxTimeSec) {
      setTimeSec(timeSec + HEAT_TIME_STEP_SEC);
    }
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    setTimeSec(0);
    setStatusTone('info');
    setStatusMessage('All Part A and Part B thermal readings cleared.');
  };

  // CRITICAL: Do NOT reveal final k₂ or Tm before Result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || !summary.rod1Fit || !summary.rod2Fit) return [];
    const g1 = summary.rod1Fit.absGradCPerM;
    const g2 = summary.rod2Fit.absGradCPerM;

    return [
      {
        title: '1. Composite Bar Cross-Sectional Area & Temperature Gradients (Part A)',
        expression: `Rod diameter d = ${recordedBarSpec.diameterCm.toFixed(2)} cm → radius r = ${(recordedBarSpec.diameterCm / 200).toFixed(4)} m, area A = π r² = ${(summary.areaM2 * 1e4).toFixed(3)} × 10⁻⁴ m². Linear fits give Rod 1 (${recordedBarSpec.knownMetal}) gradient |dT/dx|₁ = ${g1.toFixed(1)} K/m and Rod 2 (${recordedBarSpec.unknownMetal}) gradient |dT/dx|₂ = ${g2.toFixed(1)} K/m.`,
        result: `|dT/dx|₁ = ${g1.toFixed(1)} K/m, |dT/dx|₂ = ${g2.toFixed(1)} K/m`,
      },
      {
        title: '2. Steady-State Heat Current H = k₁ A |dT/dx|₁',
        expression: `Using known conductivity k₁ = ${recordedBarSpec.knownK} W/(m·K): H = ${recordedBarSpec.knownK} × (${summary.areaM2.toExponential(3)} m²) × (${g1.toFixed(1)} K/m) (wattmeter input ${summary.recordedSetup.heaterPowerW.toFixed(1)} W).`,
        result: `H = ${summary.heatCurrentW.toFixed(2)} W`,
      },
      {
        title: `3. Unknown Thermal Conductivity k₂ = k₁ × (|dT/dx|₁ / |dT/dx|₂)`,
        expression: `Equal series heat flow H = k₁ A |dT/dx|₁ = k₂ A |dT/dx|₂ gives k₂ = ${recordedBarSpec.knownK} × (${g1.toFixed(1)} / ${g2.toFixed(1)}) W/(m·K).`,
        result: `k₂ (${recordedBarSpec.unknownMetal}) = ${summary.measuredUnknownK.toFixed(1)} W/(m·K)`,
      },
      {
        title: '4. Phase Transition Temperature from Melting Plateau (Part B)',
        expression: `Averaging the ${summary.plateauPointIds.length} isothermal plateau points (t = ${summary.plateauStartSec} s to ${summary.plateauEndSec} s) where latent heat of fusion holds T constant gives Tm for ${recordedPhaseSpec.shortName}.`,
        result: `Tm = ${summary.measuredTransitionC.toFixed(2)} °C`,
      },
      {
        title: '5. Percentage Errors Against Accepted Values',
        expression: `Conductivity Error = |${summary.measuredUnknownK.toFixed(1)} − ${summary.acceptedUnknownK}| / ${summary.acceptedUnknownK} × 100% = ${summary.kPercentError.toFixed(2)}%; Transition Temp Error = |${summary.measuredTransitionC.toFixed(2)} − ${summary.acceptedTransitionC.toFixed(1)}| / ${summary.acceptedTransitionC.toFixed(1)} × 100% = ${summary.transitionPercentError.toFixed(2)}%`,
        result: `k Error: ${summary.kPercentError.toFixed(2)}% · Tm Error: ${summary.transitionPercentError.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedBarSpec, recordedPhaseSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: `Thermal Conductivity k₂ (${recordedBarSpec.unknownMetal})`,
        value: `${summary.measuredUnknownK.toFixed(1)} W/(m·K)`,
        subValue: `Accepted: ${summary.acceptedUnknownK} W/(m·K) (${summary.kPercentError.toFixed(2)}% error)`,
        tone: 'emerald' as const,
        testId: 'hf-result-k',
      },
      {
        label: `Transition Temp Tm (${recordedPhaseSpec.shortName})`,
        value: `${summary.measuredTransitionC.toFixed(1)} °C`,
        subValue: `Accepted: ${summary.acceptedTransitionC.toFixed(1)} °C (${summary.transitionPercentError.toFixed(2)}% error)`,
        tone: 'sky' as const,
        testId: 'hf-result-tm',
      },
      {
        label: 'Steady-State Heat Current H',
        value: `${summary.heatCurrentW.toFixed(1)} W`,
        subValue: `Wattmeter P = ${summary.recordedSetup.heaterPowerW} W`,
        tone: 'amber' as const,
        testId: 'hf-result-heat',
      },
    ],
    [summary, recordedBarSpec, recordedPhaseSpec]
  );

  const lockMessage =
    summary.lockReason ??
    `Complete Part A (all ${HEAT_MIN_BAR_POINTS} thermocouples) and Part B (≥ ${HEAT_MIN_CURVE_POINTS} heating-curve readings spanning before, during, and after the plateau) to unlock.`;

  const resultStatement = summary.ready
    ? `From steady-state Fourier conduction along the ${recordedBarSpec.name} series bar (H = ${summary.heatCurrentW.toFixed(1)} W), the unknown thermal conductivity of ${recordedBarSpec.unknownMetal} is k₂ = ${summary.measuredUnknownK.toFixed(1)} W/(m·K) compared with the accepted value of ${summary.acceptedUnknownK} W/(m·K) (${summary.kPercentError.toFixed(2)}% error). From the ${summary.curveCount}-point thermal analysis heating curve of ${recordedPhaseSpec.shortName}, the isothermal melting plateau (${summary.plateauStartSec}–${summary.plateauEndSec} s) yields a phase transition temperature Tm = ${summary.measuredTransitionC.toFixed(1)} °C compared with the accepted value of ${summary.acceptedTransitionC.toFixed(1)} °C (${summary.transitionPercentError.toFixed(2)}% error).`
    : lockMessage;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready) return undefined;
    return {
      title: `Heating Curve — ${recordedPhaseSpec.shortName} (Plateau Tm = ${summary.measuredTransitionC.toFixed(1)} °C)`,
      xLabel: 'Time t (s)',
      yLabel: 'Temperature T (°C)',
      series: [
        {
          name: 'Heating Curve',
          points: curveReadings.map((r) => ({ x: r.timeSec, y: r.temperatureC })),
          kind: 'line',
          color: '#0284c7',
        },
        {
          name: `Transition Plateau Tm = ${summary.measuredTransitionC.toFixed(1)} °C`,
          points: [
            { x: summary.plateauStartSec, y: summary.measuredTransitionC },
            { x: summary.plateauEndSec, y: summary.measuredTransitionC },
          ],
          kind: 'dashed',
          color: '#059669',
        },
      ],
    };
  }, [summary, curveReadings, recordedPhaseSpec]);

  const reportRows: (string | number)[][] = useMemo(() => {
    const rows: (string | number)[][] = [];
    barReadings.forEach((r, i) => {
      rows.push([
        `A-${i + 1}`,
        `Bar Rod ${r.rodIndex}`,
        `${r.positionCm} cm`,
        `${r.temperatureC.toFixed(2)} °C`,
        r.rodIndex === 1 ? recordedBarSpec.knownMetal : recordedBarSpec.unknownMetal,
      ]);
    });
    curveReadings.forEach((r, i) => {
      rows.push([
        `B-${i + 1}`,
        'Heating Curve',
        `${r.timeSec} s`,
        `${r.temperatureC.toFixed(2)} °C`,
        summary.plateauPointIds.includes(r.id) ? 'Melting Plateau' : 'Sensible Heating',
      ]);
    });
    return rows;
  }, [barReadings, curveReadings, recordedBarSpec, summary.plateauPointIds]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={HEAT_FLOW_TEXTS.title}
      subtitle={HEAT_FLOW_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={HEAT_FLOW_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {HEAT_FLOW_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <span>
                <span className="text-slate-400">A: </span>
                <strong className="text-amber-300">{summary.barCount}/{HEAT_MIN_BAR_POINTS}</strong>
              </span>
              <span>
                <span className="text-slate-400">B: </span>
                <strong className="text-emerald-300">
                  {summary.curveCount >= HEAT_MIN_CURVE_POINTS
                    ? `${summary.curveCount} ✓`
                    : `${summary.curveCount}/${HEAT_MIN_CURVE_POINTS}`}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={!powerOn ? handleTogglePower : summary.barCount < HEAT_MIN_BAR_POINTS ? handleRecordBarTemp : handleRecordCurvePoint}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                !powerOn ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-slate-950'
              }`}
            >
              {!powerOn ? 'Power ON' : summary.barCount < HEAT_MIN_BAR_POINTS ? 'Log Bar T' : 'Log Curve T'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={HEAT_FLOW_TEXTS.title}
          subtitle={HEAT_FLOW_TEXTS.subtitle}
          tableHeading={`Composite Bar (${recordedBarSpec.shortName}) & Heating Curve (${recordedPhaseSpec.shortName})`}
          content={HEAT_FLOW_REPORT}
          columns={['Ref', 'Part', 'x or t', 'Temperature', 'Notes']}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <HeatFlowSvg
          powerOn={powerOn}
          barPair={barSpec}
          heaterPowerW={heaterPowerW}
          selectedPosCm={selectedPosCm}
          barTempC={liveBarTempC}
          phaseSample={phaseSpec}
          timeSec={timeSec}
          curveTempC={liveCurve.temperatureC}
          phaseState={liveCurve.phase}
        />

        {/* Sticky Readout Strip */}
        <div className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Bar Probe (x = {selectedPosCm} cm)</div>
              <div className="font-bold text-orange-300 mt-0.5">
                {powerOn ? `${liveBarTempC.toFixed(2)} °C` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Heater Wattmeter</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? `${heaterPowerW.toFixed(1)} W` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Curve Time t</div>
              <div className="font-bold text-slate-100 mt-0.5">
                {powerOn ? `${timeSec} s` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Sample Temp T</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn ? `${liveCurve.temperatureC.toFixed(2)} °C` : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <Flame className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-orange-400' : 'text-slate-400'}`} aria-hidden="true" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  Thermal Conduction & Phase Analysis Controls
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Burn Safety: Heater block & molten crucible exceed 70–120 °C. Unlock criteria: record all 6 Part A bar thermocouples + at least 12 Part B heating-curve points (every 30 s) spanning solid, plateau, and liquid.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="hf-power-toggle"
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-slate-800 text-slate-100 border border-slate-700 hover:border-amber-500/60'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{powerOn ? 'Heaters: ON (Turn OFF)' : 'Heaters: OFF (Turn ON)'}</span>
            </button>
          </div>

          {summary.setupMismatch && (
            <div
              data-testid="hf-setup-mismatch"
              role="status"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Setup changed while recorded data belongs to <strong>{recordedBarSpec.shortName} ({summary.recordedSetup.heaterPowerW} W)</strong> &{' '}
                  <strong>{recordedPhaseSpec.shortName}</strong>. Results are frozen until restored or cleared.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreSetup}
                data-testid="hf-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Recorded Setup</span>
              </button>
            </div>
          )}

          {/* Two-Column Part A & Part B Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Part A Controls */}
            <div className="rounded-xl border border-slate-800 bg-[#070c18] p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-orange-300 font-bold">
                  Part A · Composite Bar ({summary.barCount}/{HEAT_MIN_BAR_POINTS})
                </h4>
                <div className="flex items-center gap-1">
                  {POWER_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setHeaterPowerW(w)}
                      data-testid={`hf-power-${w}`}
                      className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                        heaterPowerW === w
                          ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                          : 'border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {w} W
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BAR_PAIR_LIST.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setBarPairId(p.id)}
                    data-testid={`hf-bar-${p.id}`}
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      barPairId === p.id
                        ? 'border-orange-400 bg-orange-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#0d1424] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold">{p.shortName} Series Bar</div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      Known: {p.knownMetal.split(' ')[0]} ({p.knownK} W/m·K)
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-slate-400">
                  Select Thermocouple Position (Rod 1: 2, 5, 8 cm · Rod 2: 12, 15, 18 cm)
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {barSpec.thermocouplePositionsCm.map((pos, idx) => {
                    const active = pos === selectedPosCm;
                    const done = isDuplicateBarPosition(readings, pos);
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setSelectedPosCm(pos)}
                        data-testid={`hf-pos-${pos}`}
                        className={`py-1.5 rounded border text-xs font-mono cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : done
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              : 'border-slate-700 bg-[#0d1424] text-slate-200'
                        }`}
                      >
                        T{idx + 1} ({pos})
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRecordBarTemp}
                data-testid="hf-record-bar-btn"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-orange-500 text-slate-950 font-semibold text-sm hover:bg-orange-400 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Record Bar Temperature (x = {selectedPosCm} cm)</span>
              </button>
            </div>

            {/* Part B Controls */}
            <div className="rounded-xl border border-slate-800 bg-[#070c18] p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-sky-300 font-bold">
                  Part B · Phase Heating Curve (
                  {summary.curveCount >= HEAT_MIN_CURVE_POINTS
                    ? `${summary.curveCount} pts · min ${HEAT_MIN_CURVE_POINTS} met`
                    : `${summary.curveCount}/${HEAT_MIN_CURVE_POINTS}`}
                  )
                </h4>
                <span className="text-[11px] font-mono text-slate-400">Step: 30 s</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PHASE_SAMPLE_LIST.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setPhaseSampleId(s.id);
                      setTimeSec(0);
                    }}
                    data-testid={`hf-phase-${s.id}`}
                    className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      phaseSampleId === s.id
                        ? 'border-sky-400 bg-sky-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#0d1424] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold">{s.shortName}</div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      Solid → Liquid transition
                    </div>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Stopwatch Timestamp (every 30 s)</span>
                  <span className="text-amber-300 font-bold">t = {timeSec} s</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {TIME_SLOTS.map((t) => {
                    const active = t === timeSec;
                    const done = isDuplicateCurveTime(readings, t);
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTimeSec(t)}
                        data-testid={`hf-time-${t}`}
                        className={`px-2 py-1 rounded border text-[11px] font-mono cursor-pointer ${
                          active
                            ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                            : done
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              : 'border-slate-800 bg-[#0d1424] text-slate-300'
                        }`}
                      >
                        {t}s
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRecordCurvePoint}
                data-testid="hf-record-curve-btn"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-sky-400 text-slate-950 font-semibold text-sm hover:bg-sky-300 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Record Heating Point (t = {timeSec} s)</span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <p
              data-testid="hf-status"
              role="status"
              aria-live="polite"
              className={`text-xs sm:text-sm rounded-lg px-3.5 py-2.5 border ${
                statusTone === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : statusTone === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
              }`}
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Data Tables (Part A + Part B) */}
      <section id="data-table" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">{STANDING_TEXTS.tableHeading}</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="hf-table-count">
              (Part A: {summary.barCount}/{HEAT_MIN_BAR_POINTS} · Part B:{' '}
              {summary.curveCount >= HEAT_MIN_CURVE_POINTS
                ? `${summary.curveCount} pts`
                : `${summary.curveCount}/${HEAT_MIN_CURVE_POINTS}`}
              )
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        {/* Part A Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-orange-300">
            Part A — Composite Bar Steady-State Temperatures ({recordedBarSpec.name}, P = {summary.recordedSetup.heaterPowerW} W)
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                  <th className="py-2 px-3">Rod</th>
                  <th className="py-2 px-3">Position x (cm)</th>
                  <th className="py-2 px-3">Temperature T (°C)</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {barReadings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 px-4 text-center text-slate-500">
                      No Part A bar readings yet. Record all 6 thermocouples along Rod 1 and Rod 2.
                    </td>
                  </tr>
                ) : (
                  barReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/30">
                      <td className="py-2 px-3 text-slate-200">
                        Rod {r.rodIndex} ({r.rodIndex === 1 ? recordedBarSpec.knownMetal.split(' ')[0] : recordedBarSpec.unknownMetal.split(' ')[0]})
                      </td>
                      <td className="py-2 px-3 text-amber-300">{r.positionCm.toFixed(1)}</td>
                      <td className="py-2 px-3 text-sky-300 font-semibold">{r.temperatureC.toFixed(2)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete bar temperature at ${r.positionCm} cm`}
                          className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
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

        {/* Part B Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-sky-300">
            Part B — Phase Transition Heating Curve ({recordedPhaseSpec.name})
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Time t (s)</th>
                  <th className="py-2 px-3">Temperature T (°C)</th>
                  <th className="py-2 px-3">Region</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono">
                {curveReadings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 px-4 text-center text-slate-500">
                      No Part B heating curve points yet. Record at least {HEAT_MIN_CURVE_POINTS} points every 30 s through melting.
                    </td>
                  </tr>
                ) : (
                  curveReadings.map((r, i) => {
                    const isPlat = summary.ready && summary.plateauPointIds.includes(r.id);
                    return (
                      <tr key={r.id} className={isPlat ? 'bg-emerald-500/10' : 'hover:bg-slate-800/30'}>
                        <td className="py-2 px-3 text-slate-400">{i + 1}</td>
                        <td className="py-2 px-3 text-amber-300">{r.timeSec}</td>
                        <td className="py-2 px-3 text-sky-300 font-semibold">{r.temperatureC.toFixed(2)}</td>
                        <td className="py-2 px-3 text-xs font-sans">
                          {summary.ready ? (
                            isPlat ? (
                              <span className="text-emerald-300 font-medium">Melting Plateau</span>
                            ) : (
                              <span className="text-slate-400">Sensible Heating</span>
                            )
                          ) : (
                            <span className="text-slate-500">Pending</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete heating point at ${r.timeSec} seconds`}
                            className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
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

        <LocalSaveNote />
      </section>

      <section id="graph" className="scroll-mt-20">
        <HeatFlowGraph readings={readings} summary={summary} />
      </section>

      <CalculationSection
        formula="H = k A |dT/dx|  |  k₂ = k₁ (|dT/dx|₁ / |dT/dx|₂)  |  Plateau T = Tm"
        steps={calculationSteps}
        emptyText={lockMessage}
      />

      <ResultSection
        items={resultItems}
        readingsCount={Math.min(summary.barCount, HEAT_MIN_BAR_POINTS) + Math.min(summary.curveCount, HEAT_MIN_CURVE_POINTS)}
        minReadings={HEAT_MIN_BAR_POINTS + HEAT_MIN_CURVE_POINTS}
        locked={!summary.ready}
        lockReason={lockMessage}
        requirementLabel="readings (6 Part A bar thermocouples + 12+ Part B heating points across the plateau)"
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedBarSpec.shortName}</strong> &{' '}
              <strong>{recordedPhaseSpec.shortName}</strong> data. Restore or clear to switch setups.
            </span>
          ) : !summary.ready && readings.length > 0 ? (
            <span>{lockMessage}</span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      <PrecautionsSection items={HEAT_FLOW_PRECAUTIONS} />

      <GenericVivaSection heading={STANDING_TEXTS.vivaHeading} questions={HEAT_FLOW_VIVA} />
    </ExperimentShell>
  );
};

export default HeatFlowPhasePage;
