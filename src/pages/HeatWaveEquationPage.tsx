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
import { HeatWaveEquationSvg } from '../components/HeatWaveEquationSvg';
import { HeatWaveEquationGraph } from '../components/HeatWaveEquationGraph';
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
  INITIAL_CONDITIONS,
  NX_OPTIONS,
  PDE_MIN_READINGS,
  PDE_MODE_SPECS,
  ROD_LENGTH_M,
  isDuplicatePdeReading,
  solvePdeFiniteDifference,
  summarizePdeReadings,
  type InitialConditionId,
  type PdeMode,
  type PdeReading,
  type PdeSetup,
} from '../utils/heatWaveEquation';
import {
  HEAT_WAVE_PRECAUTIONS,
  HEAT_WAVE_REPORT,
  HEAT_WAVE_TEXTS,
  HEAT_WAVE_VIVA,
} from '../data/content/heat-and-wave-equation';

const EXPERIMENT_ID = 'heat-and-wave-equation';
const IC_LIST: InitialConditionId[] = ['sine', 'two-mode', 'gaussian'];
const PRINT_COLORS = ['#0284c7', '#059669', '#d97706', '#dc2626', '#7c3aed'];

export const HeatWaveEquationPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts Power OFF on load and reload
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<PdeMode>('heat');
  const [initialCondition, setInitialCondition] = useState<InitialConditionId>('sine');
  const [nx, setNx] = useState<number>(20);
  const [dt, setDt] = useState<number>(PDE_MODE_SPECS.heat.defaultDt);
  const [param, setParam] = useState<number>(PDE_MODE_SPECS.heat.defaultParam);
  const [targetTime, setTargetTime] = useState<number>(0.0);
  const [probeX, setProbeX] = useState<number>(0.5);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<PdeReading>(EXPERIMENT_ID);

  const activeSpec = PDE_MODE_SPECS[mode];
  const dx = ROD_LENGTH_M / nx;

  const simResult = useMemo(
    () =>
      solvePdeFiniteDifference({
        powerOn,
        mode,
        initialCondition,
        nx,
        dt,
        param,
        targetTime,
        probeX,
      }),
    [powerOn, mode, initialCondition, nx, dt, param, targetTime, probeX]
  );

  const activeSetup: PdeSetup = { mode, initialCondition, param };
  const summary = useMemo(
    () => summarizePdeReadings(readings, activeSetup),
    [readings, mode, initialCondition, param]
  );
  const recSpec = PDE_MODE_SPECS[summary.recordedSetup.mode];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `PDE Solver Workstation switched ON (${activeSpec.label}). Check stability before recording snapshots.`
          : 'PDE Solver Workstation switched OFF. Returned to standby.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: PdeMode) => {
    if (nextMode === mode) return;
    const sp = PDE_MODE_SPECS[nextMode];
    setMode(nextMode);
    setDt(sp.defaultDt);
    setParam(sp.defaultParam);
    setTargetTime(sp.quickTimes[0]);
    setStatusMsg(`Switched solver mode to ${sp.label}.`);
  };

  const handleRestoreRecordedSetup = () => {
    const rec = summary.recordedSetup;
    const sp = PDE_MODE_SPECS[rec.mode];
    setMode(rec.mode);
    setInitialCondition(rec.initialCondition);
    setParam(rec.param);
    setDt(sp.defaultDt);
    setStatusMsg(
      `Restored recorded setup: ${sp.shortLabel}, ${INITIAL_CONDITIONS[rec.initialCondition].label}.`
    );
  };

  const handleRecordSnapshot = () => {
    if (!powerOn) {
      setStatusMsg(
        'PDE Workstation is OFF. Switch Power ON first to compute and record a time snapshot.'
      );
      return;
    }
    if (!simResult) {
      setStatusMsg('Unable to compute PDE profile.');
      return;
    }
    if (!simResult.stable) {
      setStatusMsg(simResult.stabilityWarning ?? 'Stability condition violated; cannot record.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Observation table is locked to ${recSpec.shortLabel} (${INITIAL_CONDITIONS[summary.recordedSetup.initialCondition].label}). Restore that setup or clear the table before recording a different PDE mode.`
      );
      return;
    }
    if (isDuplicatePdeReading(readings, simResult.actualTime)) {
      setStatusMsg(
        `Duplicate time refused: t = ${simResult.actualTime.toFixed(
          2
        )} s is already recorded. Choose a different snapshot time t.`
      );
      return;
    }

    const newReading: PdeReading = {
      id: `pde-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      time: simResult.actualTime,
      nx: simResult.nx,
      dx: simResult.dx,
      dt: simResult.dt,
      stabilityNumber: simResult.stabilityNumber,
      probeX: simResult.probeX,
      uProbeNumerical: simResult.uProbeNumerical,
      uProbeExact: simResult.uProbeExact,
      percentError: simResult.percentError,
      maxAmplitude: simResult.maxAmplitude,
      profile: simResult.profile,
      setup: { mode, initialCondition, param },
    };

    const next = [...readings, newReading];
    setReadings(next);
    setStatusMsg(
      `Recorded Snapshot #${next.length}: t = ${newReading.time.toFixed(
        2
      )} s, u_num = ${newReading.uProbeNumerical.toFixed(3)} ${activeSpec.yUnit} (${newReading.percentError.toFixed(3)}% err).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Deleted time snapshot from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded PDE time snapshots.');
  };

  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (readings.length === 0) return [];
    const first = readings[0];
    const stabExpr =
      summary.recordedSetup.mode === 'heat'
        ? `r = α Δt / Δx² = (${summary.recordedSetup.param.toFixed(3)} × ${first.dt.toFixed(
            3
          )}) / (${first.dx.toFixed(4)})²`
        : `λ = c Δt / Δx = (${summary.recordedSetup.param.toFixed(2)} × ${first.dt.toFixed(
            3
          )}) / ${first.dx.toFixed(4)}`;

    const steps: CalculationStep[] = [
      {
        title: `1. Stability Criterion Check (${recSpec.stabilityFormula})`,
        expression: `${stabExpr}\nMaximum recorded ${recSpec.stabilitySymbol} across all snapshots = ${summary.maxStabilityNumber.toFixed(
          3
        )} ≤ ${recSpec.stabilityLimit.toFixed(2)} (STABLE)`,
        result: `${recSpec.stabilitySymbol} = ${summary.maxStabilityNumber.toFixed(3)}`,
      },
      {
        title: `2. Probe Comparison at x = ${first.probeX.toFixed(2)} m Across Recorded Times`,
        expression: readings
          .map(
            (r) =>
              `t = ${r.time.toFixed(2)} s: u_num = ${r.uProbeNumerical.toFixed(
                3
              )} ${recSpec.yUnit}, u_exact = ${r.uProbeExact.toFixed(3)} ${recSpec.yUnit} (err = ${r.percentError.toFixed(3)}%)`
          )
          .join('\n'),
        result: `${readings.length} snapshots`,
      },
      {
        title: `3. Mean Analytical Percentage Error (${readings.length} Snapshots)`,
        expression: `Mean % Error = (${readings
          .map((r) => r.percentError.toFixed(3))
          .join(' + ')}) / ${readings.length}`,
        result: `${summary.meanPercentError.toFixed(3)}% error`,
      },
    ];
    return steps;
  }, [readings, summary, recSpec]);

  const resultItems = useMemo(() => {
    if (!summary.unlocked) return [];
    return [
      {
        label: 'Verified PDE Scheme',
        value: recSpec.shortLabel,
        subValue: `${INITIAL_CONDITIONS[summary.recordedSetup.initialCondition].label} · ${summary.count} times`,
        tone: 'sky' as const,
        testId: 'pde-result-mode',
      },
      {
        label: 'Peak Stability Parameter',
        value: `${recSpec.stabilitySymbol}_max = ${summary.maxStabilityNumber.toFixed(3)}`,
        subValue: `Strictly within limit ≤ ${recSpec.stabilityLimit.toFixed(2)}`,
        tone: 'emerald' as const,
        testId: 'pde-result-stability',
      },
      {
        label: 'Mean Analytical Error',
        value: `${summary.meanPercentError.toFixed(3)}%`,
        subValue: `Time span t = ${summary.minRecordedTime.toFixed(2)} s to ${summary.maxRecordedTime.toFixed(2)} s`,
        tone: 'amber' as const,
        testId: 'pde-result-error',
      },
    ];
  }, [summary, recSpec]);

  const printGraphConfig: PrintGraphConfig | undefined = useMemo(() => {
    if (readings.length === 0) return undefined;
    const sorted = [...readings].sort((a, b) => a.time - b.time);
    return {
      title: `${recSpec.label}: u(x, t) vs x`,
      xLabel: 'Position x (m)',
      yLabel: recSpec.yLabel,
      series: sorted.map((r, idx) => ({
        name: `t = ${r.time.toFixed(2)} s`,
        kind: 'line',
        color: PRINT_COLORS[idx % PRINT_COLORS.length],
        points: r.profile.map((p) => ({ x: p.x, y: p.u })),
      })),
    };
  }, [readings, recSpec]);

  const reportColumns = [
    '#',
    'Time t (s)',
    'Δx (m)',
    'Δt (s)',
    `${recSpec.stabilitySymbol} Value`,
    `u_num (${recSpec.yUnit})`,
    `u_exact (${recSpec.yUnit})`,
    '% Error',
  ];

  const reportRows = readings.map((r, idx) => [
    String(idx + 1),
    r.time.toFixed(2),
    r.dx.toFixed(4),
    r.dt.toFixed(3),
    r.stabilityNumber.toFixed(3),
    r.uProbeNumerical.toFixed(3),
    r.uProbeExact.toFixed(3),
    `${r.percentError.toFixed(3)}%`,
  ]);

  const reportModal = (
    <GenericLabReportModal
      open={reportOpen}
      onClose={() => setReportOpen(false)}
      experimentId={EXPERIMENT_ID}
      title={HEAT_WAVE_TEXTS.pageTitle}
      subtitle=""
      tableHeading={`Finite-Difference PDE Snapshots (${recSpec.shortLabel})`}
      content={HEAT_WAVE_REPORT}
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
                value: `Record at least ${PDE_MIN_READINGS} distinct time snapshots to unlock PDE convergence results.`,
              },
            ]
      }
      calculationSteps={calculationSteps}
      calculationSummary={[summary.verdict]}
      graph={printGraphConfig}
    />
  );

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between gap-2 text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
          {powerOn ? `ON · ${activeSpec.shortLabel}` : 'POWER OFF'}
        </span>
        <span className="text-sky-300 truncate max-w-[165px]">
          {powerOn && simResult
            ? simResult.stable
              ? `t=${simResult.actualTime.toFixed(2)}s · ${activeSpec.stabilitySymbol}=${simResult.stabilityNumber.toFixed(2)}`
              : 'UNSTABLE'
            : 'Standby'}
        </span>
        <span className="text-slate-300 shrink-0">
          {readings.length} / {PDE_MIN_READINGS}+ pts
        </span>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={HEAT_WAVE_TEXTS.pageTitle}
      subtitle=""
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={HEAT_WAVE_TEXTS.formulaSummary}
      reportModal={reportModal}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5">
          <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {HEAT_WAVE_TEXTS.objective}
          </p>
        </section>
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <HeatWaveEquationSvg
          powerOn={powerOn}
          mode={mode}
          nx={nx}
          dt={dt}
          param={param}
          probeX={probeX}
          sim={simResult}
        />

        {/* Sticky Live Readout Bar directly below Diagram */}
        <div
          data-testid="pde-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/90 bg-[#0d1526]/95 backdrop-blur-md p-3 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 font-mono text-xs">
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">PDE Mode &amp; Power</div>
              <div className={`font-bold mt-0.5 ${powerOn ? 'text-emerald-300' : 'text-slate-400'}`}>
                {powerOn ? `ON · ${activeSpec.shortLabel}` : 'OFF · Standby'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">
                Stability ({activeSpec.stabilitySymbol} ≤ {activeSpec.stabilityLimit.toFixed(1)})
              </div>
              <div
                data-testid="pde-stability-readout"
                className={`font-bold mt-0.5 ${
                  !powerOn || !simResult
                    ? 'text-slate-400'
                    : simResult.stable
                      ? 'text-emerald-300'
                      : 'text-rose-400'
                }`}
              >
                {powerOn && simResult
                  ? `${simResult.stabilityNumber.toFixed(3)} · ${simResult.stable ? 'STABLE' : 'UNSTABLE'}`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Probe u_num (x={probeX.toFixed(2)}m)</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn && simResult?.stable
                  ? `${simResult.uProbeNumerical.toFixed(3)} ${activeSpec.yUnit}`
                  : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-2">
              <div className="text-[11px] text-slate-400">Exact u_exact &amp; % Err</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn && simResult?.stable
                  ? `${simResult.uProbeExact.toFixed(3)} (${simResult.percentError.toFixed(2)}%)`
                  : '—'}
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
                Interactive Finite-Difference Solver Controls
              </h2>
            </div>

            <button
              type="button"
              data-testid="pde-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Workstation Power: ON' : 'Workstation Power: OFF (Turn ON)'}
            </button>
          </div>

          {/* Setup Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="pde-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Observation table and Result remain frozen to{' '}
                  <strong>
                    {recSpec.shortLabel} ({INITIAL_CONDITIONS[summary.recordedSetup.initialCondition].label})
                  </strong>
                  . Restore recorded setup to append more times or clear the table to switch PDE mode.
                </span>
              </div>
              <button
                type="button"
                data-testid="pde-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recSpec.shortLabel}
              </button>
            </div>
          )}

          {/* Unstable Parameters Blocking Banner */}
          {powerOn && simResult && !simResult.stable && (
            <div
              role="alert"
              data-testid="pde-stability-warning"
              className="rounded-lg border border-rose-500/60 bg-rose-950/50 p-3 flex items-start gap-2.5 text-xs sm:text-sm font-mono text-rose-200"
            >
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{simResult.stabilityWarning}</span>
            </div>
          )}

          {/* 1. Mode & Initial Condition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                1. PDE Mode Selector
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['heat', 'wave'] as PdeMode[]).map((m) => {
                  const sp = PDE_MODE_SPECS[m];
                  return (
                    <button
                      key={m}
                      type="button"
                      data-testid={`pde-mode-${m}`}
                      onClick={() => handleSelectMode(m)}
                      className={`px-3 py-2.5 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                        mode === m
                          ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                          : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="font-bold text-sm">{sp.shortLabel}</div>
                      <div className="text-[10.5px] opacity-80">{sp.pdeEquation}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Initial Condition u(x, 0)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {IC_LIST.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    data-testid={`pde-ic-${ic}`}
                    onClick={() => {
                      setInitialCondition(ic);
                      setStatusMsg(`Selected initial profile: ${INITIAL_CONDITIONS[ic].label}.`);
                    }}
                    className={`px-2.5 py-2 rounded-lg text-xs font-mono border text-left transition cursor-pointer ${
                      initialCondition === ic
                        ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div>{INITIAL_CONDITIONS[ic].label}</div>
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-cyan-300">
                {mode === 'heat'
                  ? INITIAL_CONDITIONS[initialCondition].heatFormula
                  : INITIAL_CONDITIONS[initialCondition].waveFormula}
              </div>
            </div>
          </div>

          {/* 3. Mesh & Physical Parameters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2">
              <span className="block text-xs font-mono font-bold text-slate-200">
                3. Grid Divisions N_x (Δx = {dx.toFixed(4)} m)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {NX_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    data-testid={`pde-nx-${opt}`}
                    onClick={() => setNx(opt)}
                    className={`py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer ${
                      nx === opt
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-[#0d1526] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">4. Time Step Δt (s)</span>
                <span className="text-amber-300 font-bold">{dt.toFixed(3)} s</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={activeSpec.dtMin}
                  max={activeSpec.dtMax}
                  step={activeSpec.dtStep}
                  value={dt}
                  onChange={(e) => setDt(Number(e.target.value))}
                  className="flex-1 accent-cyan-400 cursor-pointer"
                />
                <input
                  type="number"
                  aria-label="Time step delta t in seconds"
                  data-testid="pde-dt-input"
                  min={activeSpec.dtMin}
                  max={activeSpec.dtMax}
                  step={activeSpec.dtStep}
                  value={dt}
                  onChange={(e) => setDt(Number(e.target.value))}
                  className="w-20 rounded-lg border border-slate-700 bg-[#0d1526] px-2 py-1 text-xs font-mono text-slate-100"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">{activeSpec.paramLabel}</span>
                <span className="text-emerald-300 font-bold">
                  {param.toFixed(3)} {activeSpec.paramUnit}
                </span>
              </div>
              <input
                type="range"
                min={activeSpec.paramMin}
                max={activeSpec.paramMax}
                step={activeSpec.paramStep}
                value={param}
                onChange={(e) => setParam(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* 5. Snapshot Time & Probe Position */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">5. Snapshot Time t (s)</span>
                <span className="text-cyan-300 font-bold">t = {targetTime.toFixed(2)} s</span>
              </div>
              <input
                type="range"
                min={0}
                max={activeSpec.tMax}
                step={activeSpec.tStep}
                value={targetTime}
                onChange={(e) => setTargetTime(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {activeSpec.quickTimes.map((qt, idx) => (
                  <button
                    key={qt}
                    type="button"
                    data-testid={`pde-time-${idx}`}
                    onClick={() => setTargetTime(qt)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer ${
                      Math.abs(targetTime - qt) < 0.01
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-sky-400'
                    }`}
                  >
                    t = {qt.toFixed(2)} s
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">6. Probe x_probe (m)</span>
                <span className="text-emerald-300 font-bold">{probeX.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={probeX}
                onChange={(e) => setProbeX(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400">
                Midpoint x = 0.50 m shows maximum amplitude for symmetric modes.
              </p>
            </div>
          </div>

          {/* Record Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-mono text-slate-200" data-testid="pde-progress-count">
                Recorded: <strong>{readings.length}</strong> snapshot{readings.length === 1 ? '' : 's'} (
                {PDE_MIN_READINGS} distinct times required to unlock Result)
              </div>
              <div className="text-xs text-slate-400">
                Record t = 0.00 s plus at least 2 later times to compare multi-time curves on the graph.
              </div>
            </div>

            <button
              type="button"
              data-testid="pde-record-btn"
              onClick={handleRecordSnapshot}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              Record Time Snapshot
            </button>
          </div>

          {statusMsg && (
            <div
              role="status"
              data-testid="pde-status-msg"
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
            <h2 className="text-base sm:text-lg font-bold text-slate-100">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="pde-table-count">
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
                <th className="px-3 py-2.5">Time t (s)</th>
                <th className="px-3 py-2.5">Δx / Δt</th>
                <th className="px-3 py-2.5">{recSpec.stabilitySymbol}</th>
                <th className="px-3 py-2.5">u_num ({recSpec.yUnit})</th>
                <th className="px-3 py-2.5">u_exact ({recSpec.yUnit})</th>
                <th className="px-3 py-2.5">% Error</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-center text-slate-400">
                    No snapshots recorded yet. Switch Workstation Power ON, confirm stability, and
                    click <strong>Record Time Snapshot</strong>.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="px-3 py-2.5 text-slate-300 font-bold">#{idx + 1}</td>
                    <td className="px-3 py-2.5 text-sky-300 font-bold">{r.time.toFixed(2)}</td>
                    <td className="px-3 py-2.5 text-slate-300">
                      {r.dx.toFixed(3)} / {r.dt.toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 text-emerald-300 font-bold">
                      {r.stabilityNumber.toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 text-amber-300 font-bold">
                      {r.uProbeNumerical.toFixed(3)}
                    </td>
                    <td className="px-3 py-2.5 text-cyan-300">{r.uProbeExact.toFixed(3)}</td>
                    <td className="px-3 py-2.5 text-emerald-200">{r.percentError.toFixed(3)}%</td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete PDE snapshot ${idx + 1}`}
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

      {/* Live Multi-Time Graph */}
      <HeatWaveEquationGraph readings={readings} summary={summary} liveSim={simResult} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="Heat: r = αΔt / Δx² ≤ 0.50  |  Wave: λ = cΔt / Δx ≤ 1.00  |  % Error = (max |u_num − u_exact| / u_0) × 100%"
        steps={calculationSteps}
        emptyText="Switch Workstation ON and record stable PDE time snapshots above to view stability calculations and analytical error comparisons."
      />

      {/* Result */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={PDE_MIN_READINGS}
        locked={!summary.unlocked}
        requirementLabel={`Record at least ${PDE_MIN_READINGS} distinct time snapshots to unlock PDE convergence and stability verification results.`}
        discussion={summary.unlocked ? <p>{summary.verdict}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={HEAT_WAVE_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={HEAT_WAVE_VIVA} />
    </ExperimentShell>
  );
};
