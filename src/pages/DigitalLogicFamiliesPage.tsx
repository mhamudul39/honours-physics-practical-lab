import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { DigitalLogicFamiliesSvg } from '../components/DigitalLogicFamiliesSvg';
import { DigitalLogicFamiliesGraph } from '../components/DigitalLogicFamiliesGraph';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { CalculationSection, type CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  LOGIC_FAMILIES_MIN_READINGS,
  LOGIC_FAMILY_SPECS,
  buildFamilyComparisonRows,
  evaluateLogicFamily,
  getSweepBounds,
  isDuplicateLogicReading,
  summarizeLogicReadings,
  type LogicFamilyId,
  type LogicFamilyReading,
  type LogicFamilySetup,
} from '../utils/digitalLogicFamilies';
import {
  DLF_PRECAUTIONS,
  DLF_REPORT,
  DLF_TEXTS,
  DLF_VIVA,
} from '../data/content/digital-logic-families';

const EXPERIMENT_ID = 'digital-logic-families';
const FAMILY_LIST: LogicFamilyId[] = ['ttl', 'cmos', 'ecl'];

export const DigitalLogicFamiliesPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Power ALWAYS starts OFF on every page load
  const [powerOn, setPowerOn] = useState(false);
  const [family, setFamily] = useState<LogicFamilyId>('ttl');
  const [supplyVoltage, setSupplyVoltage] = useState<number>(LOGIC_FAMILY_SPECS.ttl.defaultSupply);
  const [vin, setVin] = useState<number>(LOGIC_FAMILY_SPECS.ttl.defaultVin);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<LogicFamilyReading>(EXPERIMENT_ID);

  const activeSpec = LOGIC_FAMILY_SPECS[family];
  const sweepBounds = useMemo(
    () => getSweepBounds(family, supplyVoltage),
    [family, supplyVoltage]
  );

  const measurement = useMemo(
    () =>
      evaluateLogicFamily({
        powerOn,
        family,
        supplyVoltage,
        vin,
      }),
    [powerOn, family, supplyVoltage, vin]
  );

  const currentSetup: LogicFamilySetup = { family, supplyVoltage };
  const summary = useMemo(
    () => summarizeLogicReadings(readings, currentSetup),
    [readings, family, supplyVoltage]
  );

  const recSpec = LOGIC_FAMILY_SPECS[summary.recordedSetup.family];
  const setupMismatch =
    readings.length > 0 &&
    (summary.recordedSetup.family !== family ||
      Math.abs(summary.recordedSetup.supplyVoltage - supplyVoltage) > 0.01);

  const comparisonRows = useMemo(
    () => buildFamilyComparisonRows(summary.recordedSetup.family, summary.recordedSetup.supplyVoltage),
    [summary.recordedSetup.family, summary.recordedSetup.supplyVoltage]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `DC Supply (${activeSpec.supplyLabel} = ${
              supplyVoltage >= 0 ? '+' : ''
            }${supplyVoltage.toFixed(2)} V) switched ON. ${activeSpec.shortName} gate is energised.`
          : 'DC Supply switched OFF. Gate bench returned to 0.00 V standby.'
      );
      return next;
    });
  };

  const handleSelectFamily = (nextFam: LogicFamilyId) => {
    if (nextFam === family) return;
    const nextSpec = LOGIC_FAMILY_SPECS[nextFam];
    setFamily(nextFam);
    setSupplyVoltage(nextSpec.defaultSupply);
    setVin(nextSpec.defaultVin);
    setStatusMsg(
      `Selected ${nextSpec.name} (${nextSpec.supplyLabel} = ${
        nextSpec.defaultSupply >= 0 ? '+' : ''
      }${nextSpec.defaultSupply.toFixed(1)} V).`
    );
  };

  const handleSelectSupply = (nextSupply: number) => {
    setSupplyVoltage(nextSupply);
    const nextBounds = getSweepBounds(family, nextSupply);
    if (vin < nextBounds.min || vin > nextBounds.max) {
      setVin(nextBounds.quickVin[0]);
    }
    setStatusMsg(
      `Supply rail set to ${activeSpec.supplyLabel} = ${
        nextSupply >= 0 ? '+' : ''
      }${nextSupply.toFixed(2)} V.`
    );
  };

  const handleRestoreRecordedSetup = () => {
    const rec = summary.recordedSetup;
    const nextBounds = getSweepBounds(rec.family, rec.supplyVoltage);
    setFamily(rec.family);
    setSupplyVoltage(rec.supplyVoltage);
    setVin(nextBounds.quickVin[0]);
    setStatusMsg(
      `Restored recorded setup: ${LOGIC_FAMILY_SPECS[rec.family].shortName} at ${
        rec.supplyVoltage >= 0 ? '+' : ''
      }${rec.supplyVoltage.toFixed(2)} V.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg(
        'DC Power Supply is OFF. Switch Power ON first to measure V_out and record a VTC sweep point.'
      );
      return;
    }

    if (!measurement) {
      setStatusMsg(
        `Input voltage V_in must lie within ${sweepBounds.min.toFixed(2)} V to ${sweepBounds.max.toFixed(
          2
        )} V for ${activeSpec.shortName}.`
      );
      return;
    }

    if (setupMismatch) {
      setStatusMsg(
        `Observation table is locked to ${recSpec.shortName} (${
          summary.recordedSetup.supplyVoltage >= 0 ? '+' : ''
        }${summary.recordedSetup.supplyVoltage.toFixed(2)} V). Restore ${
          recSpec.shortName
        } or clear the table before recording ${activeSpec.shortName} points.`
      );
      return;
    }

    if (
      isDuplicateLogicReading(readings, {
        family,
        supplyVoltage,
        vin: measurement.vin,
      })
    ) {
      setStatusMsg(
        `Duplicate reading refused: V_in = ${measurement.vin.toFixed(
          2
        )} V is already recorded for ${activeSpec.shortName}. Choose a different V_in step.`
      );
      return;
    }

    const newReading: LogicFamilyReading = {
      id: `dlf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      family: measurement.family,
      supplyVoltage: measurement.supplyVoltage,
      vin: measurement.vin,
      voutMeasured: measurement.voutMeasured,
      voutTheoretical: measurement.voutTheoretical,
      percentError: measurement.percentError,
      logicRegion: measurement.logicRegion,
      ...measurement.thresholds,
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Point #${next.length}: V_in = ${newReading.vin.toFixed(
        2
      )} V → V_out = ${newReading.voutMeasured.toFixed(3)} V (${newReading.logicRegion}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted VTC sweep point from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded digital logic family sweep readings.');
  };

  // Step-by-step calculation strictly reproducing displayed numbers
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const t = summary.thresholds;
    const sup = summary.recordedSetup.supplyVoltage;
    return [
      {
        title: `1. Recorded Logic Levels for ${recSpec.shortName} (${recSpec.supplyLabel} = ${
          sup >= 0 ? '+' : ''
        }${sup.toFixed(2)} V)`,
        expression: `V_OH,min = ${t.vOHmin.toFixed(2)} V,  V_IH,min = ${t.vIHmin.toFixed(
          2
        )} V,  V_IL,max = ${t.vILmax.toFixed(2)} V,  V_OL,max = ${t.vOLmax.toFixed(
          2
        )} V\nObserved sweep span: V_out,max = ${summary.observedVoutMax.toFixed(
          3
        )} V,  V_out,min = ${summary.observedVoutMin.toFixed(3)} V`,
        result: `${readings.length} VTC points`,
      },
      {
        title: '2. High-State Noise Margin (NM_H = V_OH,min − V_IH,min)',
        expression: `NM_H = (${t.vOHmin.toFixed(2)} V) − (${t.vIHmin.toFixed(2)} V)`,
        result: `${t.nmH.toFixed(2)} V`,
      },
      {
        title: '3. Low-State Noise Margin (NM_L = V_IL,max − V_OL,max)',
        expression: `NM_L = (${t.vILmax.toFixed(2)} V) − (${t.vOLmax.toFixed(2)} V)`,
        result: `${t.nmL.toFixed(2)} V`,
      },
      {
        title: `4. Speed-Power Product & Mean VTC Deviation (${readings.length} Points)`,
        expression: `SPP = P_D × t_pd = ${t.powerMw} mW × ${t.delayNs.toFixed(
          1
        )} ns = ${t.sppPj} pJ\nMean VTC Deviation = (${readings
          .map((r) => r.percentError.toFixed(2))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(2)}% error`,
      },
    ];
  }, [readings, recSpec, summary]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    const t = summary.thresholds;
    const sup = summary.recordedSetup.supplyVoltage;
    return [
      {
        label: 'Characterized Logic Family',
        value: recSpec.shortName,
        subValue: `${recSpec.icNumber} at ${recSpec.supplyLabel} = ${
          sup >= 0 ? '+' : ''
        }${sup.toFixed(1)} V`,
        tone: 'sky' as const,
        testId: 'dlf-result-family',
      },
      {
        label: 'High & Low Noise Margins',
        value: `NM_H = ${t.nmH.toFixed(2)} V · NM_L = ${t.nmL.toFixed(2)} V`,
        subValue: `V_OH−V_IH & V_IL−V_OL`,
        tone: 'emerald' as const,
        testId: 'dlf-result-nm',
      },
      {
        label: 'Speed, Power & Figure of Merit',
        value: `${t.delayNs.toFixed(1)} ns · ${t.powerMw} mW`,
        subValue: `Speed-Power Product SPP = ${t.sppPj} pJ`,
        tone: 'amber' as const,
        testId: 'dlf-result-spp',
      },
      {
        label: 'Mean VTC Measurement Deviation',
        value: `${summary.meanPercentError.toFixed(2)}%`,
        subValue: `Across ${summary.count} recorded (V_in, V_out) points`,
        tone: 'slate' as const,
        testId: 'dlf-result-error',
      },
    ];
  }, [summary, recSpec]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const sorted = [...readings].sort((a, b) => a.vin - b.vin);
    return {
      title: `Voltage Transfer Curve V_out vs V_in (${recSpec.shortName})`,
      xLabel: 'Input Voltage V_in (V)',
      yLabel: 'Output Voltage V_out (V)',
      series: [
        {
          name: `${recSpec.shortName} Measured VTC`,
          kind: 'line',
          color: '#059669',
          points: sorted.map((r) => ({ x: r.vin, y: r.voutMeasured })),
        },
      ],
    };
  }, [readings, recSpec]);

  const reportColumns = [
    '#',
    'Family & Supply',
    'V_in (V)',
    'V_out Meas (V)',
    'V_IL / V_IH (V)',
    'V_OL / V_OH (V)',
    'NM_H / NM_L (V)',
    'P_D / t_pd',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    `${LOGIC_FAMILY_SPECS[r.family].shortName} (${r.supplyVoltage >= 0 ? '+' : ''}${r.supplyVoltage.toFixed(
      1
    )}V)`,
    r.vin.toFixed(2),
    r.voutMeasured.toFixed(3),
    `${r.vILmax.toFixed(2)} / ${r.vIHmin.toFixed(2)}`,
    `${r.vOLmax.toFixed(2)} / ${r.vOHmin.toFixed(2)}`,
    `${r.nmH.toFixed(2)} / ${r.nmL.toFixed(2)}`,
    `${r.powerMw}mW / ${r.delayNs.toFixed(1)}ns`,
  ]);

  const reportSummaryLines = summary.unlocked
    ? [
        `Recorded Logic Family: ${recSpec.name} (${recSpec.supplyLabel} = ${summary.recordedSetup.supplyVoltage.toFixed(
          2
        )} V)`,
        `Noise Margins: NM_H = ${summary.thresholds.nmH.toFixed(
          2
        )} V, NM_L = ${summary.thresholds.nmL.toFixed(2)} V`,
        `Speed & Power: t_pd = ${summary.thresholds.delayNs.toFixed(
          1
        )} ns, P_D = ${summary.thresholds.powerMw} mW, SPP = ${summary.thresholds.sppPj} pJ`,
        `Comparison Benchmark — TTL (9.5 ns, 2.0 mW, NM 0.70/0.40 V) | CMOS (12.0 ns, 0.01 mW, NM 1.00/1.00 V) | ECL (2.0 ns, 25.0 mW, NM 0.14/0.17 V)`,
      ]
    : [`Record at least ${LOGIC_FAMILIES_MIN_READINGS} distinct V_in points to unlock comparison results.`];

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={DLF_TEXTS.title}
      subtitle=""
      tableHeading={`Digital Logic Families VTC & Parameter Log (${recSpec.shortName})`}
      content={DLF_REPORT}
      columns={reportColumns}
      rows={reportRows}
      resultItems={
        summary.unlocked
          ? resultItems.map((it) => ({
              label: it.label,
              value: it.subValue ? `${it.value} (${it.subValue})` : it.value,
            }))
          : [
              {
                label: 'Status',
                value: `Record at least ${LOGIC_FAMILIES_MIN_READINGS} distinct V_in points to unlock final comparison results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={reportSummaryLines}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${activeSpec.shortName}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[165px]">
          {powerOn && measurement
            ? `Vin ${measurement.vin.toFixed(2)}V → ${measurement.voutMeasured.toFixed(2)}V`
            : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0" data-testid="dlf-mobile-progress">
          {readings.length} / {LOGIC_FAMILIES_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={DLF_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={DLF_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed" data-testid="dlf-objective">
            {DLF_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Live Readout + Interactive Bench Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <DigitalLogicFamiliesSvg
          powerOn={powerOn}
          family={family}
          supplyVoltage={supplyVoltage}
          vin={vin}
          measurement={measurement}
        />

        {/* Sticky Live Readout Bar directly below Diagram while entering data */}
        <div
          data-testid="dlf-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Supply &amp; Family</div>
              <div className={`font-bold mt-0.5 text-[11px] sm:text-xs ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `ON · ${activeSpec.shortName} (${supplyVoltage >= 0 ? '+' : ''}${supplyVoltage.toFixed(1)}V)`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Input Sweep V_in</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? `${vin >= 0 ? '+' : ''}${vin.toFixed(2)} V` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Measured Output V_out</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn && measurement
                  ? `${measurement.voutMeasured >= 0 ? '+' : ''}${measurement.voutMeasured.toFixed(3)} V`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Delay &amp; Static Power</div>
              <div className="font-bold text-sky-300 mt-0.5 text-[11px] sm:text-xs">
                {powerOn && measurement
                  ? `${measurement.thresholds.delayNs.toFixed(1)} ns · ${measurement.thresholds.powerMw} mW`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Bench Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Logic Family Bench Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="dlf-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn
                ? `DC Power (${activeSpec.supplyLabel} ${supplyVoltage >= 0 ? '+' : ''}${supplyVoltage.toFixed(1)} V): ON`
                : 'DC Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning (keeps Result visible & frozen to recorded family/supply) */}
          {setupMismatch && (
            <div
              data-testid="dlf-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen for{' '}
                  <strong>
                    {recSpec.shortName} ({summary.recordedSetup.supplyVoltage >= 0 ? '+' : ''}
                    {summary.recordedSetup.supplyVoltage.toFixed(1)} V)
                  </strong>
                  , while the bench is previewing{' '}
                  <strong>
                    {activeSpec.shortName} ({supplyVoltage >= 0 ? '+' : ''}
                    {supplyVoltage.toFixed(1)} V)
                  </strong>
                  . Restore {recSpec.shortName} to add more sweep points or clear the table to test{' '}
                  {activeSpec.shortName}.
                </span>
              </div>
              <button
                type="button"
                data-testid="dlf-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Logic Family Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Logic Family Selector (TTL / CMOS / ECL)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FAMILY_LIST.map((fid) => {
                const sp = LOGIC_FAMILY_SPECS[fid];
                const active = family === fid;
                return (
                  <button
                    key={fid}
                    type="button"
                    data-testid={`dlf-family-${fid}`}
                    onClick={() => handleSelectFamily(fid)}
                    className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                        : 'bg-[#080e1c] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="font-bold text-sm">{sp.shortName}</div>
                    <div className="text-[10.5px] opacity-80 truncate">{sp.icNumber}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Supply Voltage Selector & 3. Input Voltage V_in Sweep */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <span className="block text-xs font-mono font-bold text-slate-200">
                2. Supply Rail ({activeSpec.supplyLabel})
              </span>
              <div className="grid grid-cols-2 gap-2">
                {activeSpec.supplyOptions.map((sv) => (
                  <button
                    key={sv}
                    type="button"
                    data-testid={`dlf-supply-${sv}`}
                    onClick={() => handleSelectSupply(sv)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono font-bold border transition cursor-pointer ${
                      Math.abs(supplyVoltage - sv) < 0.01
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sv >= 0 ? `+${sv.toFixed(2)}` : sv.toFixed(2)} V
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {activeSpec.architectureSummary}.
              </p>
            </div>

            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="dlf-vin-range"
                  className="text-xs sm:text-sm font-mono font-bold text-slate-200"
                >
                  3. Input Voltage Sweep V_in ({sweepBounds.min.toFixed(2)} V to{' '}
                  {sweepBounds.max.toFixed(2)} V)
                </label>
                <span className="text-xs font-mono font-bold text-amber-300">
                  V_in = {vin >= 0 ? '+' : ''}
                  {vin.toFixed(2)} V
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  id="dlf-vin-range"
                  type="range"
                  min={sweepBounds.min}
                  max={sweepBounds.max}
                  step={sweepBounds.step}
                  value={vin}
                  onChange={(e) => setVin(Number(e.target.value))}
                  className="flex-1 min-w-[180px] accent-cyan-400 cursor-pointer"
                />
                <input
                  type="number"
                  aria-label="Input voltage V_in in Volts"
                  data-testid="dlf-vin-input"
                  min={sweepBounds.min}
                  max={sweepBounds.max}
                  step={sweepBounds.step}
                  value={vin}
                  onChange={(e) => setVin(Number(e.target.value))}
                  className="w-24 rounded-lg border border-slate-700 bg-[#0d1526] px-2.5 py-1.5 text-xs sm:text-sm font-mono text-slate-100 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {/* Quick Sweep Voltage Steps */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-mono text-slate-400">
                  Quick V_in Sweep Points (LOW → Transition → HIGH):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sweepBounds.quickVin.map((qv, idx) => (
                    <button
                      key={qv}
                      type="button"
                      data-testid={`dlf-quick-${idx}`}
                      onClick={() => {
                        setVin(qv);
                        setStatusMsg(`Set input voltage V_in = ${qv.toFixed(2)} V.`);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                        Math.abs(vin - qv) < 0.01
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                          : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-sky-500/60'
                      }`}
                    >
                      {qv >= 0 ? `+${qv.toFixed(2)}` : qv.toFixed(2)} V
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Record Button & Uncapped Progress Counter */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div
                className="text-xs sm:text-sm font-mono text-slate-200"
                data-testid="dlf-progress-count"
              >
                Recorded: <strong>{readings.length}</strong> reading{readings.length === 1 ? '' : 's'} (
                {LOGIC_FAMILIES_MIN_READINGS} distinct required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Record 5–7 points spanning LOW, transition, and HIGH regions for a smooth VTC plot.
              </div>
            </div>

            <button
              type="button"
              data-testid="dlf-record-btn"
              onClick={handleRecordReading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record VTC Sweep Point
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="dlf-status-msg"
              className="rounded-lg border border-slate-700 bg-[#080e1c] px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data" className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="dlf-table-count">
              ({readings.length} reading{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-xs sm:text-sm font-mono text-left border-collapse">
            <thead className="bg-[#080e1c] text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">V_in (V)</th>
                <th className="px-3 py-2.5">V_out (V)</th>
                <th className="px-3 py-2.5">V_IL / V_IH (V)</th>
                <th className="px-3 py-2.5">V_OL / V_OH (V)</th>
                <th className="px-3 py-2.5">NM_H / NM_L (V)</th>
                <th className="px-3 py-2.5">P_D / t_pd</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch DC Power ON, sweep V_in, and click{' '}
                    <strong>Record VTC Sweep Point</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-amber-300 font-bold">{r.vin.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      {r.voutMeasured.toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 text-sky-300">
                      {r.vILmax.toFixed(2)} / {r.vIHmin.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.vOLmax.toFixed(2)} / {r.vOHmin.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-emerald-200">
                      {r.nmH.toFixed(2)} / {r.nmL.toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-cyan-300">
                      {r.powerMw} mW · {r.delayNs.toFixed(1)} ns
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete logic family reading ${idx + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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
      </section>

      {/* Live Graph: Voltage Transfer Curve V_out vs V_in */}
      <DigitalLogicFamiliesGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="NM_H = V_OH,min − V_IH,min  |  NM_L = V_IL,max − V_OL,max  |  SPP = P_D × t_pd"
        steps={calculationSteps}
        emptyText="Switch DC Power ON and record V_in sweep points above to view step-by-step noise margin, Speed-Power Product, and VTC deviation calculations."
      />

      {/* Result Section + TTL / CMOS / ECL Comparison Table */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={LOGIC_FAMILIES_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${LOGIC_FAMILIES_MIN_READINGS} distinct V_in sweep points to unlock logic-family analysis and the TTL vs CMOS vs ECL comparison table.`}
        discussion={
          summary.unlocked ? (
            <div className="space-y-4">
              <p>
                <strong>{summary.verdict}</strong>
              </p>

              {/* Speed, Power & Noise Margin Comparison Table across TTL, CMOS, ECL */}
              <div className="space-y-2" data-testid="dlf-comparison-table">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                  TTL vs CMOS vs ECL Comparison Table (Speed, Power &amp; Noise Margin)
                </h3>
                <div className="overflow-x-auto rounded-lg border border-slate-700/80 bg-[#080e1c]">
                  <table className="w-full text-xs font-mono text-left border-collapse">
                    <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
                      <tr>
                        <th className="px-2.5 py-2">Family</th>
                        <th className="px-2.5 py-2">Supply</th>
                        <th className="px-2.5 py-2">V_OH / V_OL</th>
                        <th className="px-2.5 py-2">NM_H / NM_L</th>
                        <th className="px-2.5 py-2">Delay t_pd</th>
                        <th className="px-2.5 py-2">Power P_D</th>
                        <th className="px-2.5 py-2">SPP (P·t)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {comparisonRows.map((row) => {
                        const isActive = row.family === summary.recordedSetup.family;
                        return (
                          <tr
                            key={row.family}
                            className={isActive ? 'bg-emerald-500/10 text-emerald-200' : 'text-slate-300'}
                          >
                            <td className="px-2.5 py-2 font-bold">
                              {row.label}
                              {isActive && (
                                <span className="ml-1.5 text-[10px] text-emerald-300">(Measured)</span>
                              )}
                            </td>
                            <td className="px-2.5 py-2">{row.supply}</td>
                            <td className="px-2.5 py-2">
                              {row.vOHmin} / {row.vOLmax}
                            </td>
                            <td className="px-2.5 py-2 font-bold text-amber-300">
                              {row.nmH} / {row.nmL}
                            </td>
                            <td className="px-2.5 py-2 text-sky-300">{row.delayNs}</td>
                            <td className="px-2.5 py-2">{row.powerMw}</td>
                            <td className="px-2.5 py-2">{row.sppPj}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={DLF_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={DLF_VIVA} />
    </ExperimentShell>
  );
};
