import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
  Radio,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GmCounterGraph } from '../components/GmCounterGraph';
import { GmCounterSvg } from '../components/GmCounterSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  GM_COUNTER_PRECAUTIONS,
  GM_COUNTER_REPORT,
  GM_COUNTER_TEXTS,
  GM_COUNTER_VIVA,
} from '../data/content/gm-counter-plateau';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  GM_GATE_TIME_OPTIONS,
  GM_MIN_PLATEAU_POINTS,
  GM_TUBES,
  GM_TUBE_LIST,
  GmReading,
  GmTubeId,
  computeGmLiveState,
  computeGmSummary,
  createGmReading,
  validateGmReading,
} from '../utils/gmCounterPlateau';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'gm-counter-plateau';

export const GmCounterPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<GmReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.kind}:${Math.round(r.voltageV)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        tubeId: (readings[0]?.tubeId ?? 'gm-tube-a') as GmTubeId,
        gateTimeS: readings[0]?.gateTimeS ?? 60,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // EHT High Voltage supply ALWAYS starts OFF (including after reload)
  const [hvOn, setHvOn] = useState(false);
  const [tubeId, setTubeId] = useState<GmTubeId>(initialSettings.tubeId);
  const [sourceIn, setSourceIn] = useState(false); // Start Source OUT so student measures background first
  const [voltageV, setVoltageV] = useState<number>(460);
  const [gateTimeS, setGateTimeS] = useState<number>(initialSettings.gateTimeS);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { tubeId, gateTimeS });

  const tube = GM_TUBES[tubeId];

  const live = useMemo(
    () =>
      computeGmLiveState({
        hvOn,
        tubeId,
        sourceIn,
        voltageV,
        gateTimeS,
      }),
    [hvOn, tubeId, sourceIn, voltageV, gateTimeS]
  );

  const validation = useMemo(() => validateGmReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeGmSummary(readings, tubeId, gateTimeS),
    [readings, tubeId, gateTimeS]
  );

  const handleToggleHv = () => {
    setHvOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `EHT High Voltage supply switched ON (${voltageV} V).`
          : 'EHT High Voltage supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectTube = (nextTube: GmTubeId) => {
    setTubeId(nextTube);
    if (readings.length > 0 && readings[0].tubeId !== nextTube) {
      setStatusMessage(
        'G-M tube changed after recording readings. Existing rows and Result remain visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${GM_TUBES[nextTube].safeLabel}.`);
    }
  };

  const handleSelectGateTime = (nextTime: number) => {
    setGateTimeS(nextTime);
    if (readings.length > 0 && readings[0].gateTimeS !== nextTime) {
      setStatusMessage(
        `Counting time changed to ${nextTime} s after recording readings. Existing rows and Result remain visible and frozen under the recorded setup.`
      );
    } else {
      setStatusMessage(`Set fixed scaler gate time t = ${nextTime} s.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedTubeId && summary.recordedGateTimeS !== null) {
      setTubeId(summary.recordedTubeId);
      setGateTimeS(summary.recordedGateTimeS);
      setStatusMessage(
        `Restored recorded setup (${GM_TUBES[summary.recordedTubeId].safeLabel}, t = ${summary.recordedGateTimeS} s).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record count yet.');
      return;
    }
    const row = createGmReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'background'
        ? `Recorded Background count at ${row.voltageV} V: ${row.counts} counts in ${row.gateTimeS} s → R_bg = ${row.totalRateCpm.toFixed(1)} cpm.`
        : `Recorded Source count at ${row.voltageV} V: ${row.counts} counts in ${row.gateTimeS} s → R_total = ${row.totalRateCpm.toFixed(1)} cpm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all G-M counter readings.');
  };

  const handleResetBench = () => {
    setHvOn(false);
    setSourceIn(false);
    setVoltageV(460);
    setStatusMessage('G-M counter bench reset. EHT High Voltage supply is OFF.');
  };

  const nextVoltagePreset = useMemo(() => {
    const kind = sourceIn ? 'source' : 'background';
    return (
      tube.voltagePresets.find(
        (v) => !readings.some((r) => r.kind === kind && Math.abs(r.voltageV - v) < 1)
      ) ?? tube.voltagePresets[0]
    );
  }, [tube.voltagePresets, readings, sourceIn]);

  const recordedTube = GM_TUBES[summary.recordedTubeId ?? tubeId];
  const recordedGateTime = summary.recordedGateTimeS ?? gateTimeS;

  // Step-by-step calculations strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.meanBgRateCpm !== null) {
      steps.push({
        title: '1. Background Count Rate R_bg (Source OUT)',
        expression: `Mean of ${summary.backgroundReadings.length} background run(s) over t = ${recordedGateTime} s`,
        result: `R_bg = ${summary.meanBgRateCpm.toFixed(1)} cpm`,
      });
    }

    if (summary.sourceReadings.length > 0 && summary.meanBgRateCpm !== null) {
      const sample =
        summary.sourceReadings.find((r) => r.netRateCpm > 0) ?? summary.sourceReadings[0];
      steps.push({
        title: '2. Net Count Rate Subtraction R_net = R_total − R_bg',
        expression: `At V = ${sample.voltageV} V: R_total = (${sample.counts} / ${sample.gateTimeS}) × 60 = ${sample.totalRateCpm.toFixed(1)} cpm → R_net = ${sample.totalRateCpm.toFixed(1)} − ${summary.meanBgRateCpm.toFixed(1)}`,
        result: `R_net = ${sample.netRateCpm.toFixed(1)} cpm`,
      });
    }

    if (
      summary.plateauStartV !== null &&
      summary.plateauEndV !== null &&
      summary.plateauLengthV !== null &&
      summary.operatingVoltageV !== null &&
      summary.plateauStartNetRateCpm !== null &&
      summary.plateauEndNetRateCpm !== null &&
      summary.plateauSlopePctPer100V !== null
    ) {
      const r1 = summary.plateauStartNetRateCpm;
      const r2 = summary.plateauEndNetRateCpm;
      const rAvg = (r1 + r2) / 2;

      steps.push({
        title: '3. Plateau Length L = V₂ − V₁ & Operating Voltage V_op = (V₁ + V₂) / 2',
        expression: `Detected ${summary.plateauPointCount} plateau readings from V₁ = ${summary.plateauStartV} V to V₂ = ${summary.plateauEndV} V`,
        result: `L = ${summary.plateauLengthV} V · V_op = ${summary.operatingVoltageV.toFixed(1)} V`,
      });

      steps.push({
        title: '4. Plateau Slope (% per 100 V)',
        expression: `R_avg = (${r1.toFixed(1)} + ${r2.toFixed(1)}) / 2 = ${rAvg.toFixed(1)} cpm → Slope = [(${r2.toFixed(1)} − ${r1.toFixed(1)}) / ${rAvg.toFixed(1)}] × (100 / ${summary.plateauLengthV}) × 100%`,
        result: `Slope = ${summary.plateauSlopePctPer100V.toFixed(2)}% per 100 V`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedGateTime]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.plateauLengthV === null ||
      summary.plateauSlopePctPer100V === null ||
      summary.operatingVoltageV === null
    ) {
      return [];
    }
    return [
      `Plateau Length: L = ${summary.plateauLengthV} V (${summary.plateauStartV}–${summary.plateauEndV} V · ${summary.lengthErrorPct!.toFixed(2)}% err vs nominal ${summary.truePlateauLengthV} V)`,
      `Plateau Slope: ${summary.plateauSlopePctPer100V.toFixed(2)}% per 100 V (Nominal: ${summary.trueSlopePctPer100V.toFixed(1)}%/100 V · ${summary.slopeErrorPct!.toFixed(2)}% err)`,
      `Recommended Operating Voltage: V_op = ${summary.operatingVoltageV.toFixed(1)} V (Nominal: ${summary.trueOperatingVoltageV} V · ${summary.vopErrorPct!.toFixed(2)}% err)`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Type',
    'Voltage V (V)',
    'Counts N',
    'Time t (s)',
    'Total Rate (cpm)',
    'Net Rate (cpm)',
  ];
  const reportTableRows = readings.map((r) => {
    const net =
      r.kind === 'background'
        ? 'Bg Ref'
        : Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0)).toFixed(1);
    return [
      r.kind === 'background' ? 'Background' : 'Source IN',
      String(r.voltageV),
      String(r.counts),
      String(r.gateTimeS),
      r.totalRateCpm.toFixed(1),
      net,
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sourceReadings.length < 2) return undefined;
    return {
      title: 'G-M Counter Plateau Characteristic: Net Count Rate (cpm) vs Applied Voltage (V)',
      xLabel: 'Applied High Voltage V (V)',
      yLabel: 'Net Count Rate R_net (cpm)',
      series: [
        {
          name: 'Net Count Rate',
          kind: 'line',
          color: '#0284c7',
          points: summary.sourceReadings.map((r) => ({ x: r.voltageV, y: r.netRateCpm })),
        },
      ],
    };
  }, [summary.sourceReadings]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={hvOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {hvOn ? 'EHT ON' : 'OFF'}
        </span>
        <span className="text-amber-300">{voltageV} V</span>
        <span className="text-sky-300">{sourceIn ? 'Src IN' : 'Bg OUT'}</span>
        <span className="text-emerald-300">
          {hvOn ? `${live.totalRateCpm.toFixed(0)} cpm` : '—'}
        </span>
        <span className="text-slate-300" data-testid="gm-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleHv}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            hvOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {hvOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setVoltageV(nextVoltagePreset)}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextVoltagePreset} V
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="G-M Counter Plateau and Operating Voltage"
      subtitle="Geiger–Müller Count Rate vs High Voltage Curve, Background Subtraction, Plateau Slope & Operating Voltage"
      footerFormula={GM_COUNTER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="gm-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {GM_COUNTER_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="G-M Counter Plateau and Operating Voltage"
          subtitle={`${recordedTube.shortName} · Gate t = ${recordedGateTime} s`}
          tableHeading="Observation Table: G-M Counter Background & Voltage Sweep Counts"
          content={GM_COUNTER_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.plateauLengthV !== null &&
            summary.plateauSlopePctPer100V !== null &&
            summary.operatingVoltageV !== null
              ? [
                  {
                    label: 'Plateau Length (V₂ − V₁)',
                    value: `${summary.plateauLengthV} V (${summary.plateauStartV}–${summary.plateauEndV} V · ${summary.lengthErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Plateau Slope (% per 100 V)',
                    value: `${summary.plateauSlopePctPer100V.toFixed(2)}% / 100 V (Nominal ${summary.trueSlopePctPer100V.toFixed(1)}% · ${summary.slopeErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Operating Voltage V_op',
                    value: `${summary.operatingVoltageV.toFixed(1)} V (Nominal ${summary.trueOperatingVoltageV} V · ${summary.vopErrorPct!.toFixed(2)}% err)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record Background count and Source voltage sweep across the plateau to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <GmCounterSvg live={live} meanBgRateCpm={summary.meanBgRateCpm} />
      </section>

      {/* Interactive EHT & Scaler Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              G-M Tube EHT Supply, Source Tray & Scaler Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: EHT Power + Tube Selector + Gate Time + Source Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">1. High Voltage (EHT) Supply</span>
            <button
              type="button"
              onClick={handleToggleHv}
              data-testid="gm-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                hvOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {hvOn ? 'EHT Power ON' : 'EHT Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="gm-tube-select" className="block text-xs font-mono text-slate-400">
              2. G-M Tube & Check Source
            </label>
            <select
              id="gm-tube-select"
              value={tubeId}
              onChange={(e) => handleSelectTube(e.target.value as GmTubeId)}
              data-testid="gm-tube-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {GM_TUBE_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">3. Counting Gate Time (t)</span>
            <div className="grid grid-cols-2 gap-1.5">
              {GM_GATE_TIME_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectGateTime(t)}
                  data-testid={`gm-time-${t}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    gateTimeS === t
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {t} s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">4. Radioactive Source Tray</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSourceIn(false)}
                data-testid="gm-source-out"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                  !sourceIn
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Source OUT (Bg)
              </button>
              <button
                type="button"
                onClick={() => setSourceIn(true)}
                data-testid="gm-source-in"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  sourceIn
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                Source IN
              </button>
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="gm-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Setup changed after recording {summary.totalReadings} reading(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible and
                frozen under the recorded setup. Restore the recorded setup to add more readings, or
                clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="gm-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Applied EHT Voltage Slider & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="gm-voltage-slider" className="text-xs font-mono text-slate-300 font-semibold">
              5. Applied EHT Voltage V (280 to 680 V in 10 V steps)
            </label>
            <span className="text-sm font-mono font-bold text-amber-300">V = {voltageV} V</span>
          </div>
          <input
            id="gm-voltage-slider"
            type="range"
            min={280}
            max={680}
            step={10}
            value={voltageV}
            onChange={(e) => setVoltageV(Number(e.target.value))}
            data-testid="gm-voltage-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {tube.voltagePresets.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVoltageV(v)}
                data-testid={`gm-v-preset-${v}`}
                className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  voltageV === v
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {v} V
              </button>
            ))}
          </div>
        </div>

        {/* Status / Gate Reason */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="gm-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="gm-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        {/* Record Button + Uncapped Progress Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="gm-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            {sourceIn ? 'Record Source Count' : 'Record Background Count'}
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="gm-readings-progress">
            Total readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (Background: {summary.backgroundReadings.length}/1+ · Source:{' '}
            {summary.sourceReadings.length}/{GM_MIN_PLATEAU_POINTS}+)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Background & Voltage Sweep Counts
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="gm-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">V (V)</th>
                  <th className="py-2.5 px-3">Counts N</th>
                  <th className="py-2.5 px-3">Time (s)</th>
                  <th className="py-2.5 px-3">Total (cpm)</th>
                  <th className="py-2.5 px-3">Net Rate (cpm)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch EHT ON, measure a Background count (Source OUT at 460–500 V), then switch Source IN and sweep voltage across the plateau.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => {
                    const netRate =
                      r.kind === 'background'
                        ? null
                        : Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0));
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <span
                            className={
                              r.kind === 'background'
                                ? 'text-sky-300 font-semibold'
                                : 'text-amber-300 font-semibold'
                            }
                          >
                            {r.kind === 'background' ? 'Background' : 'Source IN'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-amber-200">{r.voltageV}</td>
                        <td className="py-2 px-3 text-slate-200">{r.counts}</td>
                        <td className="py-2 px-3 text-slate-400">{r.gateTimeS}</td>
                        <td className="py-2 px-3 text-sky-200">{r.totalRateCpm.toFixed(1)}</td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {netRate !== null ? netRate.toFixed(1) : 'Bg Ref'}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete ${r.kind} reading at ${r.voltageV} V`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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
      </section>

      {/* Live Plateau Graph */}
      <GmCounterGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="R_net = R_total − R_bg  ·  Slope = [(R₂ − R₁)/R_avg] × (100/(V₂ − V₁)) × 100%  ·  V_op = (V₁ + V₂)/2"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record a Background count (Source OUT) and Source IN counts across the plateau to compute net count rates, plateau length, slope (% per 100 V), and operating voltage."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={GM_MIN_PLATEAU_POINTS + 1}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Background + Plateau readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              plateau results stay visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Plateau Length (V₂ − V₁)',
            value:
              summary.isUnlocked && summary.plateauLengthV !== null
                ? `${summary.plateauLengthV} V`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.plateauStartV !== null &&
              summary.plateauEndV !== null &&
              summary.lengthErrorPct !== null
                ? `(${summary.plateauStartV}–${summary.plateauEndV} V · ${summary.lengthErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'gm-result-length',
          },
          {
            label: 'Plateau Slope (% / 100 V)',
            value:
              summary.isUnlocked && summary.plateauSlopePctPer100V !== null
                ? `${summary.plateauSlopePctPer100V.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.slopeErrorPct !== null
                ? `(Nom ${summary.trueSlopePctPer100V.toFixed(1)}% · ${summary.slopeErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'gm-result-slope',
          },
          {
            label: 'Operating Voltage V_op',
            value:
              summary.isUnlocked && summary.operatingVoltageV !== null
                ? `${summary.operatingVoltageV.toFixed(1)} V`
                : '—',
            subValue:
              summary.isUnlocked && summary.vopErrorPct !== null
                ? `(Nom ${summary.trueOperatingVoltageV} V · ${summary.vopErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'gm-result-vop',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedTubeId ? (
            <p>
              <strong className="text-slate-100">Detector Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {GM_TUBES[summary.recordedTubeId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={GM_COUNTER_PRECAUTIONS} />

      {/* Viva Voce (8 questions) */}
      <GenericVivaSection
        heading="Viva Voce — G-M Counter Plateau and Operating Voltage"
        questions={GM_COUNTER_VIVA}
      />
    </ExperimentShell>
  );
};
