import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Crosshair,
  Grid2x2,
  Plus,
  Power,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { POST_OFFICE_BOX_REPORT, POST_OFFICE_BOX_TEXTS, POST_OFFICE_BOX_VIVA } from '../data/content/post-office-box';
import {
  MIN_READINGS_FOR_POB,
  POB_COILS,
  POB_COIL_LIST,
  POB_RATIO_OPTIONS,
  POB_RHEOSTAT_PLUGS,
  POB_R_MAX_OHM,
  POB_R_MIN_OHM,
  PobCoilId,
  PobRatioOhm,
  PobReading,
  clamp,
  computePobSummary,
  createPobReading,
  decomposeRToRemovedPlugIds,
  evaluatePobBridgeState,
  isPobResultUnlocked,
  makePobSettingKey,
  roundTo,
  sumRemovedPlugsOhm,
  validatePobReading,
} from '../utils/postOfficeBox';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { ExperimentShell } from '../components/ExperimentShell';
import { PostOfficeBoxSvg } from '../components/PostOfficeBoxSvg';
import { PostOfficeBoxGraphSection } from '../components/PostOfficeBoxGraphSection';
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
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

interface PostOfficeBoxPageProps {
  onBackHome: () => void;
}

const SLUG = 'post-office-box';

function formatRatioFactor(ratioQOhm: number, ratioPOhm: number): string {
  const val = ratioQOhm / ratioPOhm;
  if (val >= 1) return String(Math.round(val));
  if (Math.abs(val - 0.1) < 1e-9) return '0.1';
  if (Math.abs(val - 0.01) < 1e-9) return '0.01';
  return val.toFixed(2);
}

export const PostOfficeBoxPage: React.FC<PostOfficeBoxPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        coilId: 'coil-b' as PobCoilId,
        ratioPOhm: 10 as PobRatioOhm,
        ratioQOhm: 10 as PobRatioOhm,
        removedPlugIds: decomposeRToRemovedPlugIds(20),
      }),
    []
  );

  const [coilId, setCoilId] = useState<PobCoilId>(initialSettings.coilId);
  const [ratioPOhm, setRatioPOhm] = useState<PobRatioOhm>(
    initialSettings.ratioPOhm
  );
  const [ratioQOhm, setRatioQOhm] = useState<PobRatioOhm>(
    initialSettings.ratioQOhm
  );
  const [removedPlugIds, setRemovedPlugIds] = useState<string[]>(
    Array.isArray(initialSettings.removedPlugIds)
      ? initialSettings.removedPlugIds
      : decomposeRToRemovedPlugIds(20)
  );
  // Both tapping keys always start OPEN (including after reload)
  const [batteryKeyClosed, setBatteryKeyClosed] = useState<boolean>(false);
  const [galvKeyClosed, setGalvKeyClosed] = useState<boolean>(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<PobReading>(SLUG);

  usePersistExperimentSettings(SLUG, {
    coilId,
    ratioPOhm,
    ratioQOhm,
    removedPlugIds,
  });

  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));

  const rheostatROhm = useMemo(
    () => sumRemovedPlugsOhm(removedPlugIds),
    [removedPlugIds]
  );

  const removedSet = useMemo(() => new Set(removedPlugIds), [removedPlugIds]);

  const state = useMemo(
    () =>
      evaluatePobBridgeState(
        coilId,
        ratioPOhm,
        ratioQOhm,
        rheostatROhm,
        batteryKeyClosed,
        galvKeyClosed
      ),
    [coilId, ratioPOhm, ratioQOhm, rheostatROhm, batteryKeyClosed, galvKeyClosed]
  );

  const liveValidation = useMemo(
    () => validatePobReading(state, readings),
    [state, readings]
  );

  const summary = useMemo(() => computePobSummary(readings), [readings]);
  const resultUnlocked = isPobResultUnlocked(summary);
  const activeCoil = POB_COILS[coilId];
  const unlockedCoil = summary.coilId ? POB_COILS[summary.coilId] : null;

  const recordedSettingKeys = useMemo(
    () =>
      new Set(
        readings.map((r) => makePobSettingKey(r.coilId, r.ratioPOhm, r.ratioQOhm))
      ),
    [readings]
  );

  const handleSelectCoil = (nextCoil: PobCoilId) => {
    setCoilId(nextCoil);
    setWarningMsg(null);
  };

  const handleSelectRatioP = (nextP: PobRatioOhm) => {
    setRatioPOhm(nextP);
    setWarningMsg(null);
  };

  const handleSelectRatioQ = (nextQ: PobRatioOhm) => {
    setRatioQOhm(nextQ);
    setWarningMsg(null);
  };

  const handleTogglePlug = (plugId: string) => {
    setRemovedPlugIds((prev) =>
      prev.includes(plugId)
        ? prev.filter((id) => id !== plugId)
        : [...prev, plugId]
    );
    setWarningMsg(null);
  };

  const handleStepRheostat = (delta: number) => {
    const nextR = Math.round(
      clamp(rheostatROhm + delta, POB_R_MIN_OHM, POB_R_MAX_OHM)
    );
    setRemovedPlugIds(decomposeRToRemovedPlugIds(nextR));
    setWarningMsg(null);
  };

  const handleSeatAllPlugs = () => {
    setRemovedPlugIds([]);
    setWarningMsg(null);
  };

  const handleFineTuneNull = () => {
    if (!batteryKeyClosed) {
      setWarningMsg(
        'Cannot find null balance while Battery Key K₁ is open. Press K₁ first and then K₂.'
      );
      return;
    }
    if (!galvKeyClosed) {
      setWarningMsg(
        'Cannot find null balance while Galvanometer Key K₂ is open. Press K₂ after K₁.'
      );
      return;
    }
    if (state.outOfBoxRange) {
      setWarningMsg(
        `Ratio P:Q = ${ratioPOhm}:${ratioQOhm} requires R outside the 1–11,110 Ω rheostat box range for ${activeCoil.shortLabel}. Select a ratio with P ≥ Q (such as 10:10, 100:10, or 1000:10).`
      );
      return;
    }
    setRemovedPlugIds(decomposeRToRemovedPlugIds(state.nearestNullROhm));
    setWarningMsg(null);
  };

  const handleToggleBatteryKey = () => {
    setBatteryKeyClosed((prev) => !prev);
    setWarningMsg(null);
  };

  const handleToggleGalvKey = () => {
    setGalvKeyClosed((prev) => !prev);
    setWarningMsg(null);
  };

  const handleResetBox = () => {
    setRatioPOhm(10);
    setRatioQOhm(10);
    setRemovedPlugIds(decomposeRToRemovedPlugIds(20));
    setBatteryKeyClosed(true);
    setGalvKeyClosed(true);
    setWarningMsg(null);
  };

  const handleAddReading = () => {
    const check = validatePobReading(state, readings);
    if (!check.allowed) {
      setWarningMsg(check.warning);
      return;
    }
    setWarningMsg(null);
    const seq = nextSeqRef.current++;
    const id = `pob-${Date.now()}-${seq}`;
    const row = createPobReading(id, readings.length + 1, state);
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

    const steps: CalculationStep[] = readings.map((r) => ({
      title: `Reading #${r.index} (${POB_COILS[r.coilId].shortLabel}, Ratio P:Q = ${r.ratioLabel})`,
      expression: `X_${r.index} = R × (Q / P) = ${r.rheostatROhm} × (${r.ratioQOhm} / ${r.ratioPOhm})`,
      result: `X_${r.index} = ${r.measuredXOhm.toFixed(2)} Ω`,
    }));

    if (
      !resultUnlocked ||
      summary.meanXOhm === null ||
      summary.standardXOhm === null ||
      summary.percentError === null ||
      !summary.coilId
    ) {
      steps.push({
        title: 'Mean Unknown Resistance X & Percentage Error — Pending',
        expression: `Record balanced readings at ${MIN_READINGS_FOR_POB} or more distinct (P, Q) ratio settings for the same coil (current: ${summary.distinctCount}/${MIN_READINGS_FOR_POB}) to unlock mean X and percentage error.`,
        result: 'Locked',
      });
      return steps;
    }

    const sumExpr = readings.map((r) => r.measuredXOhm.toFixed(2)).join(' + ');
    steps.push({
      title: `Mean Unknown Resistance X (${summary.distinctCount} distinct ratio settings)`,
      expression: `X_mean = (${sumExpr}) / ${summary.distinctCount}`,
      result: `X_mean = ${summary.meanXOhm.toFixed(2)} Ω`,
    });

    steps.push({
      title: `Percentage Error vs Standard ${POB_COILS[summary.coilId].shortLabel} Resistance`,
      expression: `Error = |${summary.meanXOhm.toFixed(2)} − ${summary.standardXOhm.toFixed(2)}| / ${summary.standardXOhm.toFixed(2)} × 100%`,
      result: `${summary.percentError.toFixed(2)}%`,
    });

    return steps;
  }, [readings, resultUnlocked, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !resultUnlocked ||
      summary.meanXOhm === null ||
      summary.standardXOhm === null ||
      summary.percentError === null ||
      !summary.coilId
    ) {
      return [];
    }
    return [
      `Unknown Coil Tested: ${POB_COILS[summary.coilId].label} (${summary.distinctCount} distinct P:Q ratio settings)`,
      `Mean Unknown Resistance (X_mean = ΣX / n): ${summary.meanXOhm.toFixed(2)} Ω  (Range: ${summary.minXOhm?.toFixed(2)} – ${summary.maxXOhm?.toFixed(2)} Ω)`,
      `Standard Resistance (X₀): ${summary.standardXOhm.toFixed(2)} Ω  ·  Percentage Error: ${summary.percentError.toFixed(2)}%`,
    ];
  }, [resultUnlocked, summary]);

  // Direct PDF Report Graph Series & Auto-Scaled Domain
  const printGraphXMax = Math.max(4, readings.length + 1);
  const printGraphYDomain = useMemo<[number, number]>(() => {
    if (readings.length === 0) return [0, 100];
    const xs = readings.map((r) => r.measuredXOhm);
    const minVal = Math.min(...xs);
    const maxVal = Math.max(...xs);
    const span = Math.max(1.0, maxVal - minVal);
    const margin = Math.max(0.5, span * 0.45);
    return [roundTo(Math.max(0, minVal - margin), 2), roundTo(maxVal + margin, 2)];
  }, [readings]);

  const printGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Resistance X (Ω) per Ratio Setting',
        kind: 'scatter',
        color: '#b45309',
        points: readings.map((r) => ({ x: r.index, y: r.measuredXOhm })),
      },
    ];
    if (resultUnlocked && summary.meanXOhm !== null && readings.length > 0) {
      series.push({
        name: `Mean Resistance Line (X_mean = ${summary.meanXOhm.toFixed(2)} Ω)`,
        kind: 'line',
        color: '#047857',
        points: [
          { x: 0, y: summary.meanXOhm },
          { x: printGraphXMax, y: summary.meanXOhm },
        ],
      });
    }
    return series;
  }, [readings, resultUnlocked, summary.meanXOhm, printGraphXMax]);

  const bothKeysClosed = batteryKeyClosed && galvKeyClosed;

  return (
    <ExperimentShell
      experimentId={SLUG}
      title={POST_OFFICE_BOX_TEXTS.title}
      subtitle={POST_OFFICE_BOX_TEXTS.subtitle}
      printButtonLabel={POST_OFFICE_BOX_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="P / Q = R / X   ·   X = R · (Q / P)"
      topSlot={
        <section
          aria-label="Experiment Objective"
          data-testid="pob-objective"
          className="rounded-xl border border-slate-800/80 bg-[#111827]/70 px-4 py-3 text-sm text-slate-200 leading-relaxed"
        >
          <span className="font-semibold text-amber-400 mr-2">Objective:</span>
          <span>{POST_OFFICE_BOX_TEXTS.objective}</span>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={POST_OFFICE_BOX_TEXTS.title}
          subtitle={POST_OFFICE_BOX_TEXTS.subtitle}
          tableHeading={POST_OFFICE_BOX_TEXTS.tableHeading}
          content={POST_OFFICE_BOX_REPORT}
          columns={[
            '#',
            'Coil',
            'P (Ω)',
            'Q (Ω)',
            'Ratio Q/P',
            'Rheostat R (Ω)',
            'X = R·Q/P (Ω)',
          ]}
          rows={readings.map((r, idx) => [
            idx + 1,
            POB_COILS[r.coilId].shortLabel,
            r.ratioPOhm,
            r.ratioQOhm,
            formatRatioFactor(r.ratioQOhm, r.ratioPOhm),
            r.rheostatROhm,
            r.measuredXOhm.toFixed(2),
          ])}
          graph={{
            title: 'Post Office Box Graph: Measured Resistance X (Ω) per Ratio Setting',
            xLabel: 'Observation Setting # (Ratio P:Q)',
            yLabel: 'Measured Resistance X (Ω)',
            xDomain: [0, printGraphXMax],
            yDomain: printGraphYDomain,
            emptyNote:
              'Balance the Post Office Box at three or more distinct P:Q ratio settings to plot measured X values and unlock the horizontal mean X reference line.',
            series: printGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Mean Unknown Resistance (X)',
              value:
                resultUnlocked && summary.meanXOhm !== null
                  ? `${summary.meanXOhm.toFixed(2)} Ω`
                  : '—',
            },
            {
              label: unlockedCoil
                ? `Standard Resistance X₀ (${unlockedCoil.shortLabel})`
                : 'Standard Resistance X₀',
              value:
                resultUnlocked && summary.standardXOhm !== null
                  ? `${summary.standardXOhm.toFixed(2)} Ω`
                  : '—',
            },
            {
              label: 'Percentage Error',
              value:
                resultUnlocked && summary.percentError !== null
                  ? `${summary.percentError.toFixed(2)}%`
                  : '—',
            },
            {
              label: 'Distinct Ratio Settings',
              value: `${summary.distinctCount}/${MIN_READINGS_FOR_POB}`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
            <span
              className={
                !bothKeysClosed
                  ? 'text-amber-300'
                  : state.isBalanced
                  ? 'text-emerald-300 font-semibold'
                  : 'text-sky-300'
              }
            >
              G {state.galvanometerDiv > 0 ? '+' : ''}
              {state.galvanometerDiv.toFixed(1)} div
            </span>
            <span className="text-slate-300">
              P:Q = {ratioPOhm}:{ratioQOhm}
            </span>
            <span className="text-amber-300">R = {rheostatROhm} Ω</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFineTuneNull}
              data-testid="pob-mobile-null"
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 text-xs font-semibold rounded-lg border border-sky-500/45 bg-sky-500/15 text-sky-200 cursor-pointer whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Null R</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="pob-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{POST_OFFICE_BOX_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Labelled Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            {POST_OFFICE_BOX_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Active: {activeCoil.shortLabel} · P:Q = {ratioPOhm}:{ratioQOhm} · R = {rheostatROhm.toLocaleString()} Ω
          </span>
        </div>

        <PostOfficeBoxSvg state={state} removedPlugIds={removedPlugIds} />
      </section>

      {/* Section 2: Interactive Simulation Controls */}
      <section id="simulation" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-semibold text-slate-100">
            Interactive Simulation Controls
          </h2>
          <button
            type="button"
            onClick={handleResetBox}
            data-testid="pob-reset-box"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/70 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Box
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Live Status Cards (NEVER leak standardXOhm or exactRequiredROhm!) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Compass className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span>Galvanometer Deflection (G)</span>
              </div>
              <div
                data-testid="pob-live-galv"
                className={`mt-1 text-xl font-mono font-bold tabular-nums ${
                  !bothKeysClosed
                    ? 'text-slate-400'
                    : state.outOfBoxRange
                    ? 'text-rose-300'
                    : state.isBalanced
                    ? 'text-emerald-300'
                    : 'text-sky-300'
                }`}
              >
                {state.galvanometerDiv > 0 ? '+' : ''}
                {state.galvanometerDiv.toFixed(1)} div
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {!batteryKeyClosed
                  ? 'Key K₁ is open (press K₁ first)'
                  : !galvKeyClosed
                  ? 'Key K₂ is open (press K₂ after K₁)'
                  : state.outOfBoxRange
                  ? 'Ratio requires R outside 1–11,110 Ω box range'
                  : state.isBalanced
                  ? 'Null point reached — ready to record'
                  : state.rheostatROhm < state.nearestNullROhm
                  ? 'Increase R (pull out larger brass plugs)'
                  : 'Decrease R (insert brass plugs firmly)'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Grid2x2 className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Active Ratio &amp; Rheostat (R)</span>
              </div>
              <div
                data-testid="pob-live-ratio"
                className="mt-1 text-xl font-mono font-bold text-amber-300 tabular-nums"
              >
                R = {rheostatROhm.toLocaleString()} Ω
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                P:Q = {ratioPOhm}:{ratioQOhm} · Step ΔX = {formatRatioFactor(ratioQOhm, ratioPOhm)} Ω
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">Tapping Keys (K₁ → K₂)</span>
                <span className="text-[10px] font-mono text-slate-400">
                  Press K₁ 1st
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleBatteryKey}
                  data-testid="pob-toggle-k1"
                  aria-pressed={batteryKeyClosed}
                  className={`inline-flex items-center justify-center gap-1 min-h-[38px] px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    batteryKeyClosed
                      ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                  }`}
                >
                  <Power className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>K₁ {batteryKeyClosed ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleGalvKey}
                  data-testid="pob-toggle-k2"
                  aria-pressed={galvKeyClosed}
                  className={`inline-flex items-center justify-center gap-1 min-h-[38px] px-2 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    galvKeyClosed
                      ? 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                      : 'border-amber-500/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                  }`}
                >
                  <Power className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>K₂ {galvKeyClosed ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 1. Unknown Resistance Coil Selector (NEVER leaks standardXOhm!) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-slate-200">
                1. Select Unknown Resistance Coil (X)
              </span>
              <span className="text-xs text-slate-400">
                Measure across 3+ distinct P:Q ratio settings to determine X
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {POB_COIL_LIST.map((spec) => {
                const active = spec.id === coilId;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleSelectCoil(spec.id)}
                    data-testid={`pob-coil-${spec.id}`}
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
                      {spec.coilNote}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Ratio Arms P and Q Plug Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-slate-200">
                  2. Ratio Arm P Plug (A–B)
                </span>
                <span className="text-xs font-mono text-amber-300">
                  P = {ratioPOhm} Ω (pulled out)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {POB_RATIO_OPTIONS.map((pVal) => {
                  const active = pVal === ratioPOhm;
                  const savedWithQ = recordedSettingKeys.has(
                    makePobSettingKey(coilId, pVal, ratioQOhm)
                  );
                  return (
                    <button
                      key={pVal}
                      type="button"
                      onClick={() => handleSelectRatioP(pVal)}
                      data-testid={`pob-p-${pVal}`}
                      aria-pressed={active}
                      className={`inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-mono rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-amber-400 bg-amber-500 text-slate-950 font-semibold'
                          : savedWithQ
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40'
                      }`}
                    >
                      <span>{pVal} Ω</span>
                      {savedWithQ && (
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
                  3. Ratio Arm Q Plug (B–C)
                </span>
                <span className="text-xs font-mono text-sky-300">
                  Q = {ratioQOhm} Ω (pulled out)
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {POB_RATIO_OPTIONS.map((qVal) => {
                  const active = qVal === ratioQOhm;
                  const savedWithP = recordedSettingKeys.has(
                    makePobSettingKey(coilId, ratioPOhm, qVal)
                  );
                  return (
                    <button
                      key={qVal}
                      type="button"
                      onClick={() => handleSelectRatioQ(qVal)}
                      data-testid={`pob-q-${qVal}`}
                      aria-pressed={active}
                      className={`inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-mono rounded-lg border transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'border-sky-400 bg-sky-500 text-slate-950 font-semibold'
                          : savedWithP
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400'
                          : 'border-slate-700 bg-[#0b1120] text-slate-300 hover:border-sky-500/40'
                      }`}
                    >
                      <span>{qVal} Ω</span>
                      {savedWithP && (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {ratioQOhm >= ratioPOhm && (
            <div
              role="note"
              data-testid="pob-coarse-ratio-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Coarse Ratio Precision ({ratioPOhm}:{ratioQOhm}, ΔX = {formatRatioFactor(ratioQOhm, ratioPOhm)} Ω per 1 Ω plug step):</strong>{' '}
                With Q ≥ P, each 1 Ω change in R rounds X to the nearest {formatRatioFactor(ratioQOhm, ratioPOhm)} Ω. After finding the rough order of X, switch to P &gt; Q (such as 100:10 for 0.1 Ω or 1000:10 for 0.01 Ω precision).
              </span>
            </div>
          )}

          {/* 3. Rheostat Arm R Interactive Brass Plugs & Fine Adjustment */}
          <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs sm:text-sm font-medium text-slate-200">
                  4. Adjust Rheostat Arm R Brass Plugs (0 – 11,110 Ω) to Null Galvanometer
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Click any plug to pull it out completely (highlighted = OUT, adds Ω into R) or re-insert firmly (dim = IN).
                </p>
              </div>
              <span
                data-testid="pob-r-total-readout"
                className="text-sm font-mono font-semibold text-amber-300 tabular-nums"
              >
                R = {rheostatROhm.toLocaleString()} Ω
              </span>
            </div>

            {/* 16 Standard Brass Plug Buttons */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
              {POB_RHEOSTAT_PLUGS.map((plug) => {
                const isRemoved = removedSet.has(plug.id);
                return (
                  <button
                    key={plug.id}
                    type="button"
                    onClick={() => handleTogglePlug(plug.id)}
                    data-testid={`pob-plug-${plug.id}`}
                    aria-pressed={isRemoved}
                    title={
                      isRemoved
                        ? `${plug.ohm} Ω plug is PULLED OUT (active in circuit). Click to insert firmly.`
                        : `${plug.ohm} Ω plug is INSERTED (shorted out). Click to pull out completely.`
                    }
                    className={`min-h-[38px] px-2 py-1.5 text-xs font-mono rounded-lg border transition-colors cursor-pointer tabular-nums flex flex-col items-center justify-center leading-tight ${
                      isRemoved
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                        : 'border-slate-700/90 bg-[#111827] text-slate-400 hover:border-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <span>{plug.ohm} Ω</span>
                    <span className="text-[9px] uppercase tracking-wider opacity-80">
                      {isRemoved ? 'OUT' : 'IN'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Step Controls & Fine-Tune to Null */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {[-100, -10, -1, 1, 10, 100].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => handleStepRheostat(delta)}
                    className="min-h-[34px] px-2.5 py-1 text-xs font-mono rounded-md border border-slate-700 bg-[#111827] text-slate-200 hover:border-amber-500/40 cursor-pointer tabular-nums"
                  >
                    {delta > 0 ? `+${delta}` : delta} Ω
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSeatAllPlugs}
                  data-testid="pob-seat-all-plugs"
                  className="min-h-[34px] px-2.5 py-1 text-xs font-mono rounded-md border border-slate-700 bg-[#111827] text-slate-300 hover:border-slate-500 cursor-pointer"
                >
                  All Plugs IN (0 Ω)
                </button>
              </div>

              <button
                type="button"
                onClick={handleFineTuneNull}
                data-testid="pob-find-null"
                aria-disabled={!bothKeysClosed || state.outOfBoxRange}
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  bothKeysClosed && !state.outOfBoxRange
                    ? 'border-sky-500/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                    : 'border-slate-700 bg-slate-800/60 text-slate-400'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Fine-Tune R to Null (G = 0)
              </button>
            </div>
          </div>

          {/* Add Reading Action Row — never a silent dead button! */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddReading}
              aria-disabled={!liveValidation.allowed}
              data-testid="pob-add-reading"
              className={`sm:shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                liveValidation.allowed
                  ? 'border-amber-400 bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {POST_OFFICE_BOX_TEXTS.addReadingButton}
            </button>

            {!liveValidation.allowed &&
              liveValidation.warning &&
              !/duplicate|already recorded/i.test(liveValidation.warning) && (
                <span
                  data-testid="pob-add-disabled-reason"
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
              data-testid="pob-warning"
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
            {POST_OFFICE_BOX_TEXTS.tableHeading}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">
              Distinct ratio settings: {summary.distinctCount}/{MIN_READINGS_FOR_POB} min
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
              data-testid="pob-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1526] text-[11px] sm:text-xs font-mono tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Coil</th>
                  <th className="py-2.5 px-3">P (Ω)</th>
                  <th className="py-2.5 px-3">Q (Ω)</th>
                  <th className="py-2.5 px-3">Ratio Q/P</th>
                  <th className="py-2.5 px-3">Rheostat R (Ω)</th>
                  <th className="py-2.5 px-3">X = R·Q/P (Ω)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono text-xs sm:text-sm tabular-nums">
                {readings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-7 px-4 text-center font-sans text-sm text-slate-400"
                    >
                      No readings recorded yet. Select ratio arms P and Q, adjust brass plugs in rheostat arm R until the galvanometer reaches null (G = 0.0 div), and click &quot;Add Reading&quot; for at least {MIN_READINGS_FOR_POB} distinct ratio settings.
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
                        {POB_COILS[r.coilId].shortLabel}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300">
                        {r.ratioPOhm}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.ratioQOhm}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300">
                        {formatRatioFactor(r.ratioQOhm, r.ratioPOhm)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {r.rheostatROhm.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-amber-300">
                        {r.measuredXOhm.toFixed(2)}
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

        <LocalSaveNote />
      </section>

      {/* Section 4: Live Graph of Measured X per Ratio Setting + Mean Line */}
      <PostOfficeBoxGraphSection
        readings={readings}
        summary={summary}
        resultUnlocked={resultUnlocked}
      />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula={POST_OFFICE_BOX_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result and Percentage Error — strictly locked before 3 distinct ratio settings */}
      <ResultSection
        readingsCount={summary.distinctCount}
        minReadings={MIN_READINGS_FOR_POB}
        locked={!resultUnlocked}
        requirementLabel="distinct ratio settings"
        items={[
          {
            label: 'Mean Unknown Resistance (X)',
            value:
              resultUnlocked && summary.meanXOhm !== null
                ? `${summary.meanXOhm.toFixed(2)} Ω`
                : '—',
            subValue:
              resultUnlocked &&
              summary.minXOhm !== null &&
              summary.maxXOhm !== null
                ? `(Range: ${summary.minXOhm.toFixed(2)} – ${summary.maxXOhm.toFixed(2)} Ω)`
                : undefined,
            tone: 'amber',
            testId: 'pob-result-x',
          },
          {
            label: 'Percentage Error',
            value:
              resultUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              resultUnlocked && summary.standardXOhm !== null && unlockedCoil
                ? `(|X_mean − X₀| / X₀, Ref ${unlockedCoil.shortLabel} X₀ = ${summary.standardXOhm.toFixed(2)} Ω)`
                : undefined,
            tone: 'emerald',
            testId: 'pob-result-error',
          },
          {
            label: 'Distinct Ratio Settings',
            value: `${summary.distinctCount}/${MIN_READINGS_FOR_POB}`,
            tone: 'slate',
            testId: 'pob-result-count',
            alwaysShowValue: true,
          },
        ]}
        discussion={
          resultUnlocked &&
          unlockedCoil &&
          summary.meanXOhm !== null &&
          summary.standardXOhm !== null &&
          summary.percentError !== null ? (
            <p>
              <strong>Verification Summary:</strong> Across {summary.distinctCount} distinct Post Office Box ratio settings for {unlockedCoil.label}, the Wheatstone balance relation X = R · (Q / P) produces consistent resistance values with mean X = {summary.meanXOhm.toFixed(2)} Ω. Increasing the ratio P / Q from 1 (10:10) toward 10 (100:10) and 100 (1000:10) narrows the 1 Ω plug step to 0.1 Ω and 0.01 Ω precision, agreeing with standard reference X₀ = {summary.standardXOhm.toFixed(2)} Ω within {summary.percentError.toFixed(2)}% error (|X_mean − X₀| / X₀ × 100%).
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={POST_OFFICE_BOX_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions with Hidden Answers */}
      <GenericVivaSection
        heading={POST_OFFICE_BOX_TEXTS.vivaHeading}
        questions={POST_OFFICE_BOX_VIVA}
      />
    </ExperimentShell>
  );
};
