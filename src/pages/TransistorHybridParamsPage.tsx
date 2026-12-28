import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Target,
  Trash2,
} from 'lucide-react';
import {
  HYBRID_PARAMS_REPORT,
  HYBRID_PARAMS_TEXTS,
  HYBRID_PARAMS_VIVA,
} from '../data/content/transistor-ce-hybrid-params';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphSeries } from '../utils/printGraphMath';
import {
  HYBRID_IB_PRESETS_UA,
  HYBRID_INPUT_VCE_PRESETS_V,
  HYBRID_Q_IB_UA,
  HYBRID_Q_VCE_V,
  HYBRID_TRANSISTORS,
  HYBRID_TRANSISTOR_LIST,
  HYBRID_VBE_PRESETS_V,
  HYBRID_VCE_PRESETS_V,
  HybridCurveMode,
  HybridReading,
  HybridTransistorId,
  buildHybridReading,
  computeHybridLiveState,
  computeHybridSummary,
  validateHybridReading,
} from '../utils/transistorHybridParams';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { TransistorHybridGraph } from '../components/TransistorHybridGraph';
import { TransistorHybridSvg } from '../components/TransistorHybridSvg';

const SLUG = 'transistor-ce-hybrid-params';

export const TransistorHybridParamsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<HybridReading>(SLUG, {
    dedupeKey: (r) =>
      r.mode === 'output'
        ? `out:${r.transistorId}:${r.ibUa.toFixed(1)}:${r.vceV.toFixed(1)}`
        : `in:${r.transistorId}:${r.vceV.toFixed(1)}:${r.vbeV.toFixed(3)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(SLUG, {
        transistorId: (readings[0]?.transistorId ?? 'bc547b') as HybridTransistorId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // DC bias power supplies start strictly OFF (including on reload)
  const [powerOn, setPowerOn] = useState(false);
  const [transistorId, setTransistorId] = useState<HybridTransistorId>(
    initialSettings.transistorId
  );
  const [mode, setMode] = useState<HybridCurveMode>('output');
  const [selectedIbUa, setSelectedIbUa] = useState<number>(HYBRID_Q_IB_UA);
  const [selectedVceV, setSelectedVceV] = useState<number>(HYBRID_Q_VCE_V);
  const [selectedVbeV, setSelectedVbeV] = useState<number>(0.68);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(SLUG, { transistorId });

  const live = useMemo(
    () =>
      computeHybridLiveState(
        powerOn,
        transistorId,
        mode,
        selectedIbUa,
        selectedVceV,
        selectedVbeV
      ),
    [powerOn, transistorId, mode, selectedIbUa, selectedVceV, selectedVbeV]
  );

  const validation = useMemo(
    () => validateHybridReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeHybridSummary(readings, transistorId),
    [readings, transistorId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'DC bias supplies (V_BB & V_CC) switched ON. Record output and input characteristic points in the active region.'
          : 'DC bias supplies switched OFF.'
      );
      return next;
    });
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this operating point.');
      return;
    }
    const row = buildHybridReading(live);
    if (!row) return;
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.mode === 'output'
        ? `Recorded Output point: I_B = ${row.ibUa.toFixed(1)} μA, V_CE = ${row.vceV.toFixed(1)} V → I_C = ${row.icMa.toFixed(2)} mA.`
        : `Recorded Input point: V_CE = ${row.vceV.toFixed(1)} V, V_BE = ${row.vbeV.toFixed(3)} V → I_B = ${row.ibUa.toFixed(1)} μA.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Reading removed from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('All recorded characteristic readings cleared.');
  };

  const handleRestoreSpecimen = () => {
    if (summary.recordedTransistorId) {
      setTransistorId(summary.recordedTransistorId);
      setStatusMessage('Restored recorded NPN transistor specimen.');
    }
  };

  const handleResetCircuit = () => {
    setPowerOn(false);
    setTransistorId('bc547b');
    setMode('output');
    setSelectedIbUa(HYBRID_Q_IB_UA);
    setSelectedVceV(HYBRID_Q_VCE_V);
    setSelectedVbeV(0.68);
    setStatusMessage('CE test circuit reset (DC power OFF).');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [
      {
        title: '1. Recorded Characteristic Points Summary',
        expression: `Output curve points (I_C vs V_CE): ${summary.outputReadingsCount} | Input curve points (I_B vs V_BE): ${summary.inputReadingsCount}`,
        result: `${summary.totalReadings} total`,
      },
    ];
    if (
      summary.isUnlocked &&
      summary.hfe !== null &&
      summary.hieOhm !== null &&
      summary.hoeSiemens !== null &&
      summary.hoeMicroS !== null
    ) {
      steps.push({
        title: '2. Forward Current Gain h_fe = (ΔI_C / ΔI_B) at constant V_CE',
        expression: summary.hfeDetail ?? 'ΔI_C / ΔI_B at constant active V_CE',
        result: `h_fe = ${summary.hfe.toFixed(1)}`,
      });
      steps.push({
        title: '3. Input Impedance h_ie = (ΔV_BE / ΔI_B) at constant V_CE',
        expression: summary.hieDetail ?? 'ΔV_BE / ΔI_B at constant V_CE',
        result: `h_ie = ${summary.hieOhm.toFixed(0)} Ω (${(summary.hieOhm / 1000).toFixed(2)} kΩ)`,
      });
      steps.push({
        title: '4. Output Admittance h_oe = (ΔI_C / ΔV_CE) at constant I_B',
        expression: summary.hoeDetail ?? 'ΔI_C / ΔV_CE at constant I_B',
        result: `h_oe = ${summary.hoeSiemens.toExponential(2)} S (${summary.hoeMicroS.toFixed(1)} μS)`,
      });
      if (summary.hre !== null) {
        steps.push({
          title: '5. Reverse Voltage Feedback Ratio h_re = (ΔV_BE / ΔV_CE) at constant I_B',
          expression: 'Measured from input curves recorded at two distinct collector voltages V_CE',
          result: `h_re = ${summary.hre.toExponential(2)}`,
        });
      }
    }
    return steps;
  }, [readings.length, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.hfe === null ||
      summary.hieOhm === null ||
      summary.hoeSiemens === null ||
      summary.hoeMicroS === null ||
      summary.hfeStd === null ||
      summary.hieStdOhm === null ||
      summary.hoeStdMicroS === null ||
      summary.errorHfePct === null ||
      summary.errorHiePct === null ||
      summary.errorHoePct === null
    ) {
      return [];
    }
    return [
      `h_fe = ${summary.hfe.toFixed(1)} (Standard: ${summary.hfeStd}, Error: ${summary.errorHfePct.toFixed(2)}%)`,
      `h_ie = ${summary.hieOhm.toFixed(0)} Ω (Standard: ${summary.hieStdOhm} Ω, Error: ${summary.errorHiePct.toFixed(2)}%)`,
      `h_oe = ${summary.hoeSiemens.toExponential(2)} S = ${summary.hoeMicroS.toFixed(1)} μS (Standard: ${summary.hoeStdMicroS} μS, Error: ${summary.errorHoePct.toFixed(2)}%)`,
    ];
  }, [summary]);

  const reportGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    const outRows = readings.filter((r) => r.mode === 'output');
    if (outRows.length === 0) return [];
    const byIb = new Map<number, HybridReading[]>();
    for (const r of outRows) {
      const k = Math.round(r.ibUa);
      const arr = byIb.get(k) ?? [];
      arr.push(r);
      byIb.set(k, arr);
    }
    const palette = ['#d97706', '#059669', '#0284c7', '#7c3aed'];
    return Array.from(byIb.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([ib, arr], idx) => ({
        name: `I_B = ${ib} μA`,
        kind: arr.length >= 2 ? ('line' as const) : ('scatter' as const),
        color: palette[idx % palette.length],
        points: [...arr].sort((a, b) => a.vceV - b.vceV).map((p) => ({ x: p.vceV, y: p.icMa })),
      }));
  }, [readings]);

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.mode === 'output' ? 'Output' : 'Input',
        r.ibUa.toFixed(1),
        r.vbeV.toFixed(3),
        r.vceV.toFixed(1),
        r.icMa.toFixed(2),
      ]),
    [readings]
  );

  const reportResultItems = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.hfe === null ||
      summary.hieOhm === null ||
      summary.hoeSiemens === null ||
      summary.hoeMicroS === null ||
      summary.errorHfePct === null ||
      summary.errorHiePct === null ||
      summary.errorHoePct === null
    ) {
      return [
        {
          label: 'Status',
          value: summary.unlockReason ?? 'Record output and input curves to extract h-parameters',
        },
      ];
    }
    return [
      { label: 'Forward Current Gain h_fe', value: `${summary.hfe.toFixed(1)} (${summary.errorHfePct.toFixed(2)}% err)` },
      { label: 'Input Resistance h_ie', value: `${summary.hieOhm.toFixed(0)} Ω (${summary.errorHiePct.toFixed(2)}% err)` },
      {
        label: 'Output Conductance h_oe',
        value: `${summary.hoeSiemens.toExponential(2)} S (${summary.hoeMicroS.toFixed(1)} μS, ${summary.errorHoePct.toFixed(2)}% err)`,
      },
    ];
  }, [summary]);

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={!live.powerOn ? 'text-rose-300' : 'text-emerald-300'}>
          {!live.powerOn ? 'OFF' : mode === 'output' ? 'OUT' : 'IN'}
        </span>
        <span className="text-amber-300">I_B={live.ibUa.toFixed(0)}μA</span>
        <span className="text-sky-300">I_C={live.icMa.toFixed(2)}mA</span>
        <span className="text-slate-300" data-testid="hparam-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
            powerOn
              ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => setMode((m) => (m === 'output' ? 'input' : 'output'))}
          className="flex-1 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/60 border border-sky-500/50 text-sky-200 cursor-pointer"
        >
          {mode === 'output' ? 'Switch: Input' : 'Switch: Output'}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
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
      experimentId={SLUG}
      title={HYBRID_PARAMS_TEXTS.title}
      subtitle={HYBRID_PARAMS_TEXTS.subtitle}
      footerFormula={HYBRID_PARAMS_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827]/90 p-4 sm:p-5"
          data-testid="hparam-objective"
        >
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-wider mb-1.5">
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>Objective</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{HYBRID_PARAMS_TEXTS.objective}</p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={HYBRID_PARAMS_TEXTS.title}
          subtitle={HYBRID_PARAMS_TEXTS.subtitle}
          tableHeading="Observation Table — CE Output & Input Characteristics"
          content={HYBRID_PARAMS_REPORT}
          columns={['#', 'Curve', 'I_B (μA)', 'V_BE (V)', 'V_CE (V)', 'I_C (mA)']}
          rows={reportRows}
          graph={{
            title: 'CE Output Characteristics (I_C vs V_CE)',
            xLabel: 'Collector-Emitter Voltage V_CE (V)',
            yLabel: 'Collector Current I_C (mA)',
            series: reportGraphSeries,
            emptyNote: 'Record output characteristic points to plot I_C vs V_CE.',
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <TransistorHybridSvg live={live} />
      </section>

      {/* Interactive Bias Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">
              CE Transistor Bias & Characteristic Curve Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetCircuit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Circuit
          </button>
        </div>

        {/* Row 1: Power, Transistor Specimen, Mode */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400">
              1. DC Bias Power Supplies (V_BB & V_CC)
            </label>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="hparam-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-semibold border inline-flex items-center justify-center gap-2 cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950/80'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'DC Power ON' : 'DC Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="hparam-specimen-select" className="block text-xs font-mono text-slate-400">
              2. NPN Transistor Specimen
            </label>
            <select
              id="hparam-specimen-select"
              data-testid="hparam-specimen-select"
              value={transistorId}
              onChange={(e) => setTransistorId(e.target.value as HybridTransistorId)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {HYBRID_TRANSISTOR_LIST.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400">
              3. Characteristic Curve Mode
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('output')}
                data-testid="hparam-mode-output"
                className={`py-2.5 px-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  mode === 'output'
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Output (I_C–V_CE)
              </button>
              <button
                type="button"
                onClick={() => setMode('input')}
                data-testid="hparam-mode-input"
                className={`py-2.5 px-2 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                  mode === 'input'
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                Input (I_B–V_BE)
              </button>
            </div>
          </div>
        </div>

        {/* Specimen mismatch warning */}
        {summary.hasSetupMismatch && summary.recordedTransistorId && (
          <div
            data-testid="hparam-constant-warning"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-start gap-2 text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Transistor specimen changed after recording. Your {readings.length} recorded reading(s) and Result remain visible and frozen under{' '}
                <strong className="font-mono">
                  {HYBRID_TRANSISTORS[summary.recordedTransistorId].label}
                </strong>
                . Restore the recorded specimen to record more rows, or clear the table to start a new dataset.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSpecimen}
              data-testid="hparam-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono font-bold hover:bg-amber-400 cursor-pointer shrink-0"
            >
              Restore Recorded Specimen
            </button>
          </div>
        )}

        {/* Row 2: Mode-specific sweep controls */}
        {mode === 'output' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="hparam-ib-slider" className="text-slate-400">
                  Fixed Base Current I_B (0–80 μA)
                </label>
                <span className="text-amber-300 font-bold">{selectedIbUa.toFixed(1)} μA</span>
              </div>
              <input
                id="hparam-ib-slider"
                type="range"
                min="0"
                max="80"
                step="5"
                value={selectedIbUa}
                onChange={(e) => setSelectedIbUa(Number(e.target.value))}
                data-testid="hparam-ib-slider"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {HYBRID_IB_PRESETS_UA.map((ib) => (
                  <button
                    key={ib}
                    type="button"
                    onClick={() => setSelectedIbUa(ib)}
                    data-testid={`hparam-ib-preset-${ib}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(selectedIbUa - ib) < 0.1
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    I_B = {ib} μA
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="hparam-vce-slider" className="text-slate-400">
                  Collector-Emitter Voltage V_CE (0.0–10.0 V)
                </label>
                <span className="text-sky-300 font-bold">{selectedVceV.toFixed(1)} V</span>
              </div>
              <input
                id="hparam-vce-slider"
                type="range"
                min="0"
                max="10"
                step="0.2"
                value={selectedVceV}
                onChange={(e) => setSelectedVceV(Number(e.target.value))}
                data-testid="hparam-vce-slider"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {HYBRID_VCE_PRESETS_V.map((vce) => (
                  <button
                    key={vce}
                    type="button"
                    onClick={() => setSelectedVceV(vce)}
                    data-testid={`hparam-vce-preset-${vce.toFixed(1)}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(selectedVceV - vce) < 0.05
                        ? 'bg-sky-950/70 border-sky-400 text-sky-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {vce.toFixed(1)} V
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Fixed Collector-Emitter Voltage V_CE</span>
                <span className="text-sky-300 font-bold">{selectedVceV.toFixed(1)} V</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {HYBRID_INPUT_VCE_PRESETS_V.map((vce) => (
                  <button
                    key={vce}
                    type="button"
                    onClick={() => setSelectedVceV(vce)}
                    data-testid={`hparam-input-vce-${vce.toFixed(1)}`}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(selectedVceV - vce) < 0.1
                        ? 'bg-sky-950/70 border-sky-400 text-sky-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    V_CE = {vce.toFixed(1)} V
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <label htmlFor="hparam-vbe-slider" className="text-slate-400">
                  Base-Emitter Voltage V_BE (0.000–0.800 V)
                </label>
                <span className="text-amber-300 font-bold">{selectedVbeV.toFixed(3)} V</span>
              </div>
              <input
                id="hparam-vbe-slider"
                type="range"
                min="0"
                max="0.78"
                step="0.004"
                value={selectedVbeV}
                onChange={(e) => setSelectedVbeV(Number(e.target.value))}
                data-testid="hparam-vbe-slider"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {HYBRID_VBE_PRESETS_V.map((vbe) => (
                  <button
                    key={vbe}
                    type="button"
                    onClick={() => setSelectedVbeV(vbe)}
                    data-testid={`hparam-vbe-preset-${vbe.toFixed(3)}`}
                    className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(selectedVbeV - vbe) < 0.002
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {vbe.toFixed(3)} V
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Status Feedback + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="hparam-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) ? (
              <span className="text-slate-400" data-testid="hparam-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="hparam-gate-reason">
                Ready to record {mode === 'output' ? 'Output' : 'Input'} reading ({live.region} region).
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="hparam-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record {mode === 'output' ? 'Output' : 'Input'} Point
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — CE Output & Input Characteristics
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="hparam-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (Out:{' '}
              {summary.outputReadingsCount}, In: {summary.inputReadingsCount})
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="hparam-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Curve</th>
                <th className="py-2.5 px-3">I_B (μA)</th>
                <th className="py-2.5 px-3">V_BE (V)</th>
                <th className="py-2.5 px-3">V_CE (V)</th>
                <th className="py-2.5 px-3">I_C (mA)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch DC power ON and record Output (I_C vs V_CE) and Input (I_B vs V_BE) points in the active region.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-xs border ${
                          r.mode === 'output'
                            ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                            : 'bg-sky-950/50 border-sky-500/40 text-sky-300'
                        }`}
                      >
                        {r.mode === 'output' ? 'Output' : 'Input'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-amber-300 font-bold">{r.ibUa.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{r.vbeV.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.vceV.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-emerald-300 font-bold">{r.icMa.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading ${idx + 1}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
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

      {/* Live Graphs */}
      <TransistorHybridGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={HYBRID_PARAMS_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record active Output and Input characteristic points above to compute h_fe, h_ie (Ω), and h_oe (S) step by step."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.hasSetupMismatch && summary.recordedTransistorId ? (
            <span>
              <strong>
                Frozen on recorded specimen ({HYBRID_TRANSISTORS[summary.recordedTransistorId].label}):
              </strong>{' '}
              The selector now shows {HYBRID_TRANSISTORS[transistorId].label}, but your readings and h-parameters remain frozen under the recorded specimen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Forward Current Gain h_fe',
            value: summary.isUnlocked && summary.hfe !== null ? summary.hfe.toFixed(1) : '—',
            subValue:
              summary.isUnlocked && summary.hfeStd !== null && summary.errorHfePct !== null
                ? `Std: ${summary.hfeStd} (${summary.errorHfePct.toFixed(2)}% err)`
                : 'ΔI_C / ΔI_B at constant V_CE',
            tone: 'emerald',
            testId: 'hparam-result-hfe',
          },
          {
            label: 'Input Impedance h_ie',
            value:
              summary.isUnlocked && summary.hieOhm !== null
                ? `${summary.hieOhm.toFixed(0)} Ω`
                : '—',
            subValue:
              summary.isUnlocked && summary.hieStdOhm !== null && summary.errorHiePct !== null
                ? `Std: ${summary.hieStdOhm} Ω (${summary.errorHiePct.toFixed(2)}% err)`
                : 'ΔV_BE / ΔI_B at constant V_CE',
            tone: 'amber',
            testId: 'hparam-result-hie',
          },
          {
            label: 'Output Admittance h_oe',
            value:
              summary.isUnlocked && summary.hoeSiemens !== null
                ? `${summary.hoeSiemens.toExponential(2)} S`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.hoeMicroS !== null &&
              summary.hoeStdMicroS !== null &&
              summary.errorHoePct !== null
                ? `${summary.hoeMicroS.toFixed(1)} μS (Std: ${summary.hoeStdMicroS} μS, ${summary.errorHoePct.toFixed(2)}% err)`
                : 'ΔI_C / ΔV_CE at constant I_B',
            tone: 'sky',
            testId: 'hparam-result-hoe',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.hfe !== null &&
          summary.hieOhm !== null &&
          summary.hoeSiemens !== null &&
          summary.hoeMicroS !== null &&
          summary.recordedTransistorId ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Q-Point Small-Signal Parameters:</strong> For{' '}
                {HYBRID_TRANSISTORS[summary.recordedTransistorId].revealedName} in the active CE
                region: h_fe ={' '}
                <span className="font-mono text-emerald-300">{summary.hfe.toFixed(1)}</span>, h_ie ={' '}
                <span className="font-mono text-amber-300">{summary.hieOhm.toFixed(0)} Ω</span>, and
                h_oe ={' '}
                <span className="font-mono text-sky-300">
                  {summary.hoeSiemens.toExponential(2)} S ({summary.hoeMicroS.toFixed(1)} μS)
                </span>
                {summary.hre !== null ? `, h_re = ${summary.hre.toExponential(2)}` : ''}.
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={HYBRID_PARAMS_TEXTS.precautions} />

      {/* 8 Viva Voce Questions */}
      <GenericVivaSection
        heading={HYBRID_PARAMS_TEXTS.vivaHeading}
        questions={HYBRID_PARAMS_VIVA}
      />
    </ExperimentShell>
  );
};
