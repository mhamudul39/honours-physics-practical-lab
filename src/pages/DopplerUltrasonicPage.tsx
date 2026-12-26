import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { DopplerApparatusSvg } from '../components/DopplerApparatusSvg';
import { DopplerGraphSection } from '../components/DopplerGraphSection';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { PrintGraphSeries } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  DOPPLER_REPORT,
  DOPPLER_TEXTS,
  DOPPLER_VIVA,
} from '../data/content/doppler-effect-ultrasonic';
import {
  DOPPLER_DEFAULT_F0_HZ,
  DOPPLER_DEFAULT_SPEED_MS,
  DOPPLER_MAX_F0_HZ,
  DOPPLER_MAX_SPEED_MS,
  DOPPLER_MIN_F0_HZ,
  DOPPLER_MIN_SPEED_MS,
  DOPPLER_SPEED_PRESETS_MS,
  DOPPLER_TRACK_TIMING_DIST_M,
  DOPPLER_TRUE_SOUND_SPEED_MS,
  DopplerDirection,
  DopplerReading,
  computeDopplerLiveMeasurement,
  computeDopplerSummary,
  validateDopplerReading,
} from '../utils/dopplerUltrasonic';

interface DopplerUltrasonicPageProps {
  onBackHome: () => void;
}

export const DopplerUltrasonicPage: React.FC<DopplerUltrasonicPageProps> = ({
  onBackHome,
}) => {
  // Transmitter & frequency counter ALWAYS start power OFF (including after page reload)
  const [powerOn, setPowerOn] = useState(false);
  const [direction, setDirection] = useState<DopplerDirection>('approaching');
  const [cartSpeedMs, setCartSpeedMs] = useState<number>(DOPPLER_DEFAULT_SPEED_MS);
  const [f0Input, setF0Input] = useState<string>(String(DOPPLER_DEFAULT_F0_HZ));
  const [isRunning, setIsRunning] = useState(false);
  const [runCompleted, setRunCompleted] = useState(false);
  const [cartProgress, setCartProgress] = useState<number>(0); // 0 = left start, 1 = right near Rx
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const rafRef = useRef<number | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<DopplerReading>('doppler-effect-ultrasonic');

  const parsedF0 = useMemo(() => {
    const val = Number.parseFloat(f0Input);
    if (!Number.isFinite(val) || val < DOPPLER_MIN_F0_HZ || val > DOPPLER_MAX_F0_HZ) {
      return null;
    }
    return Math.round(val);
  }, [f0Input]);

  const effectiveF0 = parsedF0 ?? DOPPLER_DEFAULT_F0_HZ;

  const stopAnimation = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopAnimation();
  }, []);

  const live = useMemo(
    () =>
      computeDopplerLiveMeasurement({
        f0Hz: effectiveF0,
        cartSpeedMs,
        direction,
        cartActive: powerOn && (isRunning || runCompleted),
      }),
    [effectiveF0, cartSpeedMs, direction, powerOn, isRunning, runCompleted]
  );

  const validation = useMemo(
    () =>
      validateDopplerReading({
        powerOn,
        runCompleted,
        isRunning,
        f0Hz: parsedF0,
        cartSpeedMs,
        direction,
        existing: readings,
      }),
    [powerOn, runCompleted, isRunning, parsedF0, cartSpeedMs, direction, readings]
  );

  const summary = useMemo(
    () => computeDopplerSummary(readings, parsedF0),
    [readings, parsedF0]
  );

  const handleTogglePower = () => {
    stopAnimation();
    setPowerOn((prev) => {
      const next = !prev;
      if (!next) {
        setIsRunning(false);
        setRunCompleted(false);
        setCartProgress(direction === 'approaching' ? 0 : 1);
      }
      return next;
    });
    setStatusMessage(null);
  };

  const handleSelectDirection = (nextDir: DopplerDirection) => {
    stopAnimation();
    setDirection(nextDir);
    setIsRunning(false);
    setRunCompleted(false);
    setCartProgress(nextDir === 'approaching' ? 0 : 1);
    setStatusMessage(null);
  };

  const handleSpeedChange = (nextSpeed: number) => {
    stopAnimation();
    const clamped = Math.max(
      DOPPLER_MIN_SPEED_MS,
      Math.min(DOPPLER_MAX_SPEED_MS, Math.round(nextSpeed * 20) / 20)
    );
    setCartSpeedMs(clamped);
    setIsRunning(false);
    setRunCompleted(false);
    setCartProgress(direction === 'approaching' ? 0 : 1);
    setStatusMessage(null);
  };

  const handleRunCart = () => {
    if (!powerOn) {
      setStatusMessage('Switch ON the ultrasonic transmitter and frequency counter power first.');
      return;
    }
    if (parsedF0 === null) {
      setStatusMessage(
        `Enter a valid source frequency f₀ between ${DOPPLER_MIN_F0_HZ} Hz and ${DOPPLER_MAX_F0_HZ} Hz.`
      );
      return;
    }
    if (cartSpeedMs <= 0) {
      setStatusMessage('Set a non-zero cart speed v_s (greater than 0 m/s) before starting a run.');
      return;
    }

    stopAnimation();
    setIsRunning(true);
    setRunCompleted(false);
    setStatusMessage(null);

    const startProg = direction === 'approaching' ? 0 : 1;
    const endProg = direction === 'approaching' ? 1 : 0;
    setCartProgress(startProg);

    // Bounded smooth visual glide (~650 ms) that automatically finishes and locks the measurement
    const durationMs = 650;
    const t0 = performance.now();

    const step = (now: number) => {
      const frac = Math.min(1, (now - t0) / durationMs);
      setCartProgress(startProg + (endProg - startProg) * frac);
      if (frac < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setIsRunning(false);
        setRunCompleted(true);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handleAddReading = () => {
    if (!validation.canRecord) {
      setStatusMessage(validation.reason ?? 'Cannot record reading with current setup.');
      return;
    }
    const newRow: DopplerReading = {
      id: `du-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      direction,
      f0Hz: effectiveF0,
      cartSpeedMs,
      travelTimeSec: live.travelTimeSec ?? Number((DOPPLER_TRACK_TIMING_DIST_M / cartSpeedMs).toFixed(3)),
      observedFreqHz: live.observedFreqHz,
    };
    setReadings((prev) => [...prev, newRow]);
    setStatusMessage(
      `Recorded #${readings.length + 1}: ${direction === 'approaching' ? 'Approaching' : 'Receding'} at v_s = ${cartSpeedMs.toFixed(2)} m/s → f' = ${live.observedFreqHz.toFixed(1)} Hz (Δf = ${live.deltaFreqHz >= 0 ? '+' : ''}${live.deltaFreqHz.toFixed(1)} Hz).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleResetSetup = () => {
    stopAnimation();
    setPowerOn(false);
    setDirection('approaching');
    setCartSpeedMs(DOPPLER_DEFAULT_SPEED_MS);
    setF0Input(String(DOPPLER_DEFAULT_F0_HZ));
    setIsRunning(false);
    setRunCompleted(false);
    setCartProgress(0);
    setStatusMessage(null);
  };

  // Step-by-step calculation derived strictly from the student's recorded readings
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (summary.evaluatedReadings.length === 0) return [];
    const steps: CalculationStep[] = [];

    const sampleApp = summary.evaluatedReadings.find((r) => r.direction === 'approaching');
    const sampleRec = summary.evaluatedReadings.find((r) => r.direction === 'receding');
    const first = sampleApp ?? summary.evaluatedReadings[0];

    steps.push({
      title: `1. Single-Reading Speed of Sound (Row #${first.seq}, ${first.direction === 'approaching' ? 'Approaching' : 'Receding'})`,
      expression:
        first.direction === 'approaching'
          ? `v = v_s · f' / (f' − f₀) = ${first.cartSpeedMs.toFixed(2)} × ${first.observedFreqHz.toFixed(1)} / (${first.observedFreqHz.toFixed(1)} − ${first.f0Hz.toFixed(0)})`
          : `v = v_s · f' / (f₀ − f') = ${first.cartSpeedMs.toFixed(2)} × ${first.observedFreqHz.toFixed(1)} / (${first.f0Hz.toFixed(0)} − ${first.observedFreqHz.toFixed(1)})`,
      result: `v = ${first.singleSpeedSoundMs.toFixed(1)} m/s`,
    });

    if (sampleApp && sampleRec) {
      steps.push({
        title: `2. Receding Check (Row #${sampleRec.seq}, v_s = ${sampleRec.cartSpeedMs.toFixed(2)} m/s)`,
        expression: `v = v_s · f' / (f₀ − f') = ${sampleRec.cartSpeedMs.toFixed(2)} × ${sampleRec.observedFreqHz.toFixed(1)} / (${sampleRec.f0Hz.toFixed(0)} − ${sampleRec.observedFreqHz.toFixed(1)})`,
        result: `v = ${sampleRec.singleSpeedSoundMs.toFixed(1)} m/s`,
      });
    }

    if (summary.meanSoundSpeedMs !== null && summary.evaluatedReadings.length >= 2) {
      const vals = summary.evaluatedReadings.map((r) => r.singleSpeedSoundMs.toFixed(1));
      steps.push({
        title: `3. Mean Single-Reading Speed across ${summary.evaluatedReadings.length} Observations`,
        expression: `v̄ = (${vals.join(' + ')}) / ${summary.evaluatedReadings.length}`,
        result: `v̄ = ${summary.meanSoundSpeedMs.toFixed(1)} m/s`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.combinedSlopeUsPerMs !== null &&
      summary.slopeSoundSpeedMs !== null
    ) {
      const avgF0 =
        summary.evaluatedReadings.reduce((s, r) => s + r.f0Hz, 0) /
        summary.evaluatedReadings.length;
      steps.push({
        title: "4. Linearized 1/f' vs v_s Straight-Line Slope Determination",
        expression: `|slope| = ${summary.combinedSlopeUsPerMs.toFixed(5)} × 10⁻⁶ s/(m/s)  ⇒  v = 1 / (f₀ · |slope|) = 10⁶ / (${avgF0.toFixed(0)} × ${summary.combinedSlopeUsPerMs.toFixed(5)})`,
        result: `v = ${summary.slopeSoundSpeedMs.toFixed(1)} m/s`,
      });
    }

    if (
      summary.isUnlocked &&
      summary.finalSoundSpeedMs !== null &&
      summary.percentError !== null
    ) {
      steps.push({
        title: '5. Percentage Error vs Room-Temperature Standard (20 °C)',
        expression: `% Error = |${summary.finalSoundSpeedMs.toFixed(1)} − ${DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)}| / ${DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)} × 100%`,
        result: `${summary.percentError.toFixed(2)}%`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo(() => {
    if (!summary.isUnlocked || summary.finalSoundSpeedMs === null || summary.percentError === null) {
      return [];
    }
    const lines = [
      `Measured Speed of Sound in Air (from 1/f' vs v_s slope): v = ${summary.finalSoundSpeedMs.toFixed(1)} m/s`,
      `Room-Temperature Standard (20 °C): ${DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)} m/s · Percentage Error: ${summary.percentError.toFixed(2)}%`,
    ];
    if (summary.approachingFit) {
      lines.push(
        `Approaching 1/f' slope = ${summary.approachingFit.slopeUsPerMs.toFixed(5)} µs/(m/s) ⇒ v = ${summary.approachingFit.speedOfSoundMs.toFixed(1)} m/s`
      );
    }
    if (summary.recedingFit) {
      lines.push(
        `Receding 1/f' slope = +${summary.recedingFit.slopeUsPerMs.toFixed(5)} µs/(m/s) ⇒ v = ${summary.recedingFit.speedOfSoundMs.toFixed(1)} m/s`
      );
    }
    return lines;
  }, [summary]);

  // Direct PDF Report Data
  const pdfGraphSeries: PrintGraphSeries[] = useMemo(() => {
    const series: PrintGraphSeries[] = [];
    const appPts = summary.evaluatedReadings
      .filter((r) => r.direction === 'approaching')
      .map((r) => ({ x: r.cartSpeedMs, y: Number(r.invFreqUs.toFixed(4)) }));
    const recPts = summary.evaluatedReadings
      .filter((r) => r.direction === 'receding')
      .map((r) => ({ x: r.cartSpeedMs, y: Number(r.invFreqUs.toFixed(4)) }));
    if (appPts.length > 0) {
      series.push({ name: 'Approaching (1/f\')', color: '#059669', points: appPts, kind: 'scatter' });
    }
    if (recPts.length > 0) {
      series.push({ name: 'Receding (1/f\')', color: '#0284c7', points: recPts, kind: 'scatter' });
    }
    return series;
  }, [summary.evaluatedReadings]);

  const pdfColumns: string[] = [
    '#',
    'Direction',
    'f₀ (Hz)',
    'v_s (m/s)',
    't (s)',
    "f' (Hz)",
    'Δf (Hz)',
    "1/f' (µs)",
    'v (m/s)',
  ];

  const pdfRows = summary.evaluatedReadings.map((r) => [
    String(r.seq),
    r.direction === 'approaching' ? 'Approaching' : 'Receding',
    r.f0Hz.toFixed(0),
    r.cartSpeedMs.toFixed(2),
    r.travelTimeSec.toFixed(3),
    r.observedFreqHz.toFixed(1),
    `${r.deltaFreqHz >= 0 ? '+' : ''}${r.deltaFreqHz.toFixed(1)}`,
    r.invFreqUs.toFixed(3),
    r.singleSpeedSoundMs.toFixed(1),
  ]);

  const pdfResultItems =
    summary.isUnlocked && summary.finalSoundSpeedMs !== null && summary.percentError !== null
      ? [
          {
            label: 'Speed of Sound in Air (v)',
            value: `${summary.finalSoundSpeedMs.toFixed(1)} m/s`,
          },
          {
            label: 'Room-Temp Reference (20 °C)',
            value: `${DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)} m/s (${summary.percentError.toFixed(2)}% error)`,
          },
        ]
      : [
          {
            label: 'Result Status',
            value:
              summary.unlockReason ??
              'Incomplete — record at least 3 distinct cart-speed readings.',
          },
        ];

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-xs font-mono">
        <span className={powerOn ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
          {!powerOn ? 'POWER OFF' : isRunning ? 'RUNNING...' : runCompleted ? 'LOCKED' : 'READY'}
        </span>
        <span className="text-sky-300">
          {powerOn ? `f'=${live.observedFreqHz.toFixed(1)}Hz` : `v_s=${cartSpeedMs.toFixed(2)}m/s`}
        </span>
        <span className="text-slate-300" data-testid="du-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`inline-flex items-center justify-center gap-1 px-2.5 min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
            powerOn
              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/50 bg-rose-500/10 text-rose-200'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={handleRunCart}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
            powerOn && cartSpeedMs > 0 && !isRunning
              ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
              : 'border-slate-700 bg-slate-800 text-slate-400'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          {isRunning ? 'Running...' : 'Run Cart'}
        </button>
        <button
          type="button"
          onClick={handleAddReading}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer ${
            validation.canRecord
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          <Plus className="w-4 h-4" />
          Record
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="doppler-effect-ultrasonic"
      title={DOPPLER_TEXTS.title}
      subtitle={DOPPLER_TEXTS.subtitle}
      footerFormula={DOPPLER_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827]/90 px-4 py-3 text-sm text-slate-200 space-y-1"
          data-testid="du-objective"
        >
          <div>
            <span className="font-semibold text-amber-400">Objective: </span>
            {DOPPLER_TEXTS.objective}
          </div>
          <div className="text-xs font-mono text-sky-300">{DOPPLER_TEXTS.formulaBanner}</div>
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId="doppler-effect-ultrasonic"
          title={DOPPLER_TEXTS.title}
          subtitle={DOPPLER_TEXTS.subtitle}
          content={DOPPLER_REPORT}
          tableHeading={DOPPLER_TEXTS.tableHeading}
          columns={pdfColumns}
          rows={pdfRows}
          graph={{
            title: "Linearized Doppler Graph: 1/f' (µs) versus Cart Speed v_s (m/s)",
            xLabel: 'Cart Speed v_s (m/s)',
            yLabel: "Reciprocal Frequency 1/f' (µs)",
            series: pdfGraphSeries,
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={pdfResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram (full width on phone, readout below, sticky while entering data) */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <DopplerApparatusSvg
          powerOn={powerOn}
          direction={direction}
          cartProgress={cartProgress}
          isRunning={isRunning}
          runCompleted={runCompleted}
          live={live}
        />
      </section>

      {/* Interactive Ultrasonic Track & Speed Controls */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Interactive Ultrasonic Transmitter &amp; Track Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetSetup}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900/70 text-xs text-slate-300 hover:text-white hover:border-slate-500 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Setup
          </button>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-5">
          {/* Row 1: Power Switch, Motion Direction, Editable Known Constant f0 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">
                1. Transmitter &amp; Counter Power
              </div>
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="du-power-toggle"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  powerOn
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-rose-500/50 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
                }`}
              >
                <Power className="w-4 h-4" />
                {powerOn ? 'Transmitter & Counter ON' : 'Power OFF — Click to Switch ON'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">
                2. Cart Motion Direction
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectDirection('approaching')}
                  data-testid="du-dir-approaching"
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    direction === 'approaching'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  Approaching
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDirection('receding')}
                  data-testid="du-dir-receding"
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    direction === 'receding'
                      ? 'border-sky-400 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Receding
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="du-f0-input" className="block text-xs font-mono text-slate-400">
                3. Source Frequency f₀ (Hz)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="du-f0-input"
                  type="number"
                  step="1000"
                  min={DOPPLER_MIN_F0_HZ}
                  max={DOPPLER_MAX_F0_HZ}
                  value={f0Input}
                  onChange={(e) => {
                    stopAnimation();
                    setF0Input(e.target.value);
                    setIsRunning(false);
                    setRunCompleted(false);
                    setStatusMessage(null);
                  }}
                  data-testid="du-f0-input"
                  className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                />
                <span className="text-xs font-mono text-slate-400 shrink-0">Hz</span>
              </div>
            </div>
          </div>

          {/* Non-hiding warning when known constant f0 changes after readings exist */}
          {summary.f0MismatchCount > 0 && (
            <div
              data-testid="du-constant-warning"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Source frequency constant f₀ ({f0Input} Hz) differs from {summary.f0MismatchCount}{' '}
                  recorded reading{summary.f0MismatchCount === 1 ? '' : 's'}. All recorded readings remain
                  visible below with their original f₀ values.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setF0Input(String(DOPPLER_DEFAULT_F0_HZ));
                  setRunCompleted(false);
                }}
                data-testid="du-restore-f0"
                className="px-2.5 py-1 rounded-md border border-amber-400/50 bg-amber-500/20 text-amber-100 font-mono hover:bg-amber-500/30 cursor-pointer shrink-0"
              >
                Restore {DOPPLER_DEFAULT_F0_HZ} Hz
              </button>
            </div>
          )}

          {/* Row 2: Cart Speed v_s Control */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="du-speed-slider" className="text-xs font-mono text-slate-400">
                4. Motorized Cart Speed v_s (0.00 – {DOPPLER_MAX_SPEED_MS.toFixed(2)} m/s)
              </label>
              <span className="text-xs font-mono text-amber-300 font-semibold">
                v_s = {cartSpeedMs.toFixed(2)} m/s
              </span>
            </div>

            <input
              id="du-speed-slider"
              type="range"
              min={DOPPLER_MIN_SPEED_MS}
              max={DOPPLER_MAX_SPEED_MS}
              step={0.05}
              value={cartSpeedMs}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
              data-testid="du-speed-slider"
              className="w-full accent-amber-400 cursor-pointer"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSpeedChange(0)}
                data-testid="du-speed-preset-0"
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                  cartSpeedMs === 0
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                0.00 m/s (Rest)
              </button>
              {DOPPLER_SPEED_PRESETS_MS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => handleSpeedChange(spd)}
                  data-testid={`du-speed-preset-${spd.toFixed(2)}`}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono cursor-pointer ${
                    Math.abs(cartSpeedMs - spd) < 0.01
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
                      : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {spd.toFixed(2)} m/s
                </button>
              ))}
            </div>
          </div>

          {/* Action Row: Run Cart Measurement + Record Reading + Clear Gate Reason */}
          <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              {statusMessage ? (
                <span className="inline-flex items-center gap-1.5 text-amber-200" data-testid="du-status-msg">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  {statusMessage}
                </span>
              ) : validation.reason ? (
                <span className="text-slate-400" data-testid="du-gate-reason">
                  {validation.reason}
                </span>
              ) : (
                <span className="text-emerald-300">
                  Run complete: f&apos; = {live.observedFreqHz.toFixed(1)} Hz (Δf ={' '}
                  {live.deltaFreqHz >= 0 ? '+' : ''}
                  {live.deltaFreqHz.toFixed(1)} Hz) at v_s = {cartSpeedMs.toFixed(2)} m/s. Ready to record.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRunCart}
                data-testid="du-run-cart"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border text-sm font-semibold cursor-pointer transition-colors ${
                  powerOn && cartSpeedMs > 0 && !isRunning
                    ? 'border-sky-400/70 bg-sky-500/20 text-sky-100 hover:bg-sky-500/30'
                    : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Play className="w-4 h-4" />
                {isRunning ? 'Cart Running...' : 'Run Cart Measurement'}
              </button>

              <button
                type="button"
                onClick={handleAddReading}
                data-testid="du-add-reading"
                className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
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
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">{DOPPLER_TEXTS.tableHeading}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="du-readings-progress"
              className={`px-3 py-1 rounded-lg border text-xs font-mono ${
                summary.isUnlocked
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired})
            </span>

            <LocalSaveNote />

            <ConfirmClearButton
              count={readings.length}
              onConfirmClear={() => {
                clearReadings();
                setStatusMessage('Cleared all recorded readings.');
              }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="du-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Direction</th>
                <th className="py-2.5 px-3">f₀ (Hz)</th>
                <th className="py-2.5 px-3">v_s (m/s)</th>
                <th className="py-2.5 px-3">t (s)</th>
                <th className="py-2.5 px-3">f&apos; (Hz)</th>
                <th className="py-2.5 px-3">Δf (Hz)</th>
                <th className="py-2.5 px-3">1/f&apos; (µs)</th>
                <th className="py-2.5 px-3">v (m/s)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {summary.evaluatedReadings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-6 px-4 text-center text-xs font-mono text-slate-400">
                    No readings recorded yet. Switch ON power, choose direction &amp; speed v_s, run the cart, and click Record Reading.
                  </td>
                </tr>
              ) : (
                summary.evaluatedReadings.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-slate-800/70 hover:bg-slate-900/40 font-mono text-xs sm:text-sm"
                  >
                    <td className="py-2.5 px-3 text-slate-400">{row.seq}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs ${
                          row.direction === 'approaching'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {row.direction === 'approaching' ? 'Approaching' : 'Receding'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{row.f0Hz.toFixed(0)}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">
                      {row.cartSpeedMs.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{row.travelTimeSec.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-white font-semibold">
                      {row.observedFreqHz.toFixed(1)}
                    </td>
                    <td
                      className={`py-2.5 px-3 ${
                        row.deltaFreqHz >= 0 ? 'text-emerald-300' : 'text-sky-300'
                      }`}
                    >
                      {row.deltaFreqHz >= 0 ? '+' : ''}
                      {row.deltaFreqHz.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">{row.invFreqUs.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-amber-200 font-semibold">
                      {row.singleSpeedSoundMs.toFixed(1)}
                    </td>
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

      {/* Live Graph: f' vs v_s and Linearized 1/f' vs v_s */}
      <DopplerGraphSection f0Hz={effectiveF0} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={DOPPLER_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record Doppler shift readings in the table above to compute speed of sound step by step."
      />

      {/* Result & Percentage Error (strictly locked below 3 distinct readings) */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        items={[
          {
            label: 'Speed of Sound in Air (v)',
            value:
              summary.finalSoundSpeedMs !== null
                ? `${summary.finalSoundSpeedMs.toFixed(1)} m/s`
                : '—',
            subValue:
              summary.percentError !== null
                ? `(${summary.percentError.toFixed(2)}% err)`
                : undefined,
            tone: 'emerald',
            testId: 'du-result-speed',
          },
          {
            label: "1/f' vs v_s Slope |m|",
            value:
              summary.combinedSlopeUsPerMs !== null
                ? `${summary.combinedSlopeUsPerMs.toFixed(5)} µs/(m/s)`
                : '—',
            subValue: 'v = 1 / (f₀·|m|)',
            tone: 'amber',
            testId: 'du-result-slope',
          },
          {
            label: 'Readings Recorded',
            value: `${summary.totalReadings}`,
            subValue: `${summary.approachingCount} app · ${summary.recedingCount} rec`,
            tone: 'sky',
            alwaysShowValue: true,
            testId: 'du-result-count',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.finalSoundSpeedMs !== null &&
          summary.percentError !== null ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Standard Reference (Air at 20 °C):</strong>{' '}
                v_std = {DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)} m/s.
              </p>
              <p>
                Percentage error = |{summary.finalSoundSpeedMs.toFixed(1)} −{' '}
                {DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)}| /{' '}
                {DOPPLER_TRUE_SOUND_SPEED_MS.toFixed(1)} × 100% ={' '}
                <span className="font-mono text-emerald-300">
                  {summary.percentError.toFixed(2)}%
                </span>
                .
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={DOPPLER_TEXTS.precautions} />

      {/* 8 Viva Voce Questions (answers hidden until clicked) */}
      <GenericVivaSection heading={DOPPLER_TEXTS.vivaHeading} questions={DOPPLER_VIVA} />
    </ExperimentShell>
  );
};
