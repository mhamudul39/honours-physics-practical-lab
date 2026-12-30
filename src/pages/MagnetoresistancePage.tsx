import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Magnet,
  PlusCircle,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { MagnetoresistanceSvg } from '../components/MagnetoresistanceSvg';
import { MagnetoresistanceGraph } from '../components/MagnetoresistanceGraph';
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
  MR_CURRENT_PRESETS_MA,
  MR_MAX_FIELD_T,
  MR_MIN_READINGS,
  MR_QUICK_FIELDS_T,
  MR_SAMPLES,
  MR_SAMPLE_LIST,
  analyzeMagnetoresistance,
  isDuplicateMrField,
  simulateMagnetoresistance,
  type FieldPolarity,
  type MagnetoresistanceReading,
  type MagnetoresistanceSampleId,
  type MagnetoresistanceSetup,
} from '../utils/magnetoresistance';
import {
  MR_PRECAUTIONS,
  MR_REPORT,
  MR_TEXTS,
  MR_VIVA,
} from '../data/content/magnetoresistance';

const EXPERIMENT_ID = 'magnetoresistance';

export const MagnetoresistancePage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [sampleId, setSampleId] = useState<MagnetoresistanceSampleId>('bismuth');
  const [sampleCurrentMa, setSampleCurrentMa] = useState<number>(10);
  const [polarity, setPolarity] = useState<FieldPolarity>('forward');
  const [fieldMagT, setFieldMagT] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<MagnetoresistanceReading>(EXPERIMENT_ID);

  const activeSetup: MagnetoresistanceSetup = useMemo(
    () => ({ sampleId, sampleCurrentMa }),
    [sampleId, sampleCurrentMa]
  );

  const spec = MR_SAMPLES[sampleId];

  const currentMeasurement = useMemo(
    () => simulateMagnetoresistance(fieldMagT, polarity, activeSetup),
    [fieldMagT, polarity, activeSetup]
  );

  const summary = useMemo(
    () => analyzeMagnetoresistance(readings, activeSetup),
    [readings, activeSetup]
  );

  const recordedSpec = MR_SAMPLES[summary.recordedSetup.sampleId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `Electromagnet & Probe Supply Power ON (${spec.shortName}, I = ${sampleCurrentMa} mA). Record B = 0.00 T first, then sweep forward (+B) and reversed (−B).`
          : 'Electromagnet & Probe Supply switched OFF. Apparatus returned to standby.'
      );
      return next;
    });
  };

  const handleRestoreRecordedSetup = () => {
    setSampleId(summary.recordedSetup.sampleId);
    setSampleCurrentMa(summary.recordedSetup.sampleCurrentMa);
    setStatusMsg(
      `Restored recorded setup: ${recordedSpec.shortName} at I = ${summary.recordedSetup.sampleCurrentMa} mA.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('Power is OFF. Switch Electromagnet & Probe Supply Power ON before recording.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Setup changed (recorded table uses ${recordedSpec.shortName}, I = ${summary.recordedSetup.sampleCurrentMa} mA). Restore that setup or clear the table first.`
      );
      return;
    }
    if (isDuplicateMrField(readings, currentMeasurement.signedFieldT)) {
      setStatusMsg(
        `Duplicate field refused: a reading near B = ${currentMeasurement.signedFieldT >= 0 ? '+' : ''}${currentMeasurement.signedFieldT.toFixed(2)} T is already recorded. Change field or flip polarity.`
      );
      return;
    }

    const nextRow: MagnetoresistanceReading = {
      id: `mr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setup: { ...activeSetup },
      ...currentMeasurement,
    };

    const updated = [...readings, nextRow].sort((a, b) => a.signedFieldT - b.signedFieldT);
    setReadings(updated);
    setStatusMsg(
      `Recorded B = ${nextRow.signedFieldT >= 0 ? '+' : ''}${nextRow.signedFieldT.toFixed(2)} T: V = ${nextRow.voltageMv.toFixed(3)} mV, R(B) = ${nextRow.resistanceOhm.toFixed(3)} Ω.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed field reading and recalculated MR vs B² regression.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all magnetoresistance readings.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [
      {
        title: `1. Zero-Field Baseline R(0) & Max-Field Resistance (${recordedSpec.shortName})`,
        expression: `${summary.hasZeroFieldReading ? 'Measured at B = 0.00 T' : 'Extrapolated intercept'}: R(0) = ${summary.r0UsedOhm.toFixed(4)} Ω   (constant I = ${summary.recordedSetup.sampleCurrentMa.toFixed(1)} mA)\nAt maximum recorded |B| = ${summary.maxFieldT.toFixed(2)} T: MR = [R(B) − R(0)] / R(0) = ${(summary.mrAtMaxFieldPct / 100).toFixed(5)}`,
        result: `Max MR = ${summary.mrAtMaxFieldPct.toFixed(2)}%`,
      },
    ];

    if (summary.ready) {
      steps.push(
        {
          title: '2. Through-Origin Slope of MR vs B² (Quadratic Coefficient a)',
          expression: `a = Σ(B² · MR) / Σ(B⁴) = ${summary.sumB2Mr.toFixed(6)} / ${summary.sumB4.toFixed(6)}   [N = ${summary.count} readings]\nIn percentage units: slope = 100 · a = ${summary.measuredCoeffAPct.toFixed(2)} %/T²   (R² = ${summary.rSquared.toFixed(5)})`,
          result: `a = ${summary.measuredCoeffA.toFixed(4)} T⁻²`,
        },
        {
          title: '3. Percentage Error vs Stated Probe Coefficient',
          expression: `% Error = |a_measured − a_stated| / a_stated × 100%\n= |${summary.measuredCoeffA.toFixed(4)} − ${summary.statedCoeffA.toFixed(3)}| / ${summary.statedCoeffA.toFixed(3)} × 100%`,
          result: `${summary.percentError.toFixed(2)} %`,
        },
        {
          title: '4. Positive (+B) vs Reversed (−B) Even-Symmetry Check',
          expression:
            summary.symmetryPairs.length > 0
              ? summary.symmetryPairs
                  .map(
                    (p) =>
                      `|B| = ${p.fieldMagnitudeT.toFixed(2)} T: MR(+B) = ${p.mrPosPct.toFixed(2)}% vs MR(−B) = ${p.mrNegPct.toFixed(2)}% (Δ = ${p.diffPct.toFixed(2)}%)`
                  )
                  .join('\n')
              : 'Only one polarity recorded so far. Record reversed (−B) points to verify MR(+B) = MR(−B) symmetry.',
          result:
            summary.meanSymmetryDiffPct !== null
              ? `Mean Δ = ${summary.meanSymmetryDiffPct.toFixed(2)}%`
              : 'Pending −B',
        }
      );
    }
    return steps;
  }, [readings, summary, recordedSpec.shortName]);

  const resultItems = useMemo(() => {
    if (!summary.ready) return [];
    return [
      {
        label: 'Magnetoresistance Constant a',
        value: `${summary.measuredCoeffA.toFixed(4)} T⁻²`,
        subValue: `${summary.measuredCoeffAPct.toFixed(2)} %/T² · Stated: ${summary.statedCoeffA.toFixed(3)} T⁻²`,
        tone: 'emerald' as const,
        testId: 'mr-result-a',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `R² = ${summary.rSquared.toFixed(5)} across ${summary.count} points`,
        tone: 'amber' as const,
        testId: 'mr-result-error',
      },
      {
        label: `MR at Max Field (${summary.maxFieldT.toFixed(2)} T) & Symmetry`,
        value: `${summary.mrAtMaxFieldPct.toFixed(2)}%`,
        subValue:
          summary.symmetryPairs.length > 0
            ? `±B symmetric (${summary.symmetryPairs.length} pairs, Δ = ${summary.meanSymmetryDiffPct?.toFixed(2)}%)`
            : 'Add reversed (−B) points to verify symmetry',
        tone: 'sky' as const,
        testId: 'mr-result-sym',
      },
    ];
  }, [summary]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length < 2) return undefined;
    const pts = readings.map((r) => ({
      x: r.fieldSquaredT2,
      y: ((r.resistanceOhm - summary.r0UsedOhm) / summary.r0UsedOhm) * 100,
    }));
    const maxB2 = Math.max(...pts.map((p) => p.x), 0.36);
    return {
      title: `Linearized Magnetoresistance MR (%) vs B² (${recordedSpec.shortName})`,
      xLabel: 'Magnetic Field Squared B² (T²)',
      yLabel: 'Magnetoresistance MR (%)',
      series: [
        {
          name: 'Measured MR (%)',
          kind: 'scatter',
          color: '#059669',
          points: pts,
        },
        {
          name: `Origin Fit (a = ${summary.measuredCoeffA.toFixed(4)} T⁻²)`,
          kind: 'line',
          color: '#0284c7',
          points: [
            { x: 0, y: 0 },
            { x: maxB2, y: summary.measuredCoeffAPct * maxB2 },
          ],
        },
      ],
    };
  }, [readings, summary, recordedSpec.shortName]);

  const reportColumns = [
    '#',
    'Polarity',
    'I_m (A)',
    'B (T)',
    'B² (T²)',
    'I (mA)',
    'V (mV)',
    'R(B) (Ω)',
    'MR (%)',
  ];

  const reportRows = readings.map((r, idx) => {
    const mrPct = ((r.resistanceOhm - summary.r0UsedOhm) / summary.r0UsedOhm) * 100;
    return [
      String(idx + 1),
      r.signedFieldT < -0.005 ? 'Reversed (−B)' : r.signedFieldT > 0.005 ? 'Forward (+B)' : 'Zero (0)',
      r.magnetCurrentA.toFixed(2),
      `${r.signedFieldT >= 0 ? '+' : ''}${r.signedFieldT.toFixed(2)}`,
      r.fieldSquaredT2.toFixed(4),
      r.sampleCurrentMa.toFixed(1),
      r.voltageMv.toFixed(3),
      r.resistanceOhm.toFixed(3),
      mrPct.toFixed(2),
    ];
  });

  const resultStatement = summary.ready
    ? `For ${recordedSpec.name} at constant probe current I = ${summary.recordedSetup.sampleCurrentMa.toFixed(1)} mA (zero-field resistance R(0) = ${summary.r0UsedOhm.toFixed(3)} Ω), the magnetoresistance reached ${summary.mrAtMaxFieldPct.toFixed(2)}% at |B| = ${summary.maxFieldT.toFixed(2)} T. Fitting MR = a B² through the origin gave a = ${summary.measuredCoeffA.toFixed(4)} T⁻² (${summary.measuredCoeffAPct.toFixed(2)} %/T², R² = ${summary.rSquared.toFixed(5)}), within ${summary.percentError.toFixed(2)}% of the stated probe constant ${summary.statedCoeffA.toFixed(3)} T⁻².${summary.symmetryPairs.length > 0 ? ` Even field-reversal symmetry MR(+B) = MR(−B) was verified across ${summary.symmetryPairs.length} matched ±B pairs (mean difference ${summary.meanSymmetryDiffPct?.toFixed(2)}%).` : ''}`
    : `Record at least ${MR_MIN_READINGS} magnetic field readings (starting from B = 0.00 T) to determine the magnetoresistance coefficient a.`;

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={MR_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Magnetoresistance Observation Log (${recordedSpec.name}, I = ${summary.recordedSetup.sampleCurrentMa.toFixed(1)} mA)`}
      content={MR_REPORT}
      columns={reportColumns}
      rows={reportRows}
      resultItems={
        summary.ready
          ? resultItems.map((it) => ({
              label: it.label,
              value: it.subValue ? `${it.value} (${it.subValue})` : it.value,
            }))
          : [{ label: 'Status', value: resultStatement }]
      }
      calculationSteps={calculationSteps}
      calculationSummary={[resultStatement]}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn
            ? `B=${currentMeasurement.signedFieldT >= 0 ? '+' : ''}${currentMeasurement.signedFieldT.toFixed(2)}T`
            : 'POWER OFF'}
        </span>
        <span className="text-amber-300">
          {powerOn ? `R=${currentMeasurement.resistanceOhm.toFixed(2)}Ω` : 'Standby'}
        </span>
        <span className="text-sky-300">
          {powerOn ? `MR=${currentMeasurement.previewMrPercent.toFixed(1)}%` : '—'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length}/{MR_MIN_READINGS}+
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={MR_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={MR_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {MR_TEXTS.objective}
          </p>
        </section>
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <MagnetoresistanceSvg
          powerOn={powerOn}
          setup={activeSetup}
          measurement={currentMeasurement}
        />

        {/* Sticky Live Readout Strip */}
        <div
          data-testid="mr-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Magnetic Field B</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn
                  ? `${currentMeasurement.signedFieldT >= 0 ? '+' : ''}${currentMeasurement.signedFieldT.toFixed(2)} T (I_m = ${currentMeasurement.magnetCurrentA.toFixed(2)} A)`
                  : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Probe Voltage V</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="mr-voltage-readout">
                {powerOn ? `${currentMeasurement.voltageMv.toFixed(3)} mV` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Resistance R(B) = V/I</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn ? `${currentMeasurement.resistanceOhm.toFixed(3)} Ω` : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Magnetoresistance MR</div>
              <div className="font-bold text-pink-300 mt-0.5">
                {powerOn ? `+${currentMeasurement.previewMrPercent.toFixed(2)}%` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Electromagnet &amp; Probe Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="mr-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Magnet & Probe Power: ON' : 'Magnet & Probe Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="mr-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your observation table and Result remain frozen to{' '}
                  <strong>
                    {recordedSpec.shortName} at I = {summary.recordedSetup.sampleCurrentMa} mA
                  </strong>
                  . Restore that setup to add more field points or clear the table to test{' '}
                  {spec.shortName}.
                </span>
              </div>
              <button
                type="button"
                data-testid="mr-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Sample Probe & 2. Constant Probe Current */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Magnetoresistance Probe Sample
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {MR_SAMPLE_LIST.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`mr-sample-${s.id}`}
                    onClick={() => setSampleId(s.id)}
                    className={`px-3 py-2 rounded-lg border text-left text-xs font-mono cursor-pointer transition ${
                      sampleId === s.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>{s.shortName}</div>
                    <div className="text-[11px] text-slate-400 font-normal">
                      a = {s.statedCoeffA.toFixed(3)} T⁻²
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 uppercase tracking-wider">2. Constant Sample Current I</span>
                <span className="text-sky-300 font-bold">{sampleCurrentMa} mA</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {MR_CURRENT_PRESETS_MA.map((val) => (
                  <button
                    key={val}
                    type="button"
                    data-testid={`mr-current-${val}`}
                    onClick={() => setSampleCurrentMa(val)}
                    className={`py-2 rounded-lg border text-xs font-mono cursor-pointer ${
                      sampleCurrentMa === val
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {val} mA
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Kept fixed while sweeping B from 0 to ±{MR_MAX_FIELD_T.toFixed(2)} T
              </div>
            </div>
          </div>

          {/* 3. Field Polarity & Electromagnet Field Control */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Magnet className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>
                  3. Magnetic Field |B| (0.00–{MR_MAX_FIELD_T.toFixed(2)} T) &amp; Polarity
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="mr-polarity-forward"
                  onClick={() => setPolarity('forward')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md border text-xs font-mono font-bold cursor-pointer ${
                    polarity === 'forward'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  Forward (+B)
                </button>
                <button
                  type="button"
                  data-testid="mr-polarity-reversed"
                  onClick={() => setPolarity('reversed')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md border text-xs font-mono font-bold cursor-pointer ${
                    polarity === 'reversed'
                      ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  Reversed (−B)
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={MR_MAX_FIELD_T}
                step={0.02}
                value={fieldMagT}
                onChange={(e) => setFieldMagT(Number(e.target.value))}
                aria-label="Magnetic field magnitude in tesla"
                className="flex-1 accent-emerald-400 cursor-pointer"
              />
              <span className="w-24 text-right font-mono text-xs text-emerald-200 font-bold">
                {currentMeasurement.signedFieldT >= 0 ? '+' : ''}
                {currentMeasurement.signedFieldT.toFixed(2)} T
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">
                Quick {polarity === 'forward' ? '+B' : '−B'} Steps:
              </span>
              {MR_QUICK_FIELDS_T.map((mag) => {
                const signed = mag === 0 ? 0 : polarity === 'forward' ? mag : -mag;
                const alreadyTaken = readings.some(
                  (r) => Math.abs(r.signedFieldT - signed) < 0.015
                );
                return (
                  <button
                    key={`${polarity}-${mag}`}
                    type="button"
                    data-testid={`mr-field-${polarity}-${mag.toFixed(2)}`}
                    onClick={() => setFieldMagT(mag)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                      Math.abs(fieldMagT - mag) < 0.005
                        ? polarity === 'forward'
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-bold'
                          : 'bg-purple-500/25 border-purple-400 text-purple-100 font-bold'
                        : alreadyTaken
                          ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {signed >= 0 && mag > 0 ? '+' : ''}
                    {signed.toFixed(2)} T{alreadyTaken ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                data-testid="mr-record-btn"
                onClick={handleRecordReading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                Record Reading at {currentMeasurement.signedFieldT >= 0 ? '+' : ''}
                {currentMeasurement.signedFieldT.toFixed(2)} T
              </button>

              <span className="text-xs font-mono text-slate-400">
                Recorded: <strong className="text-slate-200">{readings.length}</strong> /{' '}
                {MR_MIN_READINGS}+ points ({summary.positiveCount} +B, {summary.negativeCount} −B)
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="mr-status"
              className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-mono text-cyan-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table — R(B) &amp; Magnetoresistance Ratio
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="mr-table-count">
              ({readings.length} reading{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-[#080e1c] text-slate-300 border-b border-slate-800">
                <th className="px-2.5 py-2.5">#</th>
                <th className="px-2.5 py-2.5">Polarity</th>
                <th className="px-2.5 py-2.5">I_m (A)</th>
                <th className="px-2.5 py-2.5">B (T)</th>
                <th className="px-2.5 py-2.5">B² (T²)</th>
                <th className="px-2.5 py-2.5">I (mA)</th>
                <th className="px-2.5 py-2.5">V (mV)</th>
                <th className="px-2.5 py-2.5">R(B) (Ω)</th>
                <th className="px-2.5 py-2.5">MR (%)</th>
                <th className="px-2.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-6 text-center text-slate-400">
                    No readings recorded yet. Switch Power ON, record B = 0.00 T for R(0), sweep at
                    least {MR_MIN_READINGS} field values up to 0.60 T, then reverse polarity (−B) to
                    check symmetry.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => {
                  const mrPct =
                    summary.r0UsedOhm > 0
                      ? ((r.resistanceOhm - summary.r0UsedOhm) / summary.r0UsedOhm) * 100
                      : 0;
                  const isNeg = r.signedFieldT < -0.005;
                  const isZero = Math.abs(r.signedFieldT) < 0.005;
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-2.5 py-2 text-slate-400">{idx + 1}</td>
                      <td className="px-2.5 py-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            isZero
                              ? 'bg-slate-700/60 text-slate-200'
                              : isNeg
                                ? 'bg-purple-500/15 text-purple-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                          }`}
                        >
                          {isZero ? 'Zero' : isNeg ? '−B Rev' : '+B Fwd'}
                        </span>
                      </td>
                      <td className="px-2.5 py-2">{r.magnetCurrentA.toFixed(2)}</td>
                      <td className="px-2.5 py-2 font-semibold text-emerald-200">
                        {r.signedFieldT >= 0 ? '+' : ''}
                        {r.signedFieldT.toFixed(2)}
                      </td>
                      <td className="px-2.5 py-2 text-sky-300">{r.fieldSquaredT2.toFixed(4)}</td>
                      <td className="px-2.5 py-2">{r.sampleCurrentMa.toFixed(1)}</td>
                      <td className="px-2.5 py-2 text-amber-300">{r.voltageMv.toFixed(3)}</td>
                      <td className="px-2.5 py-2 font-semibold">{r.resistanceOhm.toFixed(3)}</td>
                      <td className="px-2.5 py-2 text-pink-300 font-semibold">
                        {mrPct.toFixed(2)}%
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading at B = ${r.signedFieldT.toFixed(2)} T`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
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
      </section>

      {/* Live Graphs */}
      <section id="graph" className="scroll-mt-20">
        <MagnetoresistanceGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="R(B) = V/I  |  MR = [R(B) − R(0)] / R(0)  |  MR = a B²  |  a = Σ(B²·MR) / Σ(B⁴)"
        steps={calculationSteps}
        emptyText={`Switch Power ON, record B = 0.00 T and at least ${MR_MIN_READINGS} field values (+B and −B) to compute R(0), MR(%), and the quadratic constant a.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={MR_MIN_READINGS}
        locked={!summary.ready}
        requirementLabel={`Record at least ${MR_MIN_READINGS} distinct field readings (${readings.length}/${MR_MIN_READINGS}) to unlock the magnetoresistance constant a and symmetry Result.`}
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={MR_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={MR_VIVA} />
    </ExperimentShell>
  );
};
