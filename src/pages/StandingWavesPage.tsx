import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Sparkles,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { StandingWavesSvg } from '../components/StandingWavesSvg';
import { StandingWavesGraphSection } from '../components/StandingWavesGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  SW_GRAVITY,
  SW_HARMONIC_PRESETS,
  SW_LENGTH_PRESETS_CM,
  SW_MASS_PRESETS_KG,
  SW_MAX_FREQ_HZ,
  SW_MAX_LENGTH_CM,
  SW_MIN_FREQ_HZ,
  SW_MIN_LENGTH_CM,
  SW_MIN_READINGS,
  StandingWaveReading,
  buildStandingWaveReading,
  computeStandingWaveSummary,
  evaluateStandingWaveResonance,
  validateStandingWaveReading,
} from '../utils/standingWavesHarmonics';
import {
  STANDING_WAVES_REPORT,
  STANDING_WAVES_TEXTS,
  STANDING_WAVES_VIVA,
} from '../data/content/standing-waves-harmonics';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'standing-waves-harmonics';

interface StandingWavesPageProps {
  onBackHome: () => void;
}

type StoredStandingWaveSettings = {
  lengthCm: number;
  massKg: number;
  harmonicN: number;
  drivingFreqHz: number;
};

const DEFAULT_SETTINGS: StoredStandingWaveSettings = {
  lengthCm: 60.0,
  massKg: 2.0,
  harmonicN: 1,
  drivingFreqHz: 100.0,
};

export const StandingWavesPage: React.FC<StandingWavesPageProps> = ({
  onBackHome,
}) => {
  const initial = useMemo(
    () => loadInitialSettings<StoredStandingWaveSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Frequency driver ALWAYS starts OFF on page load / reload
  const [powerOn, setPowerOn] = useState(false);
  const [lengthCm, setLengthCm] = useState<number>(initial.lengthCm);
  const [massKg, setMassKg] = useState<number>(initial.massKg);
  const [harmonicN, setHarmonicN] = useState<number>(initial.harmonicN);
  const [drivingFreqHz, setDrivingFreqHz] = useState<number>(initial.drivingFreqHz);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<StandingWaveReading>(EXPERIMENT_ID);

  usePersistExperimentSettings<StoredStandingWaveSettings>(EXPERIMENT_ID, {
    lengthCm,
    massKg,
    harmonicN,
    drivingFreqHz,
  });

  const resonance = useMemo(
    () =>
      evaluateStandingWaveResonance({
        lengthCm,
        massKg,
        harmonicN,
        drivingFreqHz,
      }),
    [lengthCm, massKg, harmonicN, drivingFreqHz]
  );

  const validation = useMemo(
    () =>
      validateStandingWaveReading({
        powerOn,
        lengthCm,
        massKg,
        harmonicN,
        resonance,
        existingReadings: readings,
      }),
    [powerOn, lengthCm, massKg, harmonicN, resonance, readings]
  );

  const summary = useMemo(
    () =>
      computeStandingWaveSummary({
        readings,
        currentLengthCm: lengthCm,
        currentMassKg: massKg,
      }),
    [readings, lengthCm, massKg]
  );

  const adjustFreq = (deltaHz: number) => {
    setDrivingFreqHz((prev) =>
      Number(Math.max(SW_MIN_FREQ_HZ, Math.min(SW_MAX_FREQ_HZ, prev + deltaHz)).toFixed(1))
    );
    setStatusMessage(null);
  };

  const handleTuneResonance = () => {
    if (!powerOn) {
      setStatusMessage('Switch ON the frequency driver power before tuning for harmonic resonance.');
      return;
    }
    const target = Math.max(
      SW_MIN_FREQ_HZ,
      Math.min(SW_MAX_FREQ_HZ, resonance.exactHarmonicFreqHz)
    );
    setDrivingFreqHz(target);
    setStatusMessage(
      `Tuned to peak resonance for harmonic n = ${harmonicN}: f = ${target.toFixed(1)} Hz.`
    );
  };

  const handleAddReading = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading yet.');
      return;
    }
    const nextSeq = getNextReadingSeq(readings);
    const entry = buildStandingWaveReading({
      id: `sw-${Date.now()}-${nextSeq}`,
      seq: nextSeq,
      lengthCm,
      massKg,
      harmonicN,
      frequencyHz: drivingFreqHz,
    });
    setReadings((prev) => [...prev, entry]);
    setStatusMessage(
      `Recorded n = ${entry.harmonicN} at L = ${entry.lengthCm.toFixed(1)} cm, M = ${entry.massKg.toFixed(1)} kg: f = ${entry.frequencyHz.toFixed(1)} Hz.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    clearReadings();
    setStatusMessage('Cleared all standing-wave harmonic readings.');
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setLengthCm(60.0);
    setMassKg(2.0);
    setHarmonicN(1);
    setDrivingFreqHz(100.0);
    setStatusMessage(null);
  };

  const calculationSteps = useMemo(() => {
    if (
      !summary.unlocked ||
      !summary.primaryGroup ||
      summary.meanMuKgPerM === null ||
      summary.waveSpeedMs === null
    ) {
      return [];
    }
    const pg = summary.primaryGroup;
    const sample = pg.readings[0];
    return [
      {
        title: `1. Fundamental Frequency f₁ from f vs n Slope (L = ${pg.lengthCm.toFixed(1)} cm, M = ${pg.massKg.toFixed(1)} kg)`,
        expression: `From f_n = n f₁ across ${pg.readings.length} observations: Slope = Δf / Δn`,
        result: `f₁ = ${pg.slopeF1Hz.toFixed(2)} Hz`,
      },
      {
        title: '2. Transverse Wave Speed on the Stretched String',
        expression: `v = 2 L f₁ = 2 × ${(pg.lengthCm / 100).toFixed(3)} m × ${pg.slopeF1Hz.toFixed(2)} Hz`,
        result: `v = ${summary.waveSpeedMs.toFixed(2)} m/s`,
      },
      {
        title: `3. Linear Mass Density μ (Mean across all ${summary.totalCount} readings)`,
        expression: `Using μ_i = (n² T) / (4 L² f_n²); e.g. Row #${sample.seq}: (${sample.harmonicN}² × ${sample.tensionN.toFixed(2)}) / (4 × ${sample.lengthM.toFixed(3)}² × ${sample.frequencyHz.toFixed(1)}²) = ${sample.derivedMuKgPerM.toFixed(5)} kg/m`,
        result: `μ_mean = ${summary.meanMuKgPerM.toFixed(5)} kg/m (${(summary.meanMuKgPerM * 1000).toFixed(3)} g/m)`,
      },
    ];
  }, [summary]);

  const calculationSummary: string[] = useMemo(() => {
    if (
      !summary.unlocked ||
      !summary.primaryGroup ||
      summary.meanMuKgPerM === null ||
      summary.percentErrorMu === null
    ) {
      return [];
    }
    return [
      `Fundamental Frequency f₁ (slope of f vs n) = ${summary.primaryGroup.slopeF1Hz.toFixed(2)} Hz`,
      `Mean Linear Mass Density μ = ${summary.meanMuKgPerM.toFixed(5)} kg/m (${(summary.meanMuKgPerM * 1000).toFixed(3)} g/m)`,
      `Percentage Error in μ = |μ − μ_ref| / μ_ref × 100% = ${summary.percentErrorMu.toFixed(2)}%`,
    ];
  }, [summary]);

  const reportSeries: PrintGraphSeries[] = useMemo(() => {
    const pts = summary.evaluatedReadings.map((r) => ({
      x: r.harmonicN,
      y: r.frequencyHz,
    }));
    const s: PrintGraphSeries[] = [
      {
        name: 'Measured (n, f_n)',
        color: '#b45309',
        points: pts,
        kind: 'scatter',
      },
    ];
    if (summary.primaryGroup && pts.length >= 2) {
      const maxN = Math.max(...pts.map((p) => p.x));
      s.push({
        name: `Slope f₁ = ${summary.primaryGroup.slopeF1Hz.toFixed(2)} Hz`,
        color: '#047857',
        points: [
          { x: 0, y: Math.max(0, summary.primaryGroup.interceptHz) },
          { x: maxN, y: summary.primaryGroup.slopeF1Hz * maxN + summary.primaryGroup.interceptHz },
        ],
        kind: 'line',
      });
    }
    return s;
  }, [summary]);

  const reportColumns = ['#', 'L (cm)', 'M (kg)', 'T (N)', 'Harmonic n', 'f_n (Hz)', 'f_n / n (Hz)', 'μ_i (kg/m)'];
  const reportRows = summary.evaluatedReadings.map((r, i) => [
    String(i + 1),
    r.lengthCm.toFixed(1),
    r.massKg.toFixed(1),
    r.tensionN.toFixed(2),
    String(r.harmonicN),
    r.frequencyHz.toFixed(1),
    r.derivedF1Hz.toFixed(2),
    r.derivedMuKgPerM.toFixed(5),
  ]);

  const reportResultRows =
    summary.unlocked &&
    summary.primaryGroup &&
    summary.meanMuKgPerM !== null &&
    summary.percentErrorMu !== null &&
    summary.waveSpeedMs !== null
      ? [
          {
            label: `Fundamental Frequency f₁ (L=${summary.primaryGroup.lengthCm.toFixed(1)} cm, M=${summary.primaryGroup.massKg.toFixed(1)} kg)`,
            value: `${summary.primaryGroup.slopeF1Hz.toFixed(2)} Hz (Ref: ${summary.primaryGroup.referenceF1Hz.toFixed(2)} Hz, Error: ${summary.primaryGroup.percentErrorF1.toFixed(2)}%)`,
          },
          {
            label: 'Linear Mass Density μ (Mean)',
            value: `${summary.meanMuKgPerM.toFixed(5)} kg/m (${(summary.meanMuKgPerM * 1000).toFixed(3)} g/m)`,
          },
          {
            label: 'Reference Linear Mass Density μ_ref',
            value: `${summary.referenceMuKgPerM.toFixed(5)} kg/m`,
          },
          {
            label: 'Percentage Error |μ − μ_ref| / μ_ref × 100%',
            value: `${summary.percentErrorMu.toFixed(2)}%`,
          },
          {
            label: 'Transverse Wave Speed v = 2 L f₁',
            value: `${summary.waveSpeedMs.toFixed(2)} m/s`,
          },
        ]
      : [{ label: 'Status', value: summary.lockReason ?? 'Take at least 3 distinct readings.' }];

  const progressText = `${summary.totalCount} ${summary.totalCount === 1 ? 'reading' : 'readings'} (min ${SW_MIN_READINGS})`;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={STANDING_WAVES_TEXTS.title}
      subtitle={STANDING_WAVES_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={STANDING_WAVES_TEXTS.formulaBanner}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 space-y-1"
          data-testid="sw-objective"
        >
          <p>
            <span className="font-semibold text-amber-400">Objective: </span>
            {STANDING_WAVES_TEXTS.objective}
          </p>
          <p className="text-xs font-mono text-sky-300">{STANDING_WAVES_TEXTS.formulaBanner}</p>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={showReport}
          onClose={() => setShowReport(false)}
          experimentId={EXPERIMENT_ID}
          title={STANDING_WAVES_TEXTS.title}
          subtitle={STANDING_WAVES_TEXTS.subtitle}
          tableHeading={STANDING_WAVES_TEXTS.tableHeading}
          content={STANDING_WAVES_REPORT}
          columns={reportColumns}
          rows={reportRows}
          graph={{
            title: 'Harmonic Graph: Resonant Frequency f (Hz) vs Harmonic Number n',
            xLabel: 'Harmonic Number n',
            yLabel: 'Frequency f (Hz)',
            series: reportSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultRows}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className={powerOn ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
              {powerOn ? 'DRIVER ON' : 'DRIVER OFF'}
            </span>
            <span className="text-sky-300">
              n={harmonicN} · f={drivingFreqHz.toFixed(1)}Hz
            </span>
            <span className="text-slate-300" data-testid="sw-mobile-progress">
              {summary.totalCount} / {SW_MIN_READINGS}+
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPowerOn((v) => !v)}
              className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                powerOn
                  ? 'border-emerald-500/60 bg-emerald-950/70 text-emerald-300'
                  : 'border-rose-500/60 bg-rose-950/70 text-rose-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {powerOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              className={`flex-1 min-h-[40px] px-3 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {!powerOn
                ? 'Switch Driver ON First'
                : resonance.isResonant
                ? `Record n=${harmonicN}`
                : 'Tune Resonance'}
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <StandingWavesSvg
          powerOn={powerOn}
          lengthCm={lengthCm}
          massKg={massKg}
          harmonicN={harmonicN}
          drivingFreqHz={drivingFreqHz}
          resonance={resonance}
        />
      </section>

      {/* Interactive Controls */}
      <section id="controls" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-100">
              Interactive Sonometer &amp; Harmonic Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-medium text-slate-300 hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Setup
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Row 1: Driver Power + Hanging Mass M */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-mono text-slate-400">
                1. Variable-Frequency Driver Power
              </span>
              <button
                type="button"
                onClick={() => setPowerOn((v) => !v)}
                data-testid="sw-power-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  powerOn
                    ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-300'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-500/50'
                }`}
              >
                <Power className="w-4 h-4" />
                {powerOn ? 'Frequency Driver: ON' : 'Frequency Driver: OFF (Switch ON)'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">2. Hanging Mass M (Tension T = M g)</span>
                <span className="text-amber-300 font-semibold">
                  T = {(massKg * SW_GRAVITY).toFixed(2)} N
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {SW_MASS_PRESETS_KG.map((m) => {
                  const active = Math.abs(massKg - m) < 0.01;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMassKg(m);
                        setStatusMessage(null);
                      }}
                      data-testid={`sw-mass-${m}`}
                      className={`min-h-[42px] px-2 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {m.toFixed(1)} kg
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Non-hiding notice if M or L differs from previously recorded rows */}
          {summary.setupChangedAfterReadings && (
            <div
              data-testid="sw-setup-changed-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>String setup (L or M) changed after readings:</strong> All {summary.totalCount}{' '}
                existing readings remain visible in the table and still contribute to mean linear
                mass density μ. Varying L at fixed M also lets you verify the{' '}
                <span className="font-mono">f vs 1/L</span> graph.
              </span>
            </div>
          )}

          {/* Row 2: Vibrating Length L */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <label htmlFor="sw-length-slider" className="text-slate-400">
                3. Vibrating String Length L Between Movable Bridges (cm)
              </label>
              <span className="text-sky-300 font-semibold">
                L = {lengthCm.toFixed(1)} cm ({(lengthCm / 100).toFixed(3)} m) · 1/L = {(100 / lengthCm).toFixed(2)} m⁻¹
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SW_LENGTH_PRESETS_CM.map((len) => {
                const active = Math.abs(lengthCm - len) < 0.05;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() => {
                      setLengthCm(len);
                      setStatusMessage(null);
                    }}
                    data-testid={`sw-length-${len}`}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {len} cm
                  </button>
                );
              })}
            </div>
            <input
              id="sw-length-slider"
              type="range"
              min={SW_MIN_LENGTH_CM}
              max={SW_MAX_LENGTH_CM}
              step={0.5}
              value={lengthCm}
              onChange={(e) => {
                setLengthCm(Number(e.target.value));
                setStatusMessage(null);
              }}
              data-testid="sw-length-slider"
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Row 3: Target Harmonic n (updates plucking antinode) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-400">
                4. Select Harmonic Mode n (Plucking Antinode at L / 2n)
              </span>
              <span className="text-emerald-300">
                Pluck point: {resonance.pluckPointCm.toFixed(1)} cm from Bridge A
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {SW_HARMONIC_PRESETS.map((n) => {
                const active = harmonicN === n;
                const recordedHere = readings.some(
                  (r) =>
                    r.harmonicN === n &&
                    Math.abs(r.lengthCm - lengthCm) < 0.05 &&
                    Math.abs(r.massKg - massKg) < 0.01
                );
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setHarmonicN(n);
                      setStatusMessage(null);
                    }}
                    data-testid={`sw-harmonic-${n}`}
                    className={`min-h-[42px] px-2 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : recordedHere
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    n = {n}
                    {recordedHere ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Driving Frequency Sweep */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <label htmlFor="sw-freq-slider" className="text-slate-400">
                5. Driving Frequency f (Hz) — Sweep to Peak Resonance for n = {harmonicN}
              </label>
              <span className="text-amber-300 font-semibold">
                f = {drivingFreqHz.toFixed(1)} Hz ·{' '}
                {powerOn
                  ? resonance.isResonant
                    ? 'Resonance Locked (100%)'
                    : `Amplitude ${Math.round(resonance.amplitudeFactor * 100)}%`
                  : 'Driver OFF'}
              </span>
            </div>
            <input
              id="sw-freq-slider"
              type="range"
              min={SW_MIN_FREQ_HZ}
              max={SW_MAX_FREQ_HZ}
              step={0.5}
              value={drivingFreqHz}
              onChange={(e) => {
                setDrivingFreqHz(Number(e.target.value));
                setStatusMessage(null);
              }}
              data-testid="sw-freq-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => adjustFreq(-5)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                −5 Hz
              </button>
              <button
                type="button"
                onClick={() => adjustFreq(-0.5)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                −0.5 Hz
              </button>
              <button
                type="button"
                onClick={() => adjustFreq(0.5)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                +0.5 Hz
              </button>
              <button
                type="button"
                onClick={() => adjustFreq(5)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                +5 Hz
              </button>
              <button
                type="button"
                onClick={handleTuneResonance}
                data-testid="sw-tune-resonance"
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-500/15 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Tune to Harmonic Resonance
              </button>
            </div>
          </div>

          {/* Record Reading Action + Reason Notice */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              {statusMessage ? (
                <span className="inline-flex items-center gap-1.5 text-amber-200" data-testid="sw-status-msg">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  {statusMessage}
                </span>
              ) : validation.reason ? (
                <span className="text-slate-400" data-testid="sw-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300">
                  Peak resonance reached for n = {harmonicN} at f = {drivingFreqHz.toFixed(1)} Hz. Ready to record.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sw-add-reading"
              className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors shrink-0 ${
                validation.canRecord
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
              }`}
            >
              <Plus className="w-4 h-4" />
              Record Reading
            </button>
          </div>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-100">
              Observation Table — Standing Waves &amp; Harmonics
            </h2>
            <span
              data-testid="sw-readings-progress"
              className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700"
            >
              {progressText}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearAll} />}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="sw-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">L (cm)</th>
                <th className="py-2.5 px-3">1/L (m⁻¹)</th>
                <th className="py-2.5 px-3">M (kg)</th>
                <th className="py-2.5 px-3">T (N)</th>
                <th className="py-2.5 px-3">n</th>
                <th className="py-2.5 px-3">f_n (Hz)</th>
                <th className="py-2.5 px-3">f_n / n (Hz)</th>
                <th className="py-2.5 px-3">μ_i (kg/m)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No resonance readings recorded yet. Switch ON the frequency driver, tune to a harmonic peak, and click Record Reading.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3 text-sky-300">{row.lengthCm.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.invLengthPerM.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-amber-200">{row.massKg.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.tensionN.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-100 font-semibold">{row.harmonicN}</td>
                    <td className="py-2.5 px-3 text-emerald-300 font-semibold">{row.frequencyHz.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{row.derivedF1Hz.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{row.derivedMuKgPerM.toFixed(5)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(row.id)}
                        aria-label={`Delete reading ${row.seq}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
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

      {/* Live Graph */}
      <StandingWavesGraphSection summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={STANDING_WAVES_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={
          summary.lockReason ??
          `Record at least ${SW_MIN_READINGS} distinct harmonic resonance readings to unlock calculations.`
        }
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalCount}
        minReadings={SW_MIN_READINGS}
        locked={!summary.unlocked}
        lockReason={summary.lockReason ?? undefined}
        requirementLabel="distinct harmonic resonance readings"
        items={[
          {
            label: 'Fundamental Frequency f₁',
            value:
              summary.unlocked && summary.primaryGroup
                ? `${summary.primaryGroup.slopeF1Hz.toFixed(2)} Hz`
                : '—',
            subValue:
              summary.unlocked && summary.primaryGroup
                ? `Ref (L=${summary.primaryGroup.lengthCm.toFixed(0)}cm, M=${summary.primaryGroup.massKg.toFixed(1)}kg): ${summary.primaryGroup.referenceF1Hz.toFixed(2)} Hz · |f₁ − ref|/ref = ${summary.primaryGroup.percentErrorF1.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'sw-result-f1',
          },
          {
            label: 'Linear Mass Density μ',
            value:
              summary.unlocked && summary.meanMuKgPerM !== null
                ? `${summary.meanMuKgPerM.toFixed(5)} kg/m`
                : '—',
            subValue:
              summary.unlocked && summary.percentErrorMu !== null
                ? `Ref: ${summary.referenceMuKgPerM.toFixed(5)} kg/m · |μ − μ_ref|/μ_ref = ${summary.percentErrorMu.toFixed(2)}%`
                : undefined,
            tone: 'sky',
            testId: 'sw-result-mu',
          },
          {
            label: 'Recorded Observations',
            value: `${summary.totalCount}`,
            subValue:
              summary.unlocked && summary.waveSpeedMs !== null
                ? `v = ${summary.waveSpeedMs.toFixed(1)} m/s · min ${SW_MIN_READINGS}`
                : `min ${SW_MIN_READINGS} required`,
            tone: 'amber',
            alwaysShowValue: true,
            testId: 'sw-result-count',
          },
        ]}
        discussion={
          summary.unlocked &&
          summary.primaryGroup &&
          summary.meanMuKgPerM !== null &&
          summary.percentErrorMu !== null &&
          summary.waveSpeedMs !== null ? (
            <p>
              <strong>Result Summary:</strong> Plotting resonant frequency f against harmonic
              number n confirms the straight-line relation f_n = n f₁ through the origin, yielding
              fundamental frequency{' '}
              <strong>f₁ = {summary.primaryGroup.slopeF1Hz.toFixed(2)} Hz</strong> (error{' '}
              {summary.primaryGroup.percentErrorF1.toFixed(2)}% vs theoretical{' '}
              {summary.primaryGroup.referenceF1Hz.toFixed(2)} Hz) and transverse wave speed{' '}
              <strong>v = {summary.waveSpeedMs.toFixed(2)} m/s</strong>. Across all{' '}
              {summary.totalCount} observations, the string&apos;s linear mass density is{' '}
              <strong>
                μ = {summary.meanMuKgPerM.toFixed(5)} kg/m ({(summary.meanMuKgPerM * 1000).toFixed(3)}{' '}
                g/m)
              </strong>{' '}
              with percentage error |μ − μ_ref| / μ_ref × 100% ={' '}
              <strong>{summary.percentErrorMu.toFixed(2)}%</strong>.
            </p>
          ) : undefined
        }
      />

      <PrecautionsSection items={STANDING_WAVES_TEXTS.precautions} />
      <GenericVivaSection
        heading={STANDING_WAVES_TEXTS.vivaHeading}
        questions={STANDING_WAVES_VIVA}
      />
    </ExperimentShell>
  );
};
