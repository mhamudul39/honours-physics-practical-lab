import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { RamanSpectroscopySvg } from '../components/RamanSpectroscopySvg';
import { RamanSpectroscopyGraph } from '../components/RamanSpectroscopyGraph';
import { useExperimentReadings } from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  RAMAN_AMU_KG,
  RAMAN_C_CM_S,
  RAMAN_LASER_NM,
  RAMAN_MIN_PEAKS,
  RAMAN_SAMPLES,
  RAMAN_SAMPLE_LIST,
  createRamanReading,
  evaluateRamanSpectrum,
  isDuplicateRamanPeak,
  summarizeRamanExperiment,
  type RamanReading,
  type RamanSampleId,
} from '../utils/ramanSpectroscopy';
import {
  RAMAN_PRECAUTIONS,
  RAMAN_REPORT,
  RAMAN_TEXTS,
  RAMAN_VIVA,
} from '../data/content/raman-spectra-force-constant';

const EXPERIMENT_ID = 'raman-spectra-force-constant';

interface RamanSpectroscopyPageProps {
  onBackHome: () => void;
}

export const RamanSpectroscopyPage: React.FC<RamanSpectroscopyPageProps> = ({
  onBackHome,
}) => {
  // Laser ALWAYS starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [sampleId, setSampleId] = useState<RamanSampleId>('ccl4');
  const [shiftCm1, setShiftCm1] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const [readings, setReadings] = useExperimentReadings<RamanReading>(EXPERIMENT_ID);

  const spec = RAMAN_SAMPLES[sampleId];
  const clampedShift = Math.max(spec.scanMinCm1, Math.min(spec.scanMaxCm1, shiftCm1));

  const currentMeasurement = useMemo(
    () => evaluateRamanSpectrum(sampleId, clampedShift, powerOn),
    [sampleId, clampedShift, powerOn]
  );

  const summary = useMemo(
    () => summarizeRamanExperiment(readings, { sampleId }),
    [readings, sampleId]
  );

  const recordedSpec = RAMAN_SAMPLES[summary.recordedSetup.sampleId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? '532 nm laser energized inside the closed interlocked enclosure. Verify the Rayleigh reference at 0 cm⁻¹, then scan and record at least 3 Raman peaks.'
          : '532 nm laser powered OFF. Safe to change the sample cell.'
      );
      return next;
    });
  };

  const handleSelectSample = (nextSampleId: RamanSampleId) => {
    setSampleId(nextSampleId);
    setShiftCm1(0);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSample = () => {
    setSampleId(summary.recordedSetup.sampleId);
    setShiftCm1(0);
    setStatusTone('info');
    setStatusMessage(
      `Restored sample to ${recordedSpec.name} to match your recorded Raman peaks.`
    );
  };

  const handleRecordPeak = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage(
        'Laser power is OFF. Turn ON the 532 nm laser inside the closed enclosure before recording peaks.'
      );
      return;
    }

    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Sample changed to ${spec.shortName} while existing peaks belong to ${recordedSpec.shortName}. Click "Restore" or clear the table first.`
      );
      return;
    }

    if (currentMeasurement.isOnRayleigh) {
      setStatusTone('warn');
      setStatusMessage(
        '0 cm⁻¹ (532.00 nm) is the elastic Rayleigh reference line, not a vibrational Raman peak. Scan to a Stokes (+) or anti-Stokes (−) Raman peak to record.'
      );
      return;
    }

    if (!currentMeasurement.isOnRamanPeak) {
      setStatusTone('warn');
      setStatusMessage(
        'No Raman peak detected at this position (baseline only). Scan to a Stokes or anti-Stokes peak maximum before recording.'
      );
      return;
    }

    if (isDuplicateRamanPeak(readings, clampedShift)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate peak refused: a Raman peak near ${clampedShift >= 0 ? '+' : ''}${clampedShift.toFixed(1)} cm⁻¹ is already recorded. Scan to a different vibrational line.`
      );
      return;
    }

    const created = createRamanReading(
      sampleId,
      clampedShift,
      currentMeasurement,
      `raman-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    );
    if (!created) return;

    setReadings((prev) =>
      [...prev, created].sort((a, b) => a.ramanShiftCm1 - b.ramanShiftCm1)
    );
    setStatusTone('ok');
    setStatusMessage(
      `Recorded ${created.branch === 'stokes' ? 'Stokes' : 'Anti-Stokes'} peak at Δν̃ = ${created.ramanShiftCm1 >= 0 ? '+' : ''}${created.ramanShiftCm1.toFixed(1)} cm⁻¹ (λₛ = ${created.scatteredWavelengthNm.toFixed(2)} nm, Rel. I = ${created.relativeIntensity.toFixed(1)}%).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusTone('info');
    setStatusMessage('All recorded Raman peaks cleared.');
  };

  // CRITICAL: Do NOT reveal final answer values in Calculation before Result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || !summary.mainPeak) return [];

    const main = summary.mainPeak;
    const lambdaIncidentCm = RAMAN_LASER_NM * 1e-7;
    const lambdaScatteredCm = main.scatteredWavelengthNm * 1e-7;
    const freqMantissa = (summary.vibrationalFreqHz / 1e13).toFixed(4);
    const muKgMantissa = (summary.reducedMassKg / 1e-26).toFixed(4);

    return [
      {
        title: '1. Convert Incident & Scattered Wavelengths (nm → cm) and Compute Raman Shift Δν̃ = (1/λᵢ − 1/λₛ)',
        expression: `Using 1 nm = 10⁻⁷ cm: λᵢ = ${RAMAN_LASER_NM.toFixed(2)} nm = ${lambdaIncidentCm.toExponential(4)} cm (1/λᵢ = ${summary.invLambdaIncidentCm1.toFixed(2)} cm⁻¹); λₛ = ${main.scatteredWavelengthNm.toFixed(2)} nm = ${lambdaScatteredCm.toExponential(4)} cm (1/λₛ = ${summary.invLambdaScatteredCm1.toFixed(2)} cm⁻¹). Δν̃ = ${summary.invLambdaIncidentCm1.toFixed(2)} − ${summary.invLambdaScatteredCm1.toFixed(2)}`,
        result: `Δν̃ = ${summary.measuredShiftCm1.toFixed(1)} cm⁻¹ (${main.modeLabel})`,
      },
      {
        title: '2. Convert Raman Shift to Vibrational Frequency ν = c × Δν̃',
        expression: `With c = ${RAMAN_C_CM_S.toExponential(2)} cm/s (3.00 × 10¹⁰ cm/s): ν = (3.00 × 10¹⁰ cm/s) × (${summary.measuredShiftCm1.toFixed(1)} cm⁻¹)`,
        result: `ν = ${freqMantissa} × 10¹³ Hz`,
      },
      {
        title: `3. Reduced Mass μ = m₁m₂/(m₁ + m₂) of ${recordedSpec.atom1Symbol}–${recordedSpec.atom2Symbol} and Conversion u → kg`,
        expression: `μ = (${recordedSpec.atom1MassU} × ${recordedSpec.atom2MassU}) / (${recordedSpec.atom1MassU} + ${recordedSpec.atom2MassU}) u = ${summary.reducedMassU.toFixed(4)} u. Using 1 u = ${RAMAN_AMU_KG.toExponential(2)} kg (1.66 × 10⁻²⁷ kg): μ = ${summary.reducedMassU.toFixed(4)} × 1.66 × 10⁻²⁷ kg`,
        result: `μ = ${muKgMantissa} × 10⁻²⁶ kg`,
      },
      {
        title: '4. Chemical Bond Force Constant k = 4π² μ ν² (from ν = (1/2π) √(k/μ))',
        expression: `k = 4 × π² × (${muKgMantissa} × 10⁻²⁶ kg) × (${freqMantissa} × 10¹³ s⁻¹)²`,
        result: `k = ${summary.forceConstantNm.toFixed(2)} N/m`,
      },
      {
        title: '5. Comparison with Accepted Values & Percentage Error',
        expression: `Shift error = |${summary.measuredShiftCm1.toFixed(1)} − ${summary.acceptedShiftCm1.toFixed(1)}| / ${summary.acceptedShiftCm1.toFixed(1)} × 100% = ${summary.shiftPercentError.toFixed(2)}%; Force constant error = |${summary.forceConstantNm.toFixed(2)} − ${summary.acceptedForceConstantNm.toFixed(1)}| / ${summary.acceptedForceConstantNm.toFixed(1)} × 100%`,
        result: `k Error = ${summary.forceConstantPercentError.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: `Main Raman Shift Δν̃ (${recordedSpec.bondName})`,
        value: `${summary.measuredShiftCm1.toFixed(1)} cm⁻¹`,
        subValue: `Accepted: ${summary.acceptedShiftCm1.toFixed(1)} cm⁻¹`,
        tone: 'emerald' as const,
        testId: 'raman-result-shift',
      },
      {
        label: `Bond Force Constant k (${recordedSpec.atom1Symbol}–${recordedSpec.atom2Symbol})`,
        value: `${summary.forceConstantNm.toFixed(2)} N/m`,
        subValue: `Accepted: ${summary.acceptedForceConstantNm.toFixed(1)} N/m`,
        tone: 'sky' as const,
        testId: 'raman-result-k',
      },
      {
        label: 'Percentage Error (k)',
        value: `${summary.forceConstantPercentError.toFixed(2)}%`,
        subValue: `Shift Error: ${summary.shiftPercentError.toFixed(2)}%`,
        tone: 'amber' as const,
        testId: 'raman-result-error',
      },
    ],
    [summary, recordedSpec]
  );

  const lockMessage = !summary.hasMainPeak && readings.length >= RAMAN_MIN_PEAKS
    ? `You recorded ${readings.length} peaks, but the main Stokes peak (${recordedSpec.bondName} near +${recordedSpec.acceptedShiftCm1.toFixed(1)} cm⁻¹) is missing. Record that peak to unlock the force constant calculation.`
    : `Record at least ${RAMAN_MIN_PEAKS} distinct Raman peaks (including the main Stokes peak near +${recordedSpec.acceptedShiftCm1.toFixed(1)} cm⁻¹) to unlock the calculation and Result. Currently recorded: ${readings.length}/${RAMAN_MIN_PEAKS}.`;

  const resultStatement = summary.ready
    ? `From ${summary.peakCount} recorded Raman peaks of ${recordedSpec.name} excited by a 532.00 nm laser, the primary Stokes peak (${recordedSpec.bondName}) occurs at Δν̃ = ${summary.measuredShiftCm1.toFixed(1)} cm⁻¹ (λₛ = ${summary.mainPeak?.scatteredWavelengthNm.toFixed(2)} nm, vibrational frequency ν = ${(summary.vibrationalFreqHz / 1e13).toFixed(4)} × 10¹³ Hz). Using the reduced mass μ = ${summary.reducedMassU.toFixed(4)} u (${(summary.reducedMassKg / 1e-26).toFixed(4)} × 10⁻²⁶ kg), the calculated bond force constant is k = ${summary.forceConstantNm.toFixed(2)} N/m compared with the accepted value of ${summary.acceptedForceConstantNm.toFixed(1)} N/m (${summary.forceConstantPercentError.toFixed(2)}% error).`
    : lockMessage;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready) return undefined;
    const sorted = [...readings].sort((a, b) => a.ramanShiftCm1 - b.ramanShiftCm1);
    return {
      title: `Raman Spectrum — ${recordedSpec.shortName} (Intensity vs Δν̃)`,
      xLabel: 'Raman Shift Δν̃ (cm⁻¹)',
      yLabel: 'Relative Intensity (%)',
      series: [
        {
          name: 'Rayleigh Reference (0 cm⁻¹)',
          points: [
            { x: 0, y: 0 },
            { x: 0, y: 18 },
          ],
          kind: 'dashed',
          color: '#059669',
        },
        {
          name: `${recordedSpec.shortName} Raman Peaks`,
          points: sorted.map((r) => ({ x: r.ramanShiftCm1, y: r.relativeIntensity })),
          kind: 'scatter',
          color: '#0284c7',
        },
      ],
    };
  }, [summary, readings, recordedSpec]);

  const reportRows: (string | number)[][] = useMemo(() => {
    const sorted = [...readings].sort((a, b) => a.ramanShiftCm1 - b.ramanShiftCm1);
    return sorted.map((r, idx) => [
      idx + 1,
      r.branch === 'stokes' ? 'Stokes' : 'Anti-Stokes',
      r.scatteredWavelengthNm.toFixed(2),
      `${r.ramanShiftCm1 >= 0 ? '+' : ''}${r.ramanShiftCm1.toFixed(1)}`,
      r.relativeIntensity.toFixed(1),
      summary.ready && summary.mainPeak?.id === r.id ? `${r.modeLabel} ★` : r.modeLabel,
    ]);
  }, [readings, summary]);

  // Quick-tune preset list (Rayleigh ref + Raman peaks labelled by shift/wavelength)
  const quickTunePeaks = useMemo(() => spec.peaks, [spec]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={RAMAN_TEXTS.title}
      subtitle={RAMAN_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={RAMAN_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {RAMAN_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="flex items-center gap-1">
                <span className="text-slate-400">Δν̃</span>
                <span className="font-bold text-amber-300">
                  {powerOn
                    ? `${clampedShift >= 0 ? '+' : ''}${clampedShift.toFixed(0)} cm⁻¹`
                    : 'OFF'}
                </span>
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
                  {readings.length}/{RAMAN_MIN_PEAKS}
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
              {powerOn ? 'Record Peak' : 'Laser ON'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={RAMAN_TEXTS.title}
          subtitle={RAMAN_TEXTS.subtitle}
          tableHeading="Raman Spectrum Peak Observations"
          content={RAMAN_REPORT}
          columns={[
            '#',
            'Branch',
            'Scattered λₛ (nm)',
            'Raman Shift Δν̃ (cm⁻¹)',
            'Rel. Intensity (%)',
            'Vibrational Assignment',
          ]}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      {/* Apparatus Diagram + Sticky Readout + Interactive Controls (sticky until Graph section) */}
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <RamanSpectroscopySvg
          powerOn={powerOn}
          sample={spec}
          shiftCm1={clampedShift}
          scatteredWavelengthNm={currentMeasurement.scatteredWavelengthNm}
          relativeIntensity={currentMeasurement.relativeIntensity}
          branch={currentMeasurement.branch}
          isOnRamanPeak={currentMeasurement.isOnRamanPeak}
          isOnRayleigh={currentMeasurement.isOnRayleigh}
        />

        {/* Readout Strip below diagram — sticky on phone until the Graph section */}
        <div
          data-testid="raman-sticky-readout"
          className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Laser λᵢ (Ref)</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {RAMAN_LASER_NM.toFixed(2)} nm (0 cm⁻¹)
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Scattered λₛ</div>
              <div className="font-bold text-slate-100 mt-0.5">
                {powerOn ? `${currentMeasurement.scatteredWavelengthNm.toFixed(2)} nm` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Raman Shift Δν̃</div>
              <div className="font-bold text-amber-300 mt-0.5" data-testid="raman-shift-readout">
                {powerOn
                  ? `${clampedShift >= 0 ? '+' : ''}${clampedShift.toFixed(1)} cm⁻¹`
                  : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">CCD Intensity</div>
              <div className="font-bold text-sky-300 mt-0.5" data-testid="raman-intensity-readout">
                {powerOn ? `${currentMeasurement.relativeIntensity.toFixed(1)}%` : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Spectrometer Control Panel */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          {/* Laser Safety Banner & Power Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-emerald-400' : 'text-amber-400'}`}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  532 nm Raman Spectrometer Controls
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Laser Safety: Never look into the 532 nm beam. Keep the interlocked enclosure closed and wear OD 4+ green laser safety glasses.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="raman-power-toggle"
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                powerOn
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'bg-slate-800 text-slate-100 border border-slate-700 hover:border-amber-500/60'
              }`}
            >
              <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{powerOn ? '532 nm Laser: ON (Turn OFF)' : '532 nm Laser: OFF (Turn ON)'}</span>
            </button>
          </div>

          {/* Setup Freeze Banner when sample changed after recording */}
          {summary.setupMismatch && (
            <div
              data-testid="raman-setup-mismatch"
              role="status"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Sample changed to <strong>{spec.shortName}</strong>, while your recorded table belongs to{' '}
                  <strong>{recordedSpec.shortName}</strong>. Existing results are frozen to avoid mixing samples.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSample}
                data-testid="raman-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore {recordedSpec.shortName}</span>
              </button>
            </div>
          )}

          {/* Sample Selector & Accepted Reference Parameters */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Sample Specimen
              </label>
              <span className="text-xs font-mono text-slate-400">
                Mode: {spec.bondName} · {spec.atom1Symbol}–{spec.atom2Symbol}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {RAMAN_SAMPLE_LIST.map((s) => {
                const active = s.id === sampleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSample(s.id)}
                    data-testid={`raman-sample-${s.id}`}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold">{s.name}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">
                      {s.containerNote} · {s.atom1Symbol} ({s.atom1MassU} u)–{s.atom2Symbol} ({s.atom2MassU} u)
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grating Spectrometer Scan Slider & Fine Controls */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="raman-shift-slider" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Spectrometer Raman Shift Scan (Δν̃)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShiftCm1((v) => Math.max(spec.scanMinCm1, Number((v - 1).toFixed(1))))}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-sky-500/60 cursor-pointer"
                >
                  −1 cm⁻¹
                </button>
                <span className="px-2.5 py-1 rounded bg-[#070c18] border border-slate-800 text-xs font-mono font-bold text-amber-300 tabular-nums">
                  {clampedShift >= 0 ? `+${clampedShift.toFixed(1)}` : clampedShift.toFixed(1)} cm⁻¹
                </span>
                <button
                  type="button"
                  onClick={() => setShiftCm1((v) => Math.min(spec.scanMaxCm1, Number((v + 1).toFixed(1))))}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-sky-500/60 cursor-pointer"
                >
                  +1 cm⁻¹
                </button>
              </div>
            </div>
            <input
              id="raman-shift-slider"
              type="range"
              min={spec.scanMinCm1}
              max={spec.scanMaxCm1}
              step={0.5}
              value={clampedShift}
              onChange={(e) => setShiftCm1(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>{spec.scanMinCm1} cm⁻¹ (Anti-Stokes)</span>
              <span className="text-emerald-400">0 cm⁻¹ (Rayleigh)</span>
              <span>+{spec.scanMaxCm1} cm⁻¹ (Stokes)</span>
            </div>
          </div>

          {/* Quick Peak Tune Buttons */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Quick Tune Grating to Spectral Lines
            </div>
            <div className="flex flex-wrap gap-2">
              {quickTunePeaks.map((peak, idx) => {
                const isRayleigh = peak.branch === 'rayleigh';
                const isSelected = Math.abs(clampedShift - peak.shiftCm1) < 1;
                return (
                  <button
                    key={peak.id}
                    type="button"
                    onClick={() => setShiftCm1(peak.shiftCm1)}
                    data-testid={
                      isRayleigh ? 'raman-tune-rayleigh' : `raman-tune-peak-${idx + 1}`
                    }
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : isRayleigh
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400'
                          : peak.branch === 'anti-stokes'
                            ? 'border-sky-500/30 bg-[#070c18] text-sky-300 hover:border-sky-400'
                            : 'border-slate-700 bg-[#070c18] text-slate-200 hover:border-amber-500/60'
                    }`}
                  >
                    {isRayleigh
                      ? 'Rayleigh (0 cm⁻¹)'
                      : `${peak.shiftCm1 > 0 ? '+' : ''}${peak.shiftCm1.toFixed(1)} cm⁻¹`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Record Peak Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <p className="text-xs text-slate-400">
              Minimum required: <strong className="text-slate-200">{RAMAN_MIN_PEAKS} Raman peaks</strong> (including the main Stokes peak near +{spec.acceptedShiftCm1.toFixed(1)} cm⁻¹).
            </p>
            <button
              type="button"
              onClick={handleRecordPeak}
              data-testid="raman-record-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Record Raman Peak</span>
            </button>
          </div>

          {statusMessage && (
            <p
              data-testid="raman-status"
              role="status"
              aria-live="polite"
              className={`text-xs sm:text-sm rounded-lg px-3.5 py-2.5 border ${
                statusTone === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                  : statusTone === 'warn'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-sky-500/40 bg-sky-500/10 text-sky-200'
              }`}
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {/* Observation Data Table */}
      <section id="data-table" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              {STANDING_TEXTS.tableHeading}
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="raman-table-count">
              ({readings.length} {readings.length === 1 ? 'peak' : 'peaks'})
            </span>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton onConfirm={handleClearReadings} />
          )}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Reference Rayleigh Line: λᵢ = {RAMAN_LASER_NM.toFixed(2)} nm (Δν̃ = 0.0 cm⁻¹) · Sample: {recordedSpec.name}
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Scattered λₛ (nm)</th>
                <th className="py-2.5 px-3">Raman Shift Δν̃ (cm⁻¹)</th>
                <th className="py-2.5 px-3">Rel. Intensity (%)</th>
                <th className="py-2.5 px-3">Mode</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No Raman peaks recorded yet. Turn ON the 532 nm laser and record at least {RAMAN_MIN_PEAKS} peaks.
                  </td>
                </tr>
              ) : (
                readings.map((r, i) => {
                  const isForcePeak = summary.ready && summary.mainPeak?.id === r.id;
                  return (
                    <tr
                      key={r.id}
                      className={isForcePeak ? 'bg-emerald-500/10' : 'hover:bg-slate-800/30'}
                    >
                      <td className="py-2.5 px-3 text-slate-400">{i + 1}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={
                            r.branch === 'stokes' ? 'text-amber-300' : 'text-sky-300'
                          }
                        >
                          {r.branch === 'stokes' ? 'Stokes' : 'Anti-Stokes'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-100">{r.scatteredWavelengthNm.toFixed(2)}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-100">
                        {r.ramanShiftCm1 >= 0 ? `+${r.ramanShiftCm1.toFixed(1)}` : r.ramanShiftCm1.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">{r.relativeIntensity.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-slate-300 font-sans text-xs">
                        {r.modeLabel}
                        {isForcePeak && (
                          <span className="ml-1.5 text-emerald-300 font-mono font-semibold">★ Used for k</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete peak at ${r.ramanShiftCm1.toFixed(1)} inverse centimeters`}
                          className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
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

        <LocalSaveNote />
      </section>

      {/* Live Raman Spectrum Graph */}
      <section id="graph" className="scroll-mt-20">
        <RamanSpectroscopyGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation (Locked until 3+ valid peaks including main Stokes mode) */}
      <CalculationSection
        formula="Δν̃ = (1/λᵢ − 1/λₛ)  |  ν = c Δν̃  |  μ = m₁m₂/(m₁ + m₂)  |  k = 4π² μ ν²"
        steps={calculationSteps}
        emptyText={lockMessage}
      />

      {/* Result with Percentage Error */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={RAMAN_MIN_PEAKS}
        locked={!summary.ready}
        requirementLabel="distinct Raman peaks (including the main Stokes peak)"
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSpec.shortName}</strong> peaks.
              Restore that sample or clear the table to analyze {spec.shortName}.
            </span>
          ) : !summary.ready && !summary.hasMainPeak && readings.length >= RAMAN_MIN_PEAKS ? (
            <span>{lockMessage}</span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={RAMAN_PRECAUTIONS} />

      {/* 8 Viva Questions with hidden answers */}
      <GenericVivaSection
        heading={STANDING_TEXTS.vivaHeading}
        questions={RAMAN_VIVA}
      />
    </ExperimentShell>
  );
};

export default RamanSpectroscopyPage;
