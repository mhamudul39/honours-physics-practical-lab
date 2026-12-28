import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { DispersivePowerSvg } from '../components/DispersivePowerSvg';
import { DispersivePowerGraphSection } from '../components/DispersivePowerGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  DispersionReading,
  MIN_DISPERSION_COLOURS,
  PRISM_GLASS_NAME,
  PRISM_TRUE_ANGLE_DEG,
  SPECTRAL_LINES,
  SpectralLineId,
  computeCauchyMu,
  computeDispersionSummary,
  computeMinDevIncidenceDeg,
  computeMuFromPrismFormula,
  computePrismDeviation,
  getSpectralLine,
  sampleCauchyCurve,
  validateDispersionReading,
} from '../utils/prismOptics';
import {
  DISPERSIVE_POWER_REPORT,
  DISPERSIVE_POWER_TEXTS,
  DISPERSIVE_POWER_VIVA,
} from '../data/experimentsContent';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'dispersive-power-prism';

interface DispersivePowerPrismPageProps {
  onBackHome: () => void;
}

type StoredDispSettings = {
  colourId: SpectralLineId;
  incidenceDeg: number;
};

const DEFAULT_SETTINGS: StoredDispSettings = {
  colourId: 'red',
  incidenceDeg: 48,
};

export const DispersivePowerPrismPage: React.FC<DispersivePowerPrismPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () => loadInitialSettings<StoredDispSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Spectral lamp starts OFF
  const [lampOn, setLampOn] = useState(false);
  const [colourId, setColourId] = useState<SpectralLineId>(initialSettings.colourId);
  const [incidenceDeg, setIncidenceDeg] = useState<number>(initialSettings.incidenceDeg);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<DispersionReading>(EXPERIMENT_ID);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  usePersistExperimentSettings<StoredDispSettings>(EXPERIMENT_ID, {
    colourId,
    incidenceDeg,
  });

  useEffect(() => {
    setStatusMessage(null);
  }, [lampOn, colourId, incidenceDeg]);

  const selectedLine = useMemo(() => getSpectralLine(colourId), [colourId]);
  const trueMu = useMemo(
    () => computeCauchyMu(selectedLine.wavelengthNm),
    [selectedLine.wavelengthNm]
  );
  const trueIm = useMemo(
    () => computeMinDevIncidenceDeg(trueMu, PRISM_TRUE_ANGLE_DEG),
    [trueMu]
  );
  const ray = useMemo(
    () => computePrismDeviation(incidenceDeg, trueMu, PRISM_TRUE_ANGLE_DEG),
    [incidenceDeg, trueMu]
  );

  const atMinDeviation = Math.abs(incidenceDeg - trueIm) <= 0.85;

  const validation = useMemo(
    () =>
      validateDispersionReading({
        lampOn,
        colourId,
        incidenceDeg,
        atMinDeviation,
        existingReadings: readings,
      }),
    [lampOn, colourId, incidenceDeg, atMinDeviation, readings]
  );

  const summary = useMemo(() => computeDispersionSummary(readings), [readings]);
  const unlocked = summary.unlocked;

  const handleTuneMinDev = () => {
    setIncidenceDeg(Number(trueIm.toFixed(1)));
  };

  const handleRecordReading = () => {
    if (!validation.allowed) {
      setStatusMessage(validation.reason ?? 'Cannot record this spectral line reading.');
      return;
    }
    const nextId = getNextReadingSeq(readings.map((r) => ({ index: r.id })));
    const measuredMu = computeMuFromPrismFormula(PRISM_TRUE_ANGLE_DEG, ray.deviationDeg);
    const next: DispersionReading = {
      id: nextId,
      colourId,
      colourName: selectedLine.name,
      wavelengthNm: selectedLine.wavelengthNm,
      hexColor: selectedLine.hexColor,
      prismAngleDeg: PRISM_TRUE_ANGLE_DEG,
      minDeviationDeg: ray.deviationDeg,
      measuredMu: Number(measuredMu.toFixed(4)),
      standardMu: Number(trueMu.toFixed(4)),
    };
    setReadings((prev) => [...prev, next]);
    setStatusMessage(
      `Recorded ${selectedLine.name} (${selectedLine.wavelengthNm} nm): D_m = ${next.minDeviationDeg.toFixed(2)}° ⇒ μ = ${next.measuredMu.toFixed(4)}.`
    );
  };

  const handleResetBench = () => {
    setLampOn(false);
    setColourId('red');
    setIncidenceDeg(48);
    setStatusMessage('Dispersion spectrometer bench reset (spectral lamp OFF).');
  };

  const calculationSteps = useMemo(() => {
    if (
      !unlocked ||
      summary.muRed === null ||
      summary.muYellow === null ||
      summary.muViolet === null ||
      summary.omegaMeasured === null
    ) {
      return [];
    }
    const diff = summary.muViolet - summary.muRed;
    const meanExcess = summary.muYellow - 1;
    return [
      {
        title: 'Step 1 — Refractive Indices from Prism Minimum Deviation Formula',
        expression: `μ = sin[(A + D_m)/2] / sin(A/2) with A = ${PRISM_TRUE_ANGLE_DEG.toFixed(1)}°`,
        result: `μ_r = ${summary.muRed.toFixed(4)}, μ_y = ${summary.muYellow.toFixed(4)}, μ_v = ${summary.muViolet.toFixed(4)}`,
      },
      {
        title: 'Step 2 — Angular Dispersion Numerator (μ_v − μ_r)',
        expression: `μ_v − μ_r = ${summary.muViolet.toFixed(4)} − ${summary.muRed.toFixed(4)}`,
        result: `${diff.toFixed(4)}`,
      },
      {
        title: 'Step 3 — Mean Deviation Factor (μ_y − 1)',
        expression: `μ_y − 1 = ${summary.muYellow.toFixed(4)} − 1`,
        result: `${meanExcess.toFixed(4)}`,
      },
      {
        title: 'Step 4 — Dispersive Power ω & Percentage Error',
        expression: `ω = (μ_v − μ_r) / (μ_y − 1) = ${diff.toFixed(4)} / ${meanExcess.toFixed(4)}`,
        result: `ω = ${summary.omegaMeasured.toFixed(4)} (Standard = ${summary.omegaStandard.toFixed(4)}, Error = ${summary.percentErrorOmega?.toFixed(2)}%)`,
      },
    ];
  }, [summary, unlocked]);

  const calculationSummary = useMemo(() => {
    if (
      !unlocked ||
      summary.muRed === null ||
      summary.muYellow === null ||
      summary.muViolet === null ||
      summary.omegaMeasured === null
    ) {
      return [];
    }
    return [
      `Prism: ${PRISM_GLASS_NAME} (A = ${PRISM_TRUE_ANGLE_DEG.toFixed(1)}°)`,
      `μ_r = ${summary.muRed.toFixed(4)} · μ_y = ${summary.muYellow.toFixed(4)} · μ_v = ${summary.muViolet.toFixed(4)}`,
      `Dispersive Power ω = ${summary.omegaMeasured.toFixed(4)} (Standard = ${summary.omegaStandard.toFixed(4)} · Error = ${summary.percentErrorOmega?.toFixed(2)}%)`,
    ];
  }, [summary, unlocked]);

  const reportGraph = useMemo(() => {
    const sorted = [...readings].sort((a, b) => a.wavelengthNm - b.wavelengthNm);
    const xAxis = buildAlignedAxis(400, 700, 6);
    const yAxis = buildAlignedAxis(
      Math.min(1.63, ...sorted.map((r) => r.measuredMu)),
      Math.max(1.7, ...sorted.map((r) => r.measuredMu)),
      5
    );
    const series: PrintGraphSeries[] = [];
    if (unlocked) {
      const sampled = sampleCauchyCurve(420, 680, 50);
      series.push({
        name: 'Cauchy Dispersion Curve',
        kind: 'line',
        points: sampled.map((p) => ({ x: p.wavelengthNm, y: p.mu })),
        color: '#059669',
      });
    }
    if (sorted.length > 0) {
      series.push({
        name: 'Measured Spectral Lines',
        kind: 'scatter',
        points: sorted.map((r) => ({ x: r.wavelengthNm, y: r.measuredMu })),
        color: '#2563eb',
      });
    }
    return {
      title: `Prism Normal Dispersion: Refractive Index μ vs Wavelength λ (${PRISM_GLASS_NAME})`,
      xLabel: 'Wavelength λ (nm)',
      yLabel: 'Refractive Index μ',
      xDomain: [xAxis.min, xAxis.max] as [number, number],
      yDomain: [yAxis.min, yAxis.max] as [number, number],
      emptyNote: `Record minimum deviation for Red, Yellow, and Violet spectral lines to plot μ vs λ.`,
      series,
    };
  }, [readings, unlocked]);

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.colourName,
        `${r.wavelengthNm} nm`,
        `${r.prismAngleDeg.toFixed(1)}°`,
        `${r.minDeviationDeg.toFixed(2)}°`,
        r.measuredMu.toFixed(4),
      ]),
    [readings]
  );

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Dispersive Power ω',
        value:
          unlocked && summary.omegaMeasured !== null
            ? `${summary.omegaMeasured.toFixed(4)} (Error ${summary.percentErrorOmega?.toFixed(2)}%)`
            : 'Locked (need Red, Yellow & Violet)',
      },
      {
        label: 'Red & Violet Indices (μ_r, μ_v)',
        value:
          unlocked && summary.muRed !== null && summary.muViolet !== null
            ? `${summary.muRed.toFixed(4)} / ${summary.muViolet.toFixed(4)}`
            : 'Locked',
      },
      {
        label: 'Mean Yellow Index (μ_y)',
        value: unlocked && summary.muYellow !== null ? summary.muYellow.toFixed(4) : 'Locked',
      },
    ],
    [summary, unlocked]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={DISPERSIVE_POWER_TEXTS.title}
      subtitle={DISPERSIVE_POWER_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={DISPERSIVE_POWER_REPORT.formula}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300"
          data-testid="disp-objective"
        >
          <span className="font-semibold text-amber-400">Objective: </span>
          {DISPERSIVE_POWER_REPORT.objective}
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={lampOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {lampOn ? 'LAMP ON' : 'LAMP OFF'}
              </span>
              <span className="text-sky-300">{selectedLine.labelShort}</span>
              <span className={atMinDeviation && lampOn ? 'text-emerald-300' : 'text-amber-300'}>
                δ {lampOn ? `${ray.deviationDeg.toFixed(2)}°` : '0.00°'}
              </span>
              <span className="text-slate-400">
                {summary.distinctColourCount}/{MIN_DISPERSION_COLOURS}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="disp-mobile-lamp"
                className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                  lampOn
                    ? 'bg-emerald-950/70 text-emerald-200 border-emerald-500/50'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/50'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                {lampOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={handleRecordReading}
                aria-disabled={!validation.allowed}
                data-testid="disp-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  validation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                {validation.allowed
                  ? `Record ${selectedLine.labelShort}`
                  : !lampOn
                  ? 'Switch Lamp ON First'
                  : !atMinDeviation
                  ? 'Find Min Deviation First'
                  : 'Already Recorded'}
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
          title={DISPERSIVE_POWER_TEXTS.title}
          subtitle={DISPERSIVE_POWER_TEXTS.subtitle}
          tableHeading={DISPERSIVE_POWER_TEXTS.tableHeading}
          content={DISPERSIVE_POWER_REPORT}
          columns={['Obs #', 'Spectral Line', 'λ (nm)', 'Angle A', 'Min Dev D_m', 'Refractive Index μ']}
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
            Labelled Dispersion Spectrometer (Mercury/Hydrogen Lamp, Collimator, {PRISM_GLASS_NAME} Prism &amp; Telescope)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Same Optical Prism (A = {PRISM_TRUE_ANGLE_DEG.toFixed(1)}°) · Dispersive Power ω = (μ_v − μ_r) / (μ_y − 1)
          </p>
        </div>
        <DispersivePowerSvg
          lampOn={lampOn}
          selectedLine={selectedLine}
          incidenceDeg={incidenceDeg}
          deviationDeg={lampOn ? ray.deviationDeg : 0}
          atMinDeviation={atMinDeviation}
        />
      </section>

      {/* Section 2: Interactive Simulation */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Interactive Prism Dispersion Workbench</h2>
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* 1. Lamp Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <p className="text-xs font-mono text-slate-400">1. MERCURY / WHITE SPECTRAL LAMP</p>
                <p className="text-sm font-semibold text-white">
                  {lampOn ? 'Lamp ON — Visible Spectrum Dispersed' : 'Lamp OFF — Starts Unpowered'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="disp-lamp-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  lampOn
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400'
                    : 'bg-rose-950/70 text-rose-200 border-rose-500/60 hover:bg-rose-900/70'
                }`}
              >
                <Power className="w-4 h-4" />
                {lampOn ? 'Lamp: ON' : 'Switch Lamp ON'}
              </button>
            </div>

            {/* 2. Colour Selector */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <span className="text-xs font-mono text-slate-400">
                2. SELECT SPECTRAL LINE COLOUR (RECORD RED, YELLOW &amp; VIOLET TO COMPUTE ω)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {SPECTRAL_LINES.map((line) => {
                  const active = colourId === line.id;
                  const recorded = readings.some((r) => r.colourId === line.id);
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => setColourId(line.id)}
                      data-testid={`disp-colour-${line.id}`}
                      className={`min-h-[42px] px-2 py-1.5 rounded-lg text-xs font-mono border transition-colors flex flex-col items-center justify-center gap-0.5 ${
                        active
                          ? 'bg-slate-800 border-amber-400 text-white font-semibold'
                          : recorded
                          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: line.hexColor }}
                        />
                        {line.id.charAt(0).toUpperCase() + line.id.slice(1)} {recorded ? '✓' : ''}
                      </span>
                      <span className="text-[10px] text-slate-400">{Math.round(line.wavelengthNm)} nm</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Prism Table Rotation to Minimum Deviation */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="disp-inc-slider" className="text-xs font-mono text-slate-400">
                  3. ROTATE PRISM TABLE TO MINIMUM DEVIATION FOR {selectedLine.name.toUpperCase()}
                </label>
                <span className="text-sm font-mono font-bold text-amber-300" data-testid="disp-inc-display">
                  i = {incidenceDeg.toFixed(1)}°
                </span>
              </div>
              <input
                id="disp-inc-slider"
                type="range"
                min={46}
                max={66}
                step={0.1}
                value={incidenceDeg}
                onChange={(e) => setIncidenceDeg(Number(e.target.value))}
                data-testid="disp-inc-slider"
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  data-testid="disp-mindev-status"
                  className={`text-xs font-mono font-semibold ${
                    atMinDeviation && lampOn ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {!lampOn
                    ? 'Switch Lamp ON to observe turning point'
                    : atMinDeviation
                    ? 'Minimum Deviation Turning Point Reached ✓'
                    : incidenceDeg < trueIm
                    ? 'Rotate table clockwise (increase i) toward minimum deviation →'
                    : '← Rotate table counter-clockwise (decrease i) toward minimum deviation'}
                </span>
                <button
                  type="button"
                  disabled={!lampOn}
                  onClick={handleTuneMinDev}
                  data-testid="disp-tune-mindev"
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    lampOn
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200 hover:bg-sky-500/30'
                      : 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  Fine-Tune to D_m
                </button>
              </div>
            </div>
          </div>

          {/* Readouts & Record */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">SPECTRAL LINE READOUT</span>
                <span className="text-xs font-mono" style={{ color: selectedLine.hexColor }}>
                  λ = {selectedLine.wavelengthNm} nm
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Prism Angle A</div>
                  <div className="text-lg font-mono font-bold text-slate-200">
                    {PRISM_TRUE_ANGLE_DEG.toFixed(1)}°
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3">
                  <div className="text-[11px] font-mono text-slate-400">Deviation δ</div>
                  <div className="text-lg font-mono font-bold text-amber-300" data-testid="disp-readout-delta">
                    {lampOn ? `${ray.deviationDeg.toFixed(2)}°` : '0.00°'}
                  </div>
                </div>
                <div className="col-span-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-mono text-slate-400">Instantaneous μ = sin[(A+δ)/2]/sin(A/2)</div>
                    <div className="text-lg font-mono font-bold text-emerald-300" data-testid="disp-readout-mu">
                      {lampOn && atMinDeviation
                        ? computeMuFromPrismFormula(PRISM_TRUE_ANGLE_DEG, ray.deviationDeg).toFixed(4)
                        : 'Tune to D_m'}
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {summary.hasRed ? 'R✓' : 'R·'} {summary.hasYellow ? 'Y✓' : 'Y·'}{' '}
                    {summary.hasViolet ? 'V✓' : 'V·'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={handleRecordReading}
                aria-disabled={!validation.allowed}
                data-testid="disp-add-reading"
                className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  validation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                Record {selectedLine.labelShort} ({summary.distinctColourCount}/{MIN_DISPERSION_COLOURS} colours)
              </button>

              {!validation.allowed &&
                validation.reason &&
                !/duplicate|already recorded/i.test(validation.reason) && (
                  <p
                    data-testid="disp-disabled-reason"
                    className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {validation.reason}
                  </p>
                )}

              {statusMessage && (
                <p
                  data-testid="disp-status-message"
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
            <Table2 className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Spectral Line Observation Table</h2>
            <span className="text-xs font-mono text-slate-400">
              ({summary.distinctColourCount}/{MIN_DISPERSION_COLOURS} colours · Red, Yellow &amp; Violet needed for ω)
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
                <th className="py-2.5 px-3">Spectral Colour</th>
                <th className="py-2.5 px-3">Wavelength λ (nm)</th>
                <th className="py-2.5 px-3">Prism Angle A</th>
                <th className="py-2.5 px-3">Min Dev D_m (°)</th>
                <th className="py-2.5 px-3">Refractive Index μ</th>
                <th className="py-2.5 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody data-testid="disp-readings-tbody" className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No spectral lines recorded yet. Switch lamp ON and record minimum deviation for Red, Yellow, and Violet lines.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 font-semibold" style={{ color: r.hexColor }}>
                      {r.colourName}
                    </td>
                    <td className="py-2 px-3">{r.wavelengthNm} nm</td>
                    <td className="py-2 px-3">{r.prismAngleDeg.toFixed(1)}°</td>
                    <td className="py-2 px-3 text-amber-300">{r.minDeviationDeg.toFixed(2)}°</td>
                    <td className="py-2 px-3 text-emerald-300 font-semibold">{r.measuredMu.toFixed(4)}</td>
                    <td className="py-2 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setReadings((prev) => prev.filter((item) => item.id !== r.id))}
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
      <DispersivePowerGraphSection readings={readings} summary={summary} />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula="μ = sin[(A + D_m) / 2] / sin(A / 2)  |  ω = (μ_v − μ_r) / (μ_y − 1)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={`Record minimum deviation for Red, Yellow, and Violet spectral lines (at least ${MIN_DISPERSION_COLOURS} colours) to unlock step-by-step calculations.`}
      />

      {/* Section 6: Result & Percentage Error */}
      <ResultSection
        readingsCount={
          (summary.hasRed ? 1 : 0) +
          (summary.hasYellow ? 1 : 0) +
          (summary.hasViolet ? 1 : 0)
        }
        minReadings={MIN_DISPERSION_COLOURS}
        locked={!unlocked}
        lockReason={`Record Red, Yellow, and Violet spectral lines to compute ω = (μ_v − μ_r)/(μ_y − 1) (recorded: Red ${summary.hasRed ? '✓' : '✗'} · Yellow ${summary.hasYellow ? '✓' : '✗'} · Violet ${summary.hasViolet ? '✓' : '✗'}).`}
        requirementLabel="required spectral lines (Red, Yellow, and Violet)"
        items={[
          {
            label: 'Dispersive Power ω = (μ_v − μ_r)/(μ_y − 1)',
            value:
              unlocked && summary.omegaMeasured !== null
                ? summary.omegaMeasured.toFixed(4)
                : '—',
            subValue:
              unlocked && summary.percentErrorOmega !== null
                ? `Ref ω_ref = ${summary.omegaStandard.toFixed(4)} · |ω − ω_ref|/ω_ref = ${summary.percentErrorOmega.toFixed(2)}%`
                : undefined,
            tone: 'emerald',
            testId: 'disp-result-omega',
          },
          {
            label: 'Red & Violet Indices (μ_r, μ_v)',
            value:
              unlocked && summary.muRed !== null && summary.muViolet !== null
                ? `${summary.muRed.toFixed(4)} / ${summary.muViolet.toFixed(4)}`
                : '—',
            subValue:
              unlocked && summary.muRed !== null && summary.muViolet !== null
                ? `Angular dispersion factor μ_v − μ_r = ${(summary.muViolet - summary.muRed).toFixed(4)}`
                : undefined,
            tone: 'amber',
            testId: 'disp-result-rv',
          },
          {
            label: 'Mean Yellow Index (μ_y)',
            value:
              unlocked && summary.muYellow !== null
                ? summary.muYellow.toFixed(4)
                : '—',
            subValue:
              unlocked && summary.muYellow !== null
                ? `Mean deviation factor μ_y − 1 = ${(summary.muYellow - 1).toFixed(4)}`
                : undefined,
            tone: 'slate',
            testId: 'disp-result-y',
          },
        ]}
        discussion={
          unlocked && summary.omegaMeasured !== null ? (
            <p>
              <strong>Result Summary:</strong> Using the same 60.0° {PRISM_GLASS_NAME} prism, minimum deviation measurements yielded{' '}
              <strong>μ_r = {summary.muRed?.toFixed(4)}</strong> (656.3 nm),{' '}
              <strong>μ_y = {summary.muYellow?.toFixed(4)}</strong> (589.3 nm), and{' '}
              <strong>μ_v = {summary.muViolet?.toFixed(4)}</strong> (435.8 nm), giving a dispersive power of{' '}
              <strong>ω = {summary.omegaMeasured.toFixed(4)}</strong> (percentage error |ω − ω_ref| / ω_ref × 100% = {summary.percentErrorOmega?.toFixed(2)}% vs standard reference ω_ref = {summary.omegaStandard.toFixed(4)}).
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={DISPERSIVE_POWER_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions */}
      <GenericVivaSection
        heading={DISPERSIVE_POWER_TEXTS.vivaHeading}
        questions={DISPERSIVE_POWER_VIVA}
      />
    </ExperimentShell>
  );
};
