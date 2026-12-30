import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  Info,
  PlusCircle,
  Power,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { ScherrerSvg } from '../components/ScherrerSvg';
import { ScherrerGraph } from '../components/ScherrerGraph';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { CalculationSection, type CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import {
  INSTRUMENTAL_STANDARD_TWO_THETA_DEG,
  SCHERRER_K,
  SCHERRER_LAMBDA_ANGSTROM,
  SCHERRER_LAMBDA_NM,
  SCHERRER_MIN_SAMPLE_PEAKS,
  SCHERRER_SAMPLES,
  SCHERRER_SAMPLE_LIST,
  analyzeScherrerReadings,
  isDuplicateScherrerReading,
  measureScherrerAtAngle,
  type ScherrerMode,
  type ScherrerReading,
  type ScherrerSampleId,
  type ScherrerSetup,
} from '../utils/particleSizeScherrer';
import {
  SCHERRER_PRECAUTIONS,
  SCHERRER_REPORT,
  SCHERRER_TEXTS,
  SCHERRER_VIVA,
} from '../data/content/particle-size-scherrer';

const EXPERIMENT_ID = 'particle-size-scherrer';

export const ParticleSizeScherrerPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Always starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [mode, setMode] = useState<ScherrerMode>('standard');
  const [sampleId, setSampleId] = useState<ScherrerSampleId>('zno');
  const [twoThetaDeg, setTwoThetaDeg] = useState<number>(INSTRUMENTAL_STANDARD_TWO_THETA_DEG);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<ScherrerReading>(EXPERIMENT_ID);

  const activeSetup: ScherrerSetup = useMemo(() => ({ sampleId }), [sampleId]);
  const spec = SCHERRER_SAMPLES[sampleId];

  const clampedTwoTheta = Math.min(spec.scanMaxDeg, Math.max(spec.scanMinDeg, twoThetaDeg));

  const currentMeasurement = useMemo(
    () => measureScherrerAtAngle(clampedTwoTheta, mode, activeSetup),
    [clampedTwoTheta, mode, activeSetup]
  );

  const summary = useMemo(
    () => analyzeScherrerReadings(readings, activeSetup),
    [readings, activeSetup]
  );

  const recordedSpec = SCHERRER_SAMPLES[summary.recordedSetup.sampleId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `Cu Kα X-Ray Generator Power ON (λ = ${SCHERRER_LAMBDA_NM} nm). First record the Silicon standard peak at 28.44° for instrumental FWHM βᵢ, then switch to Nanopowder Sample and record at least ${SCHERRER_MIN_SAMPLE_PEAKS} peaks.`
          : 'X-Ray Generator Power switched OFF and beam shutter closed safely.'
      );
      return next;
    });
  };

  const handleModeChange = (nextMode: ScherrerMode) => {
    setMode(nextMode);
    if (nextMode === 'standard') {
      setTwoThetaDeg(INSTRUMENTAL_STANDARD_TWO_THETA_DEG);
    } else {
      setTwoThetaDeg(SCHERRER_SAMPLES[sampleId].peaks[0].twoThetaDeg);
    }
  };

  const handleSelectSample = (nextSampleId: ScherrerSampleId) => {
    setSampleId(nextSampleId);
    if (mode === 'sample') {
      setTwoThetaDeg(SCHERRER_SAMPLES[nextSampleId].peaks[0].twoThetaDeg);
    }
  };

  const handleRestoreRecordedSetup = () => {
    setSampleId(summary.recordedSetup.sampleId);
    setStatusMsg(`Restored recorded nanopowder sample: ${recordedSpec.shortName}.`);
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusMsg('X-Ray Generator Power is OFF. Switch Power ON before recording FWHM measurements.');
      return;
    }
    if (mode === 'sample' && summary.setupMismatch) {
      setStatusMsg(
        `Nanopowder changed (recorded table uses ${recordedSpec.shortName}). Restore ${recordedSpec.shortName} or clear the table to test ${spec.shortName}.`
      );
      return;
    }
    if (!currentMeasurement.isOnPeak || currentMeasurement.fwhmMeasuredDeg === null) {
      setStatusMsg(
        `No peak centered at 2θ = ${currentMeasurement.twoThetaDeg.toFixed(2)}°. Align onto a diffraction peak before recording its FWHM.`
      );
      return;
    }
    if (isDuplicateScherrerReading(readings, mode, currentMeasurement.twoThetaDeg)) {
      setStatusMsg(
        mode === 'standard'
          ? 'Duplicate standard reading refused: instrumental broadening βᵢ from the Silicon standard is already recorded. Switch to Nanopowder Sample mode.'
          : `Duplicate peak refused: a sample peak near 2θ = ${currentMeasurement.twoThetaDeg.toFixed(2)}° is already recorded. Select a different reflection.`
      );
      return;
    }

    const nextRow: ScherrerReading = {
      id: `sch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: mode,
      setup: { ...activeSetup },
      hklLabel: currentMeasurement.hklLabel,
      twoThetaDeg: currentMeasurement.twoThetaDeg,
      thetaDeg: currentMeasurement.thetaDeg,
      relativeIntensity: currentMeasurement.relativeIntensity,
      fwhmMeasuredDeg: currentMeasurement.fwhmMeasuredDeg,
    };

    const updated = [...readings, nextRow].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'standard' ? -1 : 1;
      return a.twoThetaDeg - b.twoThetaDeg;
    });
    setReadings(updated);
    setStatusMsg(
      mode === 'standard'
        ? `Recorded Silicon Standard (1 1 1) at 2θ = ${nextRow.twoThetaDeg.toFixed(2)}°: instrumental FWHM βᵢ = ${nextRow.fwhmMeasuredDeg.toFixed(3)}°.`
        : `Recorded ${spec.shortName} ${nextRow.hklLabel} at 2θ = ${nextRow.twoThetaDeg.toFixed(2)}°: measured FWHM βₘ = ${nextRow.fwhmMeasuredDeg.toFixed(3)}°.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed reading from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded standard and nanopowder readings.');
  };

  // Calculation steps MUST NOT reveal final answer values before result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || summary.peakCalcs.length === 0 || summary.instrumentalFwhmDeg === null) {
      return [];
    }

    const first = summary.peakCalcs[0];
    const perPeakD = summary.peakCalcs
      .map((p) => `${p.reading.hklLabel}: ${p.crystalliteSizeNm.toFixed(2)} nm`)
      .join('  |  ');

    return [
      {
        title: '1. Instrumental Broadening Correction: β(°) = √(βₘ² − βᵢ²)',
        expression: `Using Silicon standard βᵢ = ${summary.instrumentalFwhmDeg.toFixed(3)}°. Example for ${first.reading.hklLabel} (2θ = ${first.reading.twoThetaDeg.toFixed(2)}°, βₘ = ${first.reading.fwhmMeasuredDeg.toFixed(3)}°): β = √(${first.reading.fwhmMeasuredDeg.toFixed(3)}² − ${summary.instrumentalFwhmDeg.toFixed(3)}²)`,
        result: `β = ${first.betaCorrectedDeg.toFixed(4)}°`,
      },
      {
        title: '2. Essential Unit Conversion: Degrees → Radians  [β(rad) = β(°) × π / 180]',
        expression: `Leaving β in degrees causes a 57.3× error! Converting ${first.reading.hklLabel}: β(rad) = ${first.betaCorrectedDeg.toFixed(4)}° × (π / 180)`,
        result: `β = ${first.betaCorrectedRad.toFixed(6)} rad`,
      },
      {
        title: '3. Scherrer Crystallite Size per Peak: D = K λ / (β cos θ)',
        expression: `With K = ${SCHERRER_K}, λ = ${SCHERRER_LAMBDA_NM} nm, θ = 2θ / 2 (example ${first.reading.hklLabel}: θ = ${first.reading.thetaDeg.toFixed(2)}°, cos θ = ${first.cosTheta.toFixed(4)}): ${perPeakD}`,
        result: `Mean D = ${summary.meanSizeNm.toFixed(2)} nm`,
      },
      {
        title: '4. Comparison with Stated Sample Crystallite Size & Percentage Error',
        expression: `Recorded ${recordedSpec.shortName} mean D = ${summary.meanSizeNm.toFixed(2)} ± ${summary.stdDevNm.toFixed(2)} nm across ${summary.samplePeakCount} peaks vs stated D = ${summary.statedSizeNm.toFixed(1)} nm`,
        result: `Error = ${summary.percentError.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: 'Mean Crystallite Size D',
        value: `${summary.meanSizeNm.toFixed(2)} nm`,
        subValue: `Stated: ${summary.statedSizeNm.toFixed(1)} nm (±${summary.stdDevNm.toFixed(2)} nm)`,
        tone: 'emerald' as const,
        testId: 'sch-result-d',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `${summary.samplePeakCount} peaks · K = ${SCHERRER_K}`,
        tone: 'amber' as const,
        testId: 'sch-result-error',
      },
      {
        label: 'Instrumental Broadening βᵢ',
        value: summary.instrumentalFwhmDeg !== null ? `${summary.instrumentalFwhmDeg.toFixed(3)}°` : '—',
        subValue: 'Si (1 1 1) Large-Crystallite Standard',
        tone: 'sky' as const,
        testId: 'sch-result-inst',
      },
    ],
    [summary]
  );

  const resultStatement = summary.ready
    ? `For ${recordedSpec.name} measured with Cu Kα radiation (λ = ${SCHERRER_LAMBDA_NM} nm, K = ${SCHERRER_K}) after subtracting Silicon instrumental broadening (βᵢ = ${summary.instrumentalFwhmDeg?.toFixed(3)}°) in quadrature and converting corrected FWHM β from degrees to radians, the average crystallite size across ${summary.samplePeakCount} peaks is D = ${summary.meanSizeNm.toFixed(2)} nm (percentage error ${summary.percentError.toFixed(2)}% against the stated ${summary.statedSizeNm.toFixed(1)} nm). Important note: the Scherrer formula gives the average coherently diffracting crystallite (domain) size, which is not necessarily the physical particle or agglomerate size observed in an optical or electron microscope (SEM/TEM).`
    : `Record the Silicon standard instrumental FWHM βᵢ and at least ${SCHERRER_MIN_SAMPLE_PEAKS} nanopowder peaks to unlock the Scherrer crystallite size Result.`;

  const lockReasonText = !summary.hasInstrumentalReading
    ? `Record the Silicon standard peak first to measure instrumental broadening βᵢ (sample peaks recorded: ${summary.samplePeakCount}/${SCHERRER_MIN_SAMPLE_PEAKS}).`
    : `Record at least ${SCHERRER_MIN_SAMPLE_PEAKS} distinct nanopowder peaks (current: ${summary.samplePeakCount}/${SCHERRER_MIN_SAMPLE_PEAKS}) to unlock the mean crystallite size D.`;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready) return undefined;
    return {
      title: 'Crystallite Size D (nm) vs Diffraction Angle 2θ (°)',
      xLabel: 'Diffraction Angle 2θ (°)',
      yLabel: 'Crystallite Size D (nm)',
      series: [
        {
          name: `${recordedSpec.shortName} Peaks`,
          points: summary.peakCalcs.map((p) => ({
            x: p.reading.twoThetaDeg,
            y: p.crystalliteSizeNm,
          })),
          kind: 'scatter',
          color: '#0284c7',
        },
        {
          name: `Mean D = ${summary.meanSizeNm.toFixed(2)} nm`,
          points: [
            { x: summary.peakCalcs[0].reading.twoThetaDeg, y: summary.meanSizeNm },
            {
              x: summary.peakCalcs[summary.peakCalcs.length - 1].reading.twoThetaDeg,
              y: summary.meanSizeNm,
            },
          ],
          kind: 'dashed',
          color: '#059669',
        },
      ],
    };
  }, [summary, recordedSpec]);

  const reportRows: (string | number)[][] = useMemo(() => {
    return readings.map((r, i) => {
      const calc = summary.ready
        ? summary.peakCalcs.find((p) => p.reading.id === r.id)
        : undefined;
      return [
        i + 1,
        r.kind === 'standard' ? 'Si Standard' : r.hklLabel,
        r.twoThetaDeg.toFixed(2),
        r.thetaDeg.toFixed(2),
        r.fwhmMeasuredDeg.toFixed(3),
        calc ? calc.betaCorrectedDeg.toFixed(4) : '—',
        calc ? calc.betaCorrectedRad.toFixed(6) : '—',
        calc ? calc.crystalliteSizeNm.toFixed(2) : '—',
      ];
    });
  }, [readings, summary]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SCHERRER_TEXTS.title}
      subtitle={SCHERRER_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={SCHERRER_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {SCHERRER_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <div>
                <span className="text-slate-400">2θ </span>
                <span className="font-bold text-slate-100">{clampedTwoTheta.toFixed(2)}°</span>
              </div>
              <div>
                <span className="text-slate-400">{mode === 'standard' ? 'βᵢ ' : 'βₘ '}</span>
                <span className="font-bold text-amber-300">
                  {powerOn && currentMeasurement.fwhmMeasuredDeg !== null
                    ? `${currentMeasurement.fwhmMeasuredDeg.toFixed(3)}°`
                    : 'OFF'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Peaks </span>
                <span className="font-bold text-emerald-300">
                  {summary.samplePeakCount}/{SCHERRER_MIN_SAMPLE_PEAKS}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={powerOn ? handleRecordReading : handleTogglePower}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {powerOn ? (mode === 'standard' ? 'Record βᵢ' : 'Record Peak') : 'Turn Power ON'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={SCHERRER_TEXTS.title}
          subtitle={SCHERRER_TEXTS.subtitle}
          tableHeading="Scherrer Peak Broadening & Crystallite Size Data"
          content={SCHERRER_REPORT}
          columns={[
            '#',
            'Peak / Type',
            '2θ (°)',
            'θ (°)',
            'FWHM βₘ (°)',
            'Corrected β (°)',
            'β (rad)',
            'D (nm)',
          ]}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <ScherrerSvg
          powerOn={powerOn}
          mode={mode}
          sample={spec}
          twoThetaDeg={clampedTwoTheta}
          thetaDeg={currentMeasurement.thetaDeg}
          relativeIntensity={currentMeasurement.relativeIntensity}
          fwhmMeasuredDeg={currentMeasurement.fwhmMeasuredDeg}
          isOnPeak={currentMeasurement.isOnPeak}
        />

        {/* Sticky Live Readout Strip */}
        <div
          data-testid="sch-sticky-readout"
          className="sticky top-14 z-20 rounded-xl border border-slate-700/80 bg-[#0b1224]/95 backdrop-blur px-3.5 py-2.5 shadow-lg"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Goniometer 2θ (θ)</div>
              <div className="font-bold text-slate-100 mt-0.5">
                {clampedTwoTheta.toFixed(2)}° ({currentMeasurement.thetaDeg.toFixed(2)}°)
              </div>
            </div>
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">
                {mode === 'standard' ? 'Standard FWHM βᵢ' : 'Measured FWHM βₘ'}
              </div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="sch-fwhm-readout">
                {!powerOn
                  ? 'POWER OFF'
                  : currentMeasurement.fwhmMeasuredDeg !== null
                    ? `${currentMeasurement.fwhmMeasuredDeg.toFixed(3)}°`
                    : 'Scan to Peak'}
              </div>
            </div>
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Recorded Standard βᵢ</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {summary.instrumentalFwhmDeg !== null
                  ? `${summary.instrumentalFwhmDeg.toFixed(3)}° ✓`
                  : 'Not recorded'}
              </div>
            </div>
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Sample Peaks Logged</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {summary.samplePeakCount} / {SCHERRER_MIN_SAMPLE_PEAKS}+ required
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Diffractometer Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Diffractometer &amp; FWHM Analyzer (Cu Kα, λ = {SCHERRER_LAMBDA_ANGSTROM} Å = {SCHERRER_LAMBDA_NM} nm)
              </h2>
            </div>

            <button
              type="button"
              data-testid="sch-power-toggle"
              onClick={handleTogglePower}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-mono font-bold border transition cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 hover:bg-emerald-500/30'
                  : 'bg-slate-800/80 border-slate-600 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'X-Ray Generator: ON' : 'X-Ray Generator: OFF (Turn ON)'}
            </button>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#080e1c] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-amber-300">Broadening Physics &amp; Safety:</strong> Smaller crystallites have fewer parallel lattice planes, producing broader diffraction peaks (β ∝ 1 / D). Keep the interlocked X-ray shield closed while scanning.
            </span>
          </div>

          {/* Setup Freeze Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="sch-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your recorded peaks and Result remain frozen to{' '}
                  <strong>{recordedSpec.shortName}</strong>. Restore that nanopowder or clear the
                  table to measure <strong>{spec.shortName}</strong>.
                </span>
              </div>
              <button
                type="button"
                data-testid="sch-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Stage Mode & 2. Nanopowder Sample */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                1. Mounted Holder Mode
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="sch-mode-standard"
                  onClick={() => handleModeChange('standard')}
                  className={`px-3 py-2.5 rounded-lg border text-left text-xs font-mono transition cursor-pointer ${
                    mode === 'standard'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100 font-bold'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div>Si Standard (βᵢ)</div>
                  <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                    Large crystallites {summary.hasInstrumentalReading ? '✓' : ''}
                  </div>
                </button>
                <button
                  type="button"
                  data-testid="sch-mode-sample"
                  onClick={() => handleModeChange('sample')}
                  className={`px-3 py-2.5 rounded-lg border text-left text-xs font-mono transition cursor-pointer ${
                    mode === 'sample'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-bold'
                      : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div>Nanopowder (βₘ)</div>
                  <div className="text-[11px] font-normal text-slate-400 mt-0.5">
                    Record ≥ {SCHERRER_MIN_SAMPLE_PEAKS} peaks
                  </div>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                2. Nanopowder Specimen
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SCHERRER_SAMPLE_LIST.map((s) => {
                  const active = s.id === sampleId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`sch-sample-${s.id}`}
                      onClick={() => handleSelectSample(s.id)}
                      className={`px-3 py-2.5 rounded-lg border text-left text-xs font-mono transition cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                          : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="font-bold">{s.shortName}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Stated D = {s.statedSizeNm.toFixed(1)} nm
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Peak Alignment & FWHM Measurement */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Crosshair className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>
                  3. Goniometer 2θ Scan ({spec.scanMinDeg}°–{spec.scanMaxDeg}°) ·{' '}
                  {mode === 'standard' ? 'Silicon Standard' : spec.shortName}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-mono text-xs text-sky-300 font-bold">
                2θ = {clampedTwoTheta.toFixed(2)}°
              </span>
            </div>

            <input
              type="range"
              min={spec.scanMinDeg}
              max={spec.scanMaxDeg}
              step={0.01}
              value={clampedTwoTheta}
              onChange={(e) => setTwoThetaDeg(Number(e.target.value))}
              aria-label="Goniometer diffraction angle 2 theta in degrees"
              className="w-full accent-sky-400 cursor-pointer"
            />

            {/* Quick Peak Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">
                {mode === 'standard' ? 'Standard Peak:' : 'Detected Sample Peaks:'}
              </span>
              {mode === 'standard' ? (
                <button
                  type="button"
                  data-testid="sch-peak-standard"
                  onClick={() => setTwoThetaDeg(INSTRUMENTAL_STANDARD_TWO_THETA_DEG)}
                  className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                    Math.abs(clampedTwoTheta - INSTRUMENTAL_STANDARD_TWO_THETA_DEG) < 0.1
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  Si (1 1 1) · {INSTRUMENTAL_STANDARD_TWO_THETA_DEG.toFixed(2)}°
                  {summary.hasInstrumentalReading ? ' ✓' : ''}
                </button>
              ) : (
                spec.peaks.map((pk, idx) => {
                  const alreadyTaken = readings.some(
                    (r) => r.kind === 'sample' && Math.abs(r.twoThetaDeg - pk.twoThetaDeg) < 1.2
                  );
                  const selected = Math.abs(clampedTwoTheta - pk.twoThetaDeg) < 0.1;
                  return (
                    <button
                      key={`${spec.id}-spk-${idx}`}
                      type="button"
                      data-testid={`sch-peak-${idx + 1}`}
                      onClick={() => setTwoThetaDeg(pk.twoThetaDeg)}
                      className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                        selected
                          ? 'bg-sky-500/25 border-sky-400 text-sky-100 font-bold'
                          : alreadyTaken
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {pk.hklLabel} ({pk.twoThetaDeg.toFixed(2)}°){alreadyTaken ? ' ✓' : ''}
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                data-testid="sch-record-btn"
                onClick={handleRecordReading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                {mode === 'standard'
                  ? `Record Instrumental βᵢ at ${clampedTwoTheta.toFixed(2)}°`
                  : `Record Sample Peak FWHM at ${clampedTwoTheta.toFixed(2)}°`}
              </button>

              <span className="text-xs font-mono text-slate-400">
                Standard βᵢ: <strong className="text-slate-200">{summary.hasInstrumentalReading ? 'Recorded' : 'Pending'}</strong>{' '}
                · Sample Peaks: <strong className="text-slate-200">{summary.samplePeakCount}</strong> / {SCHERRER_MIN_SAMPLE_PEAKS}+
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              data-testid="sch-status"
              role="status"
              className="rounded-lg border border-slate-700 bg-[#080e1c] px-3.5 py-2.5 text-xs font-mono text-sky-200"
            >
              {statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              Observation Data Table — Instrumental &amp; Sample FWHM Measurements
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="sch-table-count">
              ({readings.length} row{readings.length === 1 ? '' : 's'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LocalSaveNote />
            {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-[#080e1c] text-slate-300 border-b border-slate-800">
                <th className="px-2.5 py-2.5">#</th>
                <th className="px-2.5 py-2.5">Type / (h k l)</th>
                <th className="px-2.5 py-2.5">2θ (°)</th>
                <th className="px-2.5 py-2.5">θ (°)</th>
                <th className="px-2.5 py-2.5">FWHM βₘ / βᵢ (°)</th>
                <th className="px-2.5 py-2.5">Corrected β (°)</th>
                <th className="px-2.5 py-2.5">β (rad)</th>
                <th className="px-2.5 py-2.5">D (nm)</th>
                <th className="px-2.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-center text-slate-400">
                    No measurements yet. Switch X-Ray Generator Power ON, record the Silicon standard
                    peak (βᵢ), then record at least {SCHERRER_MIN_SAMPLE_PEAKS} nanopowder peaks (βₘ).
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => {
                  const calc = summary.ready
                    ? summary.peakCalcs.find((p) => p.reading.id === r.id)
                    : undefined;
                  return (
                    <tr key={r.id} className="hover:bg-slate-900/40">
                      <td className="px-2.5 py-2 text-slate-400">{idx + 1}</td>
                      <td className="px-2.5 py-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            r.kind === 'standard'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-sky-500/15 text-sky-200'
                          }`}
                        >
                          {r.kind === 'standard' ? 'Si Std (1 1 1)' : r.hklLabel}
                        </span>
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-sky-300">{r.twoThetaDeg.toFixed(2)}</td>
                      <td className="px-2.5 py-2">{r.thetaDeg.toFixed(2)}</td>
                      <td className="px-2.5 py-2 font-semibold text-amber-300">
                        {r.fwhmMeasuredDeg.toFixed(3)}°
                      </td>
                      <td className="px-2.5 py-2">
                        {r.kind === 'standard'
                          ? 'Ref βᵢ'
                          : calc
                            ? `${calc.betaCorrectedDeg.toFixed(4)}°`
                            : '—'}
                      </td>
                      <td className="px-2.5 py-2 text-sky-200">
                        {r.kind === 'standard'
                          ? '—'
                          : calc
                            ? calc.betaCorrectedRad.toFixed(6)
                            : '—'}
                      </td>
                      <td className="px-2.5 py-2 font-semibold text-emerald-300">
                        {r.kind === 'standard'
                          ? '—'
                          : calc
                            ? calc.crystalliteSizeNm.toFixed(2)
                            : '—'}
                      </td>
                      <td className="px-2.5 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading ${r.hklLabel} at 2 theta ${r.twoThetaDeg.toFixed(2)} degrees`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Graphs */}
      <section id="graph" className="scroll-mt-20">
        <ScherrerGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation (locked until standard + >= 4 sample peaks so no final answer leaks early) */}
      <CalculationSection
        formula="β = √(βₘ² − βᵢ²)  |  β(rad) = β(°) × π/180  |  D = K λ / (β cos θ)"
        steps={calculationSteps}
        emptyText={`Record the Silicon standard βᵢ and at least ${SCHERRER_MIN_SAMPLE_PEAKS} nanopowder peaks (standard: ${summary.hasInstrumentalReading ? 'done' : 'pending'}, sample peaks: ${summary.samplePeakCount}/${SCHERRER_MIN_SAMPLE_PEAKS}) to unlock the step-by-step Scherrer calculation.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={summary.samplePeakCount}
        minReadings={SCHERRER_MIN_SAMPLE_PEAKS}
        locked={!summary.ready}
        lockReason={lockReasonText}
        requirementLabel="distinct nanopowder peaks (plus 1 Silicon standard βᵢ)"
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSpec.shortName}</strong> peaks.
              Restore that specimen or clear the table to measure {spec.shortName}.
            </span>
          ) : undefined
        }
        discussion={
          summary.ready ? (
            <div className="space-y-2.5">
              <p>{resultStatement}</p>
              <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-sky-200">
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Crystallite Size vs. Microscope Particle Size:</strong> The Scherrer equation determines the average size of coherently diffracting single-crystal domains (crystallites). Physical nanoparticles or agglomerates imaged by SEM/TEM often contain multiple crystallites, so microscope particle size is usually greater than or equal to the Scherrer crystallite size.
                </span>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={SCHERRER_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={SCHERRER_VIVA} />
    </ExperimentShell>
  );
};
