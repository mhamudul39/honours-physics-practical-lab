import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Target,
  Trash2,
} from 'lucide-react';
import {
  MICHELSON_REPORT,
  MICHELSON_TEXTS,
  MICHELSON_VIVA,
} from '../data/content/michelson-interferometer';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphSeries } from '../utils/printGraphMath';
import {
  MICHELSON_D_MAX_UM,
  MICHELSON_D_MIN_UM,
  MICHELSON_FRINGE_PRESETS,
  MICHELSON_SOURCES,
  MICHELSON_SOURCE_LIST,
  MichelsonReading,
  MichelsonSourceId,
  buildMichelsonReading,
  clampDisplacementUm,
  computeDisplacementForFringesUm,
  computeMichelsonLiveState,
  computeMichelsonSummary,
  validateMichelsonReading,
} from '../utils/michelsonInterferometer';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MichelsonGraph } from '../components/MichelsonGraph';
import { MichelsonInterferometerSvg } from '../components/MichelsonInterferometerSvg';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';

const SLUG = 'michelson-interferometer';

export const MichelsonInterferometerPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const initialSetup = useMemo(
    () => loadInitialSettings(SLUG, { sourceId: 'hene-red' as MichelsonSourceId }),
    []
  );
  // Light source starts strictly OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [sourceId, setSourceId] = useState<MichelsonSourceId>(initialSetup.sourceId);
  const [displacementUm, setDisplacementUm] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings, clearReadings] = useExperimentReadings<MichelsonReading>(SLUG, {
    dedupeKey: (r) => String(r.fringeCountN),
  });

  usePersistExperimentSettings(SLUG, { sourceId });

  const live = useMemo(
    () => computeMichelsonLiveState(powerOn, sourceId, displacementUm),
    [powerOn, sourceId, displacementUm]
  );

  const validation = useMemo(
    () => validateMichelsonReading(live, readings),
    [live, readings]
  );

  const summary = useMemo(
    () => computeMichelsonSummary(readings, sourceId),
    [readings, sourceId]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'Monochromatic light source switched ON. Advance mirror M₁ in one direction and count fringes crossing the crosswire.'
          : 'Monochromatic light source switched OFF.'
      );
      return next;
    });
  };

  const handleAdvanceToFringes = (targetN: number) => {
    const targetD = computeDisplacementForFringesUm(targetN, sourceId);
    setDisplacementUm(targetD);
    setStatusMessage(
      powerOn
        ? `Advanced mirror M₁ to d = ${targetD.toFixed(2)} μm (${targetN} bright fringes crossed the reference mark).`
        : `Set micrometer to d = ${targetD.toFixed(2)} μm. Switch ON the light source to verify fringes and record.`
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record this reading.');
      return;
    }
    const row = buildMichelsonReading(live);
    if (!row) {
      setStatusMessage('Centre a bright fringe on the reference crosswire first.');
      return;
    }
    setReadings((prev) => [...prev, row].sort((a, b) => a.fringeCountN - b.fringeCountN));
    setStatusMessage(
      `Recorded N = ${row.fringeCountN} fringes at mirror displacement d = ${row.displacementUm.toFixed(2)} μm.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Reading removed from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStatusMessage('All recorded readings cleared.');
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSourceId) {
      setSourceId(summary.recordedSourceId);
      setStatusMessage('Restored recorded monochromatic light source.');
    }
  };

  const handleResetBench = () => {
    setPowerOn(false);
    setSourceId('hene-red');
    setDisplacementUm(0);
    setStatusMessage('Interferometer reset (light source OFF, micrometer at 0.00 μm).');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (readings.length === 0) return [];
    const steps: CalculationStep[] = readings.map((r, idx) => ({
      title: `${idx + 1}. Reading #${idx + 1} (N = ${r.fringeCountN} fringes)`,
      expression: `2d = 2 × ${r.displacementUm.toFixed(2)} μm = ${(2 * r.displacementUm).toFixed(2)} μm | d / N = ${(r.displacementUm / r.fringeCountN).toFixed(4)} μm/fringe`,
      result: summary.isUnlocked
        ? `λ = ${((2 * r.displacementUm * 1000) / r.fringeCountN).toFixed(1)} nm`
        : `d = ${r.displacementUm.toFixed(2)} μm`,
    }));

    if (
      summary.isUnlocked &&
      summary.fit &&
      summary.lambdaSlopeNm !== null &&
      summary.lambdaRowMeanNm !== null
    ) {
      steps.push({
        title: `${readings.length + 1}. Linear Regression Slope of d vs N`,
        expression: `OLS slope across N = ${summary.fit.minN} to ${summary.fit.maxN} fringes (d = (λ / 2) · N)`,
        result: `slope = ${summary.fit.slopeUmPerFringe.toFixed(4)} μm/fringe`,
      });
      steps.push({
        title: `${readings.length + 2}. Wavelength λ from Graph Slope`,
        expression: `λ = 2 × slope = 2 × ${summary.fit.slopeUmPerFringe.toFixed(4)} μm × 1000 nm/μm`,
        result: `λ = ${summary.lambdaSlopeNm.toFixed(1)} nm`,
      });
      steps.push({
        title: `${readings.length + 3}. Cross-Check via Mean of Row-by-Row 2d / N`,
        expression: `Mean of (2d / N) over ${readings.length} recorded mirror displacements`,
        result: `λ_mean = ${summary.lambdaRowMeanNm.toFixed(1)} nm`,
      });
    }
    return steps;
  }, [readings, summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.lambdaSlopeNm === null ||
      summary.standardLambdaNm === null ||
      summary.percentError === null ||
      !summary.recordedSourceId
    ) {
      return [];
    }
    const spec = MICHELSON_SOURCES[summary.recordedSourceId];
    return [
      `Measured Wavelength λ (2 × slope) = ${summary.lambdaSlopeNm.toFixed(1)} nm`,
      `Standard Reference (${spec.revealedName}) = ${summary.standardLambdaNm.toFixed(1)} nm`,
      `Percentage Error = |${summary.lambdaSlopeNm.toFixed(1)} − ${summary.standardLambdaNm.toFixed(1)}| / ${summary.standardLambdaNm.toFixed(1)} × 100% = ${summary.percentError.toFixed(2)}%`,
    ];
  }, [summary]);

  const reportGraphSeries = useMemo<PrintGraphSeries[]>(() => {
    if (readings.length === 0) return [];
    const series: PrintGraphSeries[] = [
      {
        name: 'Measured Mirror Displacement d',
        kind: 'scatter',
        color: '#059669',
        points: readings.map((r) => ({ x: r.fringeCountN, y: r.displacementUm })),
      },
    ];
    if (summary.fit && readings.length >= 2) {
      series.push({
        name: 'Best-Fit Line (Slope = λ/2)',
        kind: 'line',
        color: '#d97706',
        points: [
          {
            x: summary.fit.minN,
            y: summary.fit.interceptUm + summary.fit.slopeUmPerFringe * summary.fit.minN,
          },
          {
            x: summary.fit.maxN,
            y: summary.fit.interceptUm + summary.fit.slopeUmPerFringe * summary.fit.maxN,
          },
        ],
      });
    }
    return series;
  }, [readings, summary.fit]);

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.fringeCountN,
        r.displacementUm.toFixed(2),
        (2 * r.displacementUm).toFixed(2),
        summary.isUnlocked ? ((2 * r.displacementUm * 1000) / r.fringeCountN).toFixed(1) : '—',
      ]),
    [readings, summary.isUnlocked]
  );

  const reportResultItems = useMemo(() => {
    if (
      !summary.isUnlocked ||
      summary.lambdaSlopeNm === null ||
      summary.standardLambdaNm === null ||
      summary.percentError === null ||
      !summary.fit ||
      !summary.recordedSourceId
    ) {
      return [
        {
          label: 'Status',
          value: summary.unlockReason ?? 'Record at least 3 distinct displacements',
        },
      ];
    }
    const spec = MICHELSON_SOURCES[summary.recordedSourceId];
    return [
      { label: 'Measured Wavelength λ', value: `${summary.lambdaSlopeNm.toFixed(1)} nm` },
      {
        label: `Standard Source (${spec.revealedName})`,
        value: `${summary.standardLambdaNm.toFixed(1)} nm`,
      },
      { label: 'Percentage Error', value: `${summary.percentError.toFixed(2)}%` },
      {
        label: 'Graph Slope (dd / dN = λ/2)',
        value: `${summary.fit.slopeUmPerFringe.toFixed(4)} μm/fringe`,
      },
    ];
  }, [summary]);

  const nextPresetN = useMemo(() => {
    const used = new Set(readings.map((r) => r.fringeCountN));
    return MICHELSON_FRINGE_PRESETS.find((n) => !used.has(n)) ?? 20;
  }, [readings]);

  const mobileStickyBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span
          className={
            !live.powerOn
              ? 'text-rose-300'
              : live.isFringeAligned
              ? 'text-emerald-300'
              : 'text-amber-300'
          }
        >
          {!live.powerOn ? 'OFF' : `N=${live.nearestFringeN}`}
        </span>
        <span className="text-sky-300">d={live.displacementUm.toFixed(2)}μm</span>
        <span className="text-slate-300" data-testid="mi-mobile-progress">
          {summary.totalReadings} / {summary.minReadingsRequired}+
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
            powerOn
              ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
              : 'bg-slate-800 border-slate-600 text-slate-200'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => handleAdvanceToFringes(nextPresetN)}
          className="flex-1 py-2 rounded-lg text-xs font-mono font-semibold bg-sky-950/60 border border-sky-500/50 text-sky-200 cursor-pointer"
        >
          Set N={nextPresetN}
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer ${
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
      experimentId={SLUG}
      title={MICHELSON_TEXTS.title}
      subtitle={MICHELSON_TEXTS.subtitle}
      footerFormula={MICHELSON_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileStickyBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827]/90 p-4 sm:p-5"
          data-testid="mi-objective"
        >
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-wider mb-1.5">
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>Objective</span>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{MICHELSON_TEXTS.objective}</p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={SLUG}
          title={MICHELSON_TEXTS.title}
          subtitle={MICHELSON_TEXTS.subtitle}
          tableHeading="Observation Table — Mirror Displacement & Fringe Shifts"
          content={MICHELSON_REPORT}
          columns={[
            '#',
            'Fringes Counted N',
            'Mirror Travel d (μm)',
            'Path Difference 2d (μm)',
            'λ = 2d/N (nm)',
          ]}
          rows={reportRows}
          graph={{
            title: 'Mirror Displacement d vs Fringes Counted N',
            xLabel: 'Fringes Counted N',
            yLabel: 'Mirror Displacement d (μm)',
            series: reportGraphSeries,
            emptyNote: 'Record at least 2 mirror displacements to plot d vs N.',
          }}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={reportResultItems}
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <MichelsonInterferometerSvg live={live} />
      </section>

      {/* Interactive Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">
              Interferometer & Micrometer Screw Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetBench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Setup
          </button>
        </div>

        {/* Row 1: Power & Source */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono text-slate-400">
              1. Monochromatic Light Source Power
            </label>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="mi-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-semibold border inline-flex items-center justify-center gap-2 cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950/80'
                  : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-500/50'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'Light Source ON' : 'Light Source OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="mi-source-select" className="block text-xs font-mono text-slate-400">
              2. Monochromatic Source
            </label>
            <select
              id="mi-source-select"
              data-testid="mi-source-select"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value as MichelsonSourceId)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {MICHELSON_SOURCE_LIST.map((src) => (
                <option key={src.id} value={src.id}>
                  {src.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Source mismatch warning */}
        {summary.hasSetupMismatch && summary.recordedSourceId && (
          <div
            data-testid="mi-constant-warning"
            className="rounded-lg border border-amber-500/50 bg-amber-950/30 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <div className="flex items-start gap-2 text-amber-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                Light source changed after recording. Your {readings.length} recorded reading(s) and final result remain visible and frozen under{' '}
                <strong className="font-mono">
                  {MICHELSON_SOURCES[summary.recordedSourceId].label}
                </strong>
                . Restore the recorded source to add more readings, or clear the table to start a new source.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="mi-restore-setup"
              className="px-3 py-1.5 rounded-md bg-amber-500 text-slate-950 font-mono font-bold hover:bg-amber-400 cursor-pointer shrink-0"
            >
              Restore Recorded Source
            </button>
          </div>
        )}

        {/* Row 2: Movable Mirror M1 Micrometer Screw */}
        <div className="space-y-2 pt-1 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="mi-d-slider" className="text-slate-400">
              3. Movable Mirror M₁ Micrometer Displacement d ({MICHELSON_D_MIN_UM}–
              {MICHELSON_D_MAX_UM} μm)
            </label>
            <span className="text-sky-300 font-bold">
              d = {live.displacementUm.toFixed(2)} μm
              {live.powerOn ? ` · Fringes N = ${live.nearestFringeN}` : ''}
            </span>
          </div>
          <input
            id="mi-d-slider"
            type="range"
            min={MICHELSON_D_MIN_UM}
            max={MICHELSON_D_MAX_UM}
            step="0.01"
            value={displacementUm}
            onChange={(e) => setDisplacementUm(clampDisplacementUm(Number(e.target.value)))}
            data-testid="mi-d-slider"
            className="w-full accent-amber-400 cursor-pointer"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-mono text-slate-400 mr-1">
                Advance Screw to Fringe Count:
              </span>
              {MICHELSON_FRINGE_PRESETS.map((nVal) => {
                const isActive = live.powerOn && live.nearestFringeN === nVal && live.isFringeAligned;
                return (
                  <button
                    key={nVal}
                    type="button"
                    onClick={() => handleAdvanceToFringes(nVal)}
                    data-testid={`mi-preset-n-${nVal}`}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                      isActive
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    N = {nVal}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status Feedback + Record Button */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono min-h-[1.25rem]">
            {statusMessage ? (
              <span className="text-amber-200" data-testid="mi-status-msg">
                {statusMessage}
              </span>
            ) : !validation.ok ? (
              <span className="text-slate-400" data-testid="mi-gate-reason">
                {validation.reason}
              </span>
            ) : (
              <span className="text-emerald-300" data-testid="mi-gate-reason">
                Bright fringe centred after N = {live.nearestFringeN} fringes (d ={' '}
                {live.displacementUm.toFixed(2)} μm) — ready to record.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="mi-add-reading"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            Record Fringe Count
          </button>
        </div>
      </section>

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — Mirror Displacement d & Fringe Count N
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="mi-readings-progress"
              className={`px-2.5 py-1 rounded-md text-xs font-mono border ${
                summary.isUnlocked
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              {summary.totalReadings} reading{summary.totalReadings === 1 ? '' : 's'} (min{' '}
              {summary.minReadingsRequired})
            </span>
            <LocalSaveNote />
            {readings.length > 0 && (
              <ConfirmClearButton count={readings.length} onConfirm={handleClearReadings} />
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm" data-testid="mi-data-table">
            <thead>
              <tr className="border-b border-slate-800 text-xs font-mono text-slate-400 bg-slate-900/60">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Fringes Counted N</th>
                <th className="py-2.5 px-3">Mirror Travel d (μm)</th>
                <th className="py-2.5 px-3">Path Change 2d (μm)</th>
                <th className="py-2.5 px-3">d / N (μm/fringe)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs sm:text-sm divide-y divide-slate-800/70">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                    No readings recorded yet. Switch ON the light source, advance mirror M₁ to count fringes N, and click Record Fringe Count.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-amber-300 font-bold">{r.fringeCountN}</td>
                    <td className="py-2.5 px-3 text-sky-300 font-bold">
                      {r.displacementUm.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">
                      {(2 * r.displacementUm).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-emerald-300">
                      {(r.displacementUm / r.fringeCountN).toFixed(4)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete reading N = ${r.fringeCountN}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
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
      <MichelsonGraph readings={readings} summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={MICHELSON_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Record mirror displacements (N, d) in the table above to compute slope dd / dN and wavelength λ = 2 × slope."
      />

      {/* Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={summary.minReadingsRequired}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        notice={
          summary.hasSetupMismatch && summary.recordedSourceId
            ? `Showing frozen result from your ${summary.totalReadings} recorded reading(s) under ${MICHELSON_SOURCES[summary.recordedSourceId].label}. Current light source differs — restore the recorded source above to add more readings.`
            : undefined
        }
        items={[
          {
            label: 'Measured Wavelength λ (2 × Slope)',
            value:
              summary.isUnlocked && summary.lambdaSlopeNm !== null
                ? `${summary.lambdaSlopeNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.lambdaRowMeanNm !== null
                ? `Row-mean 2d/N = ${summary.lambdaRowMeanNm.toFixed(1)} nm`
                : undefined,
            tone: 'emerald',
            testId: 'mi-result-lambda',
          },
          {
            label: 'Standard Source Wavelength',
            value:
              summary.isUnlocked && summary.standardLambdaNm !== null
                ? `${summary.standardLambdaNm.toFixed(1)} nm`
                : '—',
            subValue:
              summary.isUnlocked && summary.recordedSourceId
                ? MICHELSON_SOURCES[summary.recordedSourceId].revealedName
                : 'Revealed after 3+ readings',
            tone: 'amber',
            testId: 'mi-result-std',
          },
          {
            label: 'Percentage Error',
            value:
              summary.isUnlocked && summary.percentError !== null
                ? `${summary.percentError.toFixed(2)}%`
                : '—',
            subValue:
              summary.isUnlocked && summary.fit
                ? `Slope = ${summary.fit.slopeUmPerFringe.toFixed(4)} μm/fringe`
                : `${summary.totalReadings} recorded (min ${summary.minReadingsRequired})`,
            tone: 'sky',
            testId: 'mi-result-err',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.lambdaSlopeNm !== null &&
          summary.standardLambdaNm !== null &&
          summary.percentError !== null &&
          summary.recordedSourceId ? (
            <div className="space-y-1">
              <p>
                <strong className="text-slate-100">Source Comparison:</strong> From the linear graph
                slope dd / dN = λ / 2, the measured wavelength is{' '}
                <span className="font-mono text-emerald-300">
                  {summary.lambdaSlopeNm.toFixed(1)} nm
                </span>{' '}
                compared against the standard{' '}
                {MICHELSON_SOURCES[summary.recordedSourceId].revealedName} value (
                {summary.standardLambdaNm.toFixed(1)} nm), yielding a percentage error of{' '}
                <span className="font-mono text-sky-300">{summary.percentError.toFixed(2)}%</span>.
              </p>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={MICHELSON_TEXTS.precautions} />

      {/* 8 Viva Voce Questions */}
      <GenericVivaSection
        heading={MICHELSON_TEXTS.vivaHeading}
        questions={MICHELSON_VIVA}
      />
    </ExperimentShell>
  );
};
