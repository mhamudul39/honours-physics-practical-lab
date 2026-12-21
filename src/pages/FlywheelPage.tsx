import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import {
  FLYWHEEL_REPORT,
  FLYWHEEL_TEXTS,
  FLYWHEEL_VIVA,
} from '../data/experimentsContent';
import {
  AXLE_RADIUS_M,
  FALL_HEIGHT_M,
  FlywheelReading,
  MASS_OPTIONS_KG,
  TRUE_I_KGM2,
  calculateMomentOfInertia,
  clamp,
  computeFlywheelSummary,
  createFlywheelReading,
  roundTo,
  sampleFallTimeErrorS,
  sampleN2ErrorRevs,
  simulateFlywheelRun,
} from '../utils/flywheel';
import { ExperimentShell } from '../components/ExperimentShell';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface FlywheelPageProps {
  onBackHome: () => void;
}

type RunPhase = 'idle' | 'falling' | 'coasting' | 'stopped';

const WHEEL_CX = 250;
const WHEEL_CY = 212;
const WHEEL_R = 122;
const THREAD_X = 438;
const WEIGHT_TOP_Y = 262;
const FLOOR_TOP_Y = 424;
const FALL_DURATION_REAL_S = 2.4;
const COAST_DURATION_REAL_S = 3.8;

export const FlywheelPage: React.FC<FlywheelPageProps> = ({ onBackHome }) => {
  const [massKg, setMassKg] = useState<number>(1);
  const [phase, setPhase] = useState<RunPhase>('idle');
  const [measuredResult, setMeasuredResult] = useState<{
    massKg: number;
    fallTimeS: number;
    n1: number;
    n2: number;
    calculatedI: number;
  } | null>(null);
  const [readings, setReadings] = useState<FlywheelReading[]>([]);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(1);

  // Direct DOM refs for silky 60fps animation without React re-render overhead
  const wheelRef = useRef<SVGGElement | null>(null);
  const rimDotRef = useRef<SVGCircleElement | null>(null);
  const threadLineRef = useRef<SVGLineElement | null>(null);
  const weightGroupRef = useRef<SVGGElement | null>(null);
  const coilGroupRef = useRef<SVGGElement | null>(null);
  const stopwatchTextRef = useRef<SVGTextElement | null>(null);
  const phaseLabelRef = useRef<SVGTextElement | null>(null);
  const liveTimeRef = useRef<HTMLDivElement | null>(null);
  const liveN1Ref = useRef<HTMLDivElement | null>(null);
  const liveN2Ref = useRef<HTMLDivElement | null>(null);

  const rafRef = useRef<number | null>(null);
  const animStateRef = useRef({
    running: false,
    phase: 'idle' as RunPhase,
    phaseElapsedRealS: 0,
    lastTs: 0,
    run: simulateFlywheelRun(1),
    pendingErrorS: 0,
    pendingN2Err: 0,
  });

  const summary = useMemo(
    () => computeFlywheelSummary(readings, TRUE_I_KGM2),
    [readings]
  );

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => ({
        title: `Reading #${r.index} (m = ${r.massKg.toFixed(1)} kg)`,
        expression: `I = ${r.massKg.toFixed(1)} × (${AXLE_RADIUS_M})² × (9.81×${r.fallTimeS.toFixed(2)}² / (2×${FALL_HEIGHT_M}) − 1) × [${r.n2.toFixed(1)} / (${r.n1.toFixed(2)} + ${r.n2.toFixed(1)})]`,
        result: `I = ${r.calculatedI.toFixed(5)} kg·m²`,
      })),
    [readings]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (readings.length === 0 || summary.averageI === null || summary.percentError === null) {
      return [];
    }
    const vals = readings.map((r) => r.calculatedI.toFixed(5)).join(' + ');
    return [
      `Average I = (${vals}) / ${readings.length} = ${summary.averageI.toFixed(5)} kg·m²`,
      `Error (%) = |${summary.averageI.toFixed(5)} − ${TRUE_I_KGM2.toFixed(3)}| / ${TRUE_I_KGM2.toFixed(3)} × 100 = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [readings, summary]);

  const resetVisuals = () => {
    if (wheelRef.current) {
      wheelRef.current.setAttribute('transform', `rotate(0 ${WHEEL_CX} ${WHEEL_CY})`);
    }
    if (rimDotRef.current) {
      rimDotRef.current.setAttribute('opacity', '1');
    }
    if (threadLineRef.current) {
      threadLineRef.current.setAttribute('y1', String(WHEEL_CY + 14));
      threadLineRef.current.setAttribute('y2', String(WEIGHT_TOP_Y));
      threadLineRef.current.setAttribute('stroke-opacity', '1');
    }
    if (weightGroupRef.current) {
      weightGroupRef.current.setAttribute('transform', `translate(0, 0)`);
      weightGroupRef.current.setAttribute('opacity', '1');
    }
    if (coilGroupRef.current) {
      coilGroupRef.current.setAttribute('opacity', '1');
    }
    if (stopwatchTextRef.current) {
      stopwatchTextRef.current.textContent = '0.00 s';
      stopwatchTextRef.current.setAttribute('fill', '#fbbf24');
    }
    if (phaseLabelRef.current) {
      phaseLabelRef.current.textContent = 'READY';
      phaseLabelRef.current.setAttribute('fill', '#38bdf8');
    }
    if (liveTimeRef.current) {
      liveTimeRef.current.textContent = '0.00 s';
      liveTimeRef.current.style.color = '';
    }
    if (liveN1Ref.current) {
      liveN1Ref.current.textContent = '0.00';
    }
    if (liveN2Ref.current) {
      liveN2Ref.current.textContent = '0.0';
    }
  };

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    animStateRef.current.running = false;
  };

  useEffect(() => {
    return () => stopRaf();
  }, []);

  const handleSelectMass = (m: number) => {
    stopRaf();
    setMassKg(m);
    setPhase('idle');
    setMeasuredResult(null);
    animStateRef.current.phase = 'idle';
    animStateRef.current.phaseElapsedRealS = 0;
    animStateRef.current.run = simulateFlywheelRun(m);
    resetVisuals();
  };

  const handleStop = () => {
    stopRaf();
    if (phase === 'falling' || phase === 'coasting') {
      setPhase('idle');
      if (phaseLabelRef.current) {
        phaseLabelRef.current.textContent = 'STOPPED';
      }
    }
  };

  const handleStart = () => {
    stopRaf();
    const run = simulateFlywheelRun(massKg);
    const errS = sampleFallTimeErrorS();
    const errN2 = sampleN2ErrorRevs();
    animStateRef.current = {
      running: true,
      phase: 'falling',
      phaseElapsedRealS: 0,
      lastTs: performance.now(),
      run,
      pendingErrorS: errS,
      pendingN2Err: errN2,
    };
    setMeasuredResult(null);
    setPhase('falling');
    resetVisuals();
    if (phaseLabelRef.current) {
      phaseLabelRef.current.textContent = 'FALLING';
    }

    const tick = (now: number) => {
      const st = animStateRef.current;
      if (!st.running) return;
      const dt = Math.min(0.05, Math.max(0, (now - st.lastTs) / 1000));
      st.lastTs = now;
      st.phaseElapsedRealS += dt;

      const r = st.run;
      const wHeight = 16 + r.massKg * 8;
      const fallDistPx = FLOOR_TOP_Y - wHeight - WEIGHT_TOP_Y;
      const measuredT = roundTo(r.trueFallTimeS + st.pendingErrorS, 2);

      if (st.phase === 'falling') {
        const u = clamp(st.phaseElapsedRealS / FALL_DURATION_REAL_S, 0, 1);
        const simT = u * r.trueFallTimeS;
        const displayT = u >= 1 ? measuredT : u * measuredT;
        const angleRad = 0.5 * r.alpha1RadS2 * simT * simT;
        const angleDeg = (angleRad * 180) / Math.PI;
        const n1Now = angleRad / (2 * Math.PI);
        const dropPx = u * u * fallDistPx;

        if (wheelRef.current) {
          wheelRef.current.setAttribute(
            'transform',
            `rotate(${angleDeg.toFixed(1)} ${WHEEL_CX} ${WHEEL_CY})`
          );
        }
        if (threadLineRef.current) {
          threadLineRef.current.setAttribute('y2', (WEIGHT_TOP_Y + dropPx).toFixed(1));
        }
        if (weightGroupRef.current) {
          weightGroupRef.current.setAttribute(
            'transform',
            `translate(0, ${dropPx.toFixed(1)})`
          );
        }
        if (coilGroupRef.current) {
          coilGroupRef.current.setAttribute('opacity', (1 - u).toFixed(2));
        }
        if (stopwatchTextRef.current) {
          stopwatchTextRef.current.textContent = `${displayT.toFixed(2)} s`;
        }
        if (liveTimeRef.current) {
          liveTimeRef.current.textContent = `${displayT.toFixed(2)} s`;
        }
        if (liveN1Ref.current) {
          liveN1Ref.current.textContent = n1Now.toFixed(2);
        }

        // Exact moment thread finishes unwinding & weight hits the floor:
        // auto-stop and lock the digital stopwatch immediately!
        if (u >= 1) {
          st.phase = 'coasting';
          st.phaseElapsedRealS = 0;
          setPhase('coasting');
          if (stopwatchTextRef.current) {
            stopwatchTextRef.current.textContent = `${measuredT.toFixed(2)} s`;
            stopwatchTextRef.current.setAttribute('fill', '#34d399');
          }
          if (liveTimeRef.current) {
            liveTimeRef.current.textContent = `${measuredT.toFixed(2)} s`;
            liveTimeRef.current.style.color = '#34d399';
          }
          if (phaseLabelRef.current) {
            phaseLabelRef.current.textContent = 'LOCKED · COASTING';
            phaseLabelRef.current.setAttribute('fill', '#34d399');
          }
          if (liveN1Ref.current) {
            liveN1Ref.current.textContent = r.n1Revs.toFixed(2);
          }
          if (coilGroupRef.current) {
            coilGroupRef.current.setAttribute('opacity', '0');
          }
          if (threadLineRef.current) {
            threadLineRef.current.setAttribute('y2', String(FLOOR_TOP_Y - wHeight));
            threadLineRef.current.setAttribute('stroke-opacity', '0.28');
          }
          if (weightGroupRef.current) {
            weightGroupRef.current.setAttribute(
              'transform',
              `translate(0, ${fallDistPx.toFixed(1)})`
            );
            weightGroupRef.current.setAttribute('opacity', '0.82');
          }
        }
      } else if (st.phase === 'coasting') {
        const u = clamp(st.phaseElapsedRealS / COAST_DURATION_REAL_S, 0, 1);
        const simCoastT = u * r.coastTimeS;
        const thetaFall = 0.5 * r.alpha1RadS2 * r.trueFallTimeS * r.trueFallTimeS;
        const thetaCoast =
          r.omegaMaxRadS * simCoastT - 0.5 * r.alpha2RadS2 * simCoastT * simCoastT;
        const totalDeg = ((thetaFall + thetaCoast) * 180) / Math.PI;
        const measuredN2 = Math.max(10, roundTo(r.n2Revs + st.pendingN2Err, 1));
        const n2Now = (thetaCoast / (2 * Math.PI)) * (measuredN2 / r.n2Revs);

        if (wheelRef.current) {
          wheelRef.current.setAttribute(
            'transform',
            `rotate(${totalDeg.toFixed(1)} ${WHEEL_CX} ${WHEEL_CY})`
          );
        }
        // Stopwatch intentionally untouched here — already auto-stopped & locked at touchdown
        if (liveN2Ref.current) {
          liveN2Ref.current.textContent = n2Now.toFixed(1);
        }

        if (u >= 1) {
          st.running = false;
          st.phase = 'stopped';
          const n1Final = roundTo(r.n1Revs, 2);
          const n2Final = measuredN2;
          const calcI = calculateMomentOfInertia(r.massKg, measuredT, n1Final, n2Final);
          setPhase('stopped');
          if (phaseLabelRef.current) {
            phaseLabelRef.current.textContent = 'DONE';
          }
          if (liveN2Ref.current) {
            liveN2Ref.current.textContent = n2Final.toFixed(1);
          }
          setMeasuredResult({
            massKg: r.massKg,
            fallTimeS: measuredT,
            n1: n1Final,
            n2: n2Final,
            calculatedI: calcI,
          });
          rafRef.current = null;
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleReset = () => {
    stopRaf();
    setPhase('idle');
    setMeasuredResult(null);
    resetVisuals();
  };

  const handleAddReading = () => {
    const seq = nextSeqRef.current++;
    const id = `fw-${Date.now()}-${seq}`;
    // Allow adding the finished run; if user hasn't run yet, simulate a quick measurement
    if (measuredResult) {
      const { massKg: m, fallTimeS, n1, n2 } = measuredResult;
      setReadings((prev) => [
        ...prev,
        createFlywheelReading(id, prev.length + 1, m, fallTimeS, n1, n2),
      ]);
      return;
    }
    const run = simulateFlywheelRun(massKg);
    const t = roundTo(run.trueFallTimeS + sampleFallTimeErrorS(), 2);
    const n2 = Math.max(10, roundTo(run.n2Revs + sampleN2ErrorRevs(), 1));
    const mNow = massKg;
    setReadings((prev) => [
      ...prev,
      createFlywheelReading(id, prev.length + 1, mNow, t, run.n1Revs, n2),
    ]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  // Graph: I (kg·m²) per reading
  const GW = 540;
  const GH = 250;
  const padL = 62;
  const padR = 20;
  const padT = 22;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  // Zoom y-axis around true value (0.040–0.050 kg·m²), widening smoothly if any reading exceeds it
  const minDataI = readings.length > 0 ? Math.min(...readings.map((r) => r.calculatedI)) : TRUE_I_KGM2;
  const maxDataI = readings.length > 0 ? Math.max(...readings.map((r) => r.calculatedI)) : TRUE_I_KGM2;
  const iMin = minDataI < 0.04 ? Math.floor((minDataI - 0.001) * 500) / 500 : 0.04;
  const iMax = maxDataI > 0.05 ? Math.ceil((maxDataI + 0.001) * 500) / 500 : 0.05;
  const yTicks: number[] = [];
  for (let i = 0; i <= 5; i++) {
    yTicks.push(iMin + ((iMax - iMin) * i) / 5);
  }
  const maxIdx = Math.max(5, readings.length);
  const xToPx = (idx: number) =>
    padL + (maxIdx === 1 ? plotW / 2 : ((idx - 0.5) / maxIdx) * plotW);
  const yToPx = (val: number) =>
    padT + plotH - ((clamp(val, iMin, iMax) - iMin) / (iMax - iMin)) * plotH;

  const isRunning = phase === 'falling' || phase === 'coasting';
  const weightHeightPx = 16 + massKg * 8;

  return (
    <ExperimentShell
      experimentId="flywheel"
      title={FLYWHEEL_TEXTS.title}
      subtitle={FLYWHEEL_TEXTS.subtitle}
      printButtonLabel={FLYWHEEL_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="I = m · r² · (g·t² / 2h − 1) · [n₂ / (n₁ + n₂)]  ·  r = 1.5 cm  ·  h = 100 cm"
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={FLYWHEEL_TEXTS.title}
          subtitle={FLYWHEEL_TEXTS.subtitle}
          tableHeading={FLYWHEEL_TEXTS.tableHeading}
          content={FLYWHEEL_REPORT}
          columns={['#', 'm (kg)', 't (s)', 'n₁', 'n₂', 'I (kg·m²)']}
          rows={readings.map((r) => [
            r.index,
            r.massKg.toFixed(1),
            r.fallTimeS.toFixed(2),
            r.n1.toFixed(2),
            r.n2.toFixed(1),
            r.calculatedI.toFixed(5),
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average I',
              value:
                summary.averageI !== null ? `${summary.averageI.toFixed(5)} kg·m²` : '—',
            },
            {
              label: 'Error (%)',
              value:
                summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            },
            {
              label: 'r / h',
              value: `${(AXLE_RADIUS_M * 100).toFixed(1)} cm / ${(FALL_HEIGHT_M * 100).toFixed(0)} cm`,
            },
          ]}
        />
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-100">
            {FLYWHEEL_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              m: <strong className="text-amber-400">{massKg.toFixed(1)} kg</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>r: 1.5 cm</span>
            <span aria-hidden="true">·</span>
            <span>h: 100 cm</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 920 460"
              className="block w-full min-w-[740px] min-h-[400px] h-auto select-none"
              data-testid="flywheel-svg"
              role="img"
              aria-label={FLYWHEEL_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="fwRim" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#64748b" />
                  <stop offset="45%" stopColor="#334155" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <linearGradient id="fwAxle" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#fef08a" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>
                <linearGradient id="fwWeight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width="920" height="460" fill="#0d1526" />

              {/* Lab floor datum */}
              <rect x="40" y="424" width="540" height="12" rx="3" fill="#1e293b" stroke="#334155" />

              {/* Rigid Wall Bracket behind flywheel & axle */}
              <rect x="86" y="44" width="440" height="16" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.4" />
              <rect x="108" y="60" width="16" height="186" rx="3" fill="#334155" stroke="#475569" />
              <rect x="486" y="60" width="16" height="186" rx="3" fill="#334155" stroke="#475569" />
              <rect x="108" y="200" width="394" height="24" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />

              {/* Rotating Flywheel Disc */}
              <g ref={wheelRef} transform={`rotate(0 ${WHEEL_CX} ${WHEEL_CY})`}>
                {/* Outer heavy cast-iron rim */}
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={WHEEL_R}
                  fill="url(#fwRim)"
                  stroke="#94a3b8"
                  strokeWidth="12"
                />
                <circle
                  cx={WHEEL_CX}
                  cy={WHEEL_CY}
                  r={WHEEL_R - 18}
                  fill="#0b1120"
                  stroke="#475569"
                  strokeWidth="2"
                />
                {/* 6 radial spokes */}
                {[0, 60, 120, 180, 240, 300].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const x2 = WHEEL_CX + Math.cos(rad) * (WHEEL_R - 18);
                  const y2 = WHEEL_CY + Math.sin(rad) * (WHEEL_R - 18);
                  return (
                    <line
                      key={deg}
                      x1={WHEEL_CX}
                      y1={WHEEL_CY}
                      x2={x2}
                      y2={y2}
                      stroke="#64748b"
                      strokeWidth="11"
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Inner hub */}
                <circle cx={WHEEL_CX} cy={WHEEL_CY} r="28" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
                {/* Bright white chalk mark on top of rim */}
                <circle
                  ref={rimDotRef}
                  cx={WHEEL_CX}
                  cy={WHEEL_CY - WHEEL_R}
                  r="8"
                  fill="#f8fafc"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
              </g>

              {/* Horizontal brass Axle extending rightward cleanly past the wheel */}
              <rect
                x={WHEEL_CX - 14}
                y={WHEEL_CY - 14}
                width="244"
                height="28"
                rx="6"
                fill="url(#fwAxle)"
                stroke="#78350f"
                strokeWidth="1.5"
              />
              {/* Small Axle Peg */}
              <rect x="424" y={WHEEL_CY - 28} width="6" height="16" rx="2" fill="#e2e8f0" stroke="#475569" />
              <circle cx="427" cy={WHEEL_CY - 28} r="4" fill="#fbbf24" />

              {/* Thread coils wrapped on the axle drum */}
              <g ref={coilGroupRef} opacity="1">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <line
                    key={i}
                    x1={412 + i * 5}
                    y1={WHEEL_CY - 14}
                    x2={414 + i * 5}
                    y2={WHEEL_CY + 14}
                    stroke="#fef08a"
                    strokeWidth="2.4"
                  />
                ))}
              </g>

              {/* Vertical hanging thread (unwinds downward in open space) */}
              <line
                ref={threadLineRef}
                x1={THREAD_X}
                y1={WHEEL_CY + 14}
                x2={THREAD_X}
                y2={WEIGHT_TOP_Y}
                stroke="#fde047"
                strokeWidth="2.6"
                strokeLinecap="round"
              />

              {/* Height h = 100 cm vertical guide down to exact floor datum */}
              <line x1="504" y1={WEIGHT_TOP_Y + weightHeightPx} x2="504" y2={FLOOR_TOP_Y} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 4" />
              <line x1="496" y1={WEIGHT_TOP_Y + weightHeightPx} x2="512" y2={WEIGHT_TOP_Y + weightHeightPx} stroke="#38bdf8" strokeWidth="1.4" />
              <line x1="496" y1={FLOOR_TOP_Y} x2="512" y2={FLOOR_TOP_Y} stroke="#38bdf8" strokeWidth="1.4" />
              <text x="520" y={(WEIGHT_TOP_Y + weightHeightPx + FLOOR_TOP_Y) / 2 + 4} fill="#bae6fd" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                h = 100 cm
              </text>

              {/* Hanging Weight (drops cleanly with thread) */}
              <g ref={weightGroupRef} transform="translate(0, 0)" opacity="1">
                <rect
                  x={THREAD_X - 24}
                  y={WEIGHT_TOP_Y}
                  width="48"
                  height={weightHeightPx}
                  rx="4"
                  fill="url(#fwWeight)"
                  stroke="#fef3c7"
                  strokeWidth="1.2"
                />
                <text
                  x={THREAD_X}
                  y={WEIGHT_TOP_Y + weightHeightPx / 2 + 4}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  {massKg.toFixed(1)} kg
                </text>
              </g>

              {/* Digital Stopwatch Card */}
              <g transform="translate(650, 128)">
                <rect x="0" y="0" width="218" height="164" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="1.8" />
                <rect x="84" y="-12" width="50" height="12" rx="3" fill="#eab308" />
                <rect x="20" y="24" width="178" height="60" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                <text
                  ref={stopwatchTextRef}
                  x="109"
                  y="64"
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="26"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  0.00 s
                </text>
                <text
                  ref={phaseLabelRef}
                  x="109"
                  y="112"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  READY
                </text>
                <text x="109" y="140" textAnchor="middle" fill="#f8fafc" fontSize="14" fontWeight="600">
                  {FLYWHEEL_TEXTS.labels.stopwatch}
                </text>
              </g>

              {/* Exact Bangla Labels with clear leader lines */}
              <g fontSize="13.5" fontWeight="600">
                {/* Chalk mark label above wheel */}
                <line x1={WHEEL_CX} y1={WHEEL_CY - WHEEL_R - 10} x2={WHEEL_CX + 58} y2={74} stroke="#f8fafc" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x={WHEEL_CX + 66} y="78" fill="#f8fafc">
                  {FLYWHEEL_TEXTS.labels.chalkMark}
                </text>

                {/* Wheel label below wheel */}
                <text x={WHEEL_CX} y="376" textAnchor="middle" fill="#f1f5f9">
                  {FLYWHEEL_TEXTS.labels.wheel}
                </text>

                {/* Axle label above shaft */}
                <line x1="398" y1={WHEEL_CY - 14} x2="398" y2="156" stroke="#fde68a" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x="398" y="146" textAnchor="middle" fill="#fde68a">
                  {FLYWHEEL_TEXTS.labels.axle}
                </text>

                {/* Thread label beside exposed taut vertical thread */}
                <text x={THREAD_X - 14} y={248} textAnchor="end" fill="#fef08a" fontSize="13">
                  {FLYWHEEL_TEXTS.labels.thread}
                </text>

                {/* Weight label cleanly below floor datum */}
                <text x={THREAD_X} y="452" textAnchor="middle" fill="#fde68a">
                  {FLYWHEEL_TEXTS.labels.weight}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between space-y-5">
          {/* Mass selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-200">
                {FLYWHEEL_TEXTS.labels.weight} — m (kg)
              </span>
              <span className="font-mono font-semibold text-amber-400 tabular-nums">
                {massKg.toFixed(1)} kg
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {MASS_OPTIONS_KG.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMass(m)}
                  data-testid={`fw-mass-${m}`}
                  className={`py-2 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
                    massKg === m
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {m.toFixed(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Live Stopwatch + Revolution Counters */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.time} (t)
              </div>
              <div
                ref={liveTimeRef}
                data-testid="fw-live-time"
                className="text-lg font-mono font-semibold text-amber-400 tabular-nums mt-0.5"
              >
                0.00 s
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.revolutions} (n₁)
              </div>
              <div
                ref={liveN1Ref}
                data-testid="fw-live-n1"
                className="text-lg font-mono font-semibold text-sky-300 tabular-nums mt-0.5"
              >
                0.00
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">
                {FLYWHEEL_TEXTS.labels.revolutions} (n₂)
              </div>
              <div
                ref={liveN2Ref}
                data-testid="fw-live-n2"
                className="text-lg font-mono font-semibold text-emerald-400 tabular-nums mt-0.5"
              >
                0.0
              </div>
            </div>
          </div>

          {/* Measured I readout after stop */}
          {measuredResult && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="text-emerald-200">
                t = {measuredResult.fallTimeS.toFixed(2)} s · n₁ = {measuredResult.n1.toFixed(2)} · n₂ = {measuredResult.n2.toFixed(1)}
              </span>
              <strong className="text-amber-300">
                I = {measuredResult.calculatedI.toFixed(5)} kg·m²
              </strong>
            </div>
          )}

          {/* Start / Stop / Reset buttons */}
          <div className="flex flex-wrap gap-2.5">
            {!isRunning ? (
              <button
                type="button"
                onClick={handleStart}
                data-testid="fw-start"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {FLYWHEEL_TEXTS.labels.startButton}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                data-testid="fw-stop"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-red-500 text-white hover:bg-red-400 transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4" />
                {FLYWHEEL_TEXTS.labels.stopButton}
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="fw-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg border border-amber-500/50 text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {FLYWHEEL_TEXTS.addReadingButton}
          </button>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800">
            <h2 className="text-lg font-semibold text-slate-100">{FLYWHEEL_TEXTS.tableHeading}</h2>
            {readings.length > 0 && (
              <button
                type="button"
                onClick={() => setReadings([])}
                className="px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-red-300 rounded-md border border-slate-700 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-xs font-mono text-slate-400">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">m (kg)</th>
                  <th className="py-3 px-4">t (s)</th>
                  <th className="py-3 px-4">n₁</th>
                  <th className="py-3 px-4">n₂</th>
                  <th className="py-3 px-4">I (kg·m²)</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm font-mono text-slate-500">
                      — {FLYWHEEL_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-sm font-mono tabular-nums">
                      <td className="py-3 px-4 text-slate-400">{r.index}</td>
                      <td className="py-3 px-4 text-slate-100">{r.massKg.toFixed(1)}</td>
                      <td className="py-3 px-4 text-sky-300">{r.fallTimeS.toFixed(2)}</td>
                      <td className="py-3 px-4 text-slate-300">{r.n1.toFixed(2)}</td>
                      <td className="py-3 px-4 text-emerald-300">{r.n2.toFixed(1)}</td>
                      <td className="py-3 px-4 font-semibold text-amber-400">{r.calculatedI.toFixed(5)}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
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
        </div>
      </section>

      {/* Section 4: Live Zoomed Graph (I per reading) */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Graph: Moment of Inertia I (kg·m²) per Reading
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="Moment of inertia I per reading graph">
              {yTicks.map((val) => (
                <g key={val.toFixed(4)}>
                  <line x1={padL} y1={yToPx(val)} x2={GW - padR} y2={yToPx(val)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(val) + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    {val.toFixed(3)}
                  </text>
                </g>
              ))}
              {Array.from({ length: maxIdx }).map((_, i) => (
                <g key={i}>
                  <line x1={xToPx(i + 1)} y1={padT} x2={xToPx(i + 1)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(i + 1)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    #{i + 1}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Reading #
              </text>
              <text x={15} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 15 ${padT + plotH / 2})`}>
                I (kg·m²)
              </text>

              {/* Average I dashed line */}
              {summary.averageI !== null && (
                <line
                  x1={padL}
                  y1={yToPx(summary.averageI)}
                  x2={GW - padR}
                  y2={yToPx(summary.averageI)}
                  stroke="#10b981"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
              )}

              {/* True I faint reference line */}
              <line
                x1={padL}
                y1={yToPx(TRUE_I_KGM2)}
                x2={GW - padR}
                y2={yToPx(TRUE_I_KGM2)}
                stroke="#38bdf8"
                strokeOpacity="0.45"
                strokeWidth="1.4"
                strokeDasharray="3 3"
              />

              {/* Connected readings polyline */}
              {readings.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#f59e0b"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                  points={readings
                    .map((r) => `${xToPx(r.index).toFixed(1)},${yToPx(r.calculatedI).toFixed(1)}`)
                    .join(' ')}
                />
              )}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.index)}
                  cy={yToPx(r.calculatedI)}
                  r="5"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.8"
                />
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              Recorded I
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="w-4 h-0.5 bg-emerald-400" />
              Mean I: {summary.averageI !== null ? summary.averageI.toFixed(5) : '—'} kg·m²
            </span>
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={FLYWHEEL_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        items={[
          {
            label: 'Average I',
            value: summary.averageI !== null ? `${summary.averageI.toFixed(5)} kg·m²` : '—',
            tone: 'amber',
          },
          {
            label: 'Error (%)',
            value: summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            tone: 'emerald',
          },
          { label: 'Count', value: `${summary.count}`, tone: 'slate' },
        ]}
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={FLYWHEEL_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={FLYWHEEL_TEXTS.vivaHeading} questions={FLYWHEEL_VIVA} />
    </ExperimentShell>
  );
};
