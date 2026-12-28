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
import { FetMosfetGraph } from '../components/FetMosfetGraph';
import { FetMosfetSvg } from '../components/FetMosfetSvg';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  FET_MOSFET_PRECAUTIONS,
  FET_MOSFET_REPORT,
  FET_MOSFET_TEXTS,
  FET_MOSFET_VIVA,
} from '../data/content/fet-mosfet-characteristics';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  FET_DEVICES,
  FET_DEVICE_LIST,
  FET_MIN_DRAIN_SAT,
  FET_MIN_TRANSFER_ACTIVE,
  FetDeviceId,
  FetReading,
  FetSweepMode,
  computeFetLiveState,
  computeFetSummary,
  createFetReading,
  validateFetReading,
} from '../utils/fetMosfet';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'fet-mosfet-characteristics';

export const FetMosfetPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<FetReading>(EXPERIMENT_ID, {
    dedupeKey: (r) => `${r.mode}:${r.vgsV.toFixed(2)}:${r.vdsV.toFixed(2)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        deviceId: (readings[0]?.deviceId ?? 'jfet-bfw10') as FetDeviceId,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Both gate (V_GG) and drain (V_DD) DC supplies ALWAYS start OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [deviceId, setDeviceId] = useState<FetDeviceId>(initialSettings.deviceId);
  const [mode, setMode] = useState<FetSweepMode>('drain');
  const [vgsV, setVgsV] = useState(FET_DEVICES[initialSettings.deviceId].defaultVgsV);
  const [vdsV, setVdsV] = useState(FET_DEVICES[initialSettings.deviceId].defaultVdsV);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { deviceId });

  const device = FET_DEVICES[deviceId];

  const live = useMemo(
    () =>
      computeFetLiveState({
        powerOn,
        deviceId,
        mode,
        vgsV,
        vdsV,
      }),
    [powerOn, deviceId, mode, vgsV, vdsV]
  );

  const validation = useMemo(() => validateFetReading(live, readings), [live, readings]);

  const summary = useMemo(
    () => computeFetSummary(readings, deviceId),
    [readings, deviceId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'DC bias supplies (V_GG & V_DD) switched ON. Record Drain and Transfer readings.'
          : 'DC bias supplies switched OFF.'
      );
      return next;
    });
  };

  const handleSelectDevice = (nextDevice: FetDeviceId) => {
    setDeviceId(nextDevice);
    setVgsV(FET_DEVICES[nextDevice].defaultVgsV);
    setVdsV(FET_DEVICES[nextDevice].defaultVdsV);
    setStatusMessage(
      readings.length > 0 && readings[0].deviceId !== nextDevice
        ? 'Transistor device changed after recording readings. Existing rows and Result stay visible and frozen under the recorded device.'
        : `Selected ${FET_DEVICES[nextDevice].safeLabel}.`
    );
  };

  const handleRestoreDevice = () => {
    if (summary.recordedDeviceId) {
      setDeviceId(summary.recordedDeviceId);
      setVgsV(FET_DEVICES[summary.recordedDeviceId].defaultVgsV);
      setVdsV(FET_DEVICES[summary.recordedDeviceId].defaultVdsV);
      setStatusMessage(
        `Restored recorded device (${FET_DEVICES[summary.recordedDeviceId].safeLabel}).`
      );
    }
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record reading yet.');
      return;
    }
    const row = createFetReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded ${row.mode === 'drain' ? 'Drain' : 'Transfer'} reading: V_GS = ${row.vgsV.toFixed(2)} V, V_DS = ${row.vdsV.toFixed(2)} V → I_D = ${row.idMa.toFixed(2)} mA (${row.region}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all FET / MOSFET readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setMode('drain');
    setVgsV(device.defaultVgsV);
    setVdsV(device.defaultVdsV);
    setStatusMessage('FET/MOSFET bench reset. DC bias supplies are OFF.');
  };

  const nextSweepAction = useMemo(() => {
    if (mode === 'drain') {
      const nextVds =
        device.vdsPresets.find(
          (v) =>
            !readings.some(
              (r) =>
                r.mode === 'drain' &&
                Math.abs(r.vgsV - vgsV) < 0.02 &&
                Math.abs(r.vdsV - v) < 0.05
            )
        ) ?? device.defaultVdsV;
      return { label: `V_DS ${nextVds}V`, apply: () => setVdsV(nextVds) };
    }
    const nextVgs =
      device.vgsPresets.find(
        (v) =>
          !readings.some(
            (r) =>
              r.mode === 'transfer' &&
              Math.abs(r.vdsV - vdsV) < 0.05 &&
              Math.abs(r.vgsV - v) < 0.02
          )
      ) ?? device.defaultVgsV;
    return { label: `V_GS ${nextVgs}V`, apply: () => setVgsV(nextVgs) };
  }, [mode, device, readings, vgsV, vdsV]);

  const activeRecordedDevice = FET_DEVICES[summary.recordedDeviceId ?? deviceId];

  // Step-by-step calculations strictly reproduced from displayed rounded table values
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = [];

    if (
      summary.measuredRdOhm !== null &&
      summary.bestDrainVgsV !== null &&
      summary.theoreticalRdOhm !== null &&
      summary.rdErrorPct !== null
    ) {
      steps.push({
        title: '1. Dynamic Drain Resistance r_d = ΔV_DS / ΔI_D (Saturation Drain Slope)',
        expression: `OLS slope across ${summary.bestDrainSatCount} saturation Drain readings at fixed V_GS = ${summary.bestDrainVgsV.toFixed(2)} V`,
        result: `r_d = ${(summary.measuredRdOhm / 1000).toFixed(2)} kΩ (${summary.measuredRdOhm.toFixed(0)} Ω · ${summary.rdErrorPct.toFixed(2)}% err)`,
      });
    }

    if (
      summary.measuredGmMs !== null &&
      summary.bestTransferVdsV !== null &&
      summary.theoreticalGmMs !== null &&
      summary.gmErrorPct !== null
    ) {
      steps.push({
        title: '2. Transconductance g_m = ΔI_D / ΔV_GS (Transfer Slope)',
        expression: `Linear slope across ${summary.bestTransferActiveCount} active Transfer readings at fixed V_DS = ${summary.bestTransferVdsV.toFixed(1)} V`,
        result: `g_m = ${summary.measuredGmMs.toFixed(2)} mS (Theory ${summary.theoreticalGmMs.toFixed(2)} mS · ${summary.gmErrorPct.toFixed(2)}% err)`,
      });
    }

    if (
      summary.measuredVpOrThV !== null &&
      summary.theoreticalVpOrThV !== null &&
      summary.vpErrorPct !== null
    ) {
      steps.push({
        title: `3. ${activeRecordedDevice.paramName} (${activeRecordedDevice.paramSymbol}) from √I_D vs V_GS Intercept`,
        expression: `Horizontal axis intercept of linear √I_D vs V_GS fit at fixed V_DS = ${summary.bestTransferVdsV!.toFixed(1)} V`,
        result: `${activeRecordedDevice.paramSymbol} = ${summary.measuredVpOrThV.toFixed(2)} V (Nominal ${summary.theoreticalVpOrThV.toFixed(2)} V · ${summary.vpErrorPct.toFixed(2)}% err)`,
      });
    }

    return steps;
  }, [readings.length, summary, activeRecordedDevice]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.measuredGmMs === null ||
      summary.measuredRdOhm === null ||
      summary.measuredVpOrThV === null
    ) {
      return [];
    }
    return [
      `Transconductance: g_m = ${summary.measuredGmMs.toFixed(2)} mS (Theory: ${summary.theoreticalGmMs!.toFixed(2)} mS, ${summary.gmErrorPct!.toFixed(2)}% err)`,
      `Dynamic Drain Resistance: r_d = ${(summary.measuredRdOhm / 1000).toFixed(2)} kΩ (${summary.measuredRdOhm.toFixed(0)} Ω, ${summary.rdErrorPct!.toFixed(2)}% err)`,
      `${activeRecordedDevice.paramName} (${activeRecordedDevice.paramSymbol}): ${summary.measuredVpOrThV.toFixed(2)} V (Nominal: ${summary.theoreticalVpOrThV!.toFixed(2)} V, ${summary.vpErrorPct!.toFixed(2)}% err)`,
    ];
  }, [summary, activeRecordedDevice]);

  const reportTableHeaders = ['Mode', 'V_GS (V)', 'V_DS (V)', 'I_D (mA)', 'Region'];
  const reportTableRows = readings.map((r) => [
    r.mode === 'drain' ? 'Drain' : 'Transfer',
    r.vgsV.toFixed(2),
    r.vdsV.toFixed(2),
    r.idMa.toFixed(2),
    r.region,
  ]);

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    const transferPts = readings
      .filter((r) => r.mode === 'transfer')
      .sort((a, b) => a.vgsV - b.vgsV);
    if (transferPts.length >= 2) {
      return {
        title: `${activeRecordedDevice.shortName} Transfer Characteristic: I_D (mA) vs V_GS (V)`,
        xLabel: 'Gate-Source Voltage V_GS (V)',
        yLabel: 'Drain Current I_D (mA)',
        series: [
          {
            name: 'Transfer Curve I_D',
            kind: 'line',
            color: '#0284c7',
            points: transferPts.map((r) => ({ x: r.vgsV, y: r.idMa })),
          },
        ],
      };
    }
    const drainPts = readings
      .filter((r) => r.mode === 'drain')
      .sort((a, b) => a.vdsV - b.vdsV);
    if (drainPts.length >= 2) {
      return {
        title: `${activeRecordedDevice.shortName} Drain Characteristic: I_D (mA) vs V_DS (V)`,
        xLabel: 'Drain-Source Voltage V_DS (V)',
        yLabel: 'Drain Current I_D (mA)',
        series: [
          {
            name: 'Drain Curve I_D',
            kind: 'line',
            color: '#059669',
            points: drainPts.map((r) => ({ x: r.vdsV, y: r.idMa })),
          },
        ],
      };
    }
    return undefined;
  }, [readings, activeRecordedDevice.shortName]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'DC ON' : 'OFF'}
        </span>
        <span className="text-amber-300">V_GS {vgsV.toFixed(1)}V</span>
        <span className="text-sky-300">V_DS {vdsV.toFixed(1)}V</span>
        <span className="text-emerald-300">
          {powerOn && live.isValidInput ? `${live.idMa.toFixed(2)}mA` : '—'}
        </span>
        <span className="text-slate-300" data-testid="fet-mobile-progress">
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
          onClick={nextSweepAction.apply}
          className="flex-1 py-2 px-2 rounded-lg bg-sky-950/70 border border-sky-500/40 text-sky-200 font-mono text-xs font-bold"
        >
          Set {nextSweepAction.label}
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
      title="FET and MOSFET Characteristics"
      subtitle="Drain & Transfer Curves, Transconductance g_m, Dynamic Drain Resistance r_d & Pinch-off / Threshold Voltage"
      footerFormula={FET_MOSFET_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="fet-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {FET_MOSFET_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="FET and MOSFET Characteristics"
          subtitle={`${activeRecordedDevice.shortName} Drain & Transfer Study`}
          tableHeading="Observation Table: FET / MOSFET Drain & Transfer Readings"
          content={FET_MOSFET_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.measuredGmMs !== null &&
            summary.measuredRdOhm !== null &&
            summary.measuredVpOrThV !== null
              ? [
                  {
                    label: 'Transconductance g_m',
                    value: `${summary.measuredGmMs.toFixed(2)} mS (Theory: ${summary.theoreticalGmMs!.toFixed(2)} mS, ${summary.gmErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: 'Dynamic Drain Resistance r_d',
                    value: `${(summary.measuredRdOhm / 1000).toFixed(2)} kΩ (${summary.measuredRdOhm.toFixed(0)} Ω, ${summary.rdErrorPct!.toFixed(2)}% err)`,
                  },
                  {
                    label: `${activeRecordedDevice.paramName} (${activeRecordedDevice.paramSymbol})`,
                    value: `${summary.measuredVpOrThV.toFixed(2)} V (Nominal: ${summary.theoreticalVpOrThV!.toFixed(2)} V, ${summary.vpErrorPct!.toFixed(2)}% err)`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record saturation Drain readings and active Transfer readings to unlock final results.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <FetMosfetSvg live={live} />
      </section>

      {/* Interactive Bias & Sweep Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              FET / MOSFET Bias Supplies & Sweep Controls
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

        {/* Row 1: Power + Device Selector + Mode Switch */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. DC Bias Supplies (V_GG & V_DD)
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="fet-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'DC Supplies ON' : 'DC Supplies OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fet-device-select" className="block text-xs font-mono text-slate-400">
              2. Transistor Device Module
            </label>
            <select
              id="fet-device-select"
              value={deviceId}
              onChange={(e) => handleSelectDevice(e.target.value as FetDeviceId)}
              data-testid="fet-device-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {FET_DEVICE_LIST.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.safeLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Characteristic Sweep Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('drain')}
                data-testid="fet-mode-drain"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                  mode === 'drain'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Drain (I_D vs V_DS)
              </button>
              <button
                type="button"
                onClick={() => setMode('transfer')}
                data-testid="fet-mode-transfer"
                className={`py-2.5 px-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                  mode === 'transfer'
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Transfer (I_D vs V_GS)
              </button>
            </div>
          </div>
        </div>

        {/* Device Mismatch Warning + Restore */}
        {summary.deviceMismatch && summary.recordedDeviceId && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="fet-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Device changed after recording {summary.totalReadings} reading(s) on{' '}
                <strong>{FET_DEVICES[summary.recordedDeviceId].safeLabel}</strong>. Existing rows
                and Result remain visible and frozen under the recorded device. Restore the recorded
                device to add more readings, or clear the table to start a new series.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreDevice}
              data-testid="fet-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Device
            </button>
          </div>
        )}

        {/* Row 2: V_GS & V_DS Sliders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* V_GS Control */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="fet-vgs-slider" className="text-xs font-mono text-slate-300 font-semibold">
                4. Gate-Source Voltage V_GS ({device.vgsMinV.toFixed(1)} to {device.vgsMaxV.toFixed(1)} V)
              </label>
              <span className="text-sm font-mono font-bold text-amber-300">
                V_GS = {vgsV.toFixed(2)} V
              </span>
            </div>
            <input
              id="fet-vgs-slider"
              type="range"
              min={device.vgsMinV}
              max={device.vgsMaxV}
              step={0.1}
              value={vgsV}
              onChange={(e) => setVgsV(Number(e.target.value))}
              data-testid="fet-vgs-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {device.vgsPresets.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVgsV(v)}
                  data-testid={`fet-vgs-preset-${v}`}
                  className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    Math.abs(vgsV - v) < 0.05
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {v.toFixed(1)} V
                </button>
              ))}
            </div>
          </div>

          {/* V_DS Control */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="fet-vds-slider" className="text-xs font-mono text-slate-300 font-semibold">
                5. Drain-Source Voltage V_DS ({device.vdsMinV.toFixed(1)} to {device.vdsMaxV.toFixed(1)} V)
              </label>
              <span className="text-sm font-mono font-bold text-sky-300">
                V_DS = {vdsV.toFixed(2)} V
              </span>
            </div>
            <input
              id="fet-vds-slider"
              type="range"
              min={device.vdsMinV}
              max={device.vdsMaxV}
              step={0.5}
              value={vdsV}
              onChange={(e) => setVdsV(Number(e.target.value))}
              data-testid="fet-vds-slider"
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {device.vdsPresets.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVdsV(v)}
                  data-testid={`fet-vds-preset-${v}`}
                  className={`px-2 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    Math.abs(vdsV - v) < 0.05
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {v.toFixed(1)} V
                </button>
              ))}
            </div>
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
                data-testid="fet-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="fet-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        {/* Primary Record Action + Uncapped Progress Counter */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="fet-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record {mode === 'drain' ? 'Drain' : 'Transfer'} Reading
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="fet-readings-progress">
            Total readings:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong>{' '}
            (Drain sat: {summary.bestDrainSatCount}/{FET_MIN_DRAIN_SAT}+ · Transfer active:{' '}
            {summary.bestTransferActiveCount}/{FET_MIN_TRANSFER_ACTIVE}+)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — Drain & Transfer Characteristics
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="fet-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">V_GS (V)</th>
                  <th className="py-2.5 px-3">V_DS (V)</th>
                  <th className="py-2.5 px-3">I_D (mA)</th>
                  <th className="py-2.5 px-3">Region</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No readings yet. Switch DC bias supplies ON and record Drain and Transfer sweeps.
                    </td>
                  </tr>
                ) : (
                  readings.map((r, idx) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2 px-3">
                        <span
                          className={
                            r.mode === 'drain'
                              ? 'text-amber-300 font-semibold'
                              : 'text-sky-300 font-semibold'
                          }
                        >
                          {r.mode === 'drain' ? 'Drain' : 'Transfer'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-amber-200">{r.vgsV.toFixed(2)}</td>
                      <td className="py-2 px-3 text-sky-200">{r.vdsV.toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.idMa.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.region}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete ${r.mode} reading at V_GS = ${r.vgsV.toFixed(2)} V, V_DS = ${r.vdsV.toFixed(2)} V`}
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
      <FetMosfetGraph readings={readings} activeDeviceId={deviceId} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="g_m = ΔI_D / ΔV_GS · r_d = ΔV_DS / ΔI_D · √I_D vs V_GS"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record saturation Drain readings (fixed V_GS) and active Transfer readings (fixed V_DS) to calculate r_d, g_m, and pinch-off / threshold voltage step by step."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={FET_MIN_DRAIN_SAT + FET_MIN_TRANSFER_ACTIVE}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Drain & Transfer readings"
        notice={
          summary.deviceMismatch && summary.recordedDeviceId ? (
            <span>
              <strong>Frozen on recorded device:</strong> Results stay visible and frozen for{' '}
              <strong>{FET_DEVICES[summary.recordedDeviceId].safeLabel}</strong>. Restore the
              recorded device to add more readings, or clear the table to start fresh.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Transconductance g_m',
            value:
              summary.isUnlocked && summary.measuredGmMs !== null
                ? `${summary.measuredGmMs.toFixed(2)} mS`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.theoreticalGmMs !== null &&
              summary.gmErrorPct !== null
                ? `(Theory ${summary.theoreticalGmMs.toFixed(2)} mS · ${summary.gmErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'fet-result-gm',
          },
          {
            label: 'Dynamic Drain Resistance r_d',
            value:
              summary.isUnlocked && summary.measuredRdOhm !== null
                ? `${(summary.measuredRdOhm / 1000).toFixed(2)} kΩ`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.measuredRdOhm !== null &&
              summary.theoreticalRdOhm !== null &&
              summary.rdErrorPct !== null
                ? `(${summary.measuredRdOhm.toFixed(0)} Ω · ${summary.rdErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'fet-result-rd',
          },
          {
            label: `${activeRecordedDevice.paramName} (${activeRecordedDevice.paramSymbol})`,
            value:
              summary.isUnlocked && summary.measuredVpOrThV !== null
                ? `${summary.measuredVpOrThV.toFixed(2)} V`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.theoreticalVpOrThV !== null &&
              summary.vpErrorPct !== null
                ? `(Nom ${summary.theoreticalVpOrThV.toFixed(2)} V · ${summary.vpErrorPct.toFixed(2)}% err)`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'fet-result-vp',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.recordedDeviceId ? (
            <p>
              <strong className="text-slate-100">Device Verification:</strong> Measured on{' '}
              <span className="font-mono text-emerald-300">
                {FET_DEVICES[summary.recordedDeviceId].revealedLabel}
              </span>
              .
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={FET_MOSFET_PRECAUTIONS} />

      {/* Viva Voce (8 questions) */}
      <GenericVivaSection
        heading="Viva Voce — FET and MOSFET Characteristics"
        questions={FET_MOSFET_VIVA}
      />
    </ExperimentShell>
  );
};
