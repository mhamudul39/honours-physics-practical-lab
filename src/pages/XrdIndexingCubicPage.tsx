import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Crosshair,
  PlusCircle,
  Power,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { XrdIndexingCubicSvg } from '../components/XrdIndexingCubicSvg';
import { XrdIndexingCubicGraph } from '../components/XrdIndexingCubicGraph';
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
  CU_K_ALPHA_ANGSTROM,
  XRD_CUBIC_SAMPLES,
  XRD_CUBIC_SAMPLE_LIST,
  XRD_IDX_MIN_PEAKS,
  analyzeXrdCubicReadings,
  isDuplicateXrdPeak,
  measureAtTwoTheta,
  type XrdCubicReading,
  type XrdCubicSampleId,
  type XrdCubicSetup,
} from '../utils/xrdIndexingCubic';
import {
  XRD_IDX_PRECAUTIONS,
  XRD_IDX_REPORT,
  XRD_IDX_TEXTS,
  XRD_IDX_VIVA,
} from '../data/content/xrd-indexing-cubic-crystal';

const EXPERIMENT_ID = 'xrd-indexing-cubic-crystal';

export const XrdIndexingCubicPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  // Instruments always start power OFF, including after reload
  const [powerOn, setPowerOn] = useState(false);
  const [sampleId, setSampleId] = useState<XrdCubicSampleId>('al-fcc');
  const [twoThetaDeg, setTwoThetaDeg] = useState<number>(30.0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const [readings, setReadings] = useExperimentReadings<XrdCubicReading>(EXPERIMENT_ID);

  const activeSetup: XrdCubicSetup = useMemo(() => ({ sampleId }), [sampleId]);
  const spec = XRD_CUBIC_SAMPLES[sampleId];

  const clampedTwoTheta = Math.min(spec.scanMaxDeg, Math.max(spec.scanMinDeg, twoThetaDeg));

  const currentMeasurement = useMemo(
    () => measureAtTwoTheta(clampedTwoTheta, activeSetup),
    [clampedTwoTheta, activeSetup]
  );

  const summary = useMemo(
    () => analyzeXrdCubicReadings(readings, activeSetup),
    [readings, activeSetup]
  );

  const recordedSpec = XRD_CUBIC_SAMPLES[summary.recordedSetup.sampleId];

  const handleSelectSample = (nextId: XrdCubicSampleId) => {
    setSampleId(nextId);
    const nextSpec = XRD_CUBIC_SAMPLES[nextId];
    setTwoThetaDeg((prev) => Math.min(nextSpec.scanMaxDeg, Math.max(nextSpec.scanMinDeg, prev)));
  };

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMsg(
        next
          ? `X-Ray Generator & Detector Power ON (Cu Kα, λ = ${CU_K_ALPHA_ANGSTROM} Å, ${spec.shortName}). Scan 2θ from ${spec.scanMinDeg}° to ${spec.scanMaxDeg}° and record at least ${XRD_IDX_MIN_PEAKS} diffraction peaks.`
          : 'X-Ray Generator Power switched OFF and beam shutter closed safely.'
      );
      return next;
    });
  };

  const handleRestoreRecordedSetup = () => {
    handleSelectSample(summary.recordedSetup.sampleId);
    setStatusMsg(`Restored recorded powder sample: ${recordedSpec.shortName}.`);
  };

  const handleRecordPeak = () => {
    if (!powerOn) {
      setStatusMsg('X-Ray Generator Power is OFF. Switch Power ON before recording diffraction peaks.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusMsg(
        `Sample changed (recorded table belongs to ${recordedSpec.shortName}). Restore ${recordedSpec.shortName} to continue or clear the table first.`
      );
      return;
    }
    if (!currentMeasurement.isOnPeak) {
      setStatusMsg(
        `No diffraction peak at 2θ = ${currentMeasurement.twoThetaDeg.toFixed(2)}° (intensity ${currentMeasurement.relativeIntensity.toFixed(1)}% is background). Scan 2θ onto a strong Bragg reflection first.`
      );
      return;
    }
    if (isDuplicateXrdPeak(readings, currentMeasurement.twoThetaDeg)) {
      setStatusMsg(
        `Duplicate peak refused: a reflection near 2θ = ${currentMeasurement.twoThetaDeg.toFixed(2)}° is already recorded. Scan to a different peak.`
      );
      return;
    }

    const nextRow: XrdCubicReading = {
      id: `xrd-idx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setup: { ...activeSetup },
      twoThetaDeg: currentMeasurement.twoThetaDeg,
      thetaDeg: currentMeasurement.thetaDeg,
      sinTheta: currentMeasurement.sinTheta,
      sin2Theta: currentMeasurement.sin2Theta,
      dSpacingAngstrom: currentMeasurement.dSpacingAngstrom,
      relativeIntensity: currentMeasurement.relativeIntensity,
    };

    const updated = [...readings, nextRow].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
    setReadings(updated);
    setStatusMsg(
      `Recorded peak at 2θ = ${nextRow.twoThetaDeg.toFixed(2)}° (θ = ${nextRow.thetaDeg.toFixed(2)}°, I = ${nextRow.relativeIntensity.toFixed(1)}%, d = ${nextRow.dSpacingAngstrom.toFixed(4)} Å).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings(readings.filter((r) => r.id !== id));
    setStatusMsg('Removed peak from observation table.');
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusMsg('Cleared all recorded diffraction peaks.');
  };

  // Calculation steps MUST NOT reveal final answer values before the result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready) return [];

    const ratioLine = summary.indexedRows
      .map((r, i) => `P${i + 1}: ${r.ratioToFirst.toFixed(3)} → N = ${r.nSum} ${r.hklLabel}`)
      .join('  |  ');

    const aPerPeakLine = summary.indexedRows
      .map((r) => `${r.hklLabel}: a = ${r.reading.dSpacingAngstrom.toFixed(4)} × √${r.nSum} = ${r.latticeParamAngstrom.toFixed(4)} Å`)
      .join(' ;  ');

    return [
      {
        title: '1. Bragg Law Interplanar Spacing d = λ / (2 sin θ)',
        expression: `Using Cu Kα wavelength λ = ${CU_K_ALPHA_ANGSTROM} Å across ${summary.peakCount} peaks (2θ halved to θ): first peak 2θ₁ = ${summary.indexedRows[0].reading.twoThetaDeg.toFixed(2)}°, θ₁ = ${summary.indexedRows[0].reading.thetaDeg.toFixed(2)}°, sin² θ₁ = ${summary.indexedRows[0].reading.sin2Theta.toFixed(5)}`,
        result: `d₁ = ${summary.indexedRows[0].reading.dSpacingAngstrom.toFixed(4)} Å`,
      },
      {
        title: '2. Cubic Selection Rules & Miller Indices (h k l) from sin² θ Ratios',
        expression: `${ratioLine}. ${summary.selectionRuleNote}`,
        result: summary.identifiedLatticeName,
      },
      {
        title: '3. Lattice Parameter a = d · √(h² + k² + l²) per Peak & Mean',
        expression: aPerPeakLine,
        result: `Mean a = ${summary.meanAAngstrom.toFixed(4)} Å`,
      },
      {
        title: '4. Verification from Graph Slope m = λ² / (4 a²) & Percentage Error',
        expression: `Linear fit sin² θ vs (h² + k² + l²) gives m = ${summary.slopeValue.toFixed(5)} (R² = ${summary.rSquared.toFixed(5)}) → a(slope) = ${summary.slopeAAngstrom.toFixed(4)} Å. Accepted a(${recordedSpec.shortName}) = ${summary.acceptedAAngstrom.toFixed(3)} Å`,
        result: `Error = ${summary.percentError.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: 'Identified Cubic Lattice',
        value: summary.identifiedLatticeName,
        subValue: summary.identifiedLattice ? `${summary.peakCount} indexed peaks` : undefined,
        tone: 'emerald' as const,
        testId: 'xrd-idx-result-lattice',
      },
      {
        label: 'Mean Lattice Parameter a',
        value: `${summary.meanAAngstrom.toFixed(4)} Å`,
        subValue: `Accepted: ${summary.acceptedAAngstrom.toFixed(3)} Å`,
        tone: 'sky' as const,
        testId: 'xrd-idx-result-a',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `Slope fit R² = ${summary.rSquared.toFixed(5)}`,
        tone: 'amber' as const,
        testId: 'xrd-idx-result-error',
      },
    ],
    [summary]
  );

  const resultStatement = summary.ready
    ? `Indexing ${summary.peakCount} Cu Kα (λ = ${CU_K_ALPHA_ANGSTROM} Å) powder reflections of ${recordedSpec.name} gives allowed integers N = ${summary.indexedRows.map((r) => r.nSum).join(', ')} with Miller indices ${summary.indexedRows.map((r) => r.hklLabel).join(', ')}, uniquely identifying a ${summary.identifiedLatticeName} lattice. The mean lattice parameter is a = ${summary.meanAAngstrom.toFixed(4)} Å (confirmed by slope fit a = ${summary.slopeAAngstrom.toFixed(4)} Å, R² = ${summary.rSquared.toFixed(5)}), giving ${summary.percentError.toFixed(2)}% error compared with the accepted value of ${summary.acceptedAAngstrom.toFixed(3)} Å.`
    : `Record at least ${XRD_IDX_MIN_PEAKS} distinct diffraction peaks to index the pattern, identify the cubic Bravais lattice, and determine lattice parameter a.`;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready) return undefined;
    return {
      title: 'sin² θ vs (h² + k² + l²) — Cubic XRD Indexing',
      xLabel: 'h² + k² + l²',
      yLabel: 'sin² θ',
      series: [
        {
          name: `${summary.identifiedLattice} Indexed Peaks`,
          points: summary.indexedRows.map((row) => ({
            x: row.nSum,
            y: row.reading.sin2Theta,
          })),
          kind: 'line',
          color: '#0284c7',
        },
      ],
    };
  }, [summary]);

  const reportRows: (string | number)[][] = useMemo(() => {
    const sorted = [...readings].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg);
    return sorted.map((r, i) => {
      const indexed = summary.ready
        ? summary.indexedRows.find((row) => row.reading.id === r.id)
        : undefined;
      return [
        i + 1,
        r.twoThetaDeg.toFixed(2),
        r.thetaDeg.toFixed(2),
        r.sin2Theta.toFixed(4),
        r.relativeIntensity.toFixed(1),
        r.dSpacingAngstrom.toFixed(4),
        indexed ? indexed.nSum : '—',
        indexed ? indexed.hklLabel : '—',
        indexed ? indexed.latticeParamAngstrom.toFixed(4) : '—',
      ];
    });
  }, [readings, summary]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={XRD_IDX_TEXTS.title}
      subtitle={XRD_IDX_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={XRD_IDX_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {XRD_IDX_TEXTS.objective}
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
                <span className="text-slate-400">I </span>
                <span className="font-bold text-sky-300">
                  {powerOn ? `${currentMeasurement.relativeIntensity.toFixed(1)}%` : 'OFF'}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Peaks </span>
                <span className="font-bold text-emerald-300">
                  {readings.length}/{XRD_IDX_MIN_PEAKS}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={powerOn ? handleRecordPeak : handleTogglePower}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {powerOn ? 'Record Peak' : 'Turn Power ON'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={XRD_IDX_TEXTS.title}
          subtitle={XRD_IDX_TEXTS.subtitle}
          tableHeading="Powder XRD Peak Observations & Indexing"
          content={XRD_IDX_REPORT}
          columns={[
            '#',
            '2θ (°)',
            'θ (°)',
            'sin² θ',
            'Rel. I (%)',
            'd (Å)',
            'h²+k²+l²',
            '(h k l)',
            'a (Å)',
          ]}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls (sticky stops before Graph) */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <XrdIndexingCubicSvg
          powerOn={powerOn}
          sample={spec}
          twoThetaDeg={clampedTwoTheta}
          thetaDeg={currentMeasurement.thetaDeg}
          relativeIntensity={currentMeasurement.relativeIntensity}
          dSpacingAngstrom={currentMeasurement.dSpacingAngstrom}
          isOnPeak={currentMeasurement.isOnPeak}
        />

        {/* Readout Strip below diagram — sticky while entering data */}
        <div
          data-testid="xrd-idx-sticky-readout"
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
              <div className="text-slate-400 text-[11px]">Detector Intensity</div>
              <div className="font-bold text-sky-300 mt-0.5" data-testid="xrd-idx-intensity-readout">
                {powerOn ? `${currentMeasurement.relativeIntensity.toFixed(1)} %` : 'POWER OFF'}
              </div>
            </div>
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">sin² θ</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? currentMeasurement.sin2Theta.toFixed(5) : '—'}
              </div>
            </div>
            <div className="rounded-lg bg-[#080e1c] border border-slate-800 px-3 py-2">
              <div className="text-slate-400 text-[11px]">Interplanar d (Å)</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn ? `${currentMeasurement.dSpacingAngstrom.toFixed(4)} Å` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-bold text-slate-100">
                Interactive Powder Diffractometer Controls (Cu Kα, λ = {CU_K_ALPHA_ANGSTROM} Å)
              </h2>
            </div>

            <button
              type="button"
              data-testid="xrd-idx-power-toggle"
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

          {/* Radiation Safety Banner */}
          <div className="rounded-lg border border-slate-800 bg-[#080e1c] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-amber-300">Radiation Safety:</strong> Always verify the lead-glass door interlock is closed before energizing the 40 kV Cu Kα tube. Never place hands near the beam path while X-ray power is ON.
            </span>
          </div>

          {/* Setup Freeze / Mismatch Warning */}
          {summary.setupMismatch && (
            <div
              data-testid="xrd-idx-setup-mismatch"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Your recorded peaks and Result remain frozen to{' '}
                  <strong>{recordedSpec.shortName}</strong>. Restore that sample to record more peaks or clear the table to analyze{' '}
                  <strong>{spec.shortName}</strong>.
                </span>
              </div>
              <button
                type="button"
                data-testid="xrd-idx-restore-setup"
                onClick={handleRestoreRecordedSetup}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/20 border border-amber-400/50 text-amber-100 font-mono font-semibold hover:bg-amber-500/30 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore {recordedSpec.shortName}
              </button>
            </div>
          )}

          {/* 1. Sample Selection */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-3.5 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              1. Powder Crystal Specimen (Scan Range {spec.scanMinDeg}°–{spec.scanMaxDeg}°)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {XRD_CUBIC_SAMPLE_LIST.map((s) => {
                const active = s.id === sampleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-testid={`xrd-idx-sample-${s.id}`}
                    onClick={() => handleSelectSample(s.id)}
                    className={`px-3 py-2.5 rounded-lg border text-left text-xs font-mono transition cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                        : 'bg-[#0d1526] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold">{s.shortName}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Scan {s.scanMinDeg}°–{s.scanMaxDeg}° · {s.peaks.length} peaks
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Goniometer 2theta Scan & Peak Alignment */}
          <div className="rounded-xl border border-slate-800 bg-[#080e1c] p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-200 font-semibold">
                <Crosshair className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>
                  2. Goniometer Angle 2θ ({spec.scanMinDeg}°–{spec.scanMaxDeg}°)
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setTwoThetaDeg(Math.max(spec.scanMinDeg, Number((clampedTwoTheta - 0.05).toFixed(2))))}
                  className="px-2 py-1 rounded border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 cursor-pointer"
                >
                  −0.05°
                </button>
                <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-sky-300 font-bold min-w-[74px] text-center">
                  {clampedTwoTheta.toFixed(2)}°
                </span>
                <button
                  type="button"
                  onClick={() => setTwoThetaDeg(Math.min(spec.scanMaxDeg, Number((clampedTwoTheta + 0.05).toFixed(2))))}
                  className="px-2 py-1 rounded border border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 cursor-pointer"
                >
                  +0.05°
                </button>
              </div>
            </div>

            <input
              type="range"
              min={spec.scanMinDeg}
              max={spec.scanMaxDeg}
              step={0.05}
              value={clampedTwoTheta}
              onChange={(e) => setTwoThetaDeg(Number(e.target.value))}
              aria-label="Goniometer diffraction angle 2 theta in degrees"
              className="w-full accent-sky-400 cursor-pointer"
            />

            {/* Quick Align to Detected Reflection Angles (angles only — no hkl spoiler) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-slate-400 mr-1">
                Locate Detected Reflections:
              </span>
              {spec.peaks.map((pk, idx) => {
                const alreadyTaken = readings.some(
                  (r) => Math.abs(r.twoThetaDeg - pk.measuredTwoThetaDeg) < 1.5
                );
                const selected = Math.abs(clampedTwoTheta - pk.measuredTwoThetaDeg) < 0.1;
                return (
                  <button
                    key={`${spec.id}-pk-${idx}`}
                    type="button"
                    data-testid={`xrd-idx-peak-${idx + 1}`}
                    onClick={() => setTwoThetaDeg(pk.measuredTwoThetaDeg)}
                    className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer transition ${
                      selected
                        ? 'bg-sky-500/25 border-sky-400 text-sky-100 font-bold'
                        : alreadyTaken
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    Peak {idx + 1} ({pk.measuredTwoThetaDeg.toFixed(2)}°){alreadyTaken ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                data-testid="xrd-idx-record-btn"
                onClick={handleRecordPeak}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-mono font-bold transition cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                Record Peak at 2θ = {clampedTwoTheta.toFixed(2)}°
              </button>

              <span className="text-xs font-mono text-slate-400">
                Recorded: <strong className="text-slate-200">{readings.length}</strong> /{' '}
                {XRD_IDX_MIN_PEAKS}+ peaks required
              </span>
            </div>
          </div>

          {statusMsg && (
            <div
              data-testid="xrd-idx-status"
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
              Observation Data Table — Powder XRD Peak Indexing
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="xrd-idx-table-count">
              ({readings.length} peak{readings.length === 1 ? '' : 's'})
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
                <th className="px-2.5 py-2.5">2θ (°)</th>
                <th className="px-2.5 py-2.5">θ (°)</th>
                <th className="px-2.5 py-2.5">Rel. I (%)</th>
                <th className="px-2.5 py-2.5">sin² θ</th>
                <th className="px-2.5 py-2.5">d (Å)</th>
                <th className="px-2.5 py-2.5">h² + k² + l²</th>
                <th className="px-2.5 py-2.5">(h k l)</th>
                <th className="px-2.5 py-2.5">a (Å)</th>
                <th className="px-2.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-6 text-center text-slate-400">
                    No diffraction peaks recorded yet. Switch X-Ray Generator Power ON and record at
                    least {XRD_IDX_MIN_PEAKS} peaks across the scan range to index the cubic lattice.
                  </td>
                </tr>
              ) : (
                [...readings]
                  .sort((a, b) => a.twoThetaDeg - b.twoThetaDeg)
                  .map((r, idx) => {
                    const indexed = summary.ready
                      ? summary.indexedRows.find((row) => row.reading.id === r.id)
                      : undefined;
                    return (
                      <tr key={r.id} className="hover:bg-slate-900/40">
                        <td className="px-2.5 py-2 text-slate-400">{idx + 1}</td>
                        <td className="px-2.5 py-2 font-semibold text-sky-300">
                          {r.twoThetaDeg.toFixed(2)}
                        </td>
                        <td className="px-2.5 py-2">{r.thetaDeg.toFixed(2)}</td>
                        <td className="px-2.5 py-2">{r.relativeIntensity.toFixed(1)}</td>
                        <td className="px-2.5 py-2 text-amber-300">{r.sin2Theta.toFixed(5)}</td>
                        <td className="px-2.5 py-2">{r.dSpacingAngstrom.toFixed(4)}</td>
                        <td className="px-2.5 py-2 text-emerald-300">
                          {indexed ? indexed.nSum : '—'}
                        </td>
                        <td className="px-2.5 py-2 font-semibold text-emerald-200">
                          {indexed ? indexed.hklLabel : '—'}
                        </td>
                        <td className="px-2.5 py-2 font-semibold text-sky-200">
                          {indexed ? indexed.latticeParamAngstrom.toFixed(4) : '—'}
                        </td>
                        <td className="px-2.5 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete peak at 2 theta ${r.twoThetaDeg.toFixed(2)} degrees`}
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
        <XrdIndexingCubicGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation (locked until >= 5 peaks so no final answer leaks early) */}
      <CalculationSection
        formula="2 d sin θ = λ  |  d = a / √(h² + k² + l²)  |  sin² θ = [λ² / (4 a²)] (h² + k² + l²)"
        steps={calculationSteps}
        emptyText={`Record at least ${XRD_IDX_MIN_PEAKS} distinct diffraction peaks (${readings.length}/${XRD_IDX_MIN_PEAKS}) to unlock the step-by-step cubic indexing and lattice parameter calculation.`}
      />

      {/* Result Section */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={XRD_IDX_MIN_PEAKS}
        locked={!summary.ready}
        requirementLabel="distinct diffraction peaks"
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSpec.shortName}</strong> peaks.
              Restore that sample or clear the table to analyze {spec.shortName}.
            </span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={XRD_IDX_PRECAUTIONS} />

      {/* 8 Viva Questions */}
      <GenericVivaSection heading="Viva Questions" questions={XRD_IDX_VIVA} />
    </ExperimentShell>
  );
};
