import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ZoomableDiagramFrame } from '../components/ZoomableDiagramFrame';
import { AlertTriangle, Eye, EyeOff, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  SONOMETER_REPORT,
  SONOMETER_TEXTS,
  SONOMETER_VIVA,
} from '../data/experimentsContent';
import {
  DEFAULT_WIRE_DIAMETER_MM,
  DEFAULT_WIRE_MATERIAL_ID,
  FORK_FREQUENCIES,
  MAX_MASS_KG,
  MIN_LENGTH_CM,
  MIN_MASS_KG,
  RESONANCE_MIN_AMPLITUDE,
  RESONANCE_TOLERANCE_PCT,
  SONOMETER_MATERIALS,
  SonometerMaterialId,
  SonometerReading,
  WIRE_DIAMETER_OPTIONS_MM,
  calculateLinearMassDensityKgPerM,
  calculateResonanceAmplitude,
  calculateResonanceLengthCm,
  calculateTensionN,
  calculateWireFrequencyHz,
  clamp,
  computeSonometerSummary,
  createSonometerReading,
  getSonometerMaterial,
  isAtResonance,
  roundTo,
} from '../utils/sonometer';
import {
  DUPLICATE_SETTING_WARNING,
  hasDuplicateSetting,
  hasEnoughReadings,
  validateSonometerReading,
} from '../utils/readingValidation';
import { getNextReadingSeq } from '../utils/experimentStorage';
import { buildAlignedAxis } from '../utils/graphAxis';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { ExperimentShell, HighlightGroup } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { NoiseNotice } from '../components/NoiseNotice';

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
const MAX_BRIDGE_POS_CM = 98;
const MIN_BRIDGE_POS_CM = 2;

export const SonometerPage: React.FC<SonometerPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () =>
      loadInitialSettings('sonometer', {
        massKg: 2,
        forkHz: 256,
        diameterMm: DEFAULT_WIRE_DIAMETER_MM,
        materialId: DEFAULT_WIRE_MATERIAL_ID as SonometerMaterialId,
        leftBridgeCm: 10,
        rightBridgeCm: 52,
      }),
    []
  );
  const [massKg, setMassKg] = useState<number>(initialSettings.massKg);
  const [forkHz, setForkHz] = useState<number>(initialSettings.forkHz);
  const [diameterMm, setDiameterMm] = useState<number>(initialSettings.diameterMm);
  const [materialId, setMaterialId] = useState<SonometerMaterialId>(
    initialSettings.materialId
  );
  // Left bridge starts fixed at 10 cm; length slider moves ONLY the right bridge (right = left + ℓ)
  const [leftBridgeCm, setLeftBridgeCm] = useState<number>(initialSettings.leftBridgeCm);
  const [rightBridgeCm, setRightBridgeCm] = useState<number>(initialSettings.rightBridgeCm);
  const [draggingBridge, setDraggingBridge] = useState<'left' | 'right' | null>(null);
  const [riderFallen, setRiderFallen] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [readings, setReadings, clearStoredReadings] =
    useExperimentReadings<SonometerReading>('sonometer');
  usePersistExperimentSettings('sonometer', {
    massKg,
    forkHz,
    diameterMm,
    materialId,
    leftBridgeCm,
    rightBridgeCm,
  });
  const [readingWarning, setReadingWarning] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(getNextReadingSeq(readings));
  const svgRef = useRef<SVGSVGElement | null>(null);
  const liveWaveRef = useRef<SVGPathElement | null>(null);
  const riderRef = useRef<SVGGElement | null>(null);
  const wavePhaseRef = useRef<number>(0);
  const riderFallRef = useRef<number>(0);

  const activeMaterial = useMemo(() => getSonometerMaterial(materialId), [materialId]);
  const wireMu = useMemo(
    () => calculateLinearMassDensityKgPerM(diameterMm, activeMaterial.densityKgM3),
    [diameterMm, activeMaterial.densityKgM3]
  );

  const maxLengthFromLeft = roundTo(Math.min(90, MAX_BRIDGE_POS_CM - leftBridgeCm), 1);
  const lengthCm = roundTo(Math.max(MIN_LENGTH_CM, rightBridgeCm - leftBridgeCm), 1);
  const tensionN = useMemo(() => calculateTensionN(massKg), [massKg]);
  const wireHz = useMemo(
    () => calculateWireFrequencyHz(lengthCm, massKg, wireMu),
    [lengthCm, massKg, wireMu]
  );
  const resonanceAmplitude = useMemo(
    () => calculateResonanceAmplitude(wireHz, forkHz),
    [wireHz, forkHz]
  );
  const resonant = useMemo(
    () => isAtResonance(wireHz, forkHz) && resonanceAmplitude >= RESONANCE_MIN_AMPLITUDE,
    [wireHz, forkHz, resonanceAmplitude]
  );
  const targetResonanceCm = useMemo(
    () => calculateResonanceLengthCm(forkHz, massKg, wireMu),
    [forkHz, massKg, wireMu]
  );

  const summary = useMemo(() => computeSonometerSummary(readings), [readings]);
  const distinctCount = useMemo(
    () =>
      new Set(
        readings.map(
          (r) =>
            `${r.forkHz}|${r.massKg.toFixed(2)}|${r.materialId ?? DEFAULT_WIRE_MATERIAL_ID}|${(r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM).toFixed(2)}`
        )
      ).size,
    [readings]
  );
  const resultUnlocked = hasEnoughReadings(distinctCount);

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const muStep: CalculationStep = {
      title: `Active Wire Linear Mass Density μ (${activeMaterial.nameEn}, d = ${diameterMm.toFixed(2)} mm)`,
      expression: `μ = (π d² / 4) · ρ = (π × (${(diameterMm / 1000).toExponential(2)} m)² / 4) × ${activeMaterial.densityKgM3} kg/m³`,
      result: `μ = ${wireMu.toExponential(3)} kg/m (${wireMu.toFixed(6)} kg/m)`,
    };
    const rowSteps: CalculationStep[] = readings.map((r) => {
      const lM = r.lengthCm / 100;
      const rDia = r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM;
      const rMat = getSonometerMaterial(r.materialId ?? DEFAULT_WIRE_MATERIAL_ID);
      const rMu = r.muKgPerM ?? calculateLinearMassDensityKgPerM(rDia, rMat.densityKgM3);
      const errPct = (Math.abs(r.frequencyHz - r.forkHz) / r.forkHz) * 100;
      return {
        title: `Reading #${r.index} (Fork ${r.forkHz} Hz · M = ${r.massKg.toFixed(1)} kg · ${rMat.nameEn} d=${rDia.toFixed(2)}mm)`,
        expression: `T = ${r.massKg.toFixed(1)} × 9.81 = ${r.tensionN.toFixed(2)} N, μ = ${rMu.toExponential(3)} kg/m, ℓ = ${lM.toFixed(3)} m → n_calc = (1 / 2ℓ)√(T / μ) | % Error = |${r.frequencyHz.toFixed(1)} − ${r.forkHz}| / ${r.forkHz} × 100% = ${errPct.toFixed(2)}%`,
        result: `n = ${r.frequencyHz.toFixed(1)} Hz`,
      };
    });
    return [muStep, ...rowSteps];
  }, [readings, activeMaterial, diameterMm, wireMu]);

  const calculationSummary = useMemo<string[]>(() => {
    if (!resultUnlocked || summary.averageFreqErrorPct === null) {
      return [];
    }
    const lines: string[] = [
      'Error Definition: % Error = |n_calc − n_fork| / n_fork × 100%',
    ];
    if (summary.hasMixedConditions) {
      lines.push(
        `Grouped by condition (${summary.groups.length} sets — frequencies are NOT averaged across different forks/loads/wires):`
      );
      for (const g of summary.groups) {
        lines.push(
          `• Fork ${g.forkHz} Hz, M=${g.massKg.toFixed(1)} kg, ${g.materialName} d=${g.diameterMm.toFixed(2)} mm (${g.count}x): Avg ℓ = ${g.averageLengthCm.toFixed(1)} cm, Avg n = ${g.averageN.toFixed(1)} Hz, Avg % Error = ${g.averageFreqErrorPct.toFixed(2)}%`
        );
      }
    } else if (summary.averageN !== null) {
      const vals = readings.map((r) => r.frequencyHz.toFixed(1)).join(' + ');
      lines.push(`Average n = (${vals}) / ${readings.length} = ${summary.averageN.toFixed(1)} Hz`);
    }
    lines.push(`Mean % Error across all readings = ${summary.averageFreqErrorPct.toFixed(2)}%`);
    return lines;
  }, [readings, summary, resultUnlocked]);

  // Trigger paper rider falling animation when hitting tight resonance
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
    return roundTo(
      clamp(((svgX - SCALE_X_START) / (SCALE_X_END - SCALE_X_START)) * 100, MIN_BRIDGE_POS_CM, MAX_BRIDGE_POS_CM),
      1
    );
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
      setLeftBridgeCm(roundTo(clamp(cm, MIN_BRIDGE_POS_CM, rightBridgeCm - MIN_LENGTH_CM), 1));
    } else {
      setRightBridgeCm(roundTo(clamp(cm, leftBridgeCm + MIN_LENGTH_CM, MAX_BRIDGE_POS_CM), 1));
    }
    setReadingWarning(null);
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

  const handleBridgeKeyDown = (
    bridge: 'left' | 'right',
    e: React.KeyboardEvent<SVGGElement>
  ) => {
    const step = e.shiftKey ? 1 : 0.2;
    if (bridge === 'left') {
      const maxLeft = roundTo(rightBridgeCm - MIN_LENGTH_CM, 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setLeftBridgeCm((prev) => roundTo(clamp(prev - step, MIN_BRIDGE_POS_CM, maxLeft), 1));
        setReadingWarning(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setLeftBridgeCm((prev) => roundTo(clamp(prev + step, MIN_BRIDGE_POS_CM, maxLeft), 1));
        setReadingWarning(null);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setLeftBridgeCm(MIN_BRIDGE_POS_CM);
        setReadingWarning(null);
      } else if (e.key === 'End') {
        e.preventDefault();
        setLeftBridgeCm(maxLeft);
        setReadingWarning(null);
      }
    } else {
      const minRight = roundTo(leftBridgeCm + MIN_LENGTH_CM, 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        setRightBridgeCm((prev) => roundTo(clamp(prev - step, minRight, MAX_BRIDGE_POS_CM), 1));
        setReadingWarning(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        setRightBridgeCm((prev) => roundTo(clamp(prev + step, minRight, MAX_BRIDGE_POS_CM), 1));
        setReadingWarning(null);
      } else if (e.key === 'Home') {
        e.preventDefault();
        setRightBridgeCm(minRight);
        setReadingWarning(null);
      } else if (e.key === 'End') {
        e.preventDefault();
        setRightBridgeCm(MAX_BRIDGE_POS_CM);
        setReadingWarning(null);
      }
    }
  };

  // Length slider moves ONLY the second (right) bridge while keeping the first (left) bridge fixed!
  const handleSetLengthSlider = (nextLen: number) => {
    const clampedLen = clamp(nextLen, MIN_LENGTH_CM, maxLengthFromLeft);
    const nextRight = roundTo(
      clamp(leftBridgeCm + clampedLen, leftBridgeCm + MIN_LENGTH_CM, MAX_BRIDGE_POS_CM),
      1
    );
    setRightBridgeCm(nextRight);
    setReadingWarning(null);
  };

  const handleAddReading = () => {
    const check = validateSonometerReading({ resonanceAmplitude });
    if (!check.ok) {
      setReadingWarning(check.error ?? 'Find the resonance point before adding a reading.');
      return;
    }
    setReadingWarning(null);

    const isDup = hasDuplicateSetting(
      readings,
      (r) =>
        r.forkHz === forkHz &&
        Math.abs(r.massKg - massKg) < 0.05 &&
        Math.abs((r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM) - diameterMm) < 0.005 &&
        (r.materialId ?? DEFAULT_WIRE_MATERIAL_ID) === materialId
    );
    if (isDup) {
      setDuplicateWarning(DUPLICATE_SETTING_WARNING);
      return;
    }
    setDuplicateWarning(null);

    const seq = nextSeqRef.current++;
    const id = `sn-${Date.now()}-${seq}`;
    const mNow = massKg;
    const lNow = lengthCm;
    const fNow = forkHz;
    const dNow = diameterMm;
    const matNow = materialId;
    setReadings((prev) => [
      ...prev,
      createSonometerReading(id, prev.length + 1, mNow, lNow, fNow, Math.random, {
        diameterMm: dNow,
        materialId: matNow,
      }),
    ]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  const handleClearAll = () => {
    clearStoredReadings();
    nextSeqRef.current = 1;
    setReadingWarning(null);
    setDuplicateWarning(null);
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

  // Visual wire stroke width reflects chosen diameter d (0.18–0.32 mm)
  const wireStrokeW = roundTo(1.6 + ((diameterMm - 0.18) / (0.32 - 0.18)) * 1.8, 2);

  // Graph: n vs 1/ℓ auto-scaled so ALL student points & reference line fit without clipping
  const GW = 540;
  const GH = 250;
  const padL = 56;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const invVals = readings.map((r) => r.invLengthM);
  const nVals = readings.map((r) => r.frequencyHz);
  const invAxis =
    invVals.length > 0
      ? buildAlignedAxis(
          Math.max(0.5, Math.min(...invVals) - 0.35),
          Math.max(...invVals) + 0.35,
          5,
          { clampMinZero: true, minSpan: 1.0 }
        )
      : buildAlignedAxis(1.0, 5.0, 4, { fixedStep: 1.0 });
  const invMin = invAxis.min;
  const invMax = invAxis.max;
  const invTicks = invAxis.ticks;

  const lineStartInv = invMin;
  const lineEndInv = invMax;
  const lineStartN = calculateWireFrequencyHz(100 / lineStartInv, massKg, wireMu);
  const lineEndN = calculateWireFrequencyHz(100 / lineEndInv, massKg, wireMu);
  const minAllN =
    nVals.length > 0
      ? resultUnlocked
        ? Math.min(...nVals, lineStartN)
        : Math.min(...nVals)
      : 100;
  const maxAllN =
    nVals.length > 0
      ? resultUnlocked
        ? Math.max(...nVals, lineEndN)
        : Math.max(...nVals)
      : 650;
  const nAxis =
    nVals.length > 0
      ? buildAlignedAxis(Math.max(0, minAllN - 30), maxAllN + 30, 5, {
          clampMinZero: true,
          minSpan: 100,
        })
      : buildAlignedAxis(100, 700, 6, { fixedStep: 100 });
  const nMin = nAxis.min;
  const nMax = nAxis.max;
  const nTicks = nAxis.ticks;

  const xToPx = (inv: number) =>
    padL + ((inv - invMin) / Math.max(0.1, invMax - invMin)) * plotW;
  const yToPx = (n: number) =>
    padT + plotH - ((n - nMin) / Math.max(1, nMax - nMin)) * plotH;

  return (
    <ExperimentShell
      experimentId="sonometer"
      title={SONOMETER_TEXTS.title}
      subtitle={SONOMETER_TEXTS.subtitle}
      printButtonLabel={SONOMETER_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="n = (1 / 2ℓ) · √(T / μ)  ·  T = M·g  ·  μ = (π d² / 4)·ρ"
      topSlot={
        <div className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-100">Objective:</strong> {SONOMETER_REPORT.objective}
        </div>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SONOMETER_TEXTS.title}
          subtitle={SONOMETER_TEXTS.subtitle}
          tableHeading={SONOMETER_TEXTS.tableHeading}
          content={SONOMETER_REPORT}
          columns={['#', 'Fork (Hz)', 'M (kg)', 'Wire (d, ρ)', 'ℓ (cm)', 'n_calc (Hz)']}
          rows={readings.map((r) => {
            const mat = getSonometerMaterial(r.materialId ?? DEFAULT_WIRE_MATERIAL_ID);
            const dia = r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM;
            return [
              r.index,
              r.forkHz,
              r.massKg.toFixed(1),
              `${mat.nameEn} ${dia.toFixed(2)}mm`,
              r.lengthCm.toFixed(1),
              r.frequencyHz.toFixed(1),
            ];
          })}
          graph={{
            title: 'Frequency n (Hz) vs Inverse Resonant Length 1/ℓ (m⁻¹)',
            xLabel: 'Inverse Length 1/ℓ (m⁻¹)',
            yLabel: 'Frequency n (Hz)',
            emptyNote: 'Add resonance readings to display the n vs 1/ℓ graph here.',
            series: [
              {
                name: 'Recorded Resonance Points',
                kind: 'line',
                color: '#0f172a',
                points: readings
                  .filter((r) => r.lengthCm > 0)
                  .map((r) => ({ x: Number((100 / r.lengthCm).toFixed(3)), y: r.forkHz })),
              },
            ],
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: summary.hasMixedConditions ? 'Condition Groups' : 'Average n',
              value: !resultUnlocked
                ? 'Take more readings'
                : summary.hasMixedConditions
                ? `${summary.groups.length} conditions`
                : summary.averageN !== null
                ? `${summary.averageN.toFixed(1)} Hz`
                : '—',
            },
            {
              label: 'Mean Error (%)',
              value:
                resultUnlocked && summary.averageFreqErrorPct !== null
                  ? `${summary.averageFreqErrorPct.toFixed(2)}%`
                  : '—',
            },
            { label: 'Active μ', value: `${wireMu.toExponential(3)} kg/m` },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-sky-300">ℓ:{lengthCm.toFixed(1)}</span>
              <span className={resonant ? 'text-emerald-400 font-semibold' : 'text-amber-400'}>
                n:{wireHz.toFixed(0)}
              </span>
            </div>
            <input
              type="range"
              aria-label={`${SONOMETER_TEXTS.labels.bridge} 2 — ℓ (cm)`}
              min={MIN_LENGTH_CM}
              max={maxLengthFromLeft}
              step={0.1}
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
          {readingWarning && (
            <p className="text-[11px] text-red-300 leading-snug">{readingWarning}</p>
          )}
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SONOMETER_TEXTS.apparatusHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>ℓ: <strong className="text-sky-300">{lengthCm.toFixed(1)} cm</strong></span>
            <span aria-hidden="true">·</span>
            <span>n: <strong className={resonant ? 'text-emerald-400' : 'text-amber-400'}>{wireHz.toFixed(1)} Hz</strong></span>
            <span aria-hidden="true">·</span>
            <span>Amp: <strong className={resonant ? 'text-emerald-400' : 'text-slate-300'}>{(resonanceAmplitude * 100).toFixed(0)}%</strong></span>
            {resonant && (
              <>
                <span aria-hidden="true">·</span>
                <strong className="text-emerald-400">RESONANCE</strong>
              </>
            )}
          </div>
        </div>

        <ZoomableDiagramFrame
          title="Sonometer Apparatus"
          testIdPrefix="sonometer-diagram"
          interactive
        >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block w-full h-auto select-none"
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
                <line x1="98" y1={WIRE_Y} x2={leftX} y2={WIRE_Y} stroke={activeMaterial.wireColor} strokeWidth={wireStrokeW} />
                <line x1={rightX} y1={WIRE_Y} x2="778" y2={WIRE_Y} stroke={activeMaterial.wireColor} strokeWidth={wireStrokeW} />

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
                  stroke={resonant ? '#34d399' : activeMaterial.wireColor}
                  strokeWidth={wireStrokeW + 0.4}
                />
              </HighlightGroup>

              <HighlightGroup partKey="paperRider">
                {/* Paper Rider at center (falls off at tight resonance!) */}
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
                {/* Keyboard + pointer draggable Left Bridge (Fixed reference by default) */}
                <g
                  role="slider"
                  tabIndex={0}
                  data-testid="sono-bridge-left"
                  aria-label={`${SONOMETER_TEXTS.labels.bridge} 1 (Left Bridge)`}
                  aria-valuemin={MIN_BRIDGE_POS_CM}
                  aria-valuemax={roundTo(rightBridgeCm - MIN_LENGTH_CM, 1)}
                  aria-valuenow={leftBridgeCm}
                  aria-valuetext={`${leftBridgeCm.toFixed(1)} cm`}
                  onPointerDown={(e) => handleBridgePointerDown('left', e)}
                  onPointerMove={handleBridgePointerMove}
                  onPointerUp={handleBridgePointerUp}
                  onPointerCancel={handleBridgePointerUp}
                  onKeyDown={(e) => handleBridgeKeyDown('left', e)}
                  className="cursor-ew-resize focus:outline-none"
                >
                  <rect x={leftX - 18} y={WIRE_Y - 8} width="36" height="46" fill="transparent" />
                  <polygon points={`${leftX - 13},264 ${leftX + 13},264 ${leftX},${WIRE_Y - 2}`} fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
                  <circle cx={leftX} cy={254} r="3" fill="#94a3b8" />
                </g>

                {/* Keyboard + pointer draggable Right Bridge (Moved by length slider) */}
                <g
                  role="slider"
                  tabIndex={0}
                  data-testid="sono-bridge-right"
                  aria-label={`${SONOMETER_TEXTS.labels.bridge} 2 (Right Bridge)`}
                  aria-valuemin={roundTo(leftBridgeCm + MIN_LENGTH_CM, 1)}
                  aria-valuemax={MAX_BRIDGE_POS_CM}
                  aria-valuenow={rightBridgeCm}
                  aria-valuetext={`${rightBridgeCm.toFixed(1)} cm`}
                  onPointerDown={(e) => handleBridgePointerDown('right', e)}
                  onPointerMove={handleBridgePointerMove}
                  onPointerUp={handleBridgePointerUp}
                  onPointerCancel={handleBridgePointerUp}
                  onKeyDown={(e) => handleBridgeKeyDown('right', e)}
                  className="cursor-ew-resize focus:outline-none"
                >
                  <rect x={rightX - 18} y={WIRE_Y - 8} width="36" height="46" fill="transparent" />
                  <polygon points={`${rightX - 13},264 ${rightX + 13},264 ${rightX},${WIRE_Y - 2}`} fill="#fef3c7" stroke="#b45309" strokeWidth="1.6" />
                  <circle cx={rightX} cy={254} r="3.4" fill="#f59e0b" />
                </g>
              </HighlightGroup>

              {/* Length readout between bridges */}
              <line x1={leftX} y1="210" x2={rightX} y2="210" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3 3" />
              <text x={midX} y="202" textAnchor="middle" fill="#bae6fd" fontSize="11.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                ℓ = {lengthCm.toFixed(1)} cm ({leftBridgeCm.toFixed(1)} → {rightBridgeCm.toFixed(1)})
              </text>

              <HighlightGroup partKey="pulley">
                {/* Pulley at right edge */}
                <circle cx="778" cy="242" r="14" fill="#334155" stroke="#94a3b8" strokeWidth="2.4" />
                <circle cx="778" cy="242" r="4" fill="#f59e0b" />
                <line x1="740" y1="264" x2="778" y2="242" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              </HighlightGroup>

              <HighlightGroup partKey="weight">
                {/* Vertical hanging wire + weights */}
                <line x1="792" y1="242" x2="792" y2="310" stroke={activeMaterial.wireColor} strokeWidth="2.2" />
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

              {/* Wire specs badge inside SVG (material & diameter only; derived μ kept out of diagram header) */}
              <text x="530" y="54" textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                {activeMaterial.nameEn} (ρ={activeMaterial.densityKgM3} kg/m³) · d={diameterMm.toFixed(2)} mm
              </text>

              {/* Exact Bangla Labels */}
              <text x="410" y="378" textAnchor="middle" fill="#f1f5f9" fontSize="14" fontWeight="600">
                {SONOMETER_TEXTS.labels.soundBox}
              </text>
              <text x="410" y="138" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="600">
                {SONOMETER_TEXTS.labels.wire}
              </text>
              <text x={leftX} y="331" textAnchor="middle" fill="#cbd5e1" fontSize="11.5" fontWeight="600">
                {SONOMETER_TEXTS.labels.bridge} 1
              </text>
              <text x={rightX} y="331" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="600">
                {SONOMETER_TEXTS.labels.bridge} 2
              </text>
              <text x="792" y="216" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">
                {SONOMETER_TEXTS.labels.pulley}
              </text>
              <text x="792" y="410" textAnchor="middle" fill="#fde68a" fontSize="13.5" fontWeight="600">
                {SONOMETER_TEXTS.labels.weight}
              </text>
            </svg>
        </ZoomableDiagramFrame>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3.5 md:space-y-5">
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
                    setShowHint(false);
                    setReadingWarning(null);
                    setDuplicateWarning(null);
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

          {/* Wire Diameter (d) & Material / Density (ρ) Controls for 1/d and 1/√ρ laws */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-medium text-slate-200">
                Wire Diameter (d) — 1/d Law
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {WIRE_DIAMETER_OPTIONS_MM.map((dVal) => (
                  <button
                    key={dVal}
                    type="button"
                    data-testid={`sono-dia-${dVal}`}
                    onClick={() => {
                      setDiameterMm(dVal);
                      setRiderFallen(false);
                      setShowHint(false);
                      setReadingWarning(null);
                      setDuplicateWarning(null);
                    }}
                    className={`min-h-[40px] md:min-h-0 py-1.5 text-xs font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
                      diameterMm === dVal
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {dVal.toFixed(2)} mm
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs sm:text-sm font-medium text-slate-200">
                Wire Material &amp; Density (ρ) — 1/√ρ Law
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {SONOMETER_MATERIALS.map((mat) => (
                  <button
                    key={mat.id}
                    type="button"
                    data-testid={`sono-mat-${mat.id}`}
                    onClick={() => {
                      setMaterialId(mat.id);
                      setRiderFallen(false);
                      setShowHint(false);
                      setReadingWarning(null);
                      setDuplicateWarning(null);
                    }}
                    className={`min-h-[40px] md:min-h-0 px-2 py-1.5 text-[11px] font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
                      materialId === mat.id
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-[#0b1120] text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    <div>{mat.nameEn}</div>
                    <div className="text-[10px] opacity-80">{mat.densityKgM3}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live μ = (π d² / 4) · ρ Derivation Box */}
          <div
            data-testid="sono-mu-readout"
            className="rounded-lg border border-slate-800 bg-[#0b1120] px-3 py-2 text-xs font-mono text-slate-300 flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              μ = (π d² / 4) · ρ = (π × ({diameterMm.toFixed(2)} mm)² / 4) × {activeMaterial.densityKgM3} kg/m³
            </span>
            <strong className="text-sky-300 tabular-nums">
              μ = {wireMu.toExponential(3)} kg/m ({wireMu.toFixed(6)} kg/m)
            </strong>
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
                setShowHint(false);
                setReadingWarning(null);
                setDuplicateWarning(null);
              }}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          {/* Fine Right-Bridge Length Slider (Left bridge stays fixed!) */}
          <div className="space-y-1 md:space-y-2">
            <div className="flex items-center justify-between text-[15px] md:text-sm gap-2">
              <label htmlFor="sono-len-slider" className="font-medium text-slate-200">
                Right Bridge — ℓ (cm)
              </label>
              <span className="font-mono text-sky-300 font-semibold tabular-nums">
                ℓ = {lengthCm.toFixed(1)} cm <span className="text-[11px] text-slate-400">({leftBridgeCm.toFixed(1)}→{rightBridgeCm.toFixed(1)})</span>
              </span>
            </div>
            <input
              id="sono-len-slider"
              type="range"
              min={MIN_LENGTH_CM}
              max={maxLengthFromLeft}
              step={0.1}
              value={lengthCm}
              onChange={(e) => handleSetLengthSlider(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              The slider moves only the right bridge (left bridge stays fixed at {leftBridgeCm.toFixed(1)} cm). You can also drag or use Tab and Arrow keys on either bridge in the diagram.
            </p>
          </div>

          {/* Live Readout Row */}
          <div className="grid grid-cols-4 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">T (N)</div>
              <div className="text-sm sm:text-base font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                {tensionN.toFixed(2)}
              </div>
            </div>
            <div className="border-l border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">n_wire (Hz)</div>
              <div className={`text-sm sm:text-base font-mono font-semibold tabular-nums mt-0.5 ${resonant ? 'text-emerald-400' : 'text-amber-300'}`}>
                {wireHz.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">Fork (Hz)</div>
              <div className="text-sm sm:text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {forkHz}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">Amplitude</div>
              <div className={`text-sm sm:text-base font-mono font-semibold tabular-nums mt-0.5 ${resonant ? 'text-emerald-400' : 'text-slate-300'}`}>
                {(resonanceAmplitude * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          <p className="text-[11px] font-mono text-slate-400" data-testid="sono-threshold-note">
            Resonance Threshold: |n − n_fork| ≤ {RESONANCE_TOLERANCE_PCT}% (Amplitude ≥ {(RESONANCE_MIN_AMPLITUDE * 100).toFixed(0)}%)
          </p>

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

          {readingWarning && (
            <div
              role="alert"
              data-testid="reading-warning"
              className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs sm:text-sm text-red-200"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{readingWarning}</span>
            </div>
          )}

          {duplicateWarning && (
            <div
              role="status"
              data-testid="duplicate-warning"
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs sm:text-sm text-amber-200"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{duplicateWarning}</span>
            </div>
          )}

          {/* Resonance Hint — hidden by default behind explicit button */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              data-testid="sono-hint-toggle"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-700 bg-[#0b1120] text-slate-300 hover:border-amber-500/40 hover:text-amber-300 transition-colors cursor-pointer"
            >
              {showHint ? (
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>
            {showHint && (
              <p
                data-testid="sono-hint-text"
                className="text-xs font-mono text-amber-300/90 tabular-nums"
              >
                Resonance Length (ℓ) ≈ {targetResonanceCm.toFixed(1)} cm
              </p>
            )}
          </div>

          <NoiseNotice toleranceText="±0.2 cm" />
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <div className="space-y-0.5">
              <h2 className="text-base md:text-lg font-semibold text-slate-100">{SONOMETER_TEXTS.tableHeading}</h2>
              <LocalSaveNote />
            </div>
            {readings.length > 0 && (
              <ConfirmClearButton onConfirmClear={handleClearAll} />
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">Fork</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">M<span className="hidden sm:inline"> (kg)</span></th>
                  <th className="hidden md:table-cell py-3 px-3">Wire (d, ρ)</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">ℓ<span className="hidden sm:inline"> (cm)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-3">n<span className="hidden sm:inline"> (Hz)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-3 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {SONOMETER_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => {
                    const mat = getSonometerMaterial(r.materialId ?? DEFAULT_WIRE_MATERIAL_ID);
                    const dia = r.diameterMm ?? DEFAULT_WIRE_DIAMETER_MM;
                    return (
                      <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                        <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-400">{r.index}</td>
                        <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-emerald-300">{r.forkHz}</td>
                        <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-slate-100">
                          {r.massKg.toFixed(1)}
                          <div className="md:hidden text-[10px] text-slate-400">
                            {mat.nameEn} {dia.toFixed(2)}mm
                          </div>
                        </td>
                        <td className="hidden md:table-cell py-3 px-3 text-slate-300 text-xs">
                          {mat.nameEn} · {dia.toFixed(2)}mm
                        </td>
                        <td className="py-2.5 px-2 sm:py-3 sm:px-3 text-sky-300">{r.lengthCm.toFixed(1)}</td>
                        <td className="py-2.5 px-2 sm:py-3 sm:px-3 font-semibold text-amber-400">{r.frequencyHz.toFixed(1)}</td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-right">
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
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Live Zoomed n vs 1/ℓ Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Graph: n vs 1/ℓ (m⁻¹)
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="n vs 1/ℓ straight line graph">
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
                1 / ℓ (m⁻¹)
              </text>
              <text x={15} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 15 ${padT + plotH / 2})`}>
                n (Hz)
              </text>
              {/* Reference straight line for active T, d, ρ shown once >= 3 readings */}
              {resultUnlocked && (
                <line
                  x1={xToPx(lineStartInv)}
                  y1={yToPx(clamp(lineStartN, nMin, nMax))}
                  x2={xToPx(lineEndInv)}
                  y2={yToPx(clamp(lineEndN, nMin, nMax))}
                  stroke="#38bdf8"
                  strokeWidth="1.8"
                  strokeDasharray="6 4"
                />
              )}
              {/* Recorded points */}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.invLengthM)}
                  cy={yToPx(r.frequencyHz)}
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
              Recorded Points
            </span>
            {resultUnlocked && (
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="w-4 h-0 border-t-2 border-dashed border-sky-400" />
                Reference Line (T={tensionN.toFixed(1)}N, {activeMaterial.nameEn} {diameterMm.toFixed(2)}mm)
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={SONOMETER_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result (Grouped strictly by condition — never averages across differing conditions!) */}
      <ResultSection
        readingsCount={distinctCount}
        items={[
          {
            label: summary.hasMixedConditions ? 'Condition Groups' : 'Average n (Same Condition)',
            value: summary.hasMixedConditions
              ? `${summary.groups.length} conditions`
              : summary.averageN !== null
              ? `${summary.averageN.toFixed(1)} Hz`
              : '—',
            tone: 'amber',
          },
          {
            label: 'Mean Error (%)',
            value: summary.averageFreqErrorPct !== null ? `${summary.averageFreqErrorPct.toFixed(2)}%` : '—',
            tone: 'emerald',
          },
          { label: 'Count', value: `${summary.count}`, tone: 'slate' },
        ]}
        discussion={
          <div className="space-y-2">
            <p>
              <strong className="text-slate-100">Error Definition:</strong>{' '}
              <span className="font-mono text-sky-300">
                % Error = |n_calc − n_fork| / n_fork × 100%
              </span>
              , where <span className="font-mono text-amber-300">n_calc = (1 / 2ℓ)√(T / μ)</span> and{' '}
              <span className="font-mono text-amber-300">μ = (π d² / 4)·ρ</span>.
            </p>
            {summary.hasMixedConditions && (
              <p className="text-amber-300" data-testid="sono-mixed-warning">
                Readings from different conditions (different tuning fork, load, wire diameter, or material) are not averaged together. Each condition group is shown separately below:
              </p>
            )}
            <div className="space-y-1 font-mono text-xs text-slate-300">
              {summary.groups.map((g) => (
                <div
                  key={g.key}
                  className="rounded border border-slate-800 bg-[#0b1120] px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <span>
                    Fork <strong className="text-emerald-300">{g.forkHz} Hz</strong> · M={g.massKg.toFixed(1)} kg · {g.materialName} d={g.diameterMm.toFixed(2)} mm ({g.count}x)
                  </span>
                  <span className="text-sky-300">
                    Avg ℓ = {g.averageLengthCm.toFixed(1)} cm · Avg n = {g.averageN.toFixed(1)} Hz · Err = {g.averageFreqErrorPct.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SONOMETER_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={SONOMETER_TEXTS.vivaHeading} questions={SONOMETER_VIVA} />
    </ExperimentShell>
  );
};
