import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  SONOMETER_REPORT,
  SONOMETER_TEXTS,
  SONOMETER_VIVA,
} from '../data/experimentsContent';
import {
  FORK_FREQUENCIES,
  MAX_MASS_KG,
  MIN_LENGTH_CM,
  MIN_MASS_KG,
  SonometerReading,
  calculateResonanceAmplitude,
  calculateResonanceLengthCm,
  calculateTensionN,
  calculateWireFrequencyHz,
  clamp,
  computeSonometerSummary,
  createSonometerReading,
  isAtResonance,
  roundTo,
} from '../utils/sonometer';
import { ExperimentShell, HighlightGroup } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface SonometerPageProps {
  onBackHome: () => void;
}

const SVG_W = 960;
const SVG_H = 440;
const BOX_LEFT = 80;
const BOX_RIGHT = 740;
const WIRE_Y = 230;
const SCALE_X_START = 110;
const SCALE_X_END = 710; // 600 px for 100 cm => 6 px/cm

export const SonometerPage: React.FC<SonometerPageProps> = ({
  onBackHome,
}) => {
  const [massKg, setMassKg] = useState<number>(2);
  const [forkHz, setForkHz] = useState<number>(256);
  // Two movable bridge positions in cm (0 to 100 cm along the wooden box)
  const [leftBridgeCm, setLeftBridgeCm] = useState<number>(18);
  const [rightBridgeCm, setRightBridgeCm] = useState<number>(60);
  const [draggingBridge, setDraggingBridge] = useState<'left' | 'right' | null>(null);
  const [riderFallen, setRiderFallen] = useState<boolean>(false);
  const [readings, setReadings] = useState<SonometerReading[]>([]);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(1);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const liveWaveRef = useRef<SVGPathElement | null>(null);
  const riderRef = useRef<SVGGElement | null>(null);
  const wavePhaseRef = useRef<number>(0);
  const riderFallRef = useRef<number>(0);

  const lengthCm = roundTo(Math.max(MIN_LENGTH_CM, rightBridgeCm - leftBridgeCm), 1);
  const tensionN = useMemo(() => calculateTensionN(massKg), [massKg]);
  const wireHz = useMemo(
    () => calculateWireFrequencyHz(lengthCm, massKg),
    [lengthCm, massKg]
  );
  const resonanceAmplitude = useMemo(
    () => calculateResonanceAmplitude(wireHz, forkHz),
    [wireHz, forkHz]
  );
  const resonant = useMemo(
    () => isAtResonance(wireHz, forkHz),
    [wireHz, forkHz]
  );
  const targetResonanceCm = useMemo(
    () => calculateResonanceLengthCm(forkHz, massKg),
    [forkHz, massKg]
  );

  const summary = useMemo(() => computeSonometerSummary(readings), [readings]);

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => {
        const lM = r.lengthCm / 100;
        return {
          title: `Reading #${r.index} (M = ${r.massKg.toFixed(1)} kg, Fork = ${r.forkHz} Hz)`,
          expression: `T = ${r.massKg.toFixed(1)} × 9.81 = ${r.tensionN.toFixed(2)} N, l = ${lM.toFixed(3)} m → n = (1 / 2l)√(T / μ)`,
          result: `n = ${r.frequencyHz.toFixed(1)} Hz`,
        };
      }),
    [readings]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (
      readings.length === 0 ||
      summary.averageN === null ||
      summary.averageFreqErrorPct === null
    ) {
      return [];
    }
    const vals = readings.map((r) => r.frequencyHz.toFixed(1)).join(' + ');
    return [
      `Average n = (${vals}) / ${readings.length} = ${summary.averageN.toFixed(1)} Hz`,
      `Average Frequency Error (%) = ${summary.averageFreqErrorPct.toFixed(2)}%`,
    ];
  }, [readings, summary]);

  // Trigger paper rider falling animation when hitting resonance
  useEffect(() => {
    if (resonant && !riderFallen) {
      setRiderFallen(true);
      riderFallRef.current = 0;
    } else if (!riderFallen) {
      riderFallRef.current = 0;
    }
  }, [resonant, riderFallen]);

  // Keep latest geometry refs for 0-overhead rAF wave animation
  const animRef = useRef({ leftX: 0, rightX: 0, midX: 0, maxAmpPx: 0, riderFallen: false });
  const cmToX = (cm: number) => SCALE_X_START + (cm / 100) * (SCALE_X_END - SCALE_X_START);
  const leftX = cmToX(leftBridgeCm);
  const rightX = cmToX(rightBridgeCm);
  const midX = (leftX + rightX) / 2;
  const maxAmpPx = 28 * resonanceAmplitude;
  animRef.current = { leftX, rightX, midX, maxAmpPx, riderFallen };

  // Standing wave + rider fall animation (direct SVG DOM mutation, zero React re-renders)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      wavePhaseRef.current += dt * 26;
      const { leftX: lx, rightX: rx, midX: mx, maxAmpPx: ampMax, riderFallen: fallen } = animRef.current;
      const disp = ampMax * Math.sin(wavePhaseRef.current);

      if (liveWaveRef.current) {
        const steps = 28;
        const pts: string[] = [];
        for (let i = 0; i <= steps; i++) {
          const frac = i / steps;
          const x = lx + frac * (rx - lx);
          const y = WIRE_Y + disp * Math.sin(Math.PI * frac);
          pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        liveWaveRef.current.setAttribute('d', pts.join(' '));
      }

      if (riderRef.current) {
        if (fallen) {
          riderFallRef.current = Math.min(1, riderFallRef.current + dt * 1.6);
          const fp = riderFallRef.current;
          const ry = -34 * Math.sin(fp * Math.PI * 0.65) + 68 * fp * fp;
          const rot = fp * 145;
          riderRef.current.style.transformOrigin = `${mx}px ${WIRE_Y + ry}px`;
          riderRef.current.style.transform = `translate(0px, ${ry.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
          riderRef.current.style.opacity = String(Math.max(0.25, 1 - fp * 0.7));
        } else {
          riderFallRef.current = 0;
          const ry = disp * 0.8;
          riderRef.current.style.transformOrigin = `${mx}px ${WIRE_Y}px`;
          riderRef.current.style.transform = `translate(0px, ${ry.toFixed(1)}px)`;
          riderRef.current.style.opacity = '1';
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const clientXToCm = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 50;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return 50;
    const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
    return roundTo(clamp(((svgX - SCALE_X_START) / (SCALE_X_END - SCALE_X_START)) * 100, 2, 98), 1);
  };

  const handleBridgePointerDown = (
    bridge: 'left' | 'right',
    e: React.PointerEvent<SVGGElement>
  ) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingBridge(bridge);
  };

  const handleBridgePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!draggingBridge) return;
    e.preventDefault();
    const cm = clientXToCm(e.clientX);
    if (draggingBridge === 'left') {
      setLeftBridgeCm(clamp(cm, 2, rightBridgeCm - MIN_LENGTH_CM));
    } else {
      setRightBridgeCm(clamp(cm, leftBridgeCm + MIN_LENGTH_CM, 98));
    }
  };

  const handleBridgePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (!draggingBridge) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    setDraggingBridge(null);
  };

  const handleSetLengthSlider = (nextLen: number) => {
    const clampedLen = clamp(nextLen, MIN_LENGTH_CM, 90);
    const center = (leftBridgeCm + rightBridgeCm) / 2;
    let nextL = center - clampedLen / 2;
    let nextR = center + clampedLen / 2;
    if (nextL < 2) {
      nextL = 2;
      nextR = 2 + clampedLen;
    } else if (nextR > 98) {
      nextR = 98;
      nextL = 98 - clampedLen;
    }
    setLeftBridgeCm(roundTo(nextL, 1));
    setRightBridgeCm(roundTo(nextR, 1));
  };

  const handleAddReading = () => {
    const seq = nextSeqRef.current++;
    const id = `sn-${Date.now()}-${seq}`;
    const mNow = massKg;
    const lNow = lengthCm;
    const fNow = forkHz;
    setReadings((prev) => [
      ...prev,
      createSonometerReading(id, prev.length + 1, mNow, lNow, fNow),
    ]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  const buildWavePath = (amp: number) => {
    const steps = 28;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      const x = leftX + frac * (rightX - leftX);
      const y = WIRE_Y + amp * Math.sin(Math.PI * frac);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  // Graph: n vs 1/l straight line for current massKg (zoomed to data/curve range)
  const GW = 540;
  const GH = 250;
  const padL = 54;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const invVals = readings.map((r) => r.invLengthM);
  const nVals = readings.map((r) => r.frequencyHz);
  const invMin = invVals.length > 0 ? Math.max(0.5, Math.floor((Math.min(...invVals) - 0.3) * 2) / 2) : 0.8;
  const invMax = invVals.length > 0 ? Math.ceil((Math.max(...invVals) + 0.3) * 2) / 2 : 5.0;
  const lineStartInv = invMin;
  const lineEndInv = invMax;
  const lineStartN = calculateWireFrequencyHz(100 / lineStartInv, massKg);
  const lineEndN = calculateWireFrequencyHz(100 / lineEndInv, massKg);
  const minAllN = nVals.length > 0 ? Math.min(...nVals, lineStartN) : 100;
  const maxAllN = nVals.length > 0 ? Math.max(...nVals, lineEndN) : 650;
  const nMin = nVals.length > 0 ? Math.max(0, Math.floor((minAllN - 25) / 25) * 25) : 100;
  const nMax = nVals.length > 0 ? Math.ceil((maxAllN + 25) / 25) * 25 : 650;
  const nTicks = Array.from({ length: 6 }, (_, i) => nMin + ((nMax - nMin) * i) / 5);
  const invTicks = Array.from({ length: 5 }, (_, i) => invMin + ((invMax - invMin) * i) / 4);
  const xToPx = (inv: number) => padL + ((inv - invMin) / Math.max(0.1, invMax - invMin)) * plotW;
  const yToPx = (n: number) => padT + plotH - ((n - nMin) / Math.max(1, nMax - nMin)) * plotH;

  return (
    <ExperimentShell
      experimentId="sonometer"
      title={SONOMETER_TEXTS.title}
      subtitle={SONOMETER_TEXTS.subtitle}
      printButtonLabel={SONOMETER_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="n = (1 / 2l) · √(T / μ)  ·  T = M · g"
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SONOMETER_TEXTS.title}
          subtitle={SONOMETER_TEXTS.subtitle}
          tableHeading={SONOMETER_TEXTS.tableHeading}
          content={SONOMETER_REPORT}
          columns={['#', 'M (kg)', 'T (N)', 'l (cm)', 'n (Hz)']}
          rows={readings.map((r) => [
            r.index,
            r.massKg.toFixed(1),
            r.tensionN.toFixed(2),
            r.lengthCm.toFixed(1),
            r.frequencyHz.toFixed(1),
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average n',
              value: summary.averageN !== null ? `${summary.averageN.toFixed(1)} Hz` : '—',
            },
            {
              label: 'Error (%)',
              value:
                summary.averageFreqErrorPct !== null
                  ? `${summary.averageFreqErrorPct.toFixed(2)}%`
                  : '—',
            },
            { label: 'Fork', value: `${forkHz} Hz` },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-sky-300">l:{lengthCm.toFixed(1)}</span>
              <span className={resonant ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                n:{wireHz.toFixed(0)}
              </span>
            </div>
            <input
              type="range"
              aria-label={`${SONOMETER_TEXTS.labels.bridge} l (cm)`}
              min={MIN_LENGTH_CM}
              max={90}
              step={0.2}
              value={lengthCm}
              onChange={(e) => handleSetLengthSlider(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs font-mono text-amber-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 min-h-[44px] flex items-center shrink-0 tabular-nums">
              {forkHz}Hz
            </div>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sono-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SONOMETER_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SONOMETER_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>l: <strong className="text-sky-300">{lengthCm.toFixed(1)} cm</strong></span>
            <span aria-hidden="true">·</span>
            <span>n: <strong className={resonant ? 'text-emerald-400' : 'text-amber-400'}>{wireHz.toFixed(1)} Hz</strong></span>
            {resonant && (
              <>
                <span aria-hidden="true">·</span>
                <strong className="text-emerald-400">RESONANCE</strong>
              </>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block w-full max-h-[215px] sm:max-h-[340px] md:max-h-none md:min-w-[740px] md:min-h-[400px] h-auto select-none"
              data-testid="sonometer-svg"
              role="img"
              aria-label={SONOMETER_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="sonoWood" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5a34" />
                  <stop offset="50%" stopColor="#6f4423" />
                  <stop offset="100%" stopColor="#4c2c15" />
                </linearGradient>
                <linearGradient id="sonoWeight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width={SVG_W} height={SVG_H} fill="#0d1526" />

              {/* Lab table edge */}
              <rect x="30" y="340" width="760" height="16" rx="3" fill="#1e293b" stroke="#334155" />

              <HighlightGroup partKey="soundBox">
                {/* Hollow Wooden Sound Box */}
                <rect
                  x={BOX_LEFT}
                  y="264"
                  width={BOX_RIGHT - BOX_LEFT}
                  height="76"
                  rx="6"
                  fill="url(#sonoWood)"
                  stroke="#3b210e"
                  strokeWidth="2"
                />
                {/* Sound holes */}
                <circle cx="280" cy="302" r="16" fill="#231207" stroke="#45240e" strokeWidth="2" />
                <circle cx="540" cy="302" r="16" fill="#231207" stroke="#45240e" strokeWidth="2" />

                {/* Meter scale strip on front top */}
                <rect x={SCALE_X_START} y="268" width={SCALE_X_END - SCALE_X_START} height="16" rx="2" fill="#efe6d2" />
                {[0, 20, 40, 60, 80, 100].map((cm) => {
                  const x = cmToX(cm);
                  return (
                    <g key={cm}>
                      <line x1={x} y1="268" x2={x} y2="275" stroke="#1e293b" strokeWidth="1" />
                      <text x={x} y="282" textAnchor="middle" fill="#1e293b" fontSize="8" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                        {cm}
                      </text>
                    </g>
                  );
                })}
              </HighlightGroup>

              <HighlightGroup partKey="wire">
                {/* Fixed wire pegs on left */}
                <rect x="92" y="226" width="12" height="38" rx="2" fill="#475569" stroke="#94a3b8" />
                {/* Static wire sections outside bridges */}
                <line x1="98" y1={WIRE_Y} x2={leftX} y2={WIRE_Y} stroke="#cbd5e1" strokeWidth="2.4" />
                <line x1={rightX} y1={WIRE_Y} x2="778" y2={WIRE_Y} stroke="#cbd5e1" strokeWidth="2.4" />

                {/* Vibrating standing wave envelope + live wire between bridges */}
                <path
                  d={buildWavePath(maxAmpPx)}
                  fill="none"
                  stroke={resonant ? '#10b981' : '#38bdf8'}
                  strokeOpacity="0.28"
                  strokeWidth="1.6"
                />
                <path
                  d={buildWavePath(-maxAmpPx)}
                  fill="none"
                  stroke={resonant ? '#10b981' : '#38bdf8'}
                  strokeOpacity="0.28"
                  strokeWidth="1.6"
                />
                <path
                  ref={liveWaveRef}
                  d={buildWavePath(0)}
                  fill="none"
                  stroke={resonant ? '#34d399' : '#f8fafc'}
                  strokeWidth="2.6"
                />
              </HighlightGroup>

              <HighlightGroup partKey="paperRider">
                {/* Paper Rider at center (falls off at resonance!) */}
                <g ref={riderRef}>
                  <polygon
                    points={`${midX - 10},${WIRE_Y + 4} ${midX},${WIRE_Y - 12} ${midX + 10},${WIRE_Y + 4}`}
                    fill="#fef08a"
                    stroke="#ca8a04"
                    strokeWidth="1.3"
                  />
                </g>
              </HighlightGroup>
              <text
                x={midX}
                y={WIRE_Y - 40}
                textAnchor="middle"
                fill="#fef08a"
                fontSize="12.5"
                fontWeight="600"
              >
                {SONOMETER_TEXTS.labels.paperRider}
              </text>

              <HighlightGroup partKey="bridge">
                {/* Draggable Left Bridge */}
                <g
                  role="slider"
                  tabIndex={0}
                  aria-label={`${SONOMETER_TEXTS.labels.bridge} 1`}
                  aria-valuemin={2}
                  aria-valuemax={rightBridgeCm - MIN_LENGTH_CM}
                  aria-valuenow={leftBridgeCm}
                  onPointerDown={(e) => handleBridgePointerDown('left', e)}
                  onPointerMove={handleBridgePointerMove}
                  onPointerUp={handleBridgePointerUp}
                  onPointerCancel={handleBridgePointerUp}
                  className="cursor-ew-resize"
                >
                  <rect x={leftX - 18} y={WIRE_Y - 8} width="36" height="46" fill="transparent" />
                  <polygon points={`${leftX - 13},264 ${leftX + 13},264 ${leftX},${WIRE_Y - 2}`} fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                  <circle cx={leftX} cy={254} r="3" fill="#f59e0b" />
                </g>

                {/* Draggable Right Bridge */}
                <g
                  role="slider"
                  tabIndex={0}
                  aria-label={`${SONOMETER_TEXTS.labels.bridge} 2`}
                  aria-valuemin={leftBridgeCm + MIN_LENGTH_CM}
                  aria-valuemax={98}
                  aria-valuenow={rightBridgeCm}
                  onPointerDown={(e) => handleBridgePointerDown('right', e)}
                  onPointerMove={handleBridgePointerMove}
                  onPointerUp={handleBridgePointerUp}
                  onPointerCancel={handleBridgePointerUp}
                  className="cursor-ew-resize"
                >
                  <rect x={rightX - 18} y={WIRE_Y - 8} width="36" height="46" fill="transparent" />
                  <polygon points={`${rightX - 13},264 ${rightX + 13},264 ${rightX},${WIRE_Y - 2}`} fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                  <circle cx={rightX} cy={254} r="3" fill="#f59e0b" />
                </g>
              </HighlightGroup>

              {/* Length readout between bridges */}
              <line x1={leftX} y1="210" x2={rightX} y2="210" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" />
              <text x={midX} y="202" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                l = {lengthCm.toFixed(1)} cm
              </text>

              <HighlightGroup partKey="pulley">
                {/* Pulley at right edge */}
                <circle cx="778" cy="242" r="14" fill="#334155" stroke="#94a3b8" strokeWidth="2.4" />
                <circle cx="778" cy="242" r="4" fill="#f59e0b" />
                <line x1="740" y1="264" x2="778" y2="242" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              </HighlightGroup>

              <HighlightGroup partKey="weight">
                {/* Vertical hanging wire + weights */}
                <line x1="792" y1="242" x2="792" y2="310" stroke="#cbd5e1" strokeWidth="2.2" />
                {Array.from({ length: Math.min(5, Math.round(massKg)) }).map((_, idx) => (
                  <rect
                    key={idx}
                    x="768"
                    y={310 + idx * 14}
                    width="48"
                    height="11"
                    rx="2"
                    fill="url(#sonoWeight)"
                    stroke="#451a03"
                    strokeWidth="1"
                  />
                ))}
                <text x="826" y="340" fill="#fde68a" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  {massKg.toFixed(1)} kg
                </text>
              </HighlightGroup>

              <HighlightGroup partKey="tuningFork">
                {/* Tuning Fork on top-left */}
                <g transform="translate(136, 20)">
                  <path
                    d="M 16 0 L 16 44 Q 16 58 32 58 Q 48 58 48 44 L 48 0"
                    fill="none"
                    stroke={resonant ? '#34d399' : '#cbd5e1'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <line x1="32" y1="58" x2="32" y2="86" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
                  <text x="32" y="106" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                    {forkHz} Hz
                  </text>
                  <text x="32" y="126" textAnchor="middle" fill="#f1f5f9" fontSize="13.5" fontWeight="600">
                    {SONOMETER_TEXTS.labels.tuningFork}
                  </text>
                </g>
              </HighlightGroup>

              {/* Exact Bangla Labels */}
              <text x="410" y="378" textAnchor="middle" fill="#f1f5f9" fontSize="14" fontWeight="600">
                {SONOMETER_TEXTS.labels.soundBox}
              </text>
              <text x="410" y="138" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="600">
                {SONOMETER_TEXTS.labels.wire}
              </text>
              <text x={leftX} y="331" textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="600">
                {SONOMETER_TEXTS.labels.bridge}
              </text>
              <text x="792" y="216" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">
                {SONOMETER_TEXTS.labels.pulley}
              </text>
              <text x="792" y="410" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontWeight="600">
                {SONOMETER_TEXTS.labels.weight}
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          {/* Fork Frequency Selector */}
          <div className="space-y-2">
            <div className="text-[15px] md:text-sm font-medium text-slate-200">
              {SONOMETER_TEXTS.labels.tuningFork} (Hz)
            </div>
            <div className="grid grid-cols-4 gap-1.5 md:gap-2">
              {FORK_FREQUENCIES.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setForkHz(f);
                    setRiderFallen(false);
                  }}
                  className={`min-h-[44px] md:min-h-0 py-2 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
                    forkHz === f
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                  }`}
                >
                  {f} Hz
                </button>
              ))}
            </div>
          </div>

          {/* Hanging Mass M Slider */}
          <div className="space-y-1 md:space-y-2">
            <div className="flex items-center justify-between text-[15px] md:text-sm gap-2">
              <label htmlFor="sono-mass-slider" className="font-medium text-slate-200">
                {SONOMETER_TEXTS.labels.weight} — M (kg)
              </label>
              <span className="font-mono text-xs md:text-sm text-amber-400 font-semibold tabular-nums shrink-0">
                {massKg.toFixed(1)} kg · T={tensionN.toFixed(1)}N
              </span>
            </div>
            <input
              id="sono-mass-slider"
              type="range"
              min={MIN_MASS_KG}
              max={MAX_MASS_KG}
              step={0.5}
              value={massKg}
              onChange={(e) => {
                setMassKg(parseFloat(e.target.value));
                setRiderFallen(false);
              }}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Fine Bridge Separation Slider */}
          <div className="space-y-1 md:space-y-2">
            <div className="flex items-center justify-between text-[15px] md:text-sm">
              <label htmlFor="sono-len-slider" className="font-medium text-slate-200">
                {SONOMETER_TEXTS.labels.bridge} — l (cm)
              </label>
              <span className="font-mono text-sky-300 font-semibold tabular-nums">
                {lengthCm.toFixed(1)} cm
              </span>
            </div>
            <input
              id="sono-len-slider"
              type="range"
              min={MIN_LENGTH_CM}
              max={90}
              step={0.2}
              value={lengthCm}
              onChange={(e) => handleSetLengthSlider(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Live Readout Row */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">T (N)</div>
              <div className="text-base font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                {tensionN.toFixed(2)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">n (Hz)</div>
              <div className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${resonant ? 'text-emerald-400' : 'text-amber-300'}`}>
                {wireHz.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Fork (Hz)</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {forkHz}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 md:gap-2.5">
            {riderFallen && (
              <button
                type="button"
                onClick={() => {
                  setRiderFallen(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2.5 text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:border-amber-500/40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset {SONOMETER_TEXTS.labels.paperRider}
              </button>
            )}
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sono-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {SONOMETER_TEXTS.addReadingButton}
            </button>
          </div>
          <p className="text-xs font-mono text-slate-400 tabular-nums">
            Hint: Resonance length ≈ {targetResonanceCm.toFixed(1)} cm
          </p>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <h2 className="text-base md:text-lg font-semibold text-slate-100">{SONOMETER_TEXTS.tableHeading}</h2>
            {readings.length > 0 && (
              <button
                type="button"
                onClick={() => setReadings([])}
                className="min-h-[36px] md:min-h-0 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-red-300 rounded-md border border-slate-700 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">M<span className="hidden sm:inline"> (kg)</span></th>
                  <th className="hidden sm:table-cell py-3 px-4">T (N)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">l<span className="hidden sm:inline"> (cm)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">n<span className="hidden sm:inline"> (Hz)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {SONOMETER_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-100">
                        {r.massKg.toFixed(1)}
                        <div className="sm:hidden text-[10px] text-slate-400">{r.tensionN.toFixed(1)}N</div>
                      </td>
                      <td className="hidden sm:table-cell py-3 px-4 text-slate-300">{r.tensionN.toFixed(2)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">{r.lengthCm.toFixed(1)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 font-semibold text-amber-400">{r.frequencyHz.toFixed(1)}</td>
                      <td className="py-2 px-1 sm:py-3 sm:px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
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

      {/* Section 4: Live Zoomed n vs 1/l Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Graph: n vs 1/l (m⁻¹)
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="n vs 1/l straight line graph">
              {nTicks.map((n) => (
                <g key={n.toFixed(1)}>
                  <line x1={padL} y1={yToPx(n)} x2={GW - padR} y2={yToPx(n)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(n) + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {n.toFixed(0)}
                  </text>
                </g>
              ))}
              {invTicks.map((inv) => (
                <g key={inv.toFixed(2)}>
                  <line x1={xToPx(inv)} y1={padT} x2={xToPx(inv)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(inv)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {inv.toFixed(1)}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                1 / l (m⁻¹)
              </text>
              <text x={15} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 15 ${padT + plotH / 2})`}>
                n (Hz)
              </text>
              {/* Theoretical straight line for current tension */}
              <line
                x1={xToPx(lineStartInv)}
                y1={yToPx(clamp(lineStartN, nMin, nMax))}
                x2={xToPx(lineEndInv)}
                y2={yToPx(clamp(lineEndN, nMin, nMax))}
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
              {/* Recorded points */}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(clamp(r.invLengthM, invMin, invMax))}
                  cy={yToPx(clamp(r.frequencyHz, nMin, nMax))}
                  r="5"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.8"
                />
              ))}
            </svg>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" />Recorded</span>
            <span className="inline-flex items-center gap-1.5 text-sky-300"><span className="w-4 h-0.5 bg-sky-400" />T = {tensionN.toFixed(1)} N</span>
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={SONOMETER_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        items={[
          {
            label: 'Average n',
            value: summary.averageN !== null ? `${summary.averageN.toFixed(1)} Hz` : '—',
            tone: 'amber',
          },
          {
            label: 'Error (%)',
            value: summary.averageFreqErrorPct !== null ? `${summary.averageFreqErrorPct.toFixed(2)}%` : '—',
            tone: 'emerald',
          },
          { label: 'Count', value: `${summary.count}`, tone: 'slate' },
        ]}
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SONOMETER_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={SONOMETER_TEXTS.vivaHeading} questions={SONOMETER_VIVA} />
    </ExperimentShell>
  );
};
