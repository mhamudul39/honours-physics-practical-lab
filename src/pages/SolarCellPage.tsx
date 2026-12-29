import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Sun,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { SolarCellGraph } from '../components/SolarCellGraph';
import { SolarCellSvg } from '../components/SolarCellSvg';
import {
  SOLAR_CELL_PRECAUTIONS,
  SOLAR_CELL_REPORT,
  SOLAR_CELL_TEXTS,
  SOLAR_CELL_VIVA,
} from '../data/content/solar-cell-characteristics';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  LAMP_PRESETS,
  QUICK_LOAD_PRESETS,
  SOLAR_CELLS,
  SOLAR_CELL_LIST,
  SOLAR_MIN_READINGS,
  SolarCellTypeId,
  SolarReading,
  computeSolarLiveState,
  computeSolarSummary,
  createSolarReading,
  formatLoadOhm,
  getLampPreset,
  makeSolarLoadKey,
  makeSolarSetupSignature,
  roundTo,
  validateSolarReading,
} from '../utils/solarCell';

const EXPERIMENT_ID = 'solar-cell-characteristics';

export const SolarCellPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<SolarReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|RL=${makeSolarLoadKey(r.rLoadOhm)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        cellId: (readings[0]?.cellId ?? 'mono-si') as SolarCellTypeId,
        lampId: readings[0]?.lampId ?? LAMP_PRESETS[0].id,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Illumination lamp ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [cellId, setCellId] = useState<SolarCellTypeId>(
    SOLAR_CELLS[initialSettings.cellId] ? initialSettings.cellId : 'mono-si'
  );
  const [lampId, setLampId] = useState<string>(initialSettings.lampId);
  const [rLoadOhm, setRLoadOhm] = useState<number | null>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { cellId, lampId });

  const live = useMemo(
    () =>
      computeSolarLiveState({
        powerOn,
        cellId,
        lampId,
        rLoadOhm,
      }),
    [powerOn, cellId, lampId, rLoadOhm]
  );

  const currentSig = useMemo(() => makeSolarSetupSignature(cellId, lampId), [cellId, lampId]);
  const validation = useMemo(() => validateSolarReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeSolarSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeCell = SOLAR_CELLS[cellId];
  const recordedCell = summary.recordedSetup
    ? SOLAR_CELLS[summary.recordedSetup.cellId]
    : activeCell;
  const recordedLamp = summary.recordedSetup
    ? getLampPreset(summary.recordedSetup.lampId)
    : getLampPreset(lampId);

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Illumination Lamp ON (${getLampPreset(lampId).shortLabel}). Sweep R_L from 0 Ω (SC) through the knee to ∞ (OC) to trace I–V & P–V.`
          : 'Illumination Lamp switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectCell = (id: SolarCellTypeId) => {
    setCellId(id);
    const nextSig = makeSolarSetupSignature(id, lampId);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Solar cell changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Mounted ${SOLAR_CELLS[id].name} on optical bench.`);
    }
  };

  const handleSelectLamp = (id: string) => {
    setLampId(id);
    const nextSig = makeSolarSetupSignature(cellId, id);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Lamp irradiance changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Set lamp position to ${getLampPreset(id).label}.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedSetup) return;
    setCellId(summary.recordedSetup.cellId);
    setLampId(summary.recordedSetup.lampId);
    setStatusMessage(
      `Restored recorded setup: ${SOLAR_CELLS[summary.recordedSetup.cellId].shortLabel} · ${getLampPreset(summary.recordedSetup.lampId).shortLabel}.`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createSolarReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded R_L = ${formatLoadOhm(row.rLoadOhm)}: V = ${row.voltageV.toFixed(3)} V, I = ${row.currentMa.toFixed(1)} mA, P = ${row.powerMw.toFixed(2)} mW.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all recorded solar cell readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setRLoadOhm(0);
    setStatusMessage('Reset solar cell workbench. Illumination Lamp is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (!summary.isUnlocked || summary.pMaxMw === null || !summary.reference) return [];
    const voc = summary.vocV!;
    const isc = summary.iscMa!;
    const idealMw = voc * isc;
    const pin = summary.incidentPowerMw!;
    return [
      {
        title: '1. Boundary Parameters from Recorded Table (V_oc, I_sc & P_max)',
        expression: `V_oc = ${voc.toFixed(3)} V,  I_sc = ${isc.toFixed(1)} mA,  P_max = V_mp · I_mp = ${summary.vmpV!.toFixed(3)} × ${summary.impMa!.toFixed(1)} mW`,
        result: `P_max = ${summary.pMaxMw.toFixed(2)} mW`,
      },
      {
        title: '2. Incident Optical Power (P_in = E · A_cell)',
        expression: `P_in = ${recordedLamp.irradianceWm2} W/m² × ${recordedCell.areaM2} m² = ${(pin / 1000).toFixed(3)} W`,
        result: `${pin.toFixed(0)} mW`,
      },
      {
        title: '3. Fill Factor FF = P_max / (V_oc · I_sc)',
        expression: `FF = ${summary.pMaxMw.toFixed(2)} / (${voc.toFixed(3)} × ${isc.toFixed(1)}) = ${summary.pMaxMw.toFixed(2)} / ${idealMw.toFixed(2)}`,
        result: `${summary.fillFactor!.toFixed(4)} (${(summary.fillFactor! * 100).toFixed(2)}%)`,
      },
      {
        title: '4. Power Conversion Efficiency η = (P_max / P_in) × 100%',
        expression: `η = (${summary.pMaxMw.toFixed(2)} / ${pin.toFixed(0)}) × 100%   |   Ref η = ${summary.reference.efficiencyPct.toFixed(2)}%`,
        result: `${summary.efficiencyPct!.toFixed(2)}% (Err ${summary.pctErrorEff!.toFixed(2)}%)`,
      },
    ];
  }, [summary, recordedCell.areaM2, recordedLamp.irradianceWm2]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.fillFactor === null || !summary.reference) return [];
    return [
      `Open-Circuit Voltage V_oc = ${summary.vocV!.toFixed(3)} V, Short-Circuit Current I_sc = ${summary.iscMa!.toFixed(1)} mA.`,
      `Maximum Output Power P_max = ${summary.pMaxMw!.toFixed(2)} mW at V_mp = ${summary.vmpV!.toFixed(3)} V, I_mp = ${summary.impMa!.toFixed(1)} mA.`,
      `Fill Factor FF = ${summary.fillFactor.toFixed(4)} (Ref ${summary.reference.fillFactor.toFixed(4)}, Error ${summary.pctErrorFF!.toFixed(2)}%).`,
      `Conversion Efficiency η = ${summary.efficiencyPct!.toFixed(2)}% (Ref ${summary.reference.efficiencyPct.toFixed(2)}%, Error ${summary.pctErrorEff!.toFixed(2)}%).`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Load R_L (Ω)',
    'Voltage V (V)',
    'Current I (mA)',
    'Power P = V·I (mW)',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => [
    formatLoadOhm(r.rLoadOhm),
    r.voltageV.toFixed(3),
    r.currentMa.toFixed(1),
    r.powerMw.toFixed(2),
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Solar Cell I–V & P–V Characteristics — ${recordedCell.shortLabel} (${recordedLamp.shortLabel})`,
      xLabel: 'Terminal Voltage V (V)',
      yLabel: 'Current I (mA) & Power P (mW)',
      series: [
        {
          name: 'Current I (mA)',
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.voltageV, y: r.currentMa })),
        },
        {
          name: 'Power P (mW)',
          kind: 'line',
          color: '#d97706',
          points: summary.sortedReadings.map((r) => ({ x: r.voltageV, y: r.powerMw })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedCell.shortLabel, recordedLamp.shortLabel]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'LAMP ON' : 'LAMP OFF'}
        </span>
        <span className="text-sky-300">
          V={powerOn && live.voltageV !== null ? `${live.voltageV.toFixed(2)}V` : '—'}
        </span>
        <span className="text-emerald-300">
          I={powerOn && live.currentMa !== null ? `${live.currentMa.toFixed(0)}mA` : '—'}
        </span>
        <span className="text-slate-300" data-testid="sc-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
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
          + Record (R_L = {formatLoadOhm(rLoadOhm)})
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SOLAR_CELL_TEXTS.title}
      subtitle="Photovoltaic I–V & P–V Curves, Fill Factor (FF) & Conversion Efficiency (η)"
      footerFormula={SOLAR_CELL_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="sc-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SOLAR_CELL_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={SOLAR_CELL_TEXTS.title}
          subtitle={`${recordedCell.name} · ${recordedLamp.label}`}
          tableHeading="Observation Table: Solar Cell Load Resistance (R_L), Voltage (V), Current (I) & Power (P)"
          content={SOLAR_CELL_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.fillFactor !== null && summary.reference
              ? [
                  {
                    label: 'Open-Circuit Voltage (V_oc) & Short-Circuit Current (I_sc)',
                    value: `V_oc = ${summary.vocV!.toFixed(3)} V, I_sc = ${summary.iscMa!.toFixed(1)} mA`,
                  },
                  {
                    label: 'Maximum Output Power (P_max)',
                    value: `${summary.pMaxMw!.toFixed(2)} mW (at V_mp = ${summary.vmpV!.toFixed(3)} V, I_mp = ${summary.impMa!.toFixed(1)} mA)`,
                  },
                  {
                    label: 'Fill Factor (FF)',
                    value: `${summary.fillFactor.toFixed(4)} (${(summary.fillFactor * 100).toFixed(2)}%, Error ${summary.pctErrorFF!.toFixed(2)}%)`,
                  },
                  {
                    label: 'Conversion Efficiency (η)',
                    value: `${summary.efficiencyPct!.toFixed(2)}% (Ref ${summary.reference.efficiencyPct.toFixed(2)}%, Error ${summary.pctErrorEff!.toFixed(2)}%)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct load resistances to compute FF and η.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <SolarCellSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Interactive Solar Cell Bench</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="sc-power-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              {powerOn ? 'Lamp Power: ON' : 'Lamp Power: OFF'}
            </button>
            <button
              type="button"
              onClick={handleResetWorkbench}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Bench
            </button>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.recordedSetup && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="sc-setup-mismatch"
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Setup changed after recording. Existing table and Result remain frozen under{' '}
                <strong>
                  {recordedCell.shortLabel} · {recordedLamp.shortLabel}
                </strong>
                .
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="sc-restore-setup"
              className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Cell & Lamp Preset Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              1. Silicon Solar Cell Specimen
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SOLAR_CELL_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCell(c.id)}
                  data-testid={`sc-cell-${c.id}`}
                  className={`px-3 py-2 rounded-lg text-xs font-mono border text-left transition-colors cursor-pointer ${
                    cellId === c.id
                      ? 'bg-sky-950/60 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{c.shortLabel}</div>
                  <div className="text-[10px] text-slate-400">Area {c.areaCm2.toFixed(0)} cm²</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              2. Lamp Distance &amp; Irradiance E
            </label>
            <div className="grid grid-cols-3 gap-2">
              {LAMP_PRESETS.map((lp) => (
                <button
                  key={lp.id}
                  type="button"
                  onClick={() => handleSelectLamp(lp.id)}
                  data-testid={`sc-lamp-${lp.id}`}
                  className={`px-2 py-2 rounded-lg text-xs font-mono border text-center transition-colors cursor-pointer ${
                    lampId === lp.id
                      ? 'bg-amber-950/60 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div>{lp.shortLabel}</div>
                  <div className="text-[10px] text-slate-400">d = {lp.distanceCm} cm</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Variable Load Resistance Control */}
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              3. Variable Load Resistance R_L:{' '}
              <strong className="text-amber-300" data-testid="sc-load-value">
                {formatLoadOhm(rLoadOhm)}
              </strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRLoadOhm((prev) => roundTo(Math.max(0, (prev ?? 25) - 0.5), 2))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                −0.5 Ω
              </button>
              <button
                type="button"
                onClick={() => setRLoadOhm((prev) => roundTo(Math.min(100, (prev ?? 0) + 0.5), 2))}
                className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 cursor-pointer"
              >
                +0.5 Ω
              </button>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={25}
            step={0.1}
            value={rLoadOhm === null ? 25 : Math.min(25, rLoadOhm)}
            onChange={(e) => setRLoadOhm(roundTo(Number(e.target.value), 1))}
            aria-label="Variable load resistance in Ohms"
            className="w-full accent-amber-400 cursor-pointer"
          />

          <div className="flex flex-wrap gap-1.5">
            {QUICK_LOAD_PRESETS.map((preset) => {
              const active = makeSolarLoadKey(rLoadOhm) === makeSolarLoadKey(preset.rLoadOhm);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setRLoadOhm(preset.rLoadOhm)}
                  data-testid={`sc-load-${preset.rLoadOhm === null ? 'oc' : String(preset.rLoadOhm)}`}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-950/70 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Record Button + Status Notice */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="sc-record-btn"
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono font-bold transition-colors cursor-pointer ${
                validation.ok
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Record Reading (R_L = {formatLoadOhm(rLoadOhm)})
            </button>
            <span className="text-xs font-mono text-slate-400" data-testid="sc-progress-counter">
              {summary.totalReadings} recorded · min {SOLAR_MIN_READINGS} distinct
            </span>
          </div>

          {statusMessage && (
            <p
              className="text-xs font-mono text-amber-200 bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5"
              data-testid="sc-status-message"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Observation Table */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Observation Table</h2>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton
              onConfirm={handleClearReadings}
              count={readings.length}
              label="Clear Table"
            />
          )}
        </div>

        <LocalSaveNote />

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Load R_L (Ω)</th>
                <th className="py-2.5 px-3">Voltage V (V)</th>
                <th className="py-2.5 px-3">Current I (mA)</th>
                <th className="py-2.5 px-3">Power P = V·I (mW)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70" data-testid="sc-table-body">
              {summary.sortedReadings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No readings recorded yet. Switch Lamp Power ON and record R_L = 0 Ω (SC), knee loads, and ∞ (OC).
                  </td>
                </tr>
              ) : (
                summary.sortedReadings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/50 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">
                      {formatLoadOhm(r.rLoadOhm)}
                    </td>
                    <td className="py-2 px-3 text-sky-300">{r.voltageV.toFixed(3)}</td>
                    <td className="py-2 px-3 text-emerald-300">{r.currentMa.toFixed(1)}</td>
                    <td className="py-2 px-3 text-amber-200 font-bold">{r.powerMw.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading ${idx + 1}`}
                        className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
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
      </section>

      {/* Live I-V & P-V Graph */}
      <SolarCellGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={SOLAR_CELL_TEXTS.formulaBanner}
        heading="Step-by-Step Calculation (Fill Factor & Efficiency)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.unlockReason ??
          `Record at least ${SOLAR_MIN_READINGS} distinct load resistance values to compute V_oc, I_sc, P_max, FF, and η.`
        }
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.sortedReadings.length}
        minReadings={SOLAR_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={
          summary.unlockReason ??
          `Record at least ${SOLAR_MIN_READINGS} distinct load resistances to unlock solar cell results.`
        }
        notice={
          summary.setupMismatch ? (
            <span>
              Frozen under recorded setup ({recordedCell.shortLabel} · {recordedLamp.shortLabel}).
              Restore setup to add more points.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'V_oc / I_sc',
            value:
              summary.isUnlocked && summary.vocV !== null
                ? `${summary.vocV.toFixed(3)} V / ${summary.iscMa!.toFixed(1)} mA`
                : '—',
            subValue:
              summary.isUnlocked && summary.reference
                ? `Ref: ${summary.reference.vocV.toFixed(3)} V / ${summary.reference.iscMa.toFixed(1)} mA`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'sc-result-voc-isc',
          },
          {
            label: 'Max Power P_max',
            value:
              summary.isUnlocked && summary.pMaxMw !== null
                ? `${summary.pMaxMw.toFixed(2)} mW`
                : '—',
            subValue:
              summary.isUnlocked && summary.vmpV !== null
                ? `at V_mp = ${summary.vmpV.toFixed(3)} V, I_mp = ${summary.impMa!.toFixed(1)} mA`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'sc-result-pmax',
          },
          {
            label: 'Fill Factor (FF)',
            value:
              summary.isUnlocked && summary.fillFactor !== null
                ? summary.fillFactor.toFixed(4)
                : '—',
            subValue:
              summary.isUnlocked && summary.reference
                ? `${(summary.fillFactor! * 100).toFixed(1)}% · Ref ${summary.reference.fillFactor.toFixed(4)} · Err ${summary.pctErrorFF!.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'sc-result-ff',
          },
          {
            label: 'Efficiency (η)',
            value:
              summary.isUnlocked && summary.efficiencyPct !== null
                ? `${summary.efficiencyPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.reference
                ? `P_in = ${summary.incidentPowerMw!.toFixed(0)} mW · Ref ${summary.reference.efficiencyPct.toFixed(2)}% · Err ${summary.pctErrorEff!.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'sc-result-eff',
          },
        ]}
      />

      <PrecautionsSection items={SOLAR_CELL_PRECAUTIONS} />

      <GenericVivaSection
        heading="Viva Voce — Solar Cell Characteristics"
        questions={SOLAR_CELL_VIVA}
      />
    </ExperimentShell>
  );
};
