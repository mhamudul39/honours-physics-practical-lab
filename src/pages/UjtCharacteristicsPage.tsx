import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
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
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { UjtCharacteristicsGraph } from '../components/UjtCharacteristicsGraph';
import { UjtCharacteristicsSvg } from '../components/UjtCharacteristicsSvg';
import {
  UJT_PRECAUTIONS,
  UJT_REPORT,
  UJT_TEXTS,
  UJT_VIVA,
} from '../data/content/ujt-characteristics';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  UJT_CT_PRESETS_UF,
  UJT_DEVICES,
  UJT_DEVICE_LIST,
  UJT_IE_PRESETS,
  UJT_MIN_EMITTER_READINGS,
  UJT_MIN_OSC_READINGS,
  UJT_RT_PRESETS_KOHM,
  UJT_VBB_OPTIONS,
  UJT_VD_NOMINAL,
  UjtDeviceId,
  UjtMode,
  UjtReading,
  computeUjtLiveState,
  computeUjtSummary,
  createUjtReading,
  validateUjtReading,
} from '../utils/ujtCharacteristics';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'ujt-characteristics';

export const UjtCharacteristicsPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<UjtReading>(EXPERIMENT_ID, {
    dedupeKey: (r) =>
      r.mode === 'emitter'
        ? `em:${r.deviceId}:${r.vbbV.toFixed(1)}:${(r.ieMa ?? 0).toFixed(2)}`
        : `osc:${r.deviceId}:${r.vbbV.toFixed(1)}:${r.rtKohm ?? 0}:${r.ctUf ?? 0}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        deviceId: (readings[0]?.deviceId ?? '2n2646-std') as UjtDeviceId,
        vbbV: readings[0]?.vbbV ?? 10,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // DC interbase supply V_BB ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [deviceId, setDeviceId] = useState<UjtDeviceId>(initialSettings.deviceId);
  const [mode, setMode] = useState<UjtMode>('emitter');
  const [vbbV, setVbbV] = useState<number>(initialSettings.vbbV);
  const [ieMa, setIeMa] = useState<number>(0.2);
  const [rtKohm, setRtKohm] = useState<number>(22);
  const [ctUf, setCtUf] = useState<number>(0.1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { deviceId, vbbV });

  const live = useMemo(
    () =>
      computeUjtLiveState({
        powerOn,
        deviceId,
        mode,
        vbbV,
        ieMa,
        rtKohm,
        ctUf,
      }),
    [powerOn, deviceId, mode, vbbV, ieMa, rtKohm, ctUf]
  );

  const validation = useMemo(() => validateUjtReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeUjtSummary(readings, deviceId, vbbV),
    [readings, deviceId, vbbV]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `DC interbase supply V_BB (${vbbV.toFixed(1)} V) switched ON.`
          : 'DC interbase supply V_BB switched OFF.'
      );
      return next;
    });
  };

  const handleSelectDevice = (nextDevice: UjtDeviceId) => {
    setDeviceId(nextDevice);
    if (readings.length > 0 && readings[0].deviceId !== nextDevice) {
      setStatusMessage(
        'UJT module changed after recording readings. Existing rows and Result remain visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${UJT_DEVICES[nextDevice].safeLabel}.`);
    }
  };

  const handleSelectVbb = (nextVbb: number) => {
    setVbbV(nextVbb);
    if (readings.length > 0 && Math.abs(readings[0].vbbV - nextVbb) > 0.05) {
      setStatusMessage(
        `Interbase voltage V_BB changed to ${nextVbb} V after recording readings. Existing rows and Result remain visible and frozen under the recorded setup.`
      );
    } else {
      setStatusMessage(`Set interbase supply V_BB = ${nextVbb.toFixed(1)} V.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedDeviceId && summary.recordedVbbV !== null) {
      setDeviceId(summary.recordedDeviceId);
      setVbbV(summary.recordedVbbV);
      setStatusMessage(
        `Restored recorded setup (${UJT_DEVICES[summary.recordedDeviceId].safeLabel}, V_BB = ${summary.recordedVbbV.toFixed(1)} V).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createUjtReading(live);
    setReadings((prev) => [...prev, row]);
    if (row.mode === 'emitter') {
      setStatusMessage(
        `Recorded Emitter point: I_E = ${row.ieMa!.toFixed(2)} mA → V_E = ${row.veV!.toFixed(2)} V (${row.region}).`
      );
    } else {
      setStatusMessage(
        `Recorded Oscillator point: R = ${row.rtKohm} kΩ, C = ${row.ctUf} µF → T = ${row.periodMs!.toFixed(3)} ms, f = ${row.freqHz!.toFixed(2)} Hz.`
      );
    }
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all UJT readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMode('emitter');
    setIeMa(0.2);
    setRtKohm(22);
    setCtUf(0.1);
    setStatusMessage('UJT bench reset. DC interbase supply V_BB is OFF.');
  };

  const nextPresetAction = useMemo(() => {
    if (mode === 'emitter') {
      const nextIe =
        UJT_IE_PRESETS.find(
          (val) =>
            !readings.some(
              (r) => r.mode === 'emitter' && r.ieMa !== undefined && Math.abs(r.ieMa - val) < 0.04
            )
        ) ?? 0.2;
      return { label: `I_E ${nextIe}mA`, apply: () => setIeMa(nextIe) };
    }
    const nextRt =
      UJT_RT_PRESETS_KOHM.find(
        (rVal) =>
          !readings.some(
            (row) =>
              row.mode === 'oscillator' &&
              row.rtKohm !== undefined &&
              row.ctUf !== undefined &&
              Math.abs(row.rtKohm - rVal) < 0.05 &&
              Math.abs(row.ctUf - ctUf) < 0.002
          )
      ) ?? 22;
    return { label: `R ${nextRt}kΩ`, apply: () => setRtKohm(nextRt) };
  }, [mode, readings, ctUf]);

  const recordedDevice = UJT_DEVICES[summary.recordedDeviceId ?? deviceId];
  const recordedVbb = summary.recordedVbbV ?? vbbV;

  // Step-by-step calculations strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (summary.measuredVpV !== null && summary.measuredEta !== null && summary.etaErrorPct !== null) {
      steps.push({
        title: '1. Peak & Valley Voltages from Emitter Characteristic Table',
        expression:
          summary.measuredVvV !== null
            ? `Peak V_P = max(V_E) = ${summary.measuredVpV.toFixed(2)} V (at I_E = ${summary.peakRow!.ieMa!.toFixed(2)} mA); Valley V_V = min(V_E) = ${summary.measuredVvV.toFixed(2)} V (at I_E = ${summary.valleyRow!.ieMa!.toFixed(2)} mA)`
            : `Peak V_P = max(V_E) = ${summary.measuredVpV.toFixed(2)} V (at I_E = ${summary.peakRow!.ieMa!.toFixed(2)} mA)`,
        result: `V_P = ${summary.measuredVpV.toFixed(2)} V${summary.measuredVvV !== null ? ` · V_V = ${summary.measuredVvV.toFixed(2)} V` : ''}`,
      });

      steps.push({
        title: '2. Intrinsic Stand-off Ratio η = (V_P − V_D) / V_BB',
        expression: `η = (${summary.measuredVpV.toFixed(2)} − ${UJT_VD_NOMINAL.toFixed(2)}) / ${recordedVbb.toFixed(1)}`,
        result: `η = ${summary.measuredEta.toFixed(4)}`,
      });
    }

    if (summary.oscRowMetrics.length > 0 && summary.measuredEta !== null) {
      const sample = summary.oscRowMetrics[0];
      const lnVal = Math.log(1 / (1 - summary.measuredEta));
      steps.push({
        title: '3. Relaxation Oscillator Frequency f = 1 / T vs Theory f_th = 1 / [R C ln(1/(1 − η))]',
        expression: `For R = ${sample.rtKohm} kΩ, C = ${sample.ctUf} µF (1/RC = ${sample.invRcPerS.toFixed(1)} s⁻¹): f_meas = 1000 / ${sample.periodMs.toFixed(3)} = ${sample.measuredFreqHz.toFixed(2)} Hz; f_th = ${sample.invRcPerS.toFixed(1)} / ${lnVal.toFixed(4)} = ${sample.theoryFreqFromMeasuredEtaHz.toFixed(2)} Hz`,
        result: `Row 1 diff = ${sample.errorPctFromMeasuredEta.toFixed(2)}%`,
      });
    }

    if (summary.meanOscFreqErrorPct !== null && summary.oscSlope !== null) {
      steps.push({
        title: '4. Linear Fit of f vs 1/(R C) & Mean Frequency Error',
        expression: `OLS slope across ${summary.oscRowMetrics.length} distinct RC pairs = ${summary.oscSlope.toFixed(4)} (mean |f_meas − f_th| / f_th across all oscillator rows)`,
        result: `Mean freq error = ${summary.meanOscFreqErrorPct.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings.length, summary, recordedVbb]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredEta === null ||
      summary.measuredVpV === null ||
      summary.meanOscFreqErrorPct === null
    ) {
      return [];
    }
    return [
      `Intrinsic Stand-off Ratio: η = ${summary.measuredEta.toFixed(4)} (Nominal: ${summary.theoreticalEta!.toFixed(2)}, ${summary.etaErrorPct!.toFixed(2)}% err)`,
      `Peak Voltage: V_P = ${summary.measuredVpV.toFixed(2)} V (Nominal: ${summary.theoreticalVpV!.toFixed(2)} V, ${summary.vpErrorPct!.toFixed(2)}% err) · Valley V_V = ${summary.measuredVvV!.toFixed(2)} V`,
      `Oscillator Mean Frequency Error: ${summary.meanOscFreqErrorPct.toFixed(2)}% (Slope f vs 1/RC = ${summary.oscSlope!.toFixed(4)})`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Mode',
    'V_BB (V)',
    'I_E (mA) / R (kΩ)',
    'V_E (V) / C (µF)',
    'Region / T (ms)',
    'f (Hz)',
  ];
  const reportTableRows = readings.map((r) =>
    r.mode === 'emitter'
      ? [
          'Emitter',
          r.vbbV.toFixed(1),
          `${r.ieMa!.toFixed(2)} mA`,
          `${r.veV!.toFixed(2)} V`,
          r.region ?? '—',
          '—',
        ]
      : [
          'Oscillator',
          r.vbbV.toFixed(1),
          `${r.rtKohm} kΩ`,
          `${r.ctUf} µF`,
          `${r.periodMs!.toFixed(3)} ms`,
          `${r.freqHz!.toFixed(2)} Hz`,
        ]
  );

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.emitterReadings.length >= 2) {
      const conducting = summary.emitterReadings
        .filter((r) => r.region !== 'Cutoff' && (r.ieMa ?? 0) > 0.01)
        .sort((a, b) => (a.ieMa ?? 0) - (b.ieMa ?? 0));
      const cutoff = summary.emitterReadings.filter(
        (r) => r.region === 'Cutoff' || (r.ieMa ?? 0) <= 0.01
      );
      const series: PrintGraphConfig['series'] = [];
      if (conducting.length > 0) {
        series.push({
          name: 'Conducting Region (Peak → Valley → Sat.)',
          kind: conducting.length >= 2 ? 'line' : 'scatter',
          color: '#0284c7',
          points: conducting.map((r) => ({ x: r.veV!, y: r.ieMa! })),
        });
      }
      if (cutoff.length > 0) {
        series.push({
          name: 'Cutoff Points (I_E ≈ 0)',
          kind: 'scatter',
          color: '#d97706',
          points: cutoff.map((r) => ({ x: r.veV!, y: r.ieMa! })),
        });
      }
      return {
        title: 'UJT Emitter Characteristic: I_E (mA) vs V_E (V)',
        xLabel: 'Emitter Voltage V_E (V)',
        yLabel: 'Emitter Current I_E (mA)',
        series,
      };
    }
    if (summary.oscRowMetrics.length >= 2) {
      return {
        title: 'UJT Relaxation Oscillator: f (Hz) vs 1/(R C) (s⁻¹)',
        xLabel: '1 / (R C) (s⁻¹)',
        yLabel: 'Frequency f (Hz)',
        series: [
          {
            name: 'Measured f',
            kind: 'line',
            color: '#059669',
            points: summary.oscRowMetrics.map((m) => ({ x: m.invRcPerS, y: m.measuredFreqHz })),
          },
        ],
      };
    }
    return undefined;
  }, [summary.emitterReadings, summary.oscRowMetrics]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'V_BB ON' : 'OFF'}
        </span>
        {mode === 'emitter' ? (
          <>
            <span className="text-amber-300">I_E {ieMa.toFixed(1)}mA</span>
            <span className="text-emerald-300">
              {powerOn ? `V_E ${live.veV.toFixed(2)}V` : '—'}
            </span>
          </>
        ) : (
          <>
            <span className="text-amber-300">{rtKohm}kΩ·{ctUf}µF</span>
            <span className="text-emerald-300">
              {powerOn ? `${live.freqHz.toFixed(1)}Hz` : '—'}
            </span>
          </>
        )}
        <span className="text-slate-300" data-testid="ujt-mobile-progress">
          {summary.totalReadings} pts
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={nextPresetAction.apply}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Next {nextPresetAction.label}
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
      title="UJT Characteristics and Relaxation Oscillator"
      subtitle="Emitter Peak & Valley Points, Intrinsic Stand-off Ratio η & RC Relaxation Oscillator Frequency"
      footerFormula={UJT_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="ujt-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {UJT_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="UJT Characteristics and Relaxation Oscillator"
          subtitle={`${recordedDevice.shortName} · V_BB = ${recordedVbb.toFixed(1)} V`}
          tableHeading="Observation Table: UJT Emitter Sweep & Relaxation Oscillator Readings"
          content={UJT_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.measuredEta !== null &&
            summary.measuredVpV !== null &&
            summary.meanOscFreqErrorPct !== null
              ? [
                  {
                    label: 'Intrinsic Stand-off Ratio η',
                    value: `${summary.measuredEta.toFixed(4)} (Nominal: ${summary.theoreticalEta!.toFixed(2)}, ${summary.etaErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Peak Voltage V_P & Valley V_V',
                    value: `V_P = ${summary.measuredVpV.toFixed(2)} V (${summary.vpErrorPct!.toFixed(2)}% err) · V_V = ${summary.measuredVvV!.toFixed(2)} V`,
                  },
                  {
                    label: 'Oscillator Frequency Error',
                    value: `${summary.meanOscFreqErrorPct.toFixed(2)}% mean error (Slope = ${summary.oscSlope!.toFixed(4)})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record Emitter Peak/Valley readings and Oscillator RC periods to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <UjtCharacteristicsSvg live={live} />
      </section>

      {/* Interactive UJT & Oscillator Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              UJT Bias & Relaxation Oscillator Controls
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

        {/* Row 1: Power + Device Module + V_BB + Mode */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">1. Interbase Supply Power</span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="ujt-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Power ON' : 'Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ujt-device-select" className="block text-xs font-mono text-slate-400">
              2. UJT Device Module
            </label>
            <select
              id="ujt-device-select"
              value={deviceId}
              onChange={(e) => handleSelectDevice(e.target.value as UjtDeviceId)}
              data-testid="ujt-device-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {UJT_DEVICE_LIST.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">3. Interbase Voltage V_BB</span>
            <div className="grid grid-cols-3 gap-1.5">
              {UJT_VBB_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleSelectVbb(v)}
                  data-testid={`ujt-vbb-${v}`}
                  className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                    Math.abs(vbbV - v) < 0.05
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {v} V
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">4. Circuit Mode</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('emitter')}
                data-testid="ujt-mode-emitter"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                  mode === 'emitter'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Emitter V–I
              </button>
              <button
                type="button"
                onClick={() => setMode('oscillator')}
                data-testid="ujt-mode-osc"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                  mode === 'oscillator'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Oscillator
              </button>
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="ujt-constant-warning"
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
              data-testid="ujt-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Mode-specific controls */}
        {mode === 'emitter' ? (
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ujt-ie-slider" className="text-xs font-mono text-slate-300 font-semibold">
                5. Emitter Current I_E (0.0 to 20.0 mA — sweep across Peak, Negative Resistance & Valley)
              </label>
              <span className="text-sm font-mono font-bold text-amber-300">
                I_E = {ieMa.toFixed(2)} mA
              </span>
            </div>
            <input
              id="ujt-ie-slider"
              type="range"
              min={0}
              max={20}
              step={0.1}
              value={ieMa}
              onChange={(e) => setIeMa(Number(e.target.value))}
              data-testid="ujt-ie-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {UJT_IE_PRESETS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setIeMa(val)}
                  data-testid={`ujt-ie-preset-${val}`}
                  className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    Math.abs(ieMa - val) < 0.04
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {val.toFixed(1)} mA
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="ujt-rt-slider" className="text-xs font-mono text-slate-300 font-semibold">
                  5. Timing Resistor R_T (10 to 47 kΩ)
                </label>
                <span className="text-sm font-mono font-bold text-amber-300">R_T = {rtKohm} kΩ</span>
              </div>
              <input
                id="ujt-rt-slider"
                type="range"
                min={10}
                max={47}
                step={1}
                value={rtKohm}
                onChange={(e) => setRtKohm(Number(e.target.value))}
                data-testid="ujt-rt-slider"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {UJT_RT_PRESETS_KOHM.map((rVal) => (
                  <button
                    key={rVal}
                    type="button"
                    onClick={() => setRtKohm(rVal)}
                    data-testid={`ujt-rt-preset-${rVal}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      rtKohm === rVal
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {rVal} kΩ
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-300 font-semibold">
                  6. Timing Capacitor C_T (µF)
                </span>
                <span className="text-sm font-mono font-bold text-emerald-300">
                  C_T = {ctUf} µF · 1/(RC) = {live.invRcPerS.toFixed(1)} s⁻¹
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {UJT_CT_PRESETS_UF.map((cVal) => (
                  <button
                    key={cVal}
                    type="button"
                    onClick={() => setCtUf(cVal)}
                    data-testid={`ujt-ct-preset-${cVal}`}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono border cursor-pointer ${
                      Math.abs(ctUf - cVal) < 0.002
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {cVal} µF
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Status / Gate Reason */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="ujt-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="ujt-gate-reason">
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
            data-testid="ujt-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record {mode === 'emitter' ? 'Emitter' : 'Oscillator'} Reading
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="ujt-readings-progress">
            Total readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (Emitter: {summary.emitterReadings.length}/{UJT_MIN_EMITTER_READINGS}+ · Oscillator:{' '}
            {summary.oscReadings.length}/{UJT_MIN_OSC_READINGS}+)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Emitter V–I & Relaxation Oscillator
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="ujt-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">V_BB (V)</th>
                  <th className="py-2.5 px-3">I_E / R_T</th>
                  <th className="py-2.5 px-3">V_E / C_T</th>
                  <th className="py-2.5 px-3">Region / T (ms)</th>
                  <th className="py-2.5 px-3">f (Hz)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch V_BB ON, record Emitter sweep points across Peak and Valley, then switch to Oscillator mode and record at least 3 RC combinations.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span
                          className={
                            r.mode === 'emitter'
                              ? 'text-amber-300 font-semibold'
                              : 'text-emerald-300 font-semibold'
                          }
                        >
                          {r.mode === 'emitter' ? 'Emitter' : 'Oscillator'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-sky-200">{r.vbbV.toFixed(1)}</td>
                      <td className="py-2 px-3 text-amber-200">
                        {r.mode === 'emitter' ? `${r.ieMa!.toFixed(2)} mA` : `${r.rtKohm} kΩ`}
                      </td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">
                        {r.mode === 'emitter' ? `${r.veV!.toFixed(2)} V` : `${r.ctUf} µF`}
                      </td>
                      <td className="py-2 px-3 text-slate-300">
                        {r.mode === 'emitter' ? r.region : `${r.periodMs!.toFixed(3)} ms`}
                      </td>
                      <td className="py-2 px-3 text-sky-300 font-semibold">
                        {r.mode === 'oscillator' ? `${r.freqHz!.toFixed(2)}` : '—'}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={
                            r.mode === 'emitter'
                              ? `Delete emitter reading at I_E = ${r.ieMa!.toFixed(2)} mA`
                              : `Delete oscillator reading at R = ${r.rtKohm} kOhm, C = ${r.ctUf} uF`
                          }
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Dual-Tab Graph */}
      <UjtCharacteristicsGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="η = (V_P − V_D) / V_BB  ·  f = 1 / T ≈ 1 / [R C ln(1 / (1 − η))]"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record Emitter Peak/Valley points and Relaxation Oscillator RC periods to compute η, peak voltage V_P, and oscillator frequency error step by step."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={UJT_MIN_EMITTER_READINGS + UJT_MIN_OSC_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Emitter & Oscillator readings"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your readings and
              UJT parameters remain visible and frozen under the recorded setup.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Intrinsic Stand-off Ratio η',
            value:
              summary.isUnlocked && summary.measuredEta !== null
                ? summary.measuredEta.toFixed(4)
                : '—',
            subValue:
              summary.isUnlocked && summary.theoreticalEta !== null && summary.etaErrorPct !== null
                ? `(Nom ${summary.theoreticalEta.toFixed(2)} · ${summary.etaErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'ujt-result-eta',
          },
          {
            label: 'Peak Voltage V_P',
            value:
              summary.isUnlocked && summary.measuredVpV !== null
                ? `${summary.measuredVpV.toFixed(2)} V`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.measuredVvV !== null &&
              summary.vpErrorPct !== null
                ? `(Valley ${summary.measuredVvV.toFixed(2)} V · ${summary.vpErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'ujt-result-vp',
          },
          {
            label: 'Oscillator Frequency Error',
            value:
              summary.isUnlocked && summary.meanOscFreqErrorPct !== null
                ? `${summary.meanOscFreqErrorPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.oscSlope !== null && summary.theoreticalOscSlope !== null
                ? `(Slope ${summary.oscSlope.toFixed(3)} vs ${summary.theoreticalOscSlope.toFixed(3)})`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'ujt-result-osc-err',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedDeviceId ? (
            <p>
              <strong className="text-slate-100">Module Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {UJT_DEVICES[summary.recordedDeviceId].revealedLabel}
              </span>{' '}
              at V_BB = {recordedVbb.toFixed(1)} V.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={UJT_PRECAUTIONS} />

      {/* Viva Voce (8 questions) */}
      <GenericVivaSection
        heading="Viva Voce — UJT Characteristics and Relaxation Oscillator"
        questions={UJT_VIVA}
      />
    </ExperimentShell>
  );
};
