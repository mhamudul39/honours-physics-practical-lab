import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cpu,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { AdcDacGraph } from '../components/AdcDacGraph';
import { AdcDacSvg } from '../components/AdcDacSvg';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  ADCDAC_PRECAUTIONS,
  ADCDAC_REPORT,
  ADCDAC_TEXTS,
  ADCDAC_VIVA,
} from '../data/content/adc-and-dac';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import {
  ADCDAC_LEVELS,
  ADCDAC_MIN_READINGS,
  ADCDAC_MODES,
  ADCDAC_MODE_LIST,
  ADCDAC_VREF_OPTIONS,
  AdcDacMode,
  AdcDacReading,
  AdcDacVref,
  computeAdcDacLiveState,
  computeAdcDacSummary,
  createAdcDacReading,
  validateAdcDacReading,
} from '../utils/adcDac';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';

const EXPERIMENT_ID = 'adc-and-dac';

export const AdcDacPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<AdcDacReading>(EXPERIMENT_ID, {
    dedupeKey: (r) =>
      r.mode === 'dac'
        ? `${r.mode}-${r.vRef}-${r.code}`
        : `${r.mode}-${r.vRef}-${r.vIn.toFixed(2)}`,
  });

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        mode: (readings[0]?.mode ?? 'dac') as AdcDacMode,
        vRef: (readings[0]?.vRef ?? 5.0) as AdcDacVref,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Circuits ALWAYS start Power OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<AdcDacMode>(initialSettings.mode);
  const [vRef, setVref] = useState<AdcDacVref>(initialSettings.vRef);
  const [dacCode, setDacCode] = useState<number>(0);
  const [adcVin, setAdcVin] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { mode, vRef });

  const live = useMemo(
    () => computeAdcDacLiveState({ powerOn, mode, vRef, dacCode, adcVin }),
    [powerOn, mode, vRef, dacCode, adcVin]
  );

  const validation = useMemo(() => validateAdcDacReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeAdcDacSummary(readings, mode, vRef),
    [readings, mode, vRef]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `Converter power supply switched ON (${ADCDAC_MODES[mode].shortName}, V_ref = +${vRef.toFixed(1)} V).`
          : 'Converter power supply switched OFF.'
      );
      return next;
    });
  };

  const handleSelectMode = (nextMode: AdcDacMode) => {
    setMode(nextMode);
    if (readings.length > 0 && (readings[0].mode !== nextMode || readings[0].vRef !== vRef)) {
      setStatusMessage(
        'Converter mode changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Configured bench for ${ADCDAC_MODES[nextMode].shortName}.`);
    }
  };

  const handleSelectVref = (nextVref: AdcDacVref) => {
    setVref(nextVref);
    setAdcVin((prev) => Math.min(prev, nextVref));
    if (readings.length > 0 && (readings[0].vRef !== nextVref || readings[0].mode !== mode)) {
      setStatusMessage(
        'Reference voltage V_ref changed after recording. Existing rows and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Reference voltage set to V_ref = +${nextVref.toFixed(1)} V.`);
    }
  };

  const handleRestoreSetup = () => {
    if (summary.recordedMode && summary.recordedVref) {
      setMode(summary.recordedMode);
      setVref(summary.recordedVref);
      setStatusMessage(
        `Restored recorded setup (${ADCDAC_MODES[summary.recordedMode].shortName}, V_ref = +${summary.recordedVref.toFixed(1)} V).`
      );
    }
  };

  const handleToggleBit = (bitIndexFromMsb: number) => {
    const mask = 1 << (3 - bitIndexFromMsb);
    setDacCode((prev) => prev ^ mask);
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record measurement yet.');
      return;
    }
    const row = createAdcDacReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      row.mode === 'dac'
        ? `Recorded DAC Code ${row.binaryStr}₂ (${row.code}) → V_out = ${row.vOut.toFixed(4)} V.`
        : `Recorded ADC V_in = ${row.vIn.toFixed(2)} V → Digital Code ${row.binaryStr}₂ (${row.code}).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed observation row.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('Cleared all ADC / DAC observations.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setDacCode(0);
    setAdcVin(0);
    setStatusMessage('ADC/DAC bench reset. Power supply is OFF.');
  };

  const recordedModeSpec = ADCDAC_MODES[summary.recordedMode ?? mode];
  const isRecordedAdc = (summary.recordedMode ?? mode) === 'adc';
  const activeVref = summary.recordedVref ?? vRef;

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const last = summary.sortedReadings[summary.sortedReadings.length - 1];
    const [b3, b2, b1, b0] = last.binaryStr.split('').map(Number);

    const steps: CalculationStep[] = [
      {
        title: '1. Theoretical 4-Bit Step Size (1 LSB Resolution)',
        expression: `ΔV_theory = V_ref / 2⁴ = ${activeVref.toFixed(1)} / ${ADCDAC_LEVELS}`,
        result: `${summary.theoreticalLsbV.toFixed(4)} V / step`,
      },
      last.mode === 'dac'
        ? {
            title: '2. DAC Output Voltage Check (Latest Recorded Code)',
            expression: `D = 8(${b3}) + 4(${b2}) + 2(${b1}) + (${b0}) = ${last.code}  ⇒  V_ideal = ${activeVref.toFixed(1)} × (${last.code}/16) = ${last.vIn.toFixed(4)} V`,
            result: `Measured V_out = ${last.vOut.toFixed(4)} V  (deviation ${last.errorVolts >= 0 ? '+' : ''}${last.errorVolts.toFixed(4)} V)`,
          }
        : {
            title: '2. ADC Quantization Check (Latest Recorded Input)',
            expression: `V_in = ${last.vIn.toFixed(2)} V  →  Code D = ${last.code} (${last.binaryStr}₂), V_q = ${last.code} × ${summary.theoreticalLsbV.toFixed(4)} = ${last.vOut.toFixed(4)} V`,
            result: `Quantization error e_q = ${last.errorVolts >= 0 ? '+' : ''}${last.errorVolts.toFixed(4)} V (${last.errorLsb >= 0 ? '+' : ''}${last.errorLsb.toFixed(3)} LSB)`,
          },
    ];

    if (
      summary.isUnlocked &&
      summary.measuredLsbV !== null &&
      summary.olsSlope !== null &&
      summary.resolutionErrorPct !== null
    ) {
      steps.push({
        title: isRecordedAdc
          ? '3. Least-Squares Conversion Slope & Measured Step Size'
          : '3. Least-Squares Slope (Measured 1 LSB Resolution)',
        expression: isRecordedAdc
          ? `OLS slope m = ΔD / ΔV_in = ${summary.olsSlope.toFixed(4)} steps/V  ⇒  ΔV_meas = 1 / m = 1 / ${summary.olsSlope.toFixed(4)}`
          : `OLS slope ΔV_meas = Σ(D − D̄)(V_out − V̄) / Σ(D − D̄)² across ${summary.distinctReadingsCount} distinct codes`,
        result: `ΔV_meas = ${summary.measuredLsbV.toFixed(4)} V / step  (R² = ${(summary.rSquared ?? 1).toFixed(5)})`,
      });
      steps.push({
        title: '4. Percentage Resolution Error vs Theoretical 1 LSB',
        expression: `% Error = |${summary.measuredLsbV.toFixed(4)} − ${summary.theoreticalLsbV.toFixed(4)}| / ${summary.theoreticalLsbV.toFixed(4)} × 100%`,
        result: `${summary.resolutionErrorPct.toFixed(2)}%`,
      });
    }

    return steps;
  }, [readings.length, summary, activeVref, isRecordedAdc]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!summary.isUnlocked || summary.measuredLsbV === null || summary.resolutionErrorPct === null) {
      return [];
    }
    return [
      `Measured resolution (1 LSB) = ${summary.measuredLsbV.toFixed(4)} V/step vs theoretical ${summary.theoreticalLsbV.toFixed(4)} V/step (${summary.resolutionErrorPct.toFixed(2)}% error).`,
      `Max deviation = ${(summary.maxErrorLsb ?? 0).toFixed(3)} LSB · RMS error = ${(summary.rmsErrorVolts ?? 0).toFixed(4)} V.`,
    ];
  }, [summary]);

  const reportTableHeaders = isRecordedAdc
    ? ['V_in (V)', 'Binary D₃–D₀', 'Decimal D', 'Quantized V_q (V)', 'e_q (V)', 'e_q (LSB)']
    : ['Binary B₃–B₀', 'Decimal D', 'Ideal V (V)', 'Measured V_out (V)', 'Dev (V)', 'Dev (LSB)'];

  const reportTableRows = summary.sortedReadings.map((r) =>
    isRecordedAdc
      ? [
          r.vIn.toFixed(2),
          r.binaryStr,
          `${r.code}`,
          r.vOut.toFixed(4),
          `${r.errorVolts >= 0 ? '+' : ''}${r.errorVolts.toFixed(4)}`,
          `${r.errorLsb >= 0 ? '+' : ''}${r.errorLsb.toFixed(3)}`,
        ]
      : [
          r.binaryStr,
          `${r.code}`,
          r.vIn.toFixed(4),
          r.vOut.toFixed(4),
          `${r.errorVolts >= 0 ? '+' : ''}${r.errorVolts.toFixed(4)}`,
          `${r.errorLsb >= 0 ? '+' : ''}${r.errorLsb.toFixed(3)}`,
        ]
  );

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: isRecordedAdc
        ? `4-Bit ADC Transfer Curve (V_ref = ${activeVref.toFixed(1)} V)`
        : `4-Bit R-2R DAC Transfer Curve (V_ref = ${activeVref.toFixed(1)} V)`,
      xLabel: isRecordedAdc ? 'Analog Input Voltage V_in (V)' : '4-Bit Digital Input Code D (0–15)',
      yLabel: isRecordedAdc ? 'Digital Output Code D (0–15)' : 'Analog Output Voltage V_out (V)',
      series: [
        {
          name: isRecordedAdc ? 'ADC Code vs V_in' : 'DAC V_out vs Code',
          kind: 'line',
          color: '#0284c7',
          points: summary.sortedReadings.map((r) => ({
            x: isRecordedAdc ? r.vIn : r.code,
            y: isRecordedAdc ? r.code : r.vOut,
          })),
        },
      ],
    };
  }, [summary.sortedReadings, isRecordedAdc, activeVref]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'PWR ON' : 'OFF'}
        </span>
        <span className="text-sky-300">
          {mode === 'dac' ? `Code ${live.binaryStr}₂` : `V_in ${live.vIn.toFixed(2)}V`}
        </span>
        <span className="text-emerald-300">
          {powerOn
            ? mode === 'dac'
              ? `${live.vOut.toFixed(3)}V`
              : `${live.binaryStr}₂`
            : '—'}
        </span>
        <span className="text-slate-300" data-testid="adcdac-mobile-progress">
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
          onClick={() => {
            if (mode === 'dac') setDacCode((c) => (c + 1) % 16);
            else setAdcVin((v) => Number(Math.min(vRef, v + 0.5).toFixed(2)));
          }}
          className="px-2.5 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          Step +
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
      title="ADC and DAC"
      subtitle="4-Bit R-2R Ladder Digital-to-Analog & 4-Bit Analog-to-Digital Converter"
      footerFormula={ADCDAC_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="adcdac-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {ADCDAC_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="ADC and DAC"
          subtitle={`Mode: ${recordedModeSpec.shortName} · V_ref = +${activeVref.toFixed(1)} V`}
          tableHeading={`Observation Table: ${recordedModeSpec.shortName} Transfer Measurements`}
          content={ADCDAC_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.measuredLsbV !== null && summary.resolutionErrorPct !== null
              ? [
                  {
                    label: 'Measured Step Size (1 LSB)',
                    value: `${summary.measuredLsbV.toFixed(4)} V/step (Theoretical ${summary.theoreticalLsbV.toFixed(4)} V)`,
                  },
                  {
                    label: 'Resolution Error & Max Deviation',
                    value: `${summary.resolutionErrorPct.toFixed(2)}% error · Max |e| = ${(summary.maxErrorLsb ?? 0).toFixed(3)} LSB`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct converter readings to calculate resolution and error.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <AdcDacSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              ADC / DAC Bench Controls — Power, Reference Rail & Input Stage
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. Converter Power Supply
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="adcdac-power-toggle"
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
            <label htmlFor="adcdac-mode-select" className="block text-xs font-mono text-slate-400">
              2. Converter Circuit Mode
            </label>
            <select
              id="adcdac-mode-select"
              value={mode}
              onChange={(e) => handleSelectMode(e.target.value as AdcDacMode)}
              data-testid="adcdac-mode-select"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            >
              {ADCDAC_MODE_LIST.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Reference Voltage V_ref
            </span>
            <div className="grid grid-cols-2 gap-2">
              {ADCDAC_VREF_OPTIONS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => handleSelectVref(v)}
                  data-testid={`adcdac-vref-${v}`}
                  className={`py-2.5 px-3 rounded-lg font-mono text-sm font-bold border cursor-pointer transition-colors ${
                    vRef === v
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  +{v.toFixed(1)} V
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="adcdac-constant-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Converter setup changed after recording {summary.totalReadings} point(s).{' '}
                <strong>{summary.mismatchDetail}</strong> Existing rows and Result remain visible
                and frozen under {recordedModeSpec.shortName} (V_ref = +{activeVref.toFixed(1)} V).
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreSetup}
              data-testid="adcdac-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* DAC Binary Input Switches OR ADC Analog Input Slider */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300 font-semibold inline-flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
              {mode === 'dac'
                ? '4. 4-Bit Binary Input Word (B₃ B₂ B₁ B₀)'
                : '4. Variable Analog Input Voltage (V_in)'}
            </span>
            <span className="text-sm font-mono font-bold text-emerald-300" data-testid="adcdac-live-state">
              {powerOn
                ? mode === 'dac'
                  ? `${live.binaryStr}₂ (${live.code}) → V_out = ${live.vOut.toFixed(4)} V`
                  : `V_in = ${live.vIn.toFixed(2)} V → ${live.binaryStr}₂ (${live.code})`
                : 'Power OFF'}
            </span>
          </div>

          {mode === 'dac' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {(['B3 (8)', 'B2 (4)', 'B1 (2)', 'B0 (1)'] as const).map((label, idx) => {
                  const bit = live.bits[idx];
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => handleToggleBit(idx)}
                      data-testid={`adcdac-bit-${3 - idx}`}
                      className={`px-3 py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer transition-colors ${
                        bit === 1
                          ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                      }`}
                    >
                      {label} = {bit}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <label htmlFor="adcdac-code-slider">Digital Input Code D (0 – 15)</label>
                  <span className="text-amber-300 font-bold">
                    D = {dacCode} ({live.binaryStr}₂)
                  </span>
                </div>
                <input
                  id="adcdac-code-slider"
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={dacCode}
                  onChange={(e) => setDacCode(Number(e.target.value))}
                  data-testid="adcdac-code-slider"
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <label htmlFor="adcdac-vin-slider">Analog Voltage V_in (0.00 V – {vRef.toFixed(1)} V)</label>
                <span className="text-sky-300 font-bold">{adcVin.toFixed(2)} V</span>
              </div>
              <input
                id="adcdac-vin-slider"
                type="range"
                min={0}
                max={vRef}
                step={0.1}
                value={adcVin}
                onChange={(e) => setAdcVin(Number(e.target.value))}
                data-testid="adcdac-vin-slider"
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          )}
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
                data-testid="adcdac-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p className="text-xs font-mono text-amber-300/90 px-1" data-testid="adcdac-gate-reason">
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="adcdac-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {mode === 'dac'
              ? `Record DAC Reading (Code ${live.binaryStr}₂)`
              : `Record ADC Reading (${live.vIn.toFixed(2)} V)`}
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="adcdac-readings-progress">
            Recorded points:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {ADCDAC_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Data Table — {recordedModeSpec.shortName} (V_ref = +{activeVref.toFixed(1)} V)
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm font-mono" data-testid="adcdac-data-table">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  {isRecordedAdc ? (
                    <>
                      <th className="py-2.5 px-3">V_in (V)</th>
                      <th className="py-2.5 px-3">Binary D₃–D₀</th>
                      <th className="py-2.5 px-3">Decimal D</th>
                      <th className="py-2.5 px-3">V_q (V)</th>
                      <th className="py-2.5 px-3">e_q (V)</th>
                      <th className="py-2.5 px-3">e_q (LSB)</th>
                    </>
                  ) : (
                    <>
                      <th className="py-2.5 px-3">Binary B₃–B₀</th>
                      <th className="py-2.5 px-3">Decimal D</th>
                      <th className="py-2.5 px-3">V_out (V)</th>
                      <th className="py-2.5 px-3">Dev (V)</th>
                      <th className="py-2.5 px-3">Dev (LSB)</th>
                    </>
                  )}
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={isRecordedAdc ? 7 : 6} className="py-6 px-4 text-center text-slate-500">
                      No points recorded yet. Switch Converter Power ON and record at least 3 distinct inputs to evaluate step resolution and linearity.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      {isRecordedAdc ? (
                        <>
                          <td className="py-2 px-3 text-sky-300 font-semibold">{r.vIn.toFixed(2)}</td>
                          <td className="py-2 px-3 text-emerald-300 font-bold">{r.binaryStr}₂</td>
                          <td className="py-2 px-3 text-amber-300 font-bold">{r.code}</td>
                          <td className="py-2 px-3 text-slate-300">{r.vOut.toFixed(4)}</td>
                          <td className="py-2 px-3 text-purple-300">
                            {r.errorVolts >= 0 ? '+' : ''}
                            {r.errorVolts.toFixed(4)}
                          </td>
                          <td className="py-2 px-3 text-amber-200">
                            {r.errorLsb >= 0 ? '+' : ''}
                            {r.errorLsb.toFixed(3)}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-2 px-3 text-sky-300 font-bold">{r.binaryStr}₂</td>
                          <td className="py-2 px-3 text-amber-300 font-bold">{r.code}</td>
                          <td className="py-2 px-3 text-emerald-300 font-bold">{r.vOut.toFixed(4)}</td>
                          <td className="py-2 px-3 text-purple-300">
                            {r.errorVolts >= 0 ? '+' : ''}
                            {r.errorVolts.toFixed(4)}
                          </td>
                          <td className="py-2 px-3 text-amber-200">
                            {r.errorLsb >= 0 ? '+' : ''}
                            {r.errorLsb.toFixed(3)}
                          </td>
                        </>
                      )}
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading for code ${r.code}`}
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

      {/* Live Transfer Graph */}
      <AdcDacGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={recordedModeSpec.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch Power ON and record at least 3 distinct converter points to determine measured 1 LSB step size and percentage error."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={ADCDAC_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct converter points"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Your recorded
              rows and Result stay visible and frozen under {recordedModeSpec.shortName} (V_ref = +
              {activeVref.toFixed(1)} V).
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Measured Resolution (1 LSB)',
            value:
              summary.isUnlocked && summary.measuredLsbV !== null
                ? `${summary.measuredLsbV.toFixed(4)} V/step`
                : '—',
            subValue: summary.isUnlocked
              ? `(Theoretical V_ref/16 = ${summary.theoreticalLsbV.toFixed(4)} V · ${summary.distinctReadingsCount} distinct pts)`
              : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'adcdac-result-lsb',
          },
          {
            label: 'Percentage Resolution Error',
            value:
              summary.isUnlocked && summary.resolutionErrorPct !== null
                ? `${summary.resolutionErrorPct.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.maxErrorLsb !== null
                ? `(Max |e| = ${summary.maxErrorLsb.toFixed(3)} LSB · R² = ${(summary.rSquared ?? 1).toFixed(5)})`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'adcdac-result-error',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.measuredLsbV !== null ? (
            <p>
              <strong className="text-slate-100">Converter Analysis:</strong>{' '}
              {isRecordedAdc
                ? `The 4-bit ADC quantizes analog inputs across V_ref = +${activeVref.toFixed(1)} V with an empirical step size of ${summary.measuredLsbV.toFixed(4)} V/step (${(summary.resolutionErrorPct ?? 0).toFixed(2)}% error vs V_ref/16) and peak quantization error ${(summary.maxErrorLsb ?? 0).toFixed(3)} LSB.`
                : `The 4-bit R-2R ladder DAC exhibits highly linear staircase conversion (R² = ${(summary.rSquared ?? 1).toFixed(5)}) with measured resolution ${summary.measuredLsbV.toFixed(4)} V/step (${(summary.resolutionErrorPct ?? 0).toFixed(2)}% error vs V_ref/16 = ${summary.theoreticalLsbV.toFixed(4)} V) and full-scale span ${summary.fullScaleVolts.toFixed(4)} V.`}
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={ADCDAC_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — ADC and DAC"
        questions={ADCDAC_VIVA}
      />
    </ExperimentShell>
  );
};
