import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import {
  COMPOUND_REPORT,
  COMPOUND_TEXTS,
  COMPOUND_VIVA,
} from '../data/experimentsContent';
import {
  BAR_LENGTH_CM,
  CompoundReading,
  MAX_PIVOT_L_CM,
  MIN_PIVOT_L_CM,
  OSCILLATIONS_COUNT,
  PivotSide,
  TRUE_G_MS2,
  TRUE_K_CM,
  TRUE_K_DISPLAY_CM,
  buildCompoundCurveBranches,
  calculateCompoundPeriodS,
  computeCompoundSummary,
  createCompoundReading,
  generateAutoCompoundReadings,
  getTheoreticalConjugatePoints,
  getTheoreticalMinPeriodS,
  roundTo,
  sampleStopwatchNoiseS,
} from '../utils/compoundPendulum';
import { ExperimentShell, HighlightGroup } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface CompoundPendulumPageProps {
  onBackHome: () => void;
}

const HOLE_PRESETS_CM = [15, 20, 25, 28.9, 30, 35, 40] as const;
const STANDARD_BAR_HOLES_CM = [10, 15, 20, 25, 30, 35, 40, 45] as const;

export const CompoundPendulumPage: React.FC<CompoundPendulumPageProps> = ({
  onBackHome,
}) => {
  const [pivotLCm, setPivotLCm] = useState<number>(25);
  const [pivotSide, setPivotSide] = useState<PivotSide>('above');
  const [isSwinging, setIsSwinging] = useState<boolean>(true);

  // Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const [stopwatchSec, setStopwatchSec] = useState<number>(0);
  const [oscillationCount, setOscillationCount] = useState<number>(0);
  const [captured20Sec, setCaptured20Sec] = useState<number | null>(null);

  // Recorded table & interactive conjugate line T
  const [readings, setReadings] = useState<CompoundReading[]>([]);
  const [refPeriodOverride, setRefPeriodOverride] = useState<number | undefined>(undefined);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const nextSeqRef = useRef<number>(1);
  const pendulumGroupRef = useRef<SVGGElement | null>(null);

  const exactPeriodS = useMemo(
    () => calculateCompoundPeriodS(pivotLCm, TRUE_G_MS2, TRUE_K_CM),
    [pivotLCm]
  );
  const theoreticalTMinS = useMemo(() => getTheoreticalMinPeriodS(), []);
  const signedLCm = pivotSide === 'above' ? pivotLCm : -pivotLCm;
  const isNearMinimum = Math.abs(pivotLCm - TRUE_K_CM) <= 1.2;

  const summary = useMemo(
    () => computeCompoundSummary(readings, refPeriodOverride, TRUE_G_MS2, TRUE_K_CM),
    [readings, refPeriodOverride]
  );

  // Reset captured 20-osc stopwatch reading whenever pivot position changes
  useEffect(() => {
    setCaptured20Sec(null);
    if (!stopwatchRunning) {
      setStopwatchSec(0);
      setOscillationCount(0);
    }
  }, [pivotLCm, pivotSide]);

  // Smooth small-angle (< 5 deg) pendulum swing animation matching exact calculated period T
  const periodRef = useRef<number>(exactPeriodS);
  periodRef.current = exactPeriodS;

  useEffect(() => {
    if (!isSwinging) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const omega = (2 * Math.PI) / periodRef.current;
      // Realistic small-angle swing (±4.6 degrees, < 5° SHM condition)
      const deg = 4.6 * Math.sin(omega * elapsed);
      if (pendulumGroupRef.current) {
        pendulumGroupRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSwinging]);

  // Real-time stopwatch timer & live oscillation counter
  useEffect(() => {
    if (!stopwatchRunning) return;
    let rafId = 0;
    const startedAt = performance.now() - stopwatchSec * 1000;
    const tick = (now: number) => {
      const elapsed = (now - startedAt) / 1000;
      setStopwatchSec(elapsed);
      const completed = Math.floor(elapsed / periodRef.current);
      setOscillationCount(completed);
      if (completed >= OSCILLATIONS_COUNT) {
        // Auto-stop right at 20 oscillations with small human reaction noise
        const measured = roundTo(
          OSCILLATIONS_COUNT * periodRef.current + sampleStopwatchNoiseS(),
          2
        );
        setStopwatchSec(measured);
        setOscillationCount(OSCILLATIONS_COUNT);
        setCaptured20Sec(measured);
        setStopwatchRunning(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopwatchRunning]);

  const handleTime20Helper = () => {
    setIsSwinging(true);
    setStopwatchRunning(false);
    const measured = roundTo(
      OSCILLATIONS_COUNT * exactPeriodS + sampleStopwatchNoiseS(),
      2
    );
    setStopwatchSec(measured);
    setOscillationCount(OSCILLATIONS_COUNT);
    setCaptured20Sec(measured);
  };

  const handleResetStopwatch = () => {
    setStopwatchRunning(false);
    setStopwatchSec(0);
    setOscillationCount(0);
    setCaptured20Sec(null);
  };

  const handleAddReading = () => {
    const seq = nextSeqRef.current++;
    const id = `cp-${Date.now()}-${seq}`;
    const reading = createCompoundReading(id, readings.length + 1, pivotLCm, pivotSide, {
      measuredTime20s: captured20Sec ?? undefined,
    });
    setReadings((prev) => [...prev, { ...reading, index: prev.length + 1 }]);
    setCaptured20Sec(null);
  };

  const handleAutoReadings = () => {
    const demo = generateAutoCompoundReadings();
    setReadings(demo);
    setRefPeriodOverride(undefined);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, idx) => ({ ...r, index: idx + 1 }))
    );
  };

  // Calculation steps from student readings
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];

    if (summary.method === 'conjugate' && summary.conjugate) {
      const c = summary.conjugate;
      const lMeters = (c.equivalentLengthCm / 100).toFixed(4);
      return [
        {
          title: `1. Conjugate Points at T = ${c.refPeriodS.toFixed(3)} s`,
          expression: `From T vs l graph: inner l₁ = ${c.l1Cm.toFixed(2)} cm, outer l₂ = ${c.l2Cm.toFixed(2)} cm (same T)`,
          result: `l₁ = ${c.l1Cm.toFixed(2)} cm, l₂ = ${c.l2Cm.toFixed(2)} cm`,
        },
        {
          title: '2. Equivalent Simple Pendulum Length (L)',
          expression: `L = l₁ + l₂ = ${c.l1Cm.toFixed(2)} + ${c.l2Cm.toFixed(2)} cm`,
          result: `L = ${c.equivalentLengthCm.toFixed(2)} cm (${lMeters} m)`,
        },
        {
          title: '3. Gravitational Acceleration (g)',
          expression: `g = 4π²L / T² = 4π² × ${lMeters} / (${c.refPeriodS.toFixed(3)})²`,
          result: `g = ${c.calculatedG.toFixed(3)} m/s²`,
        },
        {
          title: '4. Radius of Gyration (k)',
          expression: `k = √(l₁ · l₂) = √(${c.l1Cm.toFixed(2)} × ${c.l2Cm.toFixed(2)})  [Theory: 100/√12 = ${TRUE_K_DISPLAY_CM} cm]`,
          result: `k = ${c.calculatedKCm.toFixed(2)} cm`,
        },
      ];
    }

    // Direct single-reading calculation when conjugate graph method is not yet available
    return readings.map((r) => {
      const lM = r.lCm / 100;
      const kM = TRUE_K_CM / 100;
      const eqLenCm = ((kM * kM + lM * lM) / lM) * 100;
      return {
        title: `Reading #${r.index} (${r.side === 'above' ? '+' : '−'}${r.lCm.toFixed(1)} cm)`,
        expression: `L_eq = (k² + l²)/l = ${eqLenCm.toFixed(2)} cm → g = 4π² × ${(eqLenCm / 100).toFixed(4)} / (${r.periodS.toFixed(3)})²`,
        result: `g = ${r.directG.toFixed(3)} m/s²`,
      };
    });
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (readings.length === 0 || summary.calculatedG === null || summary.gPercentError === null) {
      return [];
    }
    const lines = [
      `g = ${summary.calculatedG.toFixed(3)} m/s²  |  Error vs 9.81 m/s² = ${summary.gPercentError.toFixed(2)}%`,
    ];
    if (summary.calculatedKCm !== null && summary.kPercentError !== null) {
      lines.push(
        `k = ${summary.calculatedKCm.toFixed(2)} cm  |  Error vs ${TRUE_K_DISPLAY_CM} cm = ${summary.kPercentError.toFixed(2)}%`
      );
    } else {
      lines.push(
        'টিপস: l < ২৬ সেমি ও l > ৩১ সেমি—উভয় পাশ থেকে রিডিং যোগ করলে গ্রাফের অনুবন্ধী বিন্দু (l₁, l₂) দিয়ে সরাসরি g ও k নির্ণয় হবে।'
      );
    }
    return lines;
  }, [readings.length, summary]);

  // Precompute theoretical T vs l curves for both sides of CG
  const curveBranches = useMemo(() => buildCompoundCurveBranches(TRUE_G_MS2, TRUE_K_CM), []);

  // Active conjugate points for graph overlay (student fit when available, else theoretical teaching guide)
  const activeConjugate = useMemo(() => {
    if (summary.conjugate) {
      return {
        isStudentFit: true,
        refPeriodS: summary.conjugate.refPeriodS,
        l1Cm: summary.conjugate.l1Cm,
        l2Cm: summary.conjugate.l2Cm,
        equivalentLengthCm: summary.conjugate.equivalentLengthCm,
      };
    }
    const refT = refPeriodOverride ?? 1.58;
    const theory = getTheoreticalConjugatePoints(refT, TRUE_G_MS2, TRUE_K_CM);
    if (!theory) return null;
    return {
      isStudentFit: false,
      refPeriodS: refT,
      l1Cm: theory.l1Cm,
      l2Cm: theory.l2Cm,
      equivalentLengthCm: theory.equivalentLengthCm,
    };
  }, [summary.conjugate, refPeriodOverride]);

  // SVG Apparatus geometry
  // Wall bracket & knife edge fixed at (310, 128). 100 cm bar scaled at 2.35 px/cm (235 px long).
  const pivotX = 310;
  const pivotY = 128;
  const pxPerCm = 2.35;
  const halfBarPx = (BAR_LENGTH_CM / 2) * pxPerCm; // 117.5 px
  // CG always hangs BELOW the knife edge at y = pivotY + l * pxPerCm
  const cgLocalY = pivotLCm * pxPerCm;
  const barTopLocalY = cgLocalY - halfBarPx;
  const barBottomLocalY = cgLocalY + halfBarPx;

  // Graph SVG geometry (zoomed Y axis around 1.48 s to 1.98 s, or tighter if readings don't include l < 13 cm)
  const GW = 640;
  const GH = 290;
  const padL = 54;
  const padR = 22;
  const padT = 22;
  const padB = 44;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const xMin = -48;
  const xMax = 48;
  const maxDataT = readings.reduce((m, r) => Math.max(m, r.periodS), 1.65);
  const yMin = 1.48;
  const yMax = Math.max(1.78, Math.min(2.02, Math.ceil((maxDataT + 0.06) * 20) / 20));

  const xToPx = (signedL: number) => padL + ((signedL - xMin) / (xMax - xMin)) * plotW;
  const yToPx = (t: number) =>
    padT + plotH - ((Math.max(yMin, Math.min(yMax, t)) - yMin) / (yMax - yMin)) * plotH;

  const positiveCurvePath = useMemo(() => {
    const pts = curveBranches.positive.filter((p) => p.periodS <= yMax + 0.02);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.signedLCm).toFixed(1)} ${yToPx(p.periodS).toFixed(1)}`)
      .join(' ');
  }, [curveBranches.positive, yMax]);

  const negativeCurvePath = useMemo(() => {
    const pts = curveBranches.negative.filter((p) => p.periodS <= yMax + 0.02);
    return pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xToPx(p.signedLCm).toFixed(1)} ${yToPx(p.periodS).toFixed(1)}`)
      .join(' ');
  }, [curveBranches.negative, yMax]);

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let t = 1.5; t <= yMax + 0.001; t += 0.05) {
      ticks.push(roundTo(t, 2));
    }
    return ticks;
  }, [yMax]);

  return (
    <ExperimentShell
      experimentId="compound-pendulum"
      title={COMPOUND_TEXTS.title}
      subtitle={COMPOUND_TEXTS.subtitle}
      printButtonLabel={COMPOUND_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="T = 2π√((k² + l²) / (g·l))  ·  L = l₁ + l₂  ·  g = 4π²L / T²  ·  k = √(l₁·l₂)"
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={COMPOUND_TEXTS.title}
          subtitle={COMPOUND_TEXTS.subtitle}
          tableHeading={COMPOUND_TEXTS.tableHeading}
          content={COMPOUND_REPORT}
          columns={['#', 'Side', 'l (cm)', 't₂₀ (s)', 'T (s)']}
          rows={readings.map((r) => [
            r.index,
            r.side === 'above' ? 'Above CG (+)' : 'Below CG (−)',
            r.lCm.toFixed(1),
            r.time20s.toFixed(2),
            r.periodS.toFixed(3),
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Calculated g',
              value:
                summary.calculatedG !== null
                  ? `${summary.calculatedG.toFixed(3)} m/s² (${summary.gPercentError?.toFixed(2)}% err)`
                  : '—',
            },
            {
              label: 'Radius of Gyration k',
              value:
                summary.calculatedKCm !== null
                  ? `${summary.calculatedKCm.toFixed(2)} cm (${summary.kPercentError?.toFixed(2)}% err)`
                  : '—',
            },
            {
              label: 'T_min (theory)',
              value: `${theoreticalTMinS.toFixed(3)} s at l = ${TRUE_K_DISPLAY_CM} cm`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-amber-400">
                l:{pivotSide === 'above' ? '+' : '−'}
                {pivotLCm.toFixed(1)}
              </span>
              <span className="text-sky-300">T:{exactPeriodS.toFixed(2)}s</span>
            </div>
            <input
              type="range"
              aria-label="Pivot distance l from CG (cm)"
              min={MIN_PIVOT_L_CM}
              max={MAX_PIVOT_L_CM}
              step={0.5}
              value={pivotLCm}
              onChange={(e) => setPivotLCm(roundTo(parseFloat(e.target.value), 1))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPivotSide((s) => (s === 'above' ? 'below' : 'above'))}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5" aria-hidden="true" />
              {pivotSide === 'above' ? '+CG' : '−CG'}
            </button>
            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 shrink-0 cursor-pointer"
              aria-label={isSwinging ? 'Pause swing' : 'Start swing'}
            >
              {isSwinging ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="mobile-add-reading-btn"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{COMPOUND_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Apparatus Setup & Live Simulation */}
      <section id="apparatus" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {COMPOUND_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-slate-400">
            Bar = {BAR_LENGTH_CM} cm · k = {TRUE_K_DISPLAY_CM} cm · g = {TRUE_G_MS2} m/s²
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0d1424] overflow-hidden">
          <svg
            viewBox="0 0 760 390"
            className="block w-full max-h-[245px] sm:max-h-[340px] md:max-h-none h-auto select-none"
            role="img"
            aria-label="Compound Pendulum apparatus simulation"
          >
            <defs>
              <linearGradient id="cp-bar-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="45%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
              <linearGradient id="cp-wall-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>

            <rect x="0" y="0" width="760" height="390" fill="#0b1120" />

            {/* Subtle vertical equilibrium reference line */}
            <line
              x1={pivotX}
              y1="26"
              x2={pivotX}
              y2="375"
              stroke="#334155"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Wall Bracket */}
            <HighlightGroup partKey="wallBracket">
              <rect
                x="185"
                y="112"
                width="250"
                height="16"
                rx="3"
                fill="url(#cp-wall-grad)"
                stroke="#64748b"
                strokeWidth="1.4"
              />
              <rect x="185" y="96" width="22" height="52" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <rect x="413" y="96" width="22" height="52" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="1.2" />
              <circle cx="196" cy="108" r="3" fill="#94a3b8" />
              <circle cx="424" cy="108" r="3" fill="#94a3b8" />
              <text
                x="185"
                y="68"
                textAnchor="start"
                fill="#94a3b8"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                Wall Bracket
              </text>
              <text
                x="185"
                y="84"
                textAnchor="start"
                fill="#cbd5e1"
                fontSize="10.5"
              >
                দেয়াল ব্র্যাকেট
              </text>
            </HighlightGroup>

            {/* Metre Scale beside the pendulum */}
            <HighlightGroup partKey="meterScale">
              <g transform="translate(72, 86)">
                <rect x="0" y="0" width="24" height="248" rx="3" fill="#fde68a" fillOpacity="0.14" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="1.2" />
                {Array.from({ length: 11 }).map((_, idx) => {
                  const y = 8 + idx * 23.2;
                  return (
                    <g key={idx}>
                      <line x1="12" y1={y} x2="24" y2={y} stroke="#fbbf24" strokeWidth="1.2" />
                      <text x="-6" y={y + 3.5} textAnchor="end" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                        {idx * 10}
                      </text>
                    </g>
                  );
                })}
                <text x="12" y="264" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  Metre Scale (cm)
                </text>
              </g>
            </HighlightGroup>

            {/* Swinging Compound Pendulum Bar (rotates around knife edge pivot) */}
            <g transform={`translate(${pivotX}, ${pivotY})`}>
              <g ref={pendulumGroupRef} style={{ transformOrigin: '0px 0px' }}>
                <HighlightGroup partKey="bar">
                  {/* Uniform 100 cm metal bar */}
                  <rect
                    x="-11"
                    y={barTopLocalY}
                    width="22"
                    height={BAR_LENGTH_CM * pxPerCm}
                    rx="4"
                    fill="url(#cp-bar-grad)"
                    stroke="#334155"
                    strokeWidth="1.5"
                  />

                  {/* End A and End B labels (flip when side toggles) */}
                  <text
                    x="0"
                    y={barTopLocalY + 11}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? 'A' : 'B'}
                  </text>
                  <text
                    x="0"
                    y={barBottomLocalY - 4}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pivotSide === 'above' ? 'B' : 'A'}
                  </text>

                  {/* Symmetrically drilled holes along both sides of CG */}
                  {STANDARD_BAR_HOLES_CM.map((hCm) => {
                    const yAbove = cgLocalY - hCm * pxPerCm;
                    const yBelow = cgLocalY + hCm * pxPerCm;
                    return (
                      <g key={hCm}>
                        <circle cx="0" cy={yAbove} r="3.4" fill="#0b1120" stroke="#475569" strokeWidth="1" />
                        <circle cx="0" cy={yBelow} r="3.4" fill="#0b1120" stroke="#475569" strokeWidth="1" />
                      </g>
                    );
                  })}

                  {/* Active pivot hole ring at (0,0) */}
                  <circle cx="0" cy="0" r="4.8" fill="#0b1120" stroke="#fbbf24" strokeWidth="1.6" />

                  {/* Centre of Gravity (CG) marker */}
                  <line x1="-16" y1={cgLocalY} x2="16" y2={cgLocalY} stroke="#10b981" strokeWidth="2" />
                  <circle cx="0" cy={cgLocalY} r="4.2" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
                  <g transform={`translate(22, ${cgLocalY - 9})`}>
                    <rect x="0" y="0" width="60" height="18" rx="4" fill="#064e3b" stroke="#10b981" strokeWidth="1" />
                    <text x="30" y="12.5" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      CG (50)
                    </text>
                  </g>

                  {/* Distance l bracket from knife edge (y=0) to CG (y=cgLocalY) */}
                  <line x1="-26" y1="0" x2="-26" y2={cgLocalY} stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="-31" y1="0" x2="-21" y2="0" stroke="#38bdf8" strokeWidth="1.5" />
                  <line x1="-31" y1={cgLocalY} x2="-21" y2={cgLocalY} stroke="#38bdf8" strokeWidth="1.5" />
                  <text
                    x="-34"
                    y={cgLocalY / 2 + 3.5}
                    textAnchor="end"
                    fill="#38bdf8"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    l = {pivotLCm.toFixed(1)} cm
                  </text>
                </HighlightGroup>
              </g>
            </g>

            {/* Knife Edge Pivot Triangle (fixed on bracket) */}
            <HighlightGroup partKey="knifeEdge">
              <polygon
                points={`${pivotX - 10},${pivotY + 2} ${pivotX + 10},${pivotY + 2} ${pivotX},${pivotY - 12}`}
                fill="#f59e0b"
                stroke="#fef3c7"
                strokeWidth="1.2"
              />
              <circle cx={pivotX} cy={pivotY} r="2.8" fill="#0f172a" />
              <line x1={pivotX + 8} y1={pivotY - 14} x2={pivotX + 24} y2={pivotY - 40} stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="2 2" />
              <text
                x={pivotX + 28}
                y={pivotY - 42}
                fill="#fbbf24"
                fontSize="11"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                Knife Edge (Pivot)
              </text>
            </HighlightGroup>

            {/* Embedded Digital Stopwatch Panel */}
            <HighlightGroup partKey="stopwatch">
              <g transform="translate(505, 68)">
                <rect x="0" y="0" width="224" height="176" rx="14" fill="#111827" stroke="#334155" strokeWidth="1.6" />
                <text x="112" y="24" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                  STOPWATCH · স্টপওয়াচ
                </text>
                <rect x="18" y="36" width="188" height="58" rx="8" fill="#020617" stroke="#1e293b" strokeWidth="1.2" />
                <text
                  x="112"
                  y="73"
                  textAnchor="middle"
                  fill={stopwatchRunning ? '#34d399' : '#fbbf24'}
                  fontSize="27"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {stopwatchSec.toFixed(2)} s
                </text>

                {/* Oscillation counter pill */}
                <rect x="18" y="106" width="188" height="28" rx="6" fill="#0f172a" stroke="#1e293b" strokeWidth="1" />
                <text x="112" y="124" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                  Oscillations: <tspan fill="#38bdf8" fontWeight="700">{oscillationCount}</tspan> / {OSCILLATIONS_COUNT}
                </text>

                {/* Current T readout */}
                <text x="112" y="156" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  Period T = <tspan fill="#fbbf24" fontWeight="700">{exactPeriodS.toFixed(3)} s</tspan>
                </text>
              </g>
            </HighlightGroup>

            {/* Small-angle arc indicator near bottom */}
            <path
              d={`M ${pivotX - 30} 366 Q ${pivotX} 375 ${pivotX + 30} 366`}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <text
              x={pivotX}
              y="384"
              textAnchor="middle"
              fill="#64748b"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              Amplitude &lt; 5° (SHM)
            </text>

            {/* Live status card bottom-right */}
            <g transform="translate(505, 260)">
              <rect x="0" y="0" width="224" height="92" rx="10" fill="#0f172a" stroke={isNearMinimum ? '#10b981' : '#1e293b'} strokeWidth="1.3" />
              <text x="14" y="24" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                Side: <tspan fill="#e2e8f0" fontWeight="700">{pivotSide === 'above' ? 'Above CG (+l)' : 'Below CG (−l)'}</tspan>
              </text>
              <text x="14" y="46" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                20 Osc ≈ <tspan fill="#38bdf8" fontWeight="700">{(exactPeriodS * 20).toFixed(2)} s</tspan>
              </text>
              <text x="14" y="68" fill={isNearMinimum ? '#34d399' : '#fbbf24'} fontSize="10.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                {isNearMinimum
                  ? '✓ Near minimum T ≈ 1.52 s (l ≈ k)'
                  : `T_min = ${theoreticalTMinS.toFixed(2)} s at l = ${TRUE_K_DISPLAY_CM} cm`}
              </text>
            </g>
          </svg>
        </div>

        {/* Main Controls Card */}
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
          {/* Pivot side + Hole slider */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4 space-y-1.5">
              <span className="block text-xs font-medium text-slate-400">
                Pivot Side of CG (ভরকেন্দ্রের দিক)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="side-above-btn"
                  onClick={() => setPivotSide('above')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pivotSide === 'above'
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  Above CG (+l)
                </button>
                <button
                  type="button"
                  data-testid="side-below-btn"
                  onClick={() => setPivotSide('below')}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pivotSide === 'below'
                      ? 'bg-sky-500 text-slate-950 border-sky-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  Below CG (−l)
                </button>
              </div>
            </div>

            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <label htmlFor="cp-pivot-slider" className="font-medium text-slate-200">
                  Pivot Distance from CG (l)
                </label>
                <span className="font-mono font-semibold text-amber-400 tabular-nums">
                  {signedLCm > 0 ? `+${pivotLCm.toFixed(1)}` : `−${pivotLCm.toFixed(1)}`} cm
                </span>
              </div>
              <input
                id="cp-pivot-slider"
                data-testid="cp-pivot-slider"
                type="range"
                min={MIN_PIVOT_L_CM}
                max={MAX_PIVOT_L_CM}
                step={0.5}
                value={pivotLCm}
                onChange={(e) => setPivotLCm(roundTo(parseFloat(e.target.value), 1))}
                className="lab-slider w-full cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {HOLE_PRESETS_CM.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setPivotLCm(val)}
                    className={`px-2 py-1 rounded text-[11px] font-mono border transition-colors cursor-pointer ${
                      Math.abs(pivotLCm - val) < 0.05
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-semibold'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {val === 28.9 ? '28.9 (k)' : `${val} cm`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Readout Strip */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Signed l</div>
              <div className="text-sm sm:text-base font-mono font-semibold text-amber-400 tabular-nums">
                {signedLCm > 0 ? `+${pivotLCm.toFixed(1)}` : `−${pivotLCm.toFixed(1)}`} cm
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">Period T</div>
              <div
                data-testid="live-period-value"
                className="text-sm sm:text-base font-mono font-semibold text-sky-300 tabular-nums"
              >
                {exactPeriodS.toFixed(3)} s
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2.5 text-center">
              <div className="text-[11px] text-slate-400">20 Osc (t₂₀)</div>
              <div className="text-sm sm:text-base font-mono font-semibold text-emerald-400 tabular-nums">
                {captured20Sec !== null
                  ? `${captured20Sec.toFixed(2)} s`
                  : `${(exactPeriodS * 20).toFixed(2)} s`}
              </div>
            </div>
          </div>

          {/* Stopwatch & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSwinging((s) => !s)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500 cursor-pointer"
            >
              {isSwinging ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isSwinging ? 'দোলন থামাও' : 'দোলন চালাও'}</span>
            </button>

            <button
              type="button"
              data-testid="stopwatch-toggle-btn"
              onClick={() => {
                if (!stopwatchRunning && oscillationCount >= OSCILLATIONS_COUNT) {
                  setStopwatchSec(0);
                  setOscillationCount(0);
                  setCaptured20Sec(null);
                }
                setIsSwinging(true);
                setStopwatchRunning((r) => !r);
              }}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border cursor-pointer ${
                stopwatchRunning
                  ? 'border-red-500/60 bg-red-500/15 text-red-300'
                  : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              }`}
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              <span>{stopwatchRunning ? 'স্টপওয়াচ থামাও' : 'স্টপওয়াচ চালু'}</span>
            </button>

            <button
              type="button"
              data-testid="time-20-helper-btn"
              onClick={handleTime20Helper}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-sky-500/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 cursor-pointer"
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              <span>২০টি দোলনের সময় নাও</span>
            </button>

            <button
              type="button"
              onClick={handleResetStopwatch}
              aria-label="Reset stopwatch"
              className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 text-xs rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="cp-auto-readings"
              onClick={handleAutoReadings}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Auto Readings (১২টি)</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="cp-add-reading"
            onClick={handleAddReading}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{COMPOUND_TEXTS.addReadingButton}</span>
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-100">
            {COMPOUND_TEXTS.tableHeading}
          </h2>
          {readings.length > 0 && (
            <button
              type="button"
              onClick={() => setReadings([])}
              className="text-xs font-mono px-2.5 py-1 rounded border border-slate-700 text-slate-400 hover:text-slate-100 cursor-pointer"
            >
              Clear ({readings.length})
            </button>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <table className="w-full text-left border-collapse font-mono text-xs sm:text-sm tabular-nums">
            <thead>
              <tr className="border-b border-slate-800 bg-[#0d1424] text-slate-400">
                <th className="py-2.5 px-2.5 sm:px-4">#</th>
                <th className="py-2.5 px-2 sm:px-4">Side</th>
                <th className="py-2.5 px-2 sm:px-4">l (cm)</th>
                <th className="py-2.5 px-2 sm:px-4">t₂₀ (s)</th>
                <th className="py-2.5 px-2 sm:px-4">T (s)</th>
                <th className="py-2.5 px-2 sm:px-4 text-right">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center font-sans text-sm text-slate-400">
                    এখনো কোনো রিডিং যোগ করা হয়নি। ছুরি ধারের অবস্থান l বেছে নিয়ে "রিডিং যোগ করুন" অথবা "Auto Readings (১২টি)" ব্যবহার করো।
                  </td>
                </tr>
              ) : (
                readings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/30">
                    <td className="py-2 px-2.5 sm:px-4 text-slate-400">{r.index}</td>
                    <td className="py-2 px-2 sm:px-4">
                      <span
                        className={
                          r.side === 'above' ? 'text-amber-400 font-semibold' : 'text-sky-300 font-semibold'
                        }
                      >
                        {r.side === 'above' ? '+CG' : '−CG'}
                      </span>
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-slate-100">
                      {r.signedLCm > 0 ? `+${r.lCm.toFixed(1)}` : `−${r.lCm.toFixed(1)}`}
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-slate-300">{r.time20s.toFixed(2)}</td>
                    <td className="py-2 px-2 sm:px-4 text-emerald-400 font-semibold">
                      {r.periodS.toFixed(3)}
                    </td>
                    <td className="py-2 px-2 sm:px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading #${r.index}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded text-slate-400 hover:text-red-400 cursor-pointer"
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
      </section>

      {/* Zoomed T vs l Graph with Minimum Period & Conjugate Points */}
      <section id="graph" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-100">
            লেখচিত্র: দোলনকাল T বনাম দূরত্ব l (T vs l Graph)
          </h2>
          <span className="text-xs font-mono text-amber-300">
            Minimum at l = ±{TRUE_K_DISPLAY_CM} cm (T_min ≈ {theoreticalTMinS.toFixed(2)} s)
          </span>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3 sm:p-5 space-y-3">
          <svg
            viewBox={`0 0 ${GW} ${GH}`}
            data-testid="compound-graph-svg"
            className="block w-full h-auto select-none"
            role="img"
            aria-label="Compound pendulum period T versus pivot distance l graph"
          >
            <rect x="0" y="0" width={GW} height={GH} rx="8" fill="#0b1120" />

            {/* Horizontal grid lines & Y axis labels */}
            {yTicks.map((t) => {
              const y = yToPx(t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={GW - padR} y2={y} stroke="#1e293b" strokeWidth="1" />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t.toFixed(2)}
                  </text>
                </g>
              );
            })}

            {/* Vertical grid lines & X axis labels */}
            {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((l) => {
              const x = xToPx(l);
              return (
                <g key={l}>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={GH - padB}
                    stroke={l === 0 ? '#475569' : '#1e293b'}
                    strokeWidth={l === 0 ? 1.5 : 1}
                    strokeDasharray={l === 0 ? '4 3' : undefined}
                  />
                  <text
                    x={x}
                    y={GH - padB + 16}
                    textAnchor="middle"
                    fill={l === 0 ? '#e2e8f0' : '#94a3b8'}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {l === 0 ? 'CG' : l > 0 ? `+${l}` : `${l}`}
                  </text>
                </g>
              );
            })}

            {/* Axes border */}
            <line x1={padL} y1={padT} x2={padL} y2={GH - padB} stroke="#475569" strokeWidth="1.4" />
            <line x1={padL} y1={GH - padB} x2={GW - padR} y2={GH - padB} stroke="#475569" strokeWidth="1.4" />

            {/* Theoretical smooth T vs l U-curves on both sides of CG */}
            <path d={negativeCurvePath} fill="none" stroke="#38bdf8" strokeWidth="2.2" opacity="0.85" />
            <path d={positiveCurvePath} fill="none" stroke="#f59e0b" strokeWidth="2.2" opacity="0.9" />

            {/* Minimum period markers at l = ±k */}
            {[-TRUE_K_CM, TRUE_K_CM].map((kSigned) => {
              const mx = xToPx(kSigned);
              const my = yToPx(theoreticalTMinS);
              return (
                <g key={kSigned}>
                  <line x1={mx} y1={my} x2={mx} y2={GH - padB} stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" />
                  <circle cx={mx} cy={my} r="4" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.2" />
                </g>
              );
            })}
            <text
              x={xToPx(TRUE_K_CM)}
              y={yToPx(theoreticalTMinS) + 16}
              textAnchor="middle"
              fill="#34d399"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="IBM Plex Mono, monospace"
            >
              T_min (l=k)
            </text>

            {/* Horizontal Conjugate Points Line (cuts at -l2, -l1, +l1, +l2) */}
            {activeConjugate && activeConjugate.refPeriodS <= yMax && (
              <g>
                <line
                  x1={xToPx(-activeConjugate.l2Cm)}
                  y1={yToPx(activeConjugate.refPeriodS)}
                  x2={xToPx(activeConjugate.l2Cm)}
                  y2={yToPx(activeConjugate.refPeriodS)}
                  stroke="#ec4899"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                {/* Drop lines for +l1 and +l2 */}
                {[
                  { val: activeConjugate.l1Cm, label: 'l₁' },
                  { val: activeConjugate.l2Cm, label: 'l₂' },
                ].map((pt) => {
                  const px = xToPx(pt.val);
                  const py = yToPx(activeConjugate.refPeriodS);
                  return (
                    <g key={pt.label}>
                      <line x1={px} y1={py} x2={px} y2={GH - padB} stroke="#ec4899" strokeWidth="1" strokeDasharray="2 2" opacity="0.7" />
                      <circle cx={px} cy={py} r="4.2" fill="#ec4899" stroke="#fdf2f8" strokeWidth="1.2" />
                      <text x={px} y={py - 8} textAnchor="middle" fill="#f472b6" fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
                {/* Symmetric mirror dots on negative branch */}
                <circle cx={xToPx(-activeConjugate.l1Cm)} cy={yToPx(activeConjugate.refPeriodS)} r="3.5" fill="#ec4899" opacity="0.75" />
                <circle cx={xToPx(-activeConjugate.l2Cm)} cy={yToPx(activeConjugate.refPeriodS)} r="3.5" fill="#ec4899" opacity="0.75" />
                <text
                  x={xToPx(0)}
                  y={yToPx(activeConjugate.refPeriodS) - 6}
                  textAnchor="middle"
                  fill="#f472b6"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  T = {activeConjugate.refPeriodS.toFixed(3)} s · L = {activeConjugate.equivalentLengthCm.toFixed(1)} cm
                </text>
              </g>
            )}

            {/* Student Recorded Data Points */}
            {readings.map((r) => (
              <circle
                key={r.id}
                cx={xToPx(r.signedLCm)}
                cy={yToPx(r.periodS)}
                r="4.8"
                fill={r.side === 'above' ? '#fbbf24' : '#38bdf8'}
                stroke="#0b1120"
                strokeWidth="1.5"
              />
            ))}

            {/* Axis Titles */}
            <text
              x={padL + plotW / 2}
              y={GH - 8}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Distance from CG, l (cm)  [← Below CG (−l) | Above CG (+l) →]
            </text>
            <text
              x="16"
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
              transform={`rotate(-90 16 ${padT + plotH / 2})`}
            >
              Period T (s)
            </text>
          </svg>

          {/* Interactive Conjugate Line selector + Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-slate-800/80 text-xs">
            <div className="flex flex-wrap items-center gap-3 text-slate-300 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> +l (Above CG)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> −l (Below CG)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> T_min (l = k)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Conjugate (l₁, l₂)
              </span>
            </div>

            {activeConjugate && (
              <div className="flex items-center gap-2 font-mono text-pink-300 shrink-0">
                <label htmlFor="conjugate-t-slider" className="whitespace-nowrap">
                  Conjugate T:
                </label>
                <input
                  id="conjugate-t-slider"
                  type="range"
                  min={1.545}
                  max={1.66}
                  step={0.005}
                  value={activeConjugate.refPeriodS}
                  onChange={(e) => setRefPeriodOverride(roundTo(parseFloat(e.target.value), 3))}
                  className="w-24 accent-pink-500 cursor-pointer"
                />
                <span className="tabular-nums">{activeConjugate.refPeriodS.toFixed(3)}s</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula="L = l₁ + l₂   |   g = 4π²L / T²   |   k = √(l₁ · l₂)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Final Result */}
      <ResultSection
        items={[
          {
            label: 'Calculated g (অভিকর্ষজ ত্বরণ)',
            value:
              summary.calculatedG !== null ? `${summary.calculatedG.toFixed(3)} m/s²` : '—',
            subValue:
              summary.gPercentError !== null
                ? `(${summary.gPercentError.toFixed(2)}% err vs 9.81)`
                : undefined,
            tone: 'amber',
            testId: 'result-g-value',
          },
          {
            label: 'Radius of Gyration k (চক্রগতির ব্যাসার্ধ)',
            value:
              summary.calculatedKCm !== null ? `${summary.calculatedKCm.toFixed(2)} cm` : '—',
            subValue:
              summary.kPercentError !== null
                ? `(${summary.kPercentError.toFixed(2)}% err vs ${TRUE_K_DISPLAY_CM} cm)`
                : undefined,
            tone: 'emerald',
            testId: 'result-k-value',
          },
          {
            label: 'Min Observed Period (T_min)',
            value:
              summary.minObservedPeriodS !== null
                ? `${summary.minObservedPeriodS.toFixed(3)} s`
                : '—',
            subValue: `Theory: ${theoreticalTMinS.toFixed(2)} s`,
            tone: 'sky',
            testId: 'result-tmin-value',
          },
        ]}
      />

      {/* Precautions */}
      <PrecautionsSection items={COMPOUND_REPORT.precautions} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading={COMPOUND_TEXTS.vivaHeading} questions={COMPOUND_VIVA} />
    </ExperimentShell>
  );
};
