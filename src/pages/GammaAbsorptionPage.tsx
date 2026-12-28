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
import { GammaAbsorptionGraph } from '../components/GammaAbsorptionGraph';
import { GammaAbsorptionSvg } from '../components/GammaAbsorptionSvg';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  GABS_PRECAUTIONS,
  GABS_REPORT,
  GABS_TEXTS,
  GABS_VIVA,
} from '../data/content/gamma-absorption-coefficient';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  GABS_GATE_TIMES_S,
  GABS_MATERIALS,
  GABS_MATERIAL_LIST,
  GABS_MIN_SOURCE_READINGS,
  GABS_OPERATING_HV,
  GabsMaterialId,
  GabsReading,
  computeGabsLiveState,
  computeGabsSummary,
  createGabsReading,
  validateGabsReading,
} from '../utils/gammaAbsorption';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'gamma-absorption-coefficient';

export const GammaAbsorptionPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<GabsReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => (r.kind === 'background' ? `bg:${r.id}` : `src:${r.thicknessCm.toFixed(2)}`),
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        materialId: (readings[0]?.materialId ?? 'lead') as GabsMaterialId,
        gateTimeS: readings[0]?.gateTimeS ?? 60,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // EHT supply always starts OFF (including after reload)
  const [hvOn, setHvOn] = useState(false);
  const [materialId, setMaterialId] = useState<GabsMaterialId>(initialSettings.materialId);
  const [sourceIn, setSourceIn] = useState(false); // Start Source OUT to record background first
  const [thicknessCm, setThicknessCm] = useState<number>(0);
  const [gateTimeS, setGateTimeS] = useState<number>(initialSettings.gateTimeS);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { materialId, gateTimeS });

  const mat = GABS_MATERIALS[materialId];

  const live = useMemo(
    () =>
      computeGabsLiveState({
        hvOn,
        materialId,
        sourceIn,
        thicknessCm,
        gateTimeS,
      }),
    [hvOn, materialId, sourceIn, thicknessCm, gateTimeS]
  );

  const validation = useMemo(() => validateGabsReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeGabsSummary(readings, materialId, gateTimeS),
    [readings, materialId, gateTimeS]
  );

  const handleToggleHv = () => {
    setHvOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `G-M counter EHT supply switched ON at plateau voltage (${GABS_OPERATING_HV} V).`
          : 'G-M counter EHT supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMaterial = (nextMat: GabsMaterialId) => {
    setMaterialId(nextMat);
    setThicknessCm(0);
    if (readings.length > 0 && readings[0].materialId !== nextMat) {
      setStatusMessage(
        'Absorber material changed after recording readings. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${GABS_MATERIALS[nextMat].safeLabel}.`);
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
    if (summary.recordedMaterialId && summary.recordedGateTimeS !== null) {
      setMaterialId(summary.recordedMaterialId);
      setGateTimeS(summary.recordedGateTimeS);
      setThicknessCm(0);
      setStatusMessage(
        `Restored recorded setup (${GABS_MATERIALS[summary.recordedMaterialId].safeLabel}, t = ${summary.recordedGateTimeS} s).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record count yet.');
      return;
    }
    const row = createGabsReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.kind === 'background'
        ? `Recorded Background count (Source OUT): ${row.counts} counts in ${row.gateTimeS} s → R_bg = ${row.totalRateCpm.toFixed(1)} cpm.`
        : `Recorded ${mat.shortName} at x = ${row.thicknessCm.toFixed(2)} cm: ${row.counts} counts in ${row.gateTimeS} s → R_total = ${row.totalRateCpm.toFixed(1)} cpm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all gamma absorption readings.');
  };

  const handleResetBench = () => {
    setHvOn(false);
    setSourceIn(false);
    setThicknessCm(0);
    setStatusMessage('Gamma absorption bench reset. EHT High Voltage supply is OFF.');
  };

  const nextThicknessPreset = useMemo(() => {
    return (
      mat.thicknessPresetsCm.find(
        (x) => !readings.some((r) => r.kind === 'source' && Math.abs(r.thicknessCm - x) < 0.03)
      ) ?? mat.thicknessPresetsCm[0]
    );
  }, [mat.thicknessPresetsCm, readings]);

  const recordedMat = GABS_MATERIALS[summary.recordedMaterialId ?? materialId];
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
        title: '2. Net Transmitted Count Rate & Natural Logarithm',
        expression: `At x = ${sample.thicknessCm.toFixed(2)} cm: R_net = ${sample.totalRateCpm.toFixed(1)} − ${summary.meanBgRateCpm.toFixed(1)} = ${sample.netRateCpm.toFixed(1)} cpm → ln(R_net) = ln(${sample.netRateCpm.toFixed(1)})`,
        result: `ln(R_net) = ${sample.lnNetRate !== null ? sample.lnNetRate.toFixed(4) : '—'}`,
      });
    }

    if (
      summary.fitSlope !== null &&
      summary.fitIntercept !== null &&
      summary.measuredMuPerCm !== null &&
      summary.measuredHvlCm !== null &&
      summary.measuredI0Cpm !== null &&
      summary.linearR2 !== null
    ) {
      steps.push({
        title: '3. Linear Attenuation Coefficient μ from Semi-Log Slope',
        expression: `OLS fit of ln(R_net) vs x across ${summary.sourceReadings.length} thicknesses: slope = ${summary.fitSlope.toFixed(4)} cm⁻¹ → μ = −slope (R² = ${summary.linearR2.toFixed(4)})`,
        result: `μ = ${summary.measuredMuPerCm.toFixed(4)} cm⁻¹`,
      });

      steps.push({
        title: '4. Half-Value Thickness x₁/₂ & Unattenuated Rate I₀',
        expression: `x₁/₂ = ln(2) / μ = 0.6931 / ${summary.measuredMuPerCm.toFixed(4)} cm⁻¹  ·  I₀ = exp(${summary.fitIntercept.toFixed(4)})`,
        result: `x₁/₂ = ${summary.measuredHvlCm.toFixed(3)} cm · I₀ = ${summary.measuredI0Cpm.toFixed(1)} cpm`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedGateTime]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredMuPerCm === null ||
      summary.measuredHvlCm === null ||
      summary.measuredI0Cpm === null ||
      summary.muErrorPct === null ||
      summary.hvlErrorPct === null
    ) {
      return [];
    }
    return [
      `Linear Attenuation Coefficient: μ = ${summary.measuredMuPerCm.toFixed(4)} cm⁻¹ (Nominal ${summary.trueMuPerCm.toFixed(3)} cm⁻¹ · ${summary.muErrorPct.toFixed(2)}% err)`,
      `Half-Value Thickness: x₁/₂ = ${summary.measuredHvlCm.toFixed(3)} cm (Nominal ${summary.trueHvlCm.toFixed(3)} cm · ${summary.hvlErrorPct.toFixed(2)}% err)`,
      `Fitted Unattenuated Rate: I₀ = ${summary.measuredI0Cpm.toFixed(1)} cpm · Semi-log R² = ${summary.linearR2!.toFixed(4)}`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Type',
    'Thickness x (cm)',
    'Counts N',
    'Total (cpm)',
    'Net R_net (cpm)',
    'ln(R_net)',
  ];
  const reportTableRows = readings.map((r) => {
    if (r.kind === 'background') {
      return ['Background', '—', String(r.counts), r.totalRateCpm.toFixed(1), 'Bg Ref', '—'];
    }
    const net = Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0));
    return [
      'Source IN',
      r.thicknessCm.toFixed(2),
      String(r.counts),
      r.totalRateCpm.toFixed(1),
      net.toFixed(1),
      net > 0 ? Math.log(net).toFixed(4) : '—',
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    const pts = summary.sourceReadings
      .filter((r) => r.lnNetRate !== null)
      .map((r) => ({ x: r.thicknessCm, y: r.lnNetRate! }));
    if (pts.length < 2) return undefined;
    const series: PrintGraphConfig['series'] = [
      { name: 'Measured ln(R_net)', kind: 'scatter', color: '#0284c7', points: pts },
    ];
    if (pts.length >= 3 && summary.fitSlope !== null && summary.fitIntercept !== null) {
      const minX = Math.min(...pts.map((p) => p.x));
      const maxX = Math.max(...pts.map((p) => p.x));
      series.push({
        name: 'Linear Fit (−μ)',
        kind: 'line',
        color: '#059669',
        points: [
          { x: minX, y: summary.fitSlope * minX + summary.fitIntercept },
          { x: maxX, y: summary.fitSlope * maxX + summary.fitIntercept },
        ],
      });
    }
    return {
      title: `Gamma Attenuation Semi-Log Plot (${recordedMat.shortName}): ln(R_net) vs Absorber Thickness x`,
      xLabel: 'Absorber Thickness x (cm)',
      yLabel: 'ln(Net Count Rate R_net)',
      series,
    };
  }, [summary, recordedMat.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={hvOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {hvOn ? 'EHT ON' : 'OFF'}
        </span>
        <span className="text-amber-300">
          {sourceIn ? `x=${thicknessCm.toFixed(2)} cm` : 'Bg OUT'}
        </span>
        <span className="text-emerald-300">
          {hvOn ? `${live.totalRateCpm.toFixed(0)} cpm` : '—'}
        </span>
        <span className="text-slate-300" data-testid="gabs-mobile-progress">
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
            setThicknessCm(nextThicknessPreset);
          }}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextThicknessPreset.toFixed(1)} cm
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
      title="Gamma Absorption Coefficient"
      subtitle="Exponential Attenuation I(x) = I₀ e^(−μx) in Lead, Copper & Aluminum · Linear Coefficient μ & Half-Value Thickness"
      footerFormula={GABS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="gabs-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {GABS_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="Gamma Absorption Coefficient"
          subtitle={`${recordedMat.shortName} · EHT ${GABS_OPERATING_HV} V · Gate t = ${recordedGateTime} s`}
          tableHeading="Observation Table: Gamma Transmitted Count Rate vs Absorber Thickness"
          content={GABS_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.measuredMuPerCm !== null &&
            summary.measuredHvlCm !== null &&
            summary.measuredI0Cpm !== null
              ? [
                  {
                    label: 'Linear Attenuation Coeff. μ',
                    value: `${summary.measuredMuPerCm.toFixed(4)} cm⁻¹ (Nom ${summary.trueMuPerCm.toFixed(3)} · ${summary.muErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Half-Value Thickness x₁/₂',
                    value: `${summary.measuredHvlCm.toFixed(3)} cm (Nom ${summary.trueHvlCm.toFixed(3)} · ${summary.hvlErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Unattenuated Rate I₀ & R²',
                    value: `${summary.measuredI0Cpm.toFixed(1)} cpm (R² = ${summary.linearR2!.toFixed(4)})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record Background count and ≥3 distinct absorber thicknesses to unlock results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <GammaAbsorptionSvg live={live} meanBgRateCpm={summary.meanBgRateCpm} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              G-M Collimator, Absorber Material & Thickness Controls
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
              1. EHT Supply ({GABS_OPERATING_HV} V Plateau)
            </span>
            <button
              type="button"
              onClick={handleToggleHv}
              data-testid="gabs-power-toggle"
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
            <label htmlFor="gabs-material-select" className="block text-xs font-mono text-slate-400">
              2. Metallic Absorber Sheet Set
            </label>
            <select
              id="gabs-material-select"
              value={materialId}
              onChange={(e) => handleSelectMaterial(e.target.value as GabsMaterialId)}
              data-testid="gabs-material-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {GABS_MATERIAL_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">3. Counting Gate Time (t)</span>
            <div className="grid grid-cols-2 gap-1.5">
              {GABS_GATE_TIMES_S.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleSelectGateTime(t)}
                  data-testid={`gabs-time-${t}`}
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
            <span className="block text-xs font-mono text-slate-400">4. Gamma Source Shelf</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setSourceIn(false)}
                data-testid="gabs-source-out"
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
                data-testid="gabs-source-in"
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
            data-testid="gabs-constant-warning"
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
              data-testid="gabs-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Absorber Thickness Slider & Presets */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="gabs-thick-slider" className="text-xs font-mono text-slate-300 font-semibold">
              5. Total Absorber Thickness x (0 to {mat.maxThicknessCm.toFixed(1)} cm of {mat.shortName})
            </label>
            <span className="text-sm font-mono font-bold text-amber-300">
              x = {thicknessCm.toFixed(2)} cm
            </span>
          </div>
          <input
            id="gabs-thick-slider"
            type="range"
            min={0}
            max={mat.maxThicknessCm}
            step={mat.stepCm}
            value={thicknessCm}
            onChange={(e) => {
              setThicknessCm(Number(e.target.value));
              if (!sourceIn) setSourceIn(true);
            }}
            data-testid="gabs-thick-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5">
            {mat.thicknessPresetsCm.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => {
                  setThicknessCm(x);
                  if (!sourceIn) setSourceIn(true);
                }}
                data-testid={`gabs-x-preset-${x}`}
                className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                  sourceIn && Math.abs(thicknessCm - x) < 0.03
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {x.toFixed(1)} cm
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
                data-testid="gabs-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="gabs-gate-reason">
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
            data-testid="gabs-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            {sourceIn ? `Record Count at x = ${thicknessCm.toFixed(2)} cm` : 'Record Background Count'}
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="gabs-readings-progress">
            Total readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (Background: {summary.backgroundReadings.length}/1+ · Thicknesses:{' '}
            {summary.sourceReadings.length}/{GABS_MIN_SOURCE_READINGS}+)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Absorber Thickness vs Transmitted Count Rate
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="gabs-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">x (cm)</th>
                  <th className="py-2.5 px-3">Counts N</th>
                  <th className="py-2.5 px-3">Total (cpm)</th>
                  <th className="py-2.5 px-3">Net R_net (cpm)</th>
                  <th className="py-2.5 px-3">ln(R_net)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch EHT ON, record Background (Source OUT), then place Source IN across ≥3 distinct absorber thicknesses x.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => {
                    const isBg = r.kind === 'background';
                    const net = isBg ? null : Math.max(0, r.totalRateCpm - (summary.meanBgRateCpm ?? 0));
                    const lnNet = net !== null && net > 0 ? Math.log(net) : null;
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <span className={isBg ? 'text-sky-300 font-semibold' : 'text-amber-300 font-semibold'}>
                            {isBg ? 'Background' : 'Source IN'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-amber-200">{isBg ? '—' : r.thicknessCm.toFixed(2)}</td>
                        <td className="py-2 px-3 text-slate-200">{r.counts}</td>
                        <td className="py-2 px-3 text-sky-200">{r.totalRateCpm.toFixed(1)}</td>
                        <td className="py-2 px-3 text-emerald-300 font-bold">
                          {net !== null ? net.toFixed(1) : 'Bg Ref'}
                        </td>
                        <td className="py-2 px-3 text-violet-300">
                          {lnNet !== null ? lnNet.toFixed(4) : '—'}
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
      <GammaAbsorptionGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="R_net = R_total − R_bg  ·  ln(R_net) = ln(I₀) − μx  ·  μ = −slope  ·  x₁/₂ = ln(2) / μ"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record a Background count (Source OUT) and at least 3 distinct absorber thicknesses x to calculate μ and half-value thickness x₁/₂."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={GABS_MIN_SOURCE_READINGS + 1}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Background + ≥3 thicknesses"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              attenuation results stay visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Attenuation Coeff. μ',
            value:
              summary.isUnlocked && summary.measuredMuPerCm !== null
                ? `${summary.measuredMuPerCm.toFixed(4)} cm⁻¹`
                : '—',
            subValue:
              summary.isUnlocked && summary.muErrorPct !== null
                ? `(Nom ${summary.trueMuPerCm.toFixed(3)} · ${summary.muErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'gabs-result-mu',
          },
          {
            label: 'Half-Value Thickness x₁/₂',
            value:
              summary.isUnlocked && summary.measuredHvlCm !== null
                ? `${summary.measuredHvlCm.toFixed(3)} cm`
                : '—',
            subValue:
              summary.isUnlocked && summary.hvlErrorPct !== null
                ? `(Nom ${summary.trueHvlCm.toFixed(3)} · ${summary.hvlErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'gabs-result-hvl',
          },
          {
            label: 'Unattenuated Rate I₀',
            value:
              summary.isUnlocked && summary.measuredI0Cpm !== null
                ? `${summary.measuredI0Cpm.toFixed(0)} cpm`
                : '—',
            subValue:
              summary.isUnlocked && summary.linearR2 !== null
                ? `(Semi-log R² = ${summary.linearR2.toFixed(4)})`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'gabs-result-i0',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedMaterialId ? (
            <p>
              <strong className="text-slate-100">Absorber Verification:</strong> Measured for{' '}
              <span className="font-mono text-emerald-300">
                {GABS_MATERIALS[summary.recordedMaterialId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={GABS_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Gamma Absorption Coefficient"
        questions={GABS_VIVA}
      />
    </ExperimentShell>
  );
};
