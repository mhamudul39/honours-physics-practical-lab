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
import { InverseSquareGammaGraph } from '../components/InverseSquareGammaGraph';
import { InverseSquareGammaSvg } from '../components/InverseSquareGammaSvg';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  INV_SQ_PRECAUTIONS,
  INV_SQ_REPORT,
  INV_SQ_TEXTS,
  INV_SQ_VIVA,
} from '../data/content/inverse-square-law-gamma';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  INV_SQ_DISTANCE_PRESETS_CM,
  INV_SQ_GATE_TIMES_S,
  INV_SQ_MIN_SOURCE_READINGS,
  INV_SQ_OPERATING_HV,
  INV_SQ_SOURCES,
  INV_SQ_SOURCE_LIST,
  InvSqReading,
  InvSqSourceId,
  computeInvSqLiveState,
  computeInvSqSummary,
  createInvSqReading,
  validateInvSqReading,
} from '../utils/inverseSquareGamma';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'inverse-square-law-gamma';

export const InverseSquareGammaPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<InvSqReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => (r.kind === 'background' ? `bg:${r.id}` : `src:${r.distanceCm.toFixed(1)}`),
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        sourceId: (readings[0]?.sourceId ?? 'cs137-a') as InvSqSourceId,
        gateTimeS: readings[0]?.gateTimeS ?? 60,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // EHT supply always starts OFF (including after reload)
  const [hvOn, setHvOn] = useState(false);
  const [sourceId, setSourceId] = useState<InvSqSourceId>(initialSettings.sourceId);
  const [sourceIn, setSourceIn] = useState(false); // Start Source OUT to record background first
  const [distanceCm, setDistanceCm] = useState<number>(10);
  const [gateTimeS, setGateTimeS] = useState<number>(initialSettings.gateTimeS);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { sourceId, gateTimeS });

  const live = useMemo(
    () =>
      computeInvSqLiveState({
        hvOn,
        sourceId,
        sourceIn,
        distanceCm,
        gateTimeS,
      }),
    [hvOn, sourceId, sourceIn, distanceCm, gateTimeS]
  );

  const validation = useMemo(() => validateInvSqReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeInvSqSummary(readings, sourceId, gateTimeS),
    [readings, sourceId, gateTimeS]
  );

  const handleToggleHv = () => {
    setHvOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `G-M counter EHT supply switched ON at plateau voltage (${INV_SQ_OPERATING_HV} V).`
          : 'G-M counter EHT supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectSource = (nextSrc: InvSqSourceId) => {
    setSourceId(nextSrc);
    if (readings.length > 0 && readings[0].sourceId !== nextSrc) {
      setStatusMessage(
        'Gamma source changed after recording readings. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${INV_SQ_SOURCES[nextSrc].safeLabel}.`);
    }
  };

  const handleSelectGateTime = (nextTime: number) => {
    setGateTimeS(nextTime);
    if (readings.length > 0 && readings[0].gateTimeS !== nextTime) {
      setStatusMessage(
        `Counting time changed to ${nextTime} s after recording. Existing rows and Result stay visible and frozen under the recorded setup.`
      );
    } else {
      setStatusMessage(`Set fixed scaler counting time t = ${nextTime} s.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedSourceId && summary.recordedGateTimeS !== null) {
      setSourceId(summary.recordedSourceId);
      setGateTimeS(summary.recordedGateTimeS);
      setStatusMessage(
        `Restored recorded setup (${INV_SQ_SOURCES[summary.recordedSourceId].safeLabel}, t = ${summary.recordedGateTimeS} s).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record count yet.');
      return;
    }
    const row = createInvSqReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'background'
        ? `Recorded Background count (Source OUT): ${row.counts} counts in ${row.gateTimeS} s → R_bg = ${row.totalRateCpm.toFixed(1)} cpm.`
        : `Recorded Source IN at r = ${row.distanceCm.toFixed(1)} cm: ${row.counts} counts in ${row.gateTimeS} s → R_total = ${row.totalRateCpm.toFixed(1)} cpm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all inverse square law readings.');
  };

  const handleResetBench = () => {
    setHvOn(false);
    setSourceIn(false);
    setDistanceCm(10);
    setStatusMessage('Bench reset. EHT High Voltage supply is OFF.');
  };

  const nextDistancePreset = useMemo(() => {
    return (
      INV_SQ_DISTANCE_PRESETS_CM.find(
        (d) => !readings.some((r) => r.kind === 'source' && Math.abs(r.distanceCm - d) < 0.2)
      ) ?? INV_SQ_DISTANCE_PRESETS_CM[0]
    );
  }, [readings]);

  const recordedSource = INV_SQ_SOURCES[summary.recordedSourceId ?? sourceId];
  const recordedGateTime = summary.recordedGateTimeS ?? gateTimeS;

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.meanBgRateCpm !== null) {
      steps.push({
        title: '1. Background Count Rate R_bg (Source OUT)',
        expression: `Mean of ${summary.backgroundReadings.length} background count(s) over t = ${recordedGateTime} s`,
        result: `R_bg = ${summary.meanBgRateCpm.toFixed(1)} cpm`,
      });
    }

    if (summary.sourceReadings.length > 0 && summary.meanBgRateCpm !== null) {
      const sample = summary.sourceReadings[0];
      steps.push({
        title: '2. Net Count Rate & Inverse-Square Product K = R_net × r²',
        expression: `At r = ${sample.distanceCm.toFixed(1)} cm (1/r² = ${sample.invR2PerCm2.toFixed(5)} cm⁻²): R_net = ${sample.totalRateCpm.toFixed(1)} − ${summary.meanBgRateCpm.toFixed(1)} = ${sample.netRateCpm.toFixed(1)} cpm → K = ${sample.netRateCpm.toFixed(1)} × ${sample.distanceCm.toFixed(1)}²`,
        result: `K = ${sample.productK.toFixed(1)} cpm·cm²`,
      });
    }

    if (
      summary.linearSlopeK !== null &&
      summary.linearR2 !== null &&
      summary.logLogSlope !== null &&
      summary.slopeDeviationPct !== null
    ) {
      steps.push({
        title: '3. Linear Regression of R_net vs 1/r²',
        expression: `OLS straight-line fit across ${summary.sourceReadings.length} distances: R_net = K·(1/r²) + c`,
        result: `K = ${summary.linearSlopeK.toFixed(1)} cpm·cm² · R² = ${summary.linearR2.toFixed(4)}`,
      });

      steps.push({
        title: '4. Log–Log Slope of log₁₀(R_net) vs log₁₀(r)',
        expression: `OLS slope n from log₁₀(R_net) = n·log₁₀(r) + log₁₀(K) → % deviation from −2.00 = |(${summary.logLogSlope.toFixed(3)}) − (−2.00)| / 2.00 × 100%`,
        result: `n = ${summary.logLogSlope.toFixed(3)} (${summary.slopeDeviationPct.toFixed(2)}% deviation)`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedGateTime]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.logLogSlope === null ||
      summary.slopeDeviationPct === null ||
      summary.linearSlopeK === null ||
      summary.linearR2 === null ||
      summary.meanProductK === null ||
      summary.meanProductDeviationPct === null
    ) {
      return [];
    }
    return [
      `Log–Log Slope: n = ${summary.logLogSlope.toFixed(3)} (Theoretical −2.00 · ${summary.slopeDeviationPct.toFixed(2)}% deviation)`,
      `Linear Fit (R_net vs 1/r²): Slope K = ${summary.linearSlopeK.toFixed(1)} cpm·cm² · Linearity R² = ${summary.linearR2.toFixed(4)}`,
      `Mean Product R_net·r² = ${summary.meanProductK.toFixed(1)} cpm·cm² (Mean spread ±${summary.meanProductDeviationPct.toFixed(2)}%)`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Type',
    'r (cm)',
    '1/r² (cm⁻²)',
    'Counts N',
    'Total (cpm)',
    'Net R_net (cpm)',
    'R_net·r²',
  ];
  const reportTableRows = readings.map((r) => {
    if (r.kind === 'background') {
      return ['Background', '—', '—', String(r.counts), r.totalRateCpm.toFixed(1), 'Bg Ref', '—'];
    }
    const net = Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0));
    return [
      'Source IN',
      r.distanceCm.toFixed(1),
      (1 / (r.distanceCm * r.distanceCm)).toFixed(5),
      String(r.counts),
      r.totalRateCpm.toFixed(1),
      net.toFixed(1),
      (net * r.distanceCm * r.distanceCm).toFixed(1),
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sourceReadings.length < 2) return undefined;
    const pts = summary.sourceReadings.map((r) => ({ x: r.invR2PerCm2, y: r.netRateCpm }));
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured R_net', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (
      summary.sourceReadings.length >= 3 &&
      summary.linearSlopeK !== null &&
      summary.linearIntercept !== null
    ) {
      const minX = Math.min(...pts.map((p) => p.x));
      const maxX = Math.max(...pts.map((p) => p.x));
      series.push({
        name: 'Linear Fit',
        kind: 'line',
        color: '#d97706',
        points: [
          { x: minX, y: summary.linearSlopeK * minX + summary.linearIntercept },
          { x: maxX, y: summary.linearSlopeK * maxX + summary.linearIntercept },
        ],
      });
    }
    return {
      title: 'Inverse Square Law Verification: Net Count Rate R_net (cpm) vs 1/r² (cm⁻²)',
      xLabel: 'Inverse Squared Distance 1/r² (cm⁻²)',
      yLabel: 'Net Count Rate R_net (cpm)',
      series,
    };
  }, [summary]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={hvOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {hvOn ? 'EHT ON' : 'OFF'}
        </span>
        <span className="text-amber-300">{sourceIn ? `r=${distanceCm} cm` : 'Bg OUT'}</span>
        <span className="text-emerald-300">
          {hvOn ? `${live.totalRateCpm.toFixed(0)} cpm` : '—'}
        </span>
        <span className="text-slate-300" data-testid="invsq-mobile-progress">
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
          onClick={() => {
            setSourceIn(true);
            setDistanceCm(nextDistancePreset);
          }}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextDistancePreset} cm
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
      title="Inverse Square Law with GM Counter"
      subtitle="Gamma-Ray Intensity vs Distance Verification (R_net ∝ 1/r²), Background Correction & Log–Log Analysis"
      footerFormula={INV_SQ_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="invsq-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {INV_SQ_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Inverse Square Law with GM Counter"
          subtitle={`${recordedSource.shortName} · EHT ${INV_SQ_OPERATING_HV} V · Gate t = ${recordedGateTime} s`}
          tableHeading="Observation Table: Gamma Count Rate vs Source-to-Detector Distance"
          content={INV_SQ_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.logLogSlope !== null &&
            summary.slopeDeviationPct !== null &&
            summary.linearSlopeK !== null &&
            summary.linearR2 !== null &&
            summary.meanProductK !== null &&
            summary.meanProductDeviationPct !== null
              ? [
                  {
                    label: 'Log–Log Slope n',
                    value: `${summary.logLogSlope.toFixed(3)} (Theory −2.00 · ${summary.slopeDeviationPct.toFixed(2)}% dev)`,
                  },
                  {
                    label: 'Linear Fit K (R_net vs 1/r²)',
                    value: `${summary.linearSlopeK.toFixed(1)} cpm·cm² (R² = ${summary.linearR2.toFixed(4)})`,
                  },
                  {
                    label: 'Mean Product R_net · r²',
                    value: `${summary.meanProductK.toFixed(1)} cpm·cm² (±${summary.meanProductDeviationPct.toFixed(2)}% spread)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record Background count and ≥3 distinct source distances to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <InverseSquareGammaSvg live={live} meanBgRateCpm={summary.meanBgRateCpm} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              G-M Bench, Gamma Source Position & Scaler Controls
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

        {/* Row 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. EHT Supply ({INV_SQ_OPERATING_HV} V Plateau)
            </span>
            <button
              type="button"
              onClick={handleToggleHv}
              data-testid="invsq-power-toggle"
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
            <label htmlFor="invsq-source-select" className="block text-xs font-mono text-slate-400">
              2. Sealed Gamma Point Source
            </label>
            <select
              id="invsq-source-select"
              value={sourceId}
              onChange={(e) => handleSelectSource(e.target.value as InvSqSourceId)}
              data-testid="invsq-source-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {INV_SQ_SOURCE_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">3. Counting Gate Time (t)</span>
            <div className="grid grid-cols-2 gap-1.5">
              {INV_SQ_GATE_TIMES_S.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectGateTime(t)}
                  data-testid={`invsq-time-${t}`}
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
            <span className="block text-xs font-mono text-slate-400">4. Source Stand Placement</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSourceIn(false)}
                data-testid="invsq-source-out"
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
                data-testid="invsq-source-in"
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
            data-testid="invsq-constant-warning"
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
              data-testid="invsq-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Distance Slider & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="invsq-dist-slider" className="text-xs font-mono text-slate-300 font-semibold">
              5. Source-to-Detector Distance r (5 to 30 cm along ruler scale)
            </label>
            <span className="text-sm font-mono font-bold text-amber-300">
              r = {distanceCm.toFixed(1)} cm · 1/r² = {(1 / (distanceCm * distanceCm)).toFixed(5)} cm⁻²
            </span>
          </div>
          <input
            id="invsq-dist-slider"
            type="range"
            min={5}
            max={30}
            step={1}
            value={distanceCm}
            onChange={(e) => {
              setDistanceCm(Number(e.target.value));
              if (!sourceIn) setSourceIn(true);
            }}
            data-testid="invsq-dist-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {INV_SQ_DISTANCE_PRESETS_CM.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDistanceCm(d);
                  if (!sourceIn) setSourceIn(true);
                }}
                data-testid={`invsq-d-preset-${d}`}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  sourceIn && Math.abs(distanceCm - d) < 0.2
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {d} cm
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
                data-testid="invsq-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="invsq-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        {/* Record Button + Uncapped Progress */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="invsq-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            {sourceIn ? `Record Count at r = ${distanceCm} cm` : 'Record Background Count'}
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="invsq-readings-progress">
            Total readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (Background: {summary.backgroundReadings.length}/1+ · Distances:{' '}
            {summary.sourceReadings.length}/{INV_SQ_MIN_SOURCE_READINGS}+)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Distance vs Gamma Count Rate
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="invsq-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">r (cm)</th>
                  <th className="py-2.5 px-3">1/r² (cm⁻²)</th>
                  <th className="py-2.5 px-3">Counts N</th>
                  <th className="py-2.5 px-3">Total (cpm)</th>
                  <th className="py-2.5 px-3">Net R_net (cpm)</th>
                  <th className="py-2.5 px-3">R_net·r²</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch EHT ON, record Background (Source OUT), then place Source IN across ≥3 distinct distances r.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => {
                    const isBg = r.kind === 'background';
                    const net = isBg ? null : Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0));
                    const invR2 = isBg ? null : 1 / (r.distanceCm * r.distanceCm);
                    const prodK = net !== null ? net * r.distanceCm * r.distanceCm : null;
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <span className={isBg ? 'text-sky-300 font-semibold' : 'text-amber-300 font-semibold'}>
                            {isBg ? 'Background' : 'Source IN'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-amber-200">{isBg ? '—' : r.distanceCm.toFixed(1)}</td>
                        <td className="py-2 px-3 text-violet-300">{invR2 !== null ? invR2.toFixed(5) : '—'}</td>
                        <td className="py-2 px-3 text-slate-200">{r.counts}</td>
                        <td className="py-2 px-3 text-sky-200">{r.totalRateCpm.toFixed(1)}</td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {net !== null ? net.toFixed(1) : 'Bg Ref'}
                        </td>
                        <td className="py-2 px-3 text-slate-200">
                          {prodK !== null ? prodK.toFixed(1) : '—'}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete ${r.kind} reading`}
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

      {/* Live Graph */}
      <InverseSquareGammaGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="R_net = R_total − R_bg  ·  R_net = K / r²  ·  log₁₀(R_net) = −2 log₁₀(r) + log₁₀(K)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record a Background count (Source OUT) and at least 3 distinct Source IN distances r to verify the inverse square law."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={INV_SQ_MIN_SOURCE_READINGS + 1}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Background + ≥3 distinct distances"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              inverse-square results stay visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Log–Log Slope n',
            value:
              summary.isUnlocked && summary.logLogSlope !== null
                ? `${summary.logLogSlope.toFixed(3)}`
                : '—',
            subValue:
              summary.isUnlocked && summary.slopeDeviationPct !== null
                ? `(Theory −2.00 · ${summary.slopeDeviationPct.toFixed(2)}% dev)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'invsq-result-slope',
          },
          {
            label: 'Linear Fit K & R²',
            value:
              summary.isUnlocked && summary.linearSlopeK !== null
                ? `${summary.linearSlopeK.toFixed(0)} cpm·cm²`
                : '—',
            subValue:
              summary.isUnlocked && summary.linearR2 !== null
                ? `(R_net vs 1/r² · R² = ${summary.linearR2.toFixed(4)})`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'invsq-result-linear',
          },
          {
            label: 'Mean Product R_net · r²',
            value:
              summary.isUnlocked && summary.meanProductK !== null
                ? `${summary.meanProductK.toFixed(0)} cpm·cm²`
                : '—',
            subValue:
              summary.isUnlocked && summary.meanProductDeviationPct !== null
                ? `(Mean spread ±${summary.meanProductDeviationPct.toFixed(2)}%)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'invsq-result-product',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedSourceId ? (
            <p>
              <strong className="text-slate-100">Inverse Square Verification:</strong> Verified using{' '}
              <span className="font-mono text-emerald-300">
                {INV_SQ_SOURCES[summary.recordedSourceId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={INV_SQ_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Inverse Square Law with GM Counter"
        questions={INV_SQ_VIVA}
      />
    </ExperimentShell>
  );
};
