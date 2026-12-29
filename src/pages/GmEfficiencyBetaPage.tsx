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
import { GmEfficiencyBetaGraph } from '../components/GmEfficiencyBetaGraph';
import { GmEfficiencyBetaSvg } from '../components/GmEfficiencyBetaSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  GM_BETA_PRECAUTIONS,
  GM_BETA_REPORT,
  GM_BETA_TEXTS,
  GM_BETA_VIVA,
} from '../data/content/gm-efficiency-beta';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  BQ_PER_MICROCURIE,
  GM_BETA_ACTIVITY_PRESETS_UCI,
  GM_BETA_DISTANCE_PRESETS_CM,
  GM_BETA_GATE_TIMES_S,
  GM_BETA_MIN_SOURCE_READINGS,
  GM_BETA_OPERATING_HV,
  GM_BETA_SOURCES,
  GM_BETA_SOURCE_LIST,
  GM_BETA_WINDOW_RADIUS_CM,
  GmBetaReading,
  GmBetaSetup,
  GmBetaSourceId,
  computeGmBetaLiveState,
  computeGmBetaSummary,
  createGmBetaReading,
  setupsMatch,
  validateGmBetaReading,
} from '../utils/gmEfficiencyBeta';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'gm-efficiency-beta';

export const GmEfficiencyBetaPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<GmBetaReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => (r.kind === 'background' ? `bg:${r.id}` : `src:${r.distanceCm.toFixed(1)}`),
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        sourceId: (readings[0]?.setup.sourceId ?? 'sr90-a') as GmBetaSourceId,
        activityMicroCi: readings[0]?.setup.activityMicroCi ?? 1.0,
        gateTimeS: readings[0]?.setup.gateTimeS ?? 60,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // EHT supply ALWAYS starts OFF (including after reload)
  const [hvOn, setHvOn] = useState(false);
  const [sourceId, setSourceId] = useState<GmBetaSourceId>(initialSettings.sourceId);
  const [activityText, setActivityText] = useState<string>(String(initialSettings.activityMicroCi));
  const [gateTimeS, setGateTimeS] = useState<number>(initialSettings.gateTimeS);
  const [sourceIn, setSourceIn] = useState(false); // Start Source OUT to record background first
  const [distanceCm, setDistanceCm] = useState<number>(5);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const parsedActivity = Number.parseFloat(activityText);
  const activeSetup: GmBetaSetup = useMemo(
    () => ({
      sourceId,
      activityMicroCi: Number.isFinite(parsedActivity) ? parsedActivity : NaN,
      gateTimeS,
    }),
    [sourceId, parsedActivity, gateTimeS]
  );

  usePersistExperimentSettings(EXPERIMENT_ID, {
    sourceId,
    activityMicroCi: Number.isFinite(parsedActivity) ? parsedActivity : 1.0,
    gateTimeS,
  });

  const live = useMemo(
    () =>
      computeGmBetaLiveState({
        hvOn,
        setup: activeSetup,
        sourceIn,
        distanceCm,
      }),
    [hvOn, activeSetup, sourceIn, distanceCm]
  );

  const validation = useMemo(() => validateGmBetaReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeGmBetaSummary(readings, activeSetup),
    [readings, activeSetup]
  );

  const handleToggleHv = () => {
    setHvOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `G-M EHT supply switched ON at plateau voltage (${GM_BETA_OPERATING_HV} V).`
          : 'G-M EHT supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectSource = (nextId: GmBetaSourceId) => {
    setSourceId(nextId);
    if (readings.length > 0 && readings[0].setup.sourceId !== nextId) {
      setStatusMessage(
        'Beta source changed after recording. Existing table and Result remain visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${GM_BETA_SOURCES[nextId].safeLabel}.`);
    }
  };

  const handleActivityChange = (raw: string) => {
    setActivityText(raw);
    const num = Number.parseFloat(raw);
    if (
      readings.length > 0 &&
      Number.isFinite(num) &&
      Math.abs(readings[0].setup.activityMicroCi - num) >= 1e-4
    ) {
      setStatusMessage(
        'Source activity A changed after recording. Existing table and Result remain visible and frozen under the recorded setup.'
      );
    }
  };

  const handleSelectGateTime = (nextTime: number) => {
    setGateTimeS(nextTime);
    if (readings.length > 0 && readings[0].setup.gateTimeS !== nextTime) {
      setStatusMessage(
        `Counter timer changed to ${nextTime} s after recording. Existing table and Result stay frozen under the recorded setup.`
      );
    } else {
      setStatusMessage(`Set fixed scaler counting gate time t = ${nextTime} s.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedSetup) {
      setSourceId(summary.recordedSetup.sourceId);
      setActivityText(String(summary.recordedSetup.activityMicroCi));
      setGateTimeS(summary.recordedSetup.gateTimeS);
      setStatusMessage(
        `Restored recorded setup (${GM_BETA_SOURCES[summary.recordedSetup.sourceId].safeLabel}, A = ${summary.recordedSetup.activityMicroCi.toFixed(2)} µCi, t = ${summary.recordedSetup.gateTimeS} s).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record count yet.');
      return;
    }
    const row = createGmBetaReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'background'
        ? `Recorded Background (Source OUT): ${row.counts} counts in ${row.setup.gateTimeS} s → R_bg = ${row.totalRateCps.toFixed(2)} cps.`
        : `Recorded Source IN at d = ${row.distanceCm.toFixed(1)} cm: ${row.counts} counts in ${row.setup.gateTimeS} s → R_total = ${row.totalRateCps.toFixed(2)} cps.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all beta efficiency readings.');
  };

  const handleResetBench = () => {
    setHvOn(false);
    setSourceIn(false);
    setDistanceCm(5);
    setStatusMessage('Apparatus reset. EHT High Voltage supply is OFF.');
  };

  const nextDistancePreset = useMemo(() => {
    return (
      GM_BETA_DISTANCE_PRESETS_CM.find(
        (d) => !readings.some((r) => r.kind === 'source' && Math.abs(r.distanceCm - d) < 0.2)
      ) ?? GM_BETA_DISTANCE_PRESETS_CM[0]
    );
  }, [readings]);

  const recordedSetup = summary.recordedSetup ?? activeSetup;
  const recordedSource = GM_BETA_SOURCES[recordedSetup.sourceId];

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.emissionRateBq !== null) {
      steps.push({
        title: '1. Beta Source Emission Rate S',
        expression: `S = A × 3.7 × 10⁴ = ${recordedSetup.activityMicroCi.toFixed(2)} µCi × ${BQ_PER_MICROCURIE.toLocaleString('en-US')} Bq/µCi`,
        result: `S = ${summary.emissionRateBq.toLocaleString('en-US')} Bq (s⁻¹)`,
      });
    }

    if (summary.meanBgRateCps !== null) {
      steps.push({
        title: '2. Mean Background Count Rate R_bg (Source OUT)',
        expression: `Mean of ${summary.backgroundReadings.length} background run(s) over t = ${recordedSetup.gateTimeS} s`,
        result: `R_bg = ${summary.meanBgRateCps.toFixed(2)} cps`,
      });
    }

    if (summary.sourceReadings.length > 0 && summary.meanBgRateCps !== null && summary.emissionRateBq !== null) {
      const sample = summary.sourceReadings[0];
      steps.push({
        title: `3. Net Count Rate & Solid-Angle Correction at d = ${sample.distanceCm.toFixed(1)} cm`,
        expression: `R_net = ${sample.totalRateCps.toFixed(2)} − ${summary.meanBgRateCps.toFixed(2)} = ${sample.netRateCps.toFixed(2)} cps · Ω/(4π) = ½[1 − ${sample.distanceCm.toFixed(1)}/√(${sample.distanceCm.toFixed(1)}² + ${GM_BETA_WINDOW_RADIUS_CM.toFixed(2)}²)] = ${sample.solidAngleFraction.toFixed(6)}`,
        result: `S·Ω/(4π) = ${sample.incidentRateBq.toFixed(2)} s⁻¹`,
      });
      steps.push({
        title: `4. Intrinsic & Absolute Efficiency at d = ${sample.distanceCm.toFixed(1)} cm`,
        expression: `ε_int = (${sample.netRateCps.toFixed(2)} / ${sample.incidentRateBq.toFixed(2)}) × 100%  |  ε_abs = (${sample.netRateCps.toFixed(2)} / ${summary.emissionRateBq.toLocaleString('en-US')}) × 100%`,
        result: `ε_int = ${sample.intrinsicEfficiencyPct.toFixed(2)}% · ε_abs = ${sample.absEfficiencyPct.toFixed(4)}%`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.meanIntrinsicEffPct !== null &&
      summary.fitSlope !== null &&
      summary.fitR2 !== null &&
      summary.slopeIntrinsicEffPct !== null &&
      summary.referenceEffPct !== null &&
      summary.pctError !== null
    ) {
      steps.push({
        title: '5. Mean Intrinsic Efficiency & Linear Fit (R_net vs 1/d²)',
        expression: `Mean across ${summary.sourceReadings.length} distances: ε_int = ${summary.meanIntrinsicEffPct.toFixed(2)}% | OLS Slope m = ${summary.fitSlope.toFixed(1)} cps·cm² (R² = ${summary.fitR2.toFixed(4)}) → ε_slope = ${summary.slopeIntrinsicEffPct.toFixed(2)}%`,
        result: `ε_int = ${summary.meanIntrinsicEffPct.toFixed(2)}% (Error: ${summary.pctError.toFixed(2)}%)`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedSetup]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.meanIntrinsicEffPct === null ||
      summary.meanAbsEffPct === null ||
      summary.fitSlope === null ||
      summary.fitR2 === null ||
      summary.referenceEffPct === null ||
      summary.pctError === null
    ) {
      return [];
    }
    return [
      `Mean Solid-Angle Corrected Intrinsic Efficiency: ε_int = ${summary.meanIntrinsicEffPct.toFixed(2)}% (Reference: ${summary.referenceEffPct.toFixed(1)}% · % Error = ${summary.pctError.toFixed(2)}%)`,
      `Mean Absolute Efficiency across shelf distances: ε_abs = ${summary.meanAbsEffPct.toFixed(4)}%`,
      `Linear Fit (R_net vs 1/d²): Slope = ${summary.fitSlope.toFixed(1)} cps·cm² · Linearity R² = ${summary.fitR2.toFixed(4)}`,
    ];
  }, [summary]);

  const printGraph: PrintGraphConfig | undefined = useMemo(() => {
    const valid = summary.sourceReadings.filter((r) => r.netRateCps > 0);
    if (valid.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      {
        name: 'Recorded Net Count Rate R_net',
        kind: 'scatter',
        color: '#0284c7',
        points: valid.map((r) => ({ x: r.invD2PerCm2, y: r.netRateCps })),
      },
    ];
    if (valid.length >= 3 && summary.fitSlope !== null && summary.fitIntercept !== null) {
      const minX = Math.min(...valid.map((r) => r.invD2PerCm2));
      const maxX = Math.max(...valid.map((r) => r.invD2PerCm2));
      series.push({
        name: 'Linear Best Fit (OLS)',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: minX, y: summary.fitSlope * minX + summary.fitIntercept },
          { x: maxX, y: summary.fitSlope * maxX + summary.fitIntercept },
        ],
      });
    }
    return {
      title: 'Net Beta Count Rate R_net (cps) vs 1 / d² (cm⁻²)',
      xLabel: 'Inverse Squared Distance 1 / d² (cm⁻²)',
      yLabel: 'Net Count Rate R_net (cps)',
      series,
    };
  }, [summary]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={GM_BETA_TEXTS.title}
      subtitle=""
      tableHeading="Beta Counting Efficiency Observation Table"
      content={GM_BETA_REPORT}
      columns={[
        'Type',
        'd (cm)',
        '1/d² (cm⁻²)',
        'Counts N',
        'R_total (cps)',
        'R_net (cps)',
        'Ω/(4π)',
        'ε_int (%)',
      ]}
      rows={readings.map((r) => {
        if (r.kind === 'background') {
          return ['Background', '—', '—', String(r.counts), r.totalRateCps.toFixed(2), 'Bg Ref', '—', '—'];
        }
        const comp = summary.sourceReadings.find((s) => s.id === r.id);
        return [
          'Source IN',
          r.distanceCm.toFixed(1),
          comp ? comp.invD2PerCm2.toFixed(5) : '—',
          String(r.counts),
          r.totalRateCps.toFixed(2),
          comp ? comp.netRateCps.toFixed(2) : '—',
          comp ? comp.solidAngleFraction.toFixed(6) : '—',
          comp ? `${comp.intrinsicEfficiencyPct.toFixed(2)}%` : '—',
        ];
      })}
      resultItems={
        summary.isUnlocked &&
        summary.meanIntrinsicEffPct !== null &&
        summary.referenceEffPct !== null &&
        summary.pctError !== null
          ? [
              {
                label: 'Recorded Setup',
                value: `${summary.referenceLabel ?? recordedSource.safeLabel} · A = ${recordedSetup.activityMicroCi.toFixed(2)} µCi (S = ${summary.emissionRateBq?.toLocaleString('en-US')} Bq) · t = ${recordedSetup.gateTimeS} s`,
              },
              {
                label: 'Intrinsic Beta Counting Efficiency ε_int',
                value: `${summary.meanIntrinsicEffPct.toFixed(2)}% (Slope method: ${summary.slopeIntrinsicEffPct?.toFixed(2)}%)`,
              },
              {
                label: 'Reference Value & Percentage Error',
                value: `Ref = ${summary.referenceEffPct.toFixed(1)}% · Percentage Error = ${summary.pctError.toFixed(2)}%`,
              },
            ]
          : [
              {
                label: 'Status',
                value:
                  summary.unlockReason ??
                  'Record 1 Background reading and at least 3 distinct distances d to unlock efficiency results.',
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={calculationSummary}
      graph={printGraph}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
        <span className={hvOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {hvOn ? 'EHT ON' : 'EHT OFF'}
        </span>
        <span className="text-amber-300">
          {sourceIn ? `d=${distanceCm.toFixed(1)}cm` : 'BG OUT'}
        </span>
        <span className="text-sky-300">{hvOn ? `${live.totalRateCps.toFixed(1)}cps` : '0cps'}</span>
        <span className="text-slate-300" data-testid="gmb-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleHv}
          className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
            hvOn
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {hvOn ? 'EHT ON' : 'EHT OFF'}
        </button>
        <button
          type="button"
          onClick={() => setSourceIn((v) => !v)}
          className="px-3 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/70 border border-sky-500/60 text-sky-200 cursor-pointer"
        >
          {sourceIn ? 'Src IN' : 'BG OUT'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-bold bg-amber-500 text-slate-950 cursor-pointer"
        >
          + Record
        </button>
      </div>
    </MobileStickyBar>
  );

  const setupChanged =
    readings.length > 0 && !setupsMatch(readings[0].setup, activeSetup);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={GM_BETA_TEXTS.title}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={GM_BETA_TEXTS.formulaBanner}
      mobileStickyBar={mobileStickyBar}
      reportModal={reportModal}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="gmb-objective"
        >
          <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {GM_BETA_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Live Readout Strip */}
      <section id="apparatus" className="scroll-mt-20">
        <GmEfficiencyBetaSvg live={live} />
      </section>

      {/* Interactive G-M Counting Bench Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive G-M Beta Counting Bench</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleHv}
              aria-pressed={hvOn}
              data-testid="gmb-hv-toggle"
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition-colors cursor-pointer ${
                hvOn
                  ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              EHT Supply ({GM_BETA_OPERATING_HV} V): {hvOn ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleResetBench}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {(summary.setupMismatch || setupChanged) && summary.recordedSetup && (
          <div
            data-testid="gmb-setup-mismatch"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-amber-200"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {summary.mismatchDetail} Existing observations and Result remain visible and frozen
                until you restore the recorded setup or clear the table.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="gmb-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 1: Beta Source Selector + Entered Source Activity A (µCi) + Timer Gate */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 1. Beta Source Selection (zero leakage) */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Sealed Beta Source
            </div>
            <div className="space-y-1.5">
              {GM_BETA_SOURCE_LIST.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSource(item.id)}
                  data-testid={`gmb-source-${item.id}`}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-mono border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    sourceId === item.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-100 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <span>{item.safeLabel}</span>
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 ml-2"
                    style={{ backgroundColor: item.accentHex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* 2. Calibrated Source Activity A (µCi) entered by student */}
          <div className="space-y-2">
            <label
              htmlFor="gmb-activity-input"
              className="block text-xs font-mono uppercase tracking-wider text-slate-400"
            >
              2. Beta Source Activity <span className="normal-case">A (µCi)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="gmb-activity-input"
                type="number"
                min={0.1}
                max={20}
                step={0.1}
                value={activityText}
                onChange={(e) => handleActivityChange(e.target.value)}
                data-testid="gmb-activity-input"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono text-white focus:border-amber-400 focus:outline-none"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">µCi</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {GM_BETA_ACTIVITY_PRESETS_UCI.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleActivityChange(String(val))}
                  className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                    Math.abs(parsedActivity - val) < 1e-4
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {val.toFixed(1)} µCi
                </button>
              ))}
            </div>
            <p className="text-[11px] font-mono text-slate-400">
              S = {live.emissionRateBq.toLocaleString('en-US')} Bq (1 µCi = 3.7×10⁴ s⁻¹)
            </p>
          </div>

          {/* 3. Counter Gate Timer t (s) */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              3. Counter Timer Gate <span className="normal-case">t (s)</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {GM_BETA_GATE_TIMES_S.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => handleSelectGateTime(sec)}
                  data-testid={`gmb-timer-${sec}`}
                  className={`py-2 rounded-lg text-xs font-mono border cursor-pointer ${
                    gateTimeS === sec
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {sec} s
                </button>
              ))}
            </div>
            <div className="pt-1">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                4. Source Position Mode
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSourceIn(false)}
                  data-testid="gmb-mode-bg"
                  className={`py-2 px-2 rounded-lg text-xs font-mono border cursor-pointer ${
                    !sourceIn
                      ? 'bg-rose-950/60 border-rose-400 text-rose-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  Source OUT (BG)
                </button>
                <button
                  type="button"
                  onClick={() => setSourceIn(true)}
                  data-testid="gmb-mode-source"
                  className={`py-2 px-2 rounded-lg text-xs font-mono border cursor-pointer ${
                    sourceIn
                      ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  Source IN
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Distance Slider & Shelf Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="gmb-distance-slider" className="text-xs font-mono text-slate-300">
              5. Source-to-Window Distance d:{' '}
              <span className="text-amber-300 font-bold">{distanceCm.toFixed(1)} cm</span>
              {' · '}
              <span className="text-sky-300">1/d² = {live.invD2PerCm2.toFixed(5)} cm⁻²</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setSourceIn(true);
                setDistanceCm(nextDistancePreset);
              }}
              data-testid="gmb-next-distance"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-sky-950/70 border border-sky-500/60 text-sky-200 hover:bg-sky-900/70 cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              Next Shelf ({nextDistancePreset} cm)
            </button>
          </div>

          <input
            id="gmb-distance-slider"
            type="range"
            min={3}
            max={20}
            step={0.5}
            value={distanceCm}
            onChange={(e) => setDistanceCm(Number(e.target.value))}
            disabled={!sourceIn}
            data-testid="gmb-distance-slider"
            className="w-full accent-amber-400 cursor-pointer disabled:opacity-45"
          />

          <div className="flex flex-wrap gap-1.5">
            {GM_BETA_DISTANCE_PRESETS_CM.map((dVal) => {
              const recorded = readings.some(
                (r) => r.kind === 'source' && Math.abs(r.distanceCm - dVal) < 0.2
              );
              return (
                <button
                  key={dVal}
                  type="button"
                  onClick={() => {
                    setSourceIn(true);
                    setDistanceCm(dVal);
                  }}
                  data-testid={`gmb-dist-${dVal}`}
                  className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                    sourceIn && Math.abs(distanceCm - dVal) < 0.1
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : recorded
                      ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {dVal} cm{recorded ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Bar & Status Feedback */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs font-mono text-slate-300" data-testid="gmb-progress-count">
            Total Recorded: <span className="text-amber-300 font-bold">{summary.totalReadings}</span>{' '}
            ({summary.backgroundReadings.length} BG + {summary.sourceReadings.length} Source · min 1 BG &amp;{' '}
            {GM_BETA_MIN_SOURCE_READINGS} distances)
          </div>

          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="gmb-record-btn"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-bold transition-colors cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-600 text-slate-300'
            }`}
          >
            <Radio className="w-4 h-4" aria-hidden="true" />
            {sourceIn
              ? `Record Count at d = ${distanceCm.toFixed(1)} cm`
              : 'Record Background Count (Source OUT)'}
          </button>
        </div>

        {(statusMessage || (!validation.ok && validation.reason)) && (
          <div
            data-testid="gmb-status-msg"
            className={`rounded-lg border px-3.5 py-2 text-xs font-mono ${
              validation.ok
                ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                : 'border-amber-500/30 bg-amber-950/30 text-amber-200'
            }`}
          >
            {statusMessage ?? validation.reason}
          </div>
        )}
      </section>

      {/* Observation Data Table */}
      <section
        id="data"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Data Table</h2>
            <span
              className="text-xs font-mono text-slate-400"
              data-testid="gmb-table-count"
            >
              ({readings.length} readings)
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm font-mono">
            <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">d (cm)</th>
                <th className="px-3 py-2.5">1/d² (cm⁻²)</th>
                <th className="px-3 py-2.5">Counts N</th>
                <th className="px-3 py-2.5">R_total (cps)</th>
                <th className="px-3 py-2.5">R_net (cps)</th>
                <th className="px-3 py-2.5">Ω/(4π)</th>
                <th className="px-3 py-2.5">ε_int (%)</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-6 text-center text-slate-500">
                    No counts recorded yet. Switch EHT ON, record Background (Source OUT), then
                    record counts at 3 or more distinct shelf distances d.
                  </td>
                </tr>
              ) : (
                readings.map((r) => {
                  const comp =
                    r.kind === 'source'
                      ? summary.sourceReadings.find((s) => s.id === r.id)
                      : undefined;
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-3 py-2">
                        <span
                          className={
                            r.kind === 'background'
                              ? 'text-rose-300 font-semibold'
                              : 'text-emerald-300 font-semibold'
                          }
                        >
                          {r.kind === 'background' ? 'Background' : 'Source IN'}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {r.kind === 'background' ? '—' : r.distanceCm.toFixed(1)}
                      </td>
                      <td className="px-3 py-2">
                        {comp ? comp.invD2PerCm2.toFixed(5) : '—'}
                      </td>
                      <td className="px-3 py-2">{r.counts.toLocaleString('en-US')}</td>
                      <td className="px-3 py-2">{r.totalRateCps.toFixed(2)}</td>
                      <td className="px-3 py-2 text-sky-300">
                        {r.kind === 'background'
                          ? 'Bg Ref'
                          : summary.meanBgRateCps !== null && comp
                          ? comp.netRateCps.toFixed(2)
                          : 'Need BG'}
                      </td>
                      <td className="px-3 py-2">
                        {comp ? comp.solidAngleFraction.toFixed(6) : '—'}
                      </td>
                      <td className="px-3 py-2 text-amber-300 font-semibold">
                        {comp && summary.meanBgRateCps !== null
                          ? `${comp.intrinsicEfficiencyPct.toFixed(2)}%`
                          : '—'}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete ${r.kind === 'background' ? 'background' : `d = ${r.distanceCm} cm`} reading`}
                          className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Live Graph */}
      <GmEfficiencyBetaGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={GM_BETA_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record Background (Source OUT) and source counts across distinct distances d to see the live step-by-step calculation."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.sourceReadings.length}
        minReadings={GM_BETA_MIN_SOURCE_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least 1 Background reading and ${GM_BETA_MIN_SOURCE_READINGS} distinct distances d to unlock the beta counting efficiency result.`
        }
        requirementLabel="distinct source distances d (plus 1 Background count)"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen under recorded setup:</strong> {summary.mismatchDetail}
            </span>
          ) : undefined
        }
        discussion={
          summary.isUnlocked && summary.referenceLabel ? (
            <span>
              <strong>Reference &amp; Slope Cross-Check:</strong> {summary.referenceLabel}. Linear
              fit of R_net vs 1/d² gives slope efficiency {summary.slopeIntrinsicEffPct?.toFixed(2)}%
              (R² = {summary.fitR2?.toFixed(4)}), while mean absolute efficiency across recorded
              distances is {summary.meanAbsEffPct?.toFixed(4)}%.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Intrinsic Beta Efficiency (ε_int)',
            value:
              summary.meanIntrinsicEffPct !== null
                ? `${summary.meanIntrinsicEffPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.referenceEffPct !== null
                ? `(Ref ${summary.referenceEffPct.toFixed(1)}%)`
                : undefined,
            tone: 'amber',
            testId: 'gmb-result-eff',
          },
          {
            label: 'Percentage Error',
            value: summary.pctError !== null ? `${summary.pctError.toFixed(2)}%` : '—',
            subValue:
              summary.fitR2 !== null ? `(R² = ${summary.fitR2.toFixed(4)})` : undefined,
            tone: 'emerald',
            testId: 'gmb-result-error',
          },
          {
            label: 'Recorded Readings',
            value: `${summary.totalReadings}`,
            subValue: `(${summary.backgroundReadings.length} BG + ${summary.sourceReadings.length} Source)`,
            tone: 'sky',
            alwaysShowValue: true,
            testId: 'gmb-result-count',
          },
        ]}
      />

      {/* Precautions */}
      <PrecautionsSection items={GM_BETA_PRECAUTIONS} />

      {/* Viva Questions (8 items, answers hidden until clicked) */}
      <GenericVivaSection heading="Viva Questions" questions={GM_BETA_VIVA} />
    </ExperimentShell>
  );
};
