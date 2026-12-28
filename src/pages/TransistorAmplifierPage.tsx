import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { TransistorAmplifierSvg } from '../components/TransistorAmplifierSvg';
import { TransistorAmplifierGraphSection } from '../components/TransistorAmplifierGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  AMP_FREQ_PRESETS_HZ,
  AMP_MAX_FREQ_HZ,
  AMP_MIN_FREQ_HZ,
  AMP_NOMINAL_BW_HZ,
  AMP_NOMINAL_FH_HZ,
  AMP_NOMINAL_FL_HZ,
  AMP_NOMINAL_MIDBAND_GAIN,
  AMP_VCC_V,
  AMP_VIN_PRESETS_MV,
  AmplifierReading,
  AmplifierWaveform,
  MIN_AMP_FREQUENCIES,
  computeAmplifierSummary,
  createAmplifierReading,
  evaluateAmplifierCircuit,
  formatFrequency,
  sampleAmplifierCurve,
  validateAmplifierReading,
} from '../utils/transistorAmplifier';
import { TRANSISTOR_AMP_REPORT, TRANSISTOR_AMP_TEXTS, TRANSISTOR_AMP_VIVA } from '../data/content/transistor-amp';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'transistor-amplifier';

interface TransistorAmplifierPageProps {
  onBackHome: () => void;
}

type StoredAmpSettings = {
  frequencyHz: number;
  vinMv: number;
  waveform: AmplifierWaveform;
};

const DEFAULT_SETTINGS: StoredAmpSettings = {
  frequencyHz: 1000,
  vinMv: 20,
  waveform: 'sine',
};

export const TransistorAmplifierPage: React.FC<TransistorAmplifierPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () => loadInitialSettings<StoredAmpSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Circuit MUST start with DC power OFF
  const [powerOn, setPowerOn] = useState(false);
  const [frequencyHz, setFrequencyHz] = useState<number>(initialSettings.frequencyHz);
  const [vinMv, setVinMv] = useState<number>(initialSettings.vinMv);
  const [waveform, setWaveform] = useState<AmplifierWaveform>(initialSettings.waveform);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<AmplifierReading>(EXPERIMENT_ID);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  usePersistExperimentSettings<StoredAmpSettings>(EXPERIMENT_ID, {
    frequencyHz,
    vinMv,
    waveform,
  });

  useEffect(() => {
    setStatusMessage(null);
  }, [powerOn, frequencyHz, vinMv, waveform]);

  const circuitState = useMemo(
    () => evaluateAmplifierCircuit({ powerOn, frequencyHz, vinMv, waveform }),
    [powerOn, frequencyHz, vinMv, waveform]
  );

  const validation = useMemo(
    () => validateAmplifierReading(circuitState, readings),
    [circuitState, readings]
  );

  const summary = useMemo(() => computeAmplifierSummary(readings), [readings]);
  const unlocked = summary.unlocked;

  // Logarithmic slider maps 0..1000 cleanly across 20 Hz .. 500 kHz
  const logMin = Math.log10(AMP_MIN_FREQ_HZ);
  const logMax = Math.log10(AMP_MAX_FREQ_HZ);
  const sliderPos = Math.round(
    ((Math.log10(Math.max(AMP_MIN_FREQ_HZ, Math.min(AMP_MAX_FREQ_HZ, frequencyHz))) - logMin) /
      (logMax - logMin)) *
      1000
  );

  const handleSliderChange = (pos: number) => {
    const logF = logMin + (pos / 1000) * (logMax - logMin);
    const hz = Math.round(10 ** logF);
    setFrequencyHz(Math.max(AMP_MIN_FREQ_HZ, Math.min(AMP_MAX_FREQ_HZ, hz)));
  };

  const handleAddReading = () => {
    if (!validation.allowed) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading.');
      return;
    }
    const nextId = getNextReadingSeq(readings.map((r) => ({ index: r.id })));
    const next = createAmplifierReading(nextId, circuitState);
    setReadings((prev) => [...prev, next]);
    setStatusMessage(
      `Recorded #${next.id}: f = ${formatFrequency(next.frequencyHz)}, V_out = ${next.voutV.toFixed(2)} V, A_v = ${next.gainAv.toFixed(1)} (${next.gainDb.toFixed(1)} dB).`
    );
  };

  const handleDeleteReading = (id: number) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setFrequencyHz(DEFAULT_SETTINGS.frequencyHz);
    setVinMv(DEFAULT_SETTINGS.vinMv);
    setWaveform(DEFAULT_SETTINGS.waveform);
    setStatusMessage('Amplifier workbench reset (DC power OFF).');
  };

  const calculationSteps = useMemo(() => {
    if (!unlocked || summary.midbandGainAv === null) return [];
    const sorted = [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz);
    const midPt = sorted.reduce(
      (best, cur) => (cur.gainAv > best.gainAv ? cur : best),
      sorted[0]
    );
    return [
      {
        title: 'Step 1 — Voltage Gain from Oscilloscope Peak Readings',
        expression: `A_v = V_out / V_in = ${midPt.voutV.toFixed(3)} V / ${(midPt.vinMv / 1000).toFixed(3)} V at ${formatFrequency(midPt.frequencyHz)}`,
        result: `A_mid = ${summary.midbandGainAv.toFixed(2)} (${summary.midbandGainDb?.toFixed(2)} dB)`,
      },
      {
        title: 'Step 2 — Calculate the −3 dB Half-Power Gain Level',
        expression: `A_(-3 dB) = A_mid / √2 = ${summary.midbandGainAv.toFixed(2)} × 0.7071`,
        result: `${summary.cutoffLevelAv?.toFixed(2)} (${summary.cutoffLevelDb?.toFixed(2)} dB)`,
      },
      {
        title: 'Step 3 — Read Lower & Upper −3 dB Cutoff Frequencies',
        expression: `f_L (low-frequency roll-off) and f_H (high-frequency roll-off) at A_v = ${summary.cutoffLevelAv?.toFixed(2)}`,
        result: `f_L = ${summary.lowerCutoffHz !== null ? formatFrequency(summary.lowerCutoffHz) : '—'}, f_H = ${summary.upperCutoffHz !== null ? formatFrequency(summary.upperCutoffHz) : '—'}`,
      },
      {
        title: 'Step 4 — Compute Amplifier Bandwidth (BW)',
        expression: `BW = f_H − f_L = ${summary.upperCutoffHz !== null ? formatFrequency(summary.upperCutoffHz) : '—'} − ${summary.lowerCutoffHz !== null ? formatFrequency(summary.lowerCutoffHz) : '—'}`,
        result:
          summary.bandwidthHz !== null
            ? `${formatFrequency(summary.bandwidthHz)} (Diff = ${summary.percentErrorBw?.toFixed(2)}%)`
            : '—',
      },
    ];
  }, [readings, summary, unlocked]);

  const calculationSummary = useMemo(() => {
    if (!unlocked || summary.midbandGainAv === null) return [];
    return [
      `Midband Voltage Gain: A_mid = ${summary.midbandGainAv.toFixed(2)} (${summary.midbandGainDb?.toFixed(2)} dB) · Nominal = ${AMP_NOMINAL_MIDBAND_GAIN.toFixed(0)}`,
      `Lower −3 dB Cutoff: f_L = ${summary.lowerCutoffHz !== null ? formatFrequency(summary.lowerCutoffHz) : '—'} · Upper −3 dB Cutoff: f_H = ${summary.upperCutoffHz !== null ? formatFrequency(summary.upperCutoffHz) : '—'}`,
      `Measured Bandwidth: BW = ${summary.bandwidthHz !== null ? formatFrequency(summary.bandwidthHz) : '—'} · Standard = ${formatFrequency(AMP_NOMINAL_BW_HZ)}`,
    ];
  }, [summary, unlocked]);

  const reportGraph = useMemo(() => {
    const sorted = [...readings].sort((a, b) => a.frequencyHz - b.frequencyHz);
    const yAxis = buildAlignedAxis(0, Math.max(90, ...sorted.map((r) => r.gainAv)), 5, {
      clampMinZero: true,
    });
    const series: PrintGraphSeries[] = [];
    if (unlocked && summary.midbandGainAv) {
      const sampled = sampleAmplifierCurve(
        summary.midbandGainAv,
        summary.lowerCutoffHz ?? AMP_NOMINAL_FL_HZ,
        summary.upperCutoffHz ?? AMP_NOMINAL_FH_HZ,
        60
      );
      series.push({
        name: 'Frequency Response Curve',
        kind: 'line',
        points: sampled.map((p) => ({ x: p.logFreq, y: p.gainAv })),
        color: '#059669',
      });
    }
    if (sorted.length > 0) {
      series.push({
        name: 'Measured Gain A_v',
        kind: 'scatter',
        points: sorted.map((r) => ({ x: Math.log10(r.frequencyHz), y: r.gainAv })),
        color: '#2563eb',
      });
    }
    return {
      title: 'CE Amplifier Frequency Response: Voltage Gain A_v vs log10(Frequency)',
      xLabel: 'log10(Frequency / Hz) [1 = 10 Hz, 3 = 1 kHz, 5 = 100 kHz, 6 = 1 MHz]',
      yLabel: 'Voltage Gain A_v = V_out / V_in',
      xDomain: [1, 6] as [number, number],
      yDomain: [yAxis.min, yAxis.max] as [number, number],
      emptyNote: `Record at least ${MIN_AMP_FREQUENCIES} distinct frequencies to plot the full frequency response curve.`,
      series,
    };
  }, [readings, summary, unlocked]);

  const reportRows = useMemo(
    () =>
      readings.map((r, i) => [
        i + 1,
        formatFrequency(r.frequencyHz),
        `${r.vinMv} mV`,
        `${r.voutV.toFixed(3)} V`,
        r.gainAv.toFixed(2),
        `${r.gainDb.toFixed(2)} dB`,
      ]),
    [readings]
  );

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Midband Voltage Gain (A_mid)',
        value:
          unlocked && summary.midbandGainAv !== null
            ? `${summary.midbandGainAv.toFixed(2)} (${summary.midbandGainDb?.toFixed(2)} dB)`
            : 'Locked (need >= 5 frequencies)',
      },
      {
        label: '−3 dB Cutoff Frequencies (f_L, f_H)',
        value:
          unlocked && summary.lowerCutoffHz !== null && summary.upperCutoffHz !== null
            ? `${formatFrequency(summary.lowerCutoffHz)} – ${formatFrequency(summary.upperCutoffHz)}`
            : 'Locked',
      },
      {
        label: 'Bandwidth (BW = f_H − f_L)',
        value:
          unlocked && summary.bandwidthHz !== null
            ? `${formatFrequency(summary.bandwidthHz)} (Error ${summary.percentErrorBw?.toFixed(2)}%)`
            : 'Locked',
      },
    ],
    [summary, unlocked]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={TRANSISTOR_AMP_TEXTS.title}
      subtitle={TRANSISTOR_AMP_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={TRANSISTOR_AMP_REPORT.formula}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300"
          data-testid="amp-objective"
        >
          <span className="font-semibold text-amber-400">Objective: </span>
          {TRANSISTOR_AMP_REPORT.objective}
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={powerOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {powerOn ? 'POWER ON' : 'POWER OFF'}
              </span>
              <span className="text-sky-300">f {formatFrequency(frequencyHz)}</span>
              <span className="text-amber-300">A_v {circuitState.gainAv.toFixed(1)}</span>
              <span className="text-slate-400">
                {summary.distinctFrequencyCount}/{MIN_AMP_FREQUENCIES}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPowerOn((v) => !v)}
                data-testid="amp-mobile-power"
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  powerOn
                    ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/50'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/50'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {powerOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.allowed}
                data-testid="amp-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  validation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                {validation.allowed
                  ? 'Add Reading'
                  : !powerOn
                  ? 'Switch Power ON First'
                  : 'Duplicate / Invalid'}
              </button>
            </div>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={showReport}
          onClose={() => setShowReport(false)}
          experimentId={EXPERIMENT_ID}
          title={TRANSISTOR_AMP_TEXTS.title}
          subtitle={TRANSISTOR_AMP_TEXTS.subtitle}
          tableHeading={TRANSISTOR_AMP_TEXTS.tableHeading}
          content={TRANSISTOR_AMP_REPORT}
          columns={['Obs #', 'Frequency f', 'V_in (mV)', 'V_out (V)', 'Gain A_v', 'Gain (dB)']}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Section 1: Labelled Apparatus */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            Labelled Apparatus Setup (Function Generator, CE Amplifier Stage &amp; Dual-Trace Oscilloscope)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            BC547 RC-Coupled CE Amplifier · +{AMP_VCC_V} V Supply · 180° Phase Inversion
          </p>
        </div>
        <TransistorAmplifierSvg state={circuitState} />
      </section>

      {/* Section 2: Interactive Simulation */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive CE Amplifier Workbench</h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Bench
          </button>
        </div>

        {circuitState.voutClipped && (
          <div
            data-testid="amp-clipping-alert"
            role="alert"
            className="rounded-xl border border-rose-500/60 bg-rose-950/50 px-4 py-3 flex items-start gap-2.5 text-xs text-rose-200"
          >
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Output Clipping Detected: </span>
              Reduce input signal amplitude V_in so output stays undistorted below {4.6} V peak.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Controls Column */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* DC Power Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <p className="text-xs font-mono text-slate-400">1. DC BIAS POWER SUPPLY (+{AMP_VCC_V} V)</p>
                <p className="text-sm font-semibold text-white">
                  {powerOn ? 'Power ON — Transistor Biased in Active Region' : 'Power OFF — Circuit Starts Unpowered'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPowerOn((v) => !v)}
                data-testid="amp-power-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  powerOn
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/60 hover:bg-rose-900/70'
                }`}
              >
                <Power className="w-4 h-4" />
                {powerOn ? 'Power: ON' : 'Switch Power ON'}
              </button>
            </div>

            {/* Input Signal Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-800">
              <div className="space-y-1.5">
                <span className="text-xs font-mono text-slate-400">2. INPUT SIGNAL WAVEFORM</span>
                <div className="grid grid-cols-2 gap-2">
                  {(['sine', 'triangle'] as AmplifierWaveform[]).map((wf) => (
                    <button
                      key={wf}
                      type="button"
                      onClick={() => setWaveform(wf)}
                      data-testid={`amp-wave-${wf}`}
                      className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        waveform === wf
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {wf === 'sine' ? 'Sine Wave' : 'Triangle Wave'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-mono text-slate-400">3. INPUT AMPLITUDE V_in (PEAK)</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {AMP_VIN_PRESETS_MV.map((mv) => (
                    <button
                      key={mv}
                      type="button"
                      onClick={() => setVinMv(mv)}
                      data-testid={`amp-vin-${mv}`}
                      className={`min-h-[40px] px-2 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                        vinMv === mv
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {mv} mV
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Frequency Variation Control */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="amp-freq-slider" className="text-xs font-mono text-slate-400">
                  4. SIGNAL FREQUENCY f (20 Hz – 500 kHz, LOG SCALE)
                </label>
                <span className="text-sm font-mono font-bold text-sky-300" data-testid="amp-freq-display">
                  {formatFrequency(frequencyHz)}
                </span>
              </div>
              <input
                id="amp-freq-slider"
                type="range"
                min={0}
                max={1000}
                step={5}
                value={sliderPos}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                data-testid="amp-freq-slider"
                className="w-full accent-sky-400 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {AMP_FREQ_PRESETS_HZ.map((f) => {
                  const active = Math.abs(frequencyHz - f) / f < 0.02;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequencyHz(f)}
                      data-testid={`amp-freq-preset-${f}`}
                      className={`min-h-[34px] px-2.5 rounded-md text-xs font-mono border transition-colors ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {formatFrequency(f)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Readout & Record Card */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">OSCILLOSCOPE MEASUREMENTS</span>
                <span className="text-xs font-mono text-emerald-300">{circuitState.regionLabel}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Input Signal V_in</div>
                  <div className="text-lg font-mono font-bold text-sky-300" data-testid="amp-readout-vin">
                    {vinMv} mV
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Output Signal V_out</div>
                  <div className="text-lg font-mono font-bold text-emerald-300" data-testid="amp-readout-vout">
                    {circuitState.voutV.toFixed(3)} V
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Voltage Gain A_v</div>
                  <div className="text-lg font-mono font-bold text-amber-300" data-testid="amp-readout-gain">
                    {circuitState.gainAv.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Gain in Decibels</div>
                  <div className="text-lg font-mono font-bold text-slate-100" data-testid="amp-readout-db">
                    {powerOn ? `${circuitState.gainDb.toFixed(2)} dB` : '0.00 dB'}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleAddReading}
                aria-disabled={!validation.allowed}
                data-testid="amp-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  validation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                Record Reading ({summary.distinctFrequencyCount}/{MIN_AMP_FREQUENCIES} min frequencies)
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="amp-disabled-reason"
                    className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <p
                  data-testid="amp-status-message"
                  role="status"
                  className="text-xs text-sky-200 bg-sky-950/40 border border-sky-500/30 rounded-lg px-3 py-2"
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Observation Data Table</h2>
            <span className="text-xs font-mono text-slate-400">
              ({readings.length} recorded · {summary.distinctFrequencyCount}/{MIN_AMP_FREQUENCIES} distinct frequencies)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            <ConfirmClearButton
              count={readings.length}
              onConfirmClear={clearReadings}
              label="Clear Table"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Frequency f</th>
                <th className="py-2.5 px-3">V_in (mV)</th>
                <th className="py-2.5 px-3">V_out (V)</th>
                <th className="py-2.5 px-3">A_v = V_out/V_in</th>
                <th className="py-2.5 px-3">Gain (dB)</th>
                <th className="py-2.5 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody data-testid="amp-readings-tbody" className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch DC power ON and log gain across at least {MIN_AMP_FREQUENCIES} distinct frequencies.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{formatFrequency(r.frequencyHz)}</td>
                    <td className="py-2 px-3">{r.vinMv} mV</td>
                    <td className="py-2 px-3 text-emerald-300">{r.voutV.toFixed(3)} V</td>
                    <td className="py-2 px-3 text-amber-300 font-semibold">{r.gainAv.toFixed(2)}</td>
                    <td className="py-2 px-3">{r.gainDb.toFixed(2)} dB</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading ${idx + 1}`}
                        className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Live Graph */}
      <TransistorAmplifierGraphSection readings={readings} summary={summary} />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula="A_v = V_out / V_in  |  Gain (dB) = 20 log₁₀(A_v)  |  A_(−3 dB) = A_mid / √2  |  BW = f_H − f_L"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={`Record at least ${MIN_AMP_FREQUENCIES} distinct frequencies across low, midband, and high frequency ranges to unlock step-by-step gain and bandwidth calculations.`}
      />

      {/* Section 6: Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.distinctFrequencyCount}
        minReadings={MIN_AMP_FREQUENCIES}
        locked={!unlocked}
        requirementLabel="distinct frequencies across low, midband, and high frequency ranges"
        items={[
          {
            label: 'Midband Voltage Gain (A_mid)',
            value:
              unlocked && summary.midbandGainAv !== null
                ? `${summary.midbandGainAv.toFixed(2)}`
                : '—',
            subValue:
              unlocked && summary.midbandGainDb !== null
                ? `${summary.midbandGainDb.toFixed(2)} dB · Nominal = ${AMP_NOMINAL_MIDBAND_GAIN} · Error = ${summary.percentErrorGain?.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'amp-result-gain',
          },
          {
            label: 'Amplifier Bandwidth (BW = f_H − f_L)',
            value:
              unlocked && summary.bandwidthHz !== null
                ? formatFrequency(summary.bandwidthHz)
                : '—',
            subValue:
              unlocked && summary.percentErrorBw !== null
                ? `Standard BW = ${formatFrequency(AMP_NOMINAL_BW_HZ)} · Error = ${summary.percentErrorBw.toFixed(2)}%`
                : undefined,
            tone: 'amber',
            testId: 'amp-result-bw',
          },
          {
            label: '−3 dB Cutoff Frequencies (f_L, f_H)',
            value:
              unlocked && summary.lowerCutoffHz !== null && summary.upperCutoffHz !== null
                ? `${formatFrequency(summary.lowerCutoffHz)} – ${formatFrequency(summary.upperCutoffHz)}`
                : '—',
            subValue:
              unlocked && summary.cutoffLevelAv !== null
                ? `−3 dB gain level = ${summary.cutoffLevelAv.toFixed(1)} (${summary.cutoffLevelDb?.toFixed(1)} dB)`
                : undefined,
            tone: 'slate',
            testId: 'amp-result-cutoffs',
          },
        ]}
        discussion={
          unlocked && summary.midbandGainAv !== null ? (
            <p>
              <strong>Result Summary:</strong> Across {summary.distinctFrequencyCount} distinct frequencies, the single-stage CE transistor amplifier achieved a flat midband voltage gain of{' '}
              <strong>A_mid = {summary.midbandGainAv.toFixed(2)} ({summary.midbandGainDb?.toFixed(2)} dB)</strong> with 180° phase inversion. From the −3 dB gain level ({summary.cutoffLevelAv?.toFixed(1)}), the lower and upper cutoff frequencies are{' '}
              <strong>f_L = {summary.lowerCutoffHz !== null ? formatFrequency(summary.lowerCutoffHz) : '—'}</strong> and{' '}
              <strong>f_H = {summary.upperCutoffHz !== null ? formatFrequency(summary.upperCutoffHz) : '—'}</strong>, giving a bandwidth of{' '}
              <strong>BW = {summary.bandwidthHz !== null ? formatFrequency(summary.bandwidthHz) : '—'}</strong>.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={TRANSISTOR_AMP_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions */}
      <GenericVivaSection
        heading={TRANSISTOR_AMP_TEXTS.vivaHeading}
        questions={TRANSISTOR_AMP_VIVA}
      />
    </ExperimentShell>
  );
};
