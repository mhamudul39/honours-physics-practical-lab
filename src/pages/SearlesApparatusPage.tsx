import React, { useMemo, useRef, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import {
  SEARLES_REPORT,
  SEARLES_TEXTS,
  SEARLES_VIVA,
} from '../data/experimentsContent';
import {
  LOAD_STEP_KG,
  MAX_LOAD_KG,
  MIN_LOAD_KG,
  SEARLES_L_CM,
  SEARLES_R_CM,
  SearlesReading,
  TRUE_Y_PA,
  calculateExtensionMm,
  clamp,
  computeSearlesSummary,
  createSearlesReading,
  formatSciPa,
  roundTo,
} from '../utils/searlesApparatus';
import { ExperimentShell, HighlightGroup } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface SearlesApparatusPageProps {
  onBackHome: () => void;
}

export const SearlesApparatusPage: React.FC<SearlesApparatusPageProps> = ({
  onBackHome,
}) => {
  const [loadKg, setLoadKg] = useState<number>(1.5);
  const [readings, setReadings] = useState<SearlesReading[]>([]);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(1);

  const extensionMm = useMemo(
    () => calculateExtensionMm(loadKg, TRUE_Y_PA),
    [loadKg]
  );

  const summary = useMemo(
    () => computeSearlesSummary(readings, TRUE_Y_PA),
    [readings]
  );

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => {
        const eM = r.extensionMm / 1000;
        return {
          title: `Reading #${r.index} (M = ${r.loadKg.toFixed(1)} kg)`,
          expression: `Y = (${r.loadKg.toFixed(1)} × 9.81 × 2.00) / (π × (2.5×10⁻⁴)² × ${eM.toExponential(3)})`,
          result: `Y = ${formatSciPa(r.calculatedYPa)}`,
        };
      }),
    [readings]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (
      readings.length === 0 ||
      summary.averageYPa === null ||
      summary.percentError === null
    ) {
      return [];
    }
    const vals = readings.map((r) => formatSciPa(r.calculatedYPa)).join(' + ');
    return [
      `Average Y = (${vals}) / ${readings.length} = ${formatSciPa(summary.averageYPa)}`,
      `Error (%) = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [readings, summary]);

  const handleLoadStep = (delta: number) => {
    setLoadKg((prev) => clamp(roundTo(prev + delta, 1), MIN_LOAD_KG, MAX_LOAD_KG));
  };

  const handleAddReading = () => {
    const seq = nextSeqRef.current++;
    const id = `sr-${Date.now()}-${seq}`;
    const loadNow = loadKg;
    setReadings((prev) => [
      ...prev,
      createSearlesReading(id, prev.length + 1, loadNow),
    ]);
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, index: i + 1 }))
    );
  };

  // Visual wire drop (exaggerated smoothly so every 0.5 kg step is clearly visible)
  const dropPx = extensionMm * 14;
  const numWeights = Math.round(loadKg / 0.5);

  // Graph: Load M (kg) vs Extension e (mm) straight line (zoomed to data/curve range)
  const GW = 540;
  const GH = 250;
  const padL = 54;
  const padR = 20;
  const padT = 20;
  const padB = 42;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const mMin = 0;
  const mMax = 5.5;
  const eMin = 0;
  const eMax = 2.7;
  const xToPx = (m: number) => padL + ((m - mMin) / (mMax - mMin)) * plotW;
  const yToPx = (e: number) => padT + plotH - ((e - eMin) / (eMax - eMin)) * plotH;

  return (
    <ExperimentShell
      experimentId="searles-apparatus"
      title={SEARLES_TEXTS.title}
      subtitle={SEARLES_TEXTS.subtitle}
      printButtonLabel={SEARLES_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="Y = (M · g · L) / (π · r² · e)  ·  L = 200 cm  ·  r = 0.025 cm"
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={SEARLES_TEXTS.title}
          subtitle={SEARLES_TEXTS.subtitle}
          tableHeading={SEARLES_TEXTS.tableHeading}
          content={SEARLES_REPORT}
          columns={['#', 'M (kg)', 'e (mm)', 'Y (Pa)']}
          rows={readings.map((r) => [
            r.index,
            r.loadKg.toFixed(1),
            r.extensionMm.toFixed(3),
            formatSciPa(r.calculatedYPa),
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: 'Average Y',
              value: summary.averageYPa !== null ? formatSciPa(summary.averageYPa) : '—',
            },
            {
              label: 'Error (%)',
              value: summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            },
            { label: 'L / r', value: `${SEARLES_L_CM} cm / ${SEARLES_R_CM} cm` },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums shrink-0">
              <span className="text-amber-400">M:{loadKg.toFixed(1)}</span>
              <span className="text-sky-300">e:{extensionMm.toFixed(2)}</span>
            </div>
            <input
              type="range"
              aria-label="Load M (kg)"
              min={MIN_LOAD_KG}
              max={MAX_LOAD_KG}
              step={LOAD_STEP_KG}
              value={loadKg}
              onChange={(e) => setLoadKg(parseFloat(e.target.value))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadStep(-LOAD_STEP_KG)}
              disabled={loadKg <= MIN_LOAD_KG}
              aria-label="Decrease load 0.5 kg"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleLoadStep(LOAD_STEP_KG)}
              disabled={loadKg >= MAX_LOAD_KG}
              aria-label="Increase load 0.5 kg"
              className="inline-flex items-center justify-center min-h-[44px] w-11 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="sr-mobile-add-reading"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{SEARLES_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {SEARLES_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>M: <strong className="text-amber-400">{loadKg.toFixed(1)} kg</strong></span>
            <span aria-hidden="true">·</span>
            <span>e: <strong className="text-sky-300">{extensionMm.toFixed(3)} mm</strong></span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0f172a] overflow-hidden">
          <div className="md:overflow-x-auto">
            <svg
              viewBox="0 0 920 460"
              className="block w-full max-h-[215px] sm:max-h-[340px] md:max-h-none md:min-w-[720px] md:min-h-[400px] h-auto select-none"
              data-testid="searles-svg"
              role="img"
              aria-label={SEARLES_TEXTS.apparatusHeading}
            >
              <defs>
                <linearGradient id="slMetal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#334155" />
                  <stop offset="50%" stopColor="#64748b" />
                  <stop offset="100%" stopColor="#1e293b" />
                </linearGradient>
                <linearGradient id="slBrass" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              <rect width="920" height="460" fill="#0d1526" />

              {/* Rigid Ceiling Support Beam */}
              <rect x="170" y="28" width="380" height="22" rx="4" fill="url(#slMetal)" stroke="#94a3b8" strokeWidth="1.4" />
              <circle cx="290" cy="50" r="6" fill="#eab308" stroke="#78350f" />
              <circle cx="430" cy="50" r="6" fill="#eab308" stroke="#78350f" />

              {/* Reference Wire (Left - constant length) */}
              <HighlightGroup partKey="referenceWire">
                <line x1="290" y1="50" x2="290" y2="230" stroke="#94a3b8" strokeWidth="2.4" />
              </HighlightGroup>

              {/* Experimental Test Wire (Right - stretches by dropPx) */}
              <HighlightGroup partKey="testWire">
                <line
                  x1="430"
                  y1="50"
                  x2="430"
                  y2={230 + dropPx}
                  stroke="#f59e0b"
                  strokeWidth="2.6"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </HighlightGroup>

              {/* Left Reference Frame */}
              <HighlightGroup partKey="frame">
                <g>
                  <rect x="260" y="220" width="60" height="72" rx="5" fill="none" stroke="#94a3b8" strokeWidth="4" />
                  {/* Constant dead load */}
                  <line x1="290" y1="292" x2="290" y2="334" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="268" y="334" width="44" height="20" rx="3" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
                  <text x="290" y="348" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                    Dead
                  </text>
                </g>
              </HighlightGroup>

              {/* Right Test Frame (moves downward by dropPx) */}
              <g
                style={{
                  transform: `translateY(${dropPx}px)`,
                  transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                <HighlightGroup partKey="frame">
                  <rect x="400" y="220" width="60" height="72" rx="5" fill="none" stroke="#f59e0b" strokeWidth="4" />
                </HighlightGroup>
                {/* Hanger rod */}
                <line x1="430" y1="292" x2="430" y2="322" stroke="#e2e8f0" strokeWidth="2.2" />
                {/* Slotted weights in 0.5 kg steps */}
                <HighlightGroup partKey="weight">
                  {Array.from({ length: Math.min(10, numWeights) }).map((_, i) => (
                    <rect
                      key={i}
                      x="402"
                      y={322 + i * 7.5}
                      width="56"
                      height="6"
                      rx="1.5"
                      fill="url(#slBrass)"
                      stroke="#451a03"
                      strokeWidth="0.7"
                    />
                  ))}
                </HighlightGroup>
              </g>

              {/* Spirit Level bridge between the two frames */}
              <HighlightGroup partKey="frame">
                <line
                  x1="320"
                  y1="256"
                  x2="400"
                  y2={256 + dropPx}
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeLinecap="round"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
                {/* Bubble inside spirit level */}
                <circle
                  cx={360 + Math.min(18, dropPx * 0.45)}
                  cy={256 + dropPx / 2}
                  r="4"
                  fill="#ecfdf5"
                  style={{ transition: 'all 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </HighlightGroup>

              {/* Magnified Micrometer Screw Gauge Panel on Right */}
              <HighlightGroup partKey="screwGauge">
              <g transform="translate(585, 114)">
                <rect x="0" y="0" width="286" height="206" rx="12" fill="#1e293b" stroke="#475569" strokeWidth="1.6" />
                <text x="143" y="28" textAnchor="middle" fill="#f1f5f9" fontSize="14.5" fontWeight="600">
                  {SEARLES_TEXTS.labels.screwGauge}
                </text>

                {/* Main sleeve barrel */}
                <rect x="26" y="66" width="160" height="36" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.2" />
                <line x1="34" y1="84" x2="178" y2="84" stroke="#0f172a" strokeWidth="1.5" />
                {[0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((mm) => {
                  const tx = 40 + mm * 44;
                  const isMajor = Number.isInteger(mm);
                  return (
                    <g key={mm}>
                      <line
                        x1={tx}
                        y1={isMajor ? 72 : 78}
                        x2={tx}
                        y2={isMajor ? 94 : 90}
                        stroke="#0f172a"
                        strokeWidth={isMajor ? 1.5 : 1}
                      />
                      {isMajor && (
                        <text
                          x={tx}
                          y="128"
                          textAnchor="middle"
                          fill="#cbd5e1"
                          fontSize="10.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                        >
                          {mm}
                        </text>
                      )}
                    </g>
                  );
                })}
                <text x="196" y="128" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">
                  mm
                </text>

                {/* Movable thimble shifting by extension */}
                <g
                  style={{
                    transform: `translateX(${clamp(extensionMm * 44, 0, 132)}px)`,
                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <rect x="40" y="56" width="68" height="56" rx="4" fill="#334155" stroke="#f59e0b" strokeWidth="1.8" />
                  <line x1="48" y1="62" x2="48" y2="106" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2 3" />
                  <line x1="90" y1="60" x2="90" y2="108" stroke="#64748b" strokeWidth="1.2" />
                  <polygon points="40,84 47,80 47,88" fill="#f59e0b" />
                </g>

                {/* Live digital extension readout */}
                <rect x="42" y="144" width="202" height="42" rx="6" fill="#0b1120" stroke="#334155" strokeWidth="1.2" />
                <text
                  x="143"
                  y="171"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="18"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="700"
                >
                  e = {extensionMm.toFixed(3)} mm
                </text>
              </g>
              </HighlightGroup>

              {/* Clear Bangla Labels */}
              <g fontSize="13.5" fontWeight="600">
                <text x="276" y="136" textAnchor="end" fill="#cbd5e1">
                  {SEARLES_TEXTS.labels.referenceWire}
                </text>
                <text x="444" y="136" textAnchor="start" fill="#fde68a">
                  {SEARLES_TEXTS.labels.testWire}
                </text>
                <text x="242" y="260" textAnchor="end" fill="#e2e8f0">
                  {SEARLES_TEXTS.labels.frame}
                </text>
                <text x="488" y="346" textAnchor="start" fill="#fde68a">
                  {SEARLES_TEXTS.labels.weight} ({loadKg.toFixed(1)} kg)
                </text>
                <text x="360" y="428" textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontFamily="IBM Plex Mono, monospace">
                  L = {SEARLES_L_CM} cm · r = {SEARLES_R_CM} cm
                </text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3 md:space-y-5">
          <div className="space-y-2 md:space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[15px] md:text-sm font-medium text-slate-200">
                {SEARLES_TEXTS.labels.weight} — M (kg)
              </span>
              <span className="text-sm font-mono font-semibold text-amber-400 tabular-nums">
                {loadKg.toFixed(1)} kg
              </span>
            </div>

            <div className="flex items-center gap-2.5 md:gap-3">
              <button
                type="button"
                onClick={() => handleLoadStep(-LOAD_STEP_KG)}
                disabled={loadKg <= MIN_LOAD_KG}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
                0.5 kg
              </button>
              <button
                type="button"
                onClick={() => handleLoadStep(LOAD_STEP_KG)}
                disabled={loadKg >= MAX_LOAD_KG}
                data-testid="sr-add-weight"
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 py-2.5 text-sm font-semibold rounded-lg border border-slate-700 bg-slate-800 text-slate-100 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                0.5 kg
              </button>
            </div>

            <input
              type="range"
              aria-label="Load M (kg)"
              min={MIN_LOAD_KG}
              max={MAX_LOAD_KG}
              step={LOAD_STEP_KG}
              value={loadKg}
              onChange={(e) => setLoadKg(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">M (kg)</div>
              <div className="text-base font-mono font-semibold text-amber-400 tabular-nums mt-0.5">
                {loadKg.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">e (mm)</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {extensionMm.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">L / r (cm)</div>
              <div className="text-xs sm:text-sm font-mono font-semibold text-slate-200 tabular-nums mt-1">
                200 / 0.025
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddReading}
            data-testid="sr-add-reading"
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {SEARLES_TEXTS.addReadingButton}
          </button>
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <h2 className="text-base md:text-lg font-semibold text-slate-100">{SEARLES_TEXTS.tableHeading}</h2>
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
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">e<span className="hidden sm:inline"> (mm)</span></th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Y<span className="hidden sm:inline"> (Pa)</span></th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — {SEARLES_TEXTS.addReadingButton} —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums">
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-100">{r.loadKg.toFixed(1)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">{r.extensionMm.toFixed(3)}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 font-semibold text-amber-400">{formatSciPa(r.calculatedYPa)}</td>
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

      {/* Section 4: Live Zoomed Load vs Extension Graph */}
      <section id="graph" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Graph: Load (M) vs Extension (e)
          </h3>
          <div className="rounded-lg bg-[#0b1120] border border-slate-800/80 p-2">
            <svg viewBox={`0 0 ${GW} ${GH}`} className="w-full h-auto block" role="img" aria-label="Load vs Extension straight line graph">
              {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((e) => (
                <g key={e}>
                  <line x1={padL} y1={yToPx(e)} x2={GW - padR} y2={yToPx(e)} stroke="#1e293b" strokeWidth="1" />
                  <text x={padL - 8} y={yToPx(e) + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {e.toFixed(1)}
                  </text>
                </g>
              ))}
              {[0, 1, 2, 3, 4, 5].map((m) => (
                <g key={m}>
                  <line x1={xToPx(m)} y1={padT} x2={xToPx(m)} y2={padT + plotH} stroke="#1e293b" strokeWidth="1" />
                  <text x={xToPx(m)} y={padT + plotH + 16} textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                    {m}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <line x1={padL} y1={padT + plotH} x2={GW - padR} y2={padT + plotH} stroke="#475569" strokeWidth="1.2" />
              <text x={padL + plotW / 2} y={GH - 8} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                Load M (kg)
              </text>
              <text x={15} y={padT + plotH / 2} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono, monospace" transform={`rotate(-90 15 ${padT + plotH / 2})`}>
                e (mm)
              </text>
              {/* Theoretical Hooke's law straight line */}
              <line
                x1={xToPx(0)}
                y1={yToPx(0)}
                x2={xToPx(5)}
                y2={yToPx(calculateExtensionMm(5, TRUE_Y_PA))}
                stroke="#38bdf8"
                strokeWidth="1.8"
                strokeDasharray="6 4"
              />
              {/* Recorded points */}
              {readings.map((r) => (
                <circle
                  key={r.id}
                  cx={xToPx(r.loadKg)}
                  cy={yToPx(clamp(r.extensionMm, eMin, eMax))}
                  r="5"
                  fill="#f59e0b"
                  stroke="#0b1120"
                  strokeWidth="1.8"
                />
              ))}
            </svg>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" />Recorded</span>
            <span className="inline-flex items-center gap-1.5 text-sky-300"><span className="w-4 h-0.5 bg-sky-400" />Hooke&apos;s Law Fit</span>
          </div>
        </div>
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={SEARLES_REPORT.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        items={[
          {
            label: 'Average Y',
            value: summary.averageYPa !== null ? formatSciPa(summary.averageYPa) : '—',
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
      <PrecautionsSection items={SEARLES_REPORT.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection heading={SEARLES_TEXTS.vivaHeading} questions={SEARLES_VIVA} />
    </ExperimentShell>
  );
};
