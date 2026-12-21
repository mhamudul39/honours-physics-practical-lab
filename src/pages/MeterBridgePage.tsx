import React, { useMemo, useRef, useState } from 'react';
import { Plus, Power } from 'lucide-react';
import {
  EXACT_BANGLA_TEXTS,
  LAB_REPORT_SECTIONS,
  VIVA_QUESTIONS,
} from '../data/labContent';
import { STANDING_TEXTS } from '../data/experimentsContent';
import {
  BridgeReading,
  MAX_RESISTANCE_OHM,
  MIN_RESISTANCE_OHM,
  TRUE_UNKNOWN_RESISTANCE_OHM,
  calculateBalancePoint,
  calculateGalvanometerDeflection,
  clamp,
  computeExperimentSummary,
  createReading,
  isNearBalance,
  roundTo,
} from '../utils/meterBridge';
import { ExperimentShell } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { MeterBridgeApparatus } from '../components/MeterBridgeApparatus';
import { ReadingsGraph } from '../components/ReadingsGraph';
import { DataTableAndResult } from '../components/DataTableAndResult';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface MeterBridgePageProps {
  onBackHome: () => void;
}

export const MeterBridgePage: React.FC<MeterBridgePageProps> = ({
  onBackHome,
}) => {
  const [knownS, setKnownS] = useState<number>(10);
  const [jockeyL, setJockeyL] = useState<number>(35.0);
  const [keyClosed, setKeyClosed] = useState<boolean>(true);
  const [readings, setReadings] = useState<BridgeReading[]>([]);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const nextSeqRef = useRef<number>(1);
  const [lastAddedHint, setLastAddedHint] = useState<string | null>(null);

  const balanceL = useMemo(
    () => calculateBalancePoint(TRUE_UNKNOWN_RESISTANCE_OHM, knownS),
    [knownS]
  );

  const deflection = useMemo(
    () => calculateGalvanometerDeflection(jockeyL, balanceL, keyClosed),
    [jockeyL, balanceL, keyClosed]
  );

  const balanced = useMemo(
    () => isNearBalance(jockeyL, balanceL, keyClosed),
    [jockeyL, balanceL, keyClosed]
  );

  const summary = useMemo(
    () => computeExperimentSummary(readings, TRUE_UNKNOWN_RESISTANCE_OHM),
    [readings]
  );

  const calculationSteps = useMemo<CalculationStep[]>(
    () =>
      readings.map((r) => ({
        title: `Reading #${r.index}`,
        expression: `X = ${r.knownS.toFixed(1)} × ${r.balanceL.toFixed(1)} / (100 − ${r.balanceL.toFixed(1)}) = ${r.knownS.toFixed(1)} × ${r.balanceL.toFixed(1)} / ${r.complementL.toFixed(1)}`,
        result: `X = ${r.calculatedX.toFixed(2)} Ω`,
      })),
    [readings]
  );

  const calculationSummary = useMemo<string[]>(() => {
    if (
      readings.length === 0 ||
      summary.averageX === null ||
      summary.percentError === null
    ) {
      return [];
    }
    const vals = readings.map((r) => r.calculatedX.toFixed(2)).join(' + ');
    return [
      `Average X = (${vals}) / ${readings.length} = ${summary.averageX.toFixed(2)} Ω`,
      `Error (%) = |${summary.averageX.toFixed(2)} − ${TRUE_UNKNOWN_RESISTANCE_OHM.toFixed(2)}| / ${TRUE_UNKNOWN_RESISTANCE_OHM.toFixed(2)} × 100 = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [readings, summary]);

  const handleResistanceChange = (rawValue: number) => {
    if (Number.isNaN(rawValue)) return;
    setKnownS(clamp(roundTo(rawValue, 1), MIN_RESISTANCE_OHM, MAX_RESISTANCE_OHM));
  };

  const handleAddReading = () => {
    const seq = nextSeqRef.current++;
    const id = `r-${Date.now()}-${seq}`;
    const sNow = knownS;
    const lNow = jockeyL;
    setReadings((prev) => {
      const row = createReading(id, prev.length + 1, sNow, lNow);
      setLastAddedHint(
        `#${row.index} · S=${row.knownS.toFixed(1)} Ω · l=${row.balanceL.toFixed(1)} cm · X=${row.calculatedX.toFixed(2)} Ω`
      );
      return [...prev, row];
    });
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) =>
      prev
        .filter((r) => r.id !== id)
        .map((r, idx) => ({ ...r, index: idx + 1 }))
    );
  };

  const handleClearAll = () => {
    setReadings([]);
    setLastAddedHint(null);
  };

  const galvoStatusText = !keyClosed
    ? 'OFF'
    : balanced
    ? '0 · NULL'
    : deflection < 0
    ? `← ${deflection.toFixed(1)}`
    : `+${deflection.toFixed(1)} →`;

  return (
    <ExperimentShell
      experimentId="meter-bridge"
      title={EXACT_BANGLA_TEXTS.title}
      subtitle={EXACT_BANGLA_TEXTS.subtitle}
      printButtonLabel={EXACT_BANGLA_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula="X = S · l / (100 − l) · l = 100 · X / (X + S)"
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title={EXACT_BANGLA_TEXTS.title}
          subtitle={EXACT_BANGLA_TEXTS.subtitle}
          tableHeading={EXACT_BANGLA_TEXTS.tableHeading}
          content={LAB_REPORT_SECTIONS}
          columns={['#', 'S (Ω)', 'l (cm)', '100 − l (cm)', 'X (Ω)']}
          rows={readings.map((r) => [
            r.index,
            r.knownS.toFixed(1),
            r.balanceL.toFixed(1),
            r.complementL.toFixed(1),
            r.calculatedX.toFixed(2),
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            {
              label: EXACT_BANGLA_TEXTS.resultLabel,
              value: summary.averageX !== null ? `${summary.averageX.toFixed(2)} Ω` : '—',
            },
            {
              label: 'Error (%)',
              value: summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            },
            {
              label: 'Total Readings',
              value: `${summary.count}`,
            },
          ]}
        />
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums shrink-0">
              <span className="text-sky-300 font-semibold">l:{jockeyL.toFixed(1)}</span>
              <span className={!keyClosed ? 'text-slate-400' : balanced ? 'text-emerald-400 font-semibold' : 'text-amber-300'}>
                G:{galvoStatusText}
              </span>
            </div>
            <input
              type="range"
              aria-label={`${EXACT_BANGLA_TEXTS.labels.jockey} l (cm)`}
              min={0.5}
              max={99.5}
              step={0.1}
              value={jockeyL}
              onChange={(e) => setJockeyL(roundTo(parseFloat(e.target.value), 1))}
              className="lab-slider flex-1 min-w-0 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={keyClosed}
              onClick={() => setKeyClosed((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold rounded-lg border shrink-0 whitespace-nowrap cursor-pointer ${
                keyClosed
                  ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              <Power className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{keyClosed ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={handleAddReading}
              data-testid="mobile-add-reading-btn"
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{EXACT_BANGLA_TEXTS.addReadingButton}</span>
            </button>
          </div>
        </MobileStickyBar>
      }
    >
      {/* Section 1: Apparatus Setup */}
      <section id="apparatus" className="scroll-mt-20 space-y-2 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {EXACT_BANGLA_TEXTS.apparatusHeading}
          </h2>
          <div className="flex items-center gap-2.5 md:gap-3 text-xs font-mono text-slate-400 tabular-nums">
            <span>
              {EXACT_BANGLA_TEXTS.labels.jockey}:{' '}
              <strong className="text-amber-400">{jockeyL.toFixed(1)} cm</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              G:{' '}
              <strong
                className={
                  !keyClosed
                    ? 'text-slate-400'
                    : balanced
                    ? 'text-emerald-400'
                    : 'text-sky-300'
                }
              >
                {galvoStatusText}
              </strong>
            </span>
          </div>
        </div>

        <MeterBridgeApparatus
          knownS={knownS}
          jockeyL={jockeyL}
          onJockeyChange={setJockeyL}
          deflection={deflection}
          keyClosed={keyClosed}
          onToggleKey={() => setKeyClosed((prev) => !prev)}
          isBalanced={balanced}
        />
      </section>

      {/* Section 2: Interactive Controls */}
      <section id="readings" className="scroll-mt-20 space-y-2.5 md:space-y-4">
        <h2 className="text-base md:text-lg font-semibold text-slate-100">
          {EXACT_BANGLA_TEXTS.readingHeading}
        </h2>

        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-5 flex flex-col justify-between space-y-3.5 md:space-y-6">
          {/* Resistance Box S Slider & Numeric Input */}
          <div className="space-y-1.5 md:space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="resistance-s-input"
                className="text-[15px] md:text-sm font-medium text-slate-200"
              >
                {EXACT_BANGLA_TEXTS.labels.resistanceBox} — S (Ω)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="resistance-s-input"
                  type="number"
                  min={MIN_RESISTANCE_OHM}
                  max={MAX_RESISTANCE_OHM}
                  step={0.5}
                  value={knownS}
                  onChange={(e) => handleResistanceChange(parseFloat(e.target.value))}
                  className="w-20 min-h-[44px] md:min-h-0 px-2.5 py-1.5 text-right text-sm font-mono tabular-nums rounded-md bg-[#0b1120] border border-slate-700 text-amber-400 focus:outline-none focus:border-amber-500"
                />
                <span className="text-xs font-mono text-slate-400">Ω</span>
              </div>
            </div>
            <input
              type="range"
              aria-label={`${EXACT_BANGLA_TEXTS.labels.resistanceBox} S (Ω)`}
              min={MIN_RESISTANCE_OHM}
              max={MAX_RESISTANCE_OHM}
              step={0.5}
              value={knownS}
              onChange={(e) => handleResistanceChange(parseFloat(e.target.value))}
              className="lab-slider w-full cursor-pointer"
            />
            <div className="hidden sm:flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
              <span>1 Ω</span>
              <span>12.5 Ω</span>
              <span>25 Ω</span>
              <span>37.5 Ω</span>
              <span>50 Ω</span>
            </div>
          </div>

          {/* Fine Jockey Position Slider */}
          <div className="space-y-1.5 md:space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <label
                htmlFor="jockey-l-slider"
                className="text-[15px] md:text-sm font-medium text-slate-200"
              >
                {EXACT_BANGLA_TEXTS.labels.jockey} — l (cm)
              </label>
              <span
                className="text-sm font-mono font-semibold text-sky-300 tabular-nums"
                data-testid="live-jockey-l"
              >
                {jockeyL.toFixed(1)} cm
              </span>
            </div>
            <input
              id="jockey-l-slider"
              type="range"
              min={0.5}
              max={99.5}
              step={0.1}
              value={jockeyL}
              onChange={(e) => setJockeyL(roundTo(parseFloat(e.target.value), 1))}
              className="lab-slider w-full cursor-pointer"
            />
            <div className="hidden sm:flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
              <span>0 cm</span>
              <span>25 cm</span>
              <span>50 cm</span>
              <span>75 cm</span>
              <span>100 cm</span>
            </div>
          </div>

          {/* Live Numeric Readout Strip */}
          <div className="grid grid-cols-3 gap-2 md:gap-3 py-2 md:py-3 border-y border-slate-800/90 text-center">
            <div>
              <div className="text-[11px] font-mono text-slate-400">l (cm)</div>
              <div className="text-base font-mono font-semibold text-sky-300 tabular-nums mt-0.5">
                {jockeyL.toFixed(1)}
              </div>
            </div>
            <div className="border-x border-slate-800/90">
              <div className="text-[11px] font-mono text-slate-400">100 − l (cm)</div>
              <div className="text-base font-mono font-semibold text-slate-200 tabular-nums mt-0.5">
                {(100 - jockeyL).toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-slate-400">G</div>
              <div
                className={`text-base font-mono font-semibold tabular-nums mt-0.5 ${
                  !keyClosed
                    ? 'text-slate-500'
                    : balanced
                    ? 'text-emerald-400'
                    : 'text-amber-300'
                }`}
                data-testid="live-galvo-status"
              >
                {galvoStatusText}
              </div>
            </div>
          </div>

          {/* Action Row: Plug Key Toggle + Add Reading Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 md:gap-3">
            <button
              type="button"
              aria-pressed={keyClosed}
              onClick={() => setKeyClosed((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                keyClosed
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{EXACT_BANGLA_TEXTS.labels.plugKey}: {keyClosed ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={handleAddReading}
              data-testid="add-reading-btn"
              className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{EXACT_BANGLA_TEXTS.addReadingButton}</span>
            </button>
          </div>

          {lastAddedHint && (
            <p className="text-xs font-mono text-emerald-300/90 tabular-nums">
              + {lastAddedHint}
            </p>
          )}
        </div>
      </section>

      {/* Section 3: Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-4">
        <DataTableAndResult
          readings={readings}
          summary={summary}
          onDeleteReading={handleDeleteReading}
          onClearAll={handleClearAll}
          showResultSummary={false}
        />
      </section>

      {/* Section 4: Live Interactive Recharts Graph */}
      <section id="graph" className="scroll-mt-20 space-y-3">
        <ReadingsGraph
          readings={readings}
          averageX={summary.averageX}
          knownS={knownS}
          jockeyL={jockeyL}
        />
      </section>

      {/* Section 5: Calculation */}
      <CalculationSection
        formula={LAB_REPORT_SECTIONS.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Section 6: Result */}
      <ResultSection
        heading={STANDING_TEXTS.resultHeading}
        items={[
          {
            label: EXACT_BANGLA_TEXTS.resultLabel,
            value: summary.averageX !== null ? `${summary.averageX.toFixed(2)} Ω` : '—',
            tone: 'amber',
            testId: 'average-x-value',
          },
          {
            label: 'Error (%)',
            value: summary.percentError !== null ? `${summary.percentError.toFixed(2)}%` : '—',
            tone: summary.percentError !== null && summary.percentError <= 1.5 ? 'emerald' : 'amber',
            testId: 'percent-error-value',
          },
          {
            label: 'Count / Range',
            value: `${summary.count}`,
            tone: 'slate',
            subValue:
              summary.minX !== null && summary.maxX !== null
                ? `(${summary.minX.toFixed(2)}–${summary.maxX.toFixed(2)} Ω)`
                : undefined,
          },
        ]}
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={LAB_REPORT_SECTIONS.precautions} />

      {/* Section 8: Viva Questions */}
      <GenericVivaSection
        heading={EXACT_BANGLA_TEXTS.vivaHeading}
        questions={VIVA_QUESTIONS}
      />
    </ExperimentShell>
  );
};
