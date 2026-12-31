import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Power,
  RotateCcw,
  SlidersHorizontal,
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
import { FtirSpectroscopySvg } from '../components/FtirSpectroscopySvg';
import { FtirSpectroscopyGraph } from '../components/FtirSpectroscopyGraph';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  FTIR_AMU_KG,
  FTIR_C_CM_S,
  FTIR_GROUP_OPTIONS,
  FTIR_MAX_CM1,
  FTIR_MIN_CM1,
  FTIR_MIN_PEAKS,
  FTIR_SAMPLES,
  FTIR_SAMPLE_LIST,
  createFtirReading,
  evaluateFtirSpectrum,
  isDuplicateFtirPeak,
  summarizeFtirExperiment,
  type FtirGroupId,
  type FtirRecordedPeak,
  type FtirSampleId,
} from '../utils/ftirSpectroscopy';
import {
  FTIR_PRECAUTIONS,
  FTIR_REPORT,
  FTIR_TEXTS,
  FTIR_VIVA,
} from '../data/content/ftir-force-constant';

const EXPERIMENT_ID = 'ftir-force-constant';

interface FtirSpectroscopyPageProps {
  onBackHome: () => void;
}

export const FtirSpectroscopyPage: React.FC<FtirSpectroscopyPageProps> = ({
  onBackHome,
}) => {
  const [readings, setReadings] = useExperimentReadings<FtirRecordedPeak>(EXPERIMENT_ID);

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        sampleId: FtirSampleId;
        backgroundScanned: boolean;
      }>(EXPERIMENT_ID, {
        sampleId: readings[0]?.sampleId ?? 'liquid-film',
        backgroundScanned: readings.length > 0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // FTIR spectrometer ALWAYS starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [backgroundScanned, setBackgroundScanned] = useState<boolean>(
    initialSettings.backgroundScanned || readings.length > 0
  );
  const [sampleId, setSampleId] = useState<FtirSampleId>(initialSettings.sampleId);
  const [wavenumberCm1, setWavenumberCm1] = useState<number>(
    FTIR_SAMPLES[initialSettings.sampleId].bands[0].wavenumberCm1
  );
  const [selectedGroupId, setSelectedGroupId] = useState<FtirGroupId>(
    FTIR_SAMPLES[initialSettings.sampleId].bands[0].groupId
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { sampleId, backgroundScanned });

  const spec = FTIR_SAMPLES[sampleId];
  const clampedWn = Math.max(FTIR_MIN_CM1, Math.min(FTIR_MAX_CM1, wavenumberCm1));

  const currentMeasurement = useMemo(
    () => evaluateFtirSpectrum(sampleId, clampedWn, powerOn),
    [sampleId, clampedWn, powerOn]
  );

  const summary = useMemo(
    () => summarizeFtirExperiment(readings, sampleId),
    [readings, sampleId]
  );

  const recordedSpec = FTIR_SAMPLES[summary.recordedSampleId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? backgroundScanned
            ? 'FTIR Globar IR source energized. Saved background scan (atmospheric H₂O/CO₂ subtraction) is restored (you can re-scan anytime).'
            : 'FTIR Globar IR source energized. Run a Background Scan (empty beam / pure KBr) first before recording sample peaks.'
          : 'FTIR spectrometer powered OFF. Saved background reference scan is retained.'
      );
      return next;
    });
  };

  const handleRunBackground = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Turn ON the FTIR spectrometer before running the background scan.');
      return;
    }
    setBackgroundScanned(true);
    setStatusTone('ok');
    setStatusMessage(
      'Background scan completed across 4000–400 cm⁻¹ (atmospheric H₂O and CO₂ subtracted). You can now scan and record sample absorption dips.'
    );
  };

  const handleSelectSample = (nextSample: FtirSampleId) => {
    setSampleId(nextSample);
    const firstBand = FTIR_SAMPLES[nextSample].bands[0];
    setWavenumberCm1(firstBand.wavenumberCm1);
    setSelectedGroupId(firstBand.groupId);
    setStatusMessage(null);
  };

  const handleRestoreSample = () => {
    setSampleId(summary.recordedSampleId);
    setStatusTone('info');
    setStatusMessage(`Restored sample to ${recordedSpec.name}.`);
  };

  const handleRecordPeak = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('FTIR spectrometer is OFF. Power ON and run the background scan first.');
      return;
    }
    if (!backgroundScanned) {
      setStatusTone('warn');
      setStatusMessage('Run the Background Scan (pure KBr / empty beam) first so atmospheric CO₂ and H₂O bands are removed.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Sample changed to ${spec.shortName} while recorded dips belong to ${recordedSpec.shortName}. Click "Restore" or clear the table first.`
      );
      return;
    }
    if (!currentMeasurement.isOnBand || !currentMeasurement.matchedBand) {
      setStatusTone('warn');
      setStatusMessage(
        'No IR absorption dip at this wavenumber (~95% baseline). Tune onto a transmittance dip before recording.'
      );
      return;
    }
    if (isDuplicateFtirPeak(readings, currentMeasurement.matchedBand.wavenumberCm1)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate absorption band refused: a dip near ${currentMeasurement.matchedBand.wavenumberCm1} cm⁻¹ is already recorded.`
      );
      return;
    }

    const created = createFtirReading(
      sampleId,
      currentMeasurement,
      selectedGroupId,
      `ftir-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    );
    if (!created) return;

    setReadings((prev) =>
      [...prev, created].sort((a, b) => b.wavenumberCm1 - a.wavenumberCm1)
    );
    setStatusTone(created.isCorrectGroup ? 'ok' : 'warn');
    setStatusMessage(
      created.isCorrectGroup
        ? `Recorded ${created.assignedGroupLabel} dip at ν̃ = ${created.wavenumberCm1} cm⁻¹ (T = ${created.transmittancePct.toFixed(1)}%).`
        : `Recorded dip at ${created.wavenumberCm1} cm⁻¹, but "${created.assignedGroupLabel}" does not match this wavenumber region (hint: ${created.expectedGroupLabel}). Delete and re-assign correctly to unlock the Result.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusTone('info');
    setStatusMessage('All recorded FTIR absorption bands cleared.');
  };

  // CRITICAL: Do NOT reveal final k before Result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || !summary.forcePeak) return [];
    const peak = summary.forcePeak;
    const freqMantissa = (summary.vibrationalFreqHz / 1e13).toFixed(4);
    const muKgMantissa = (summary.reducedMassKg / 1e-26).toFixed(4);

    return [
      {
        title: `1. Select Primary Stretching Band (${recordedSpec.bondLabel}) & Convert ν̃ (cm⁻¹) → ν (Hz)`,
        expression: `Using c = ${FTIR_C_CM_S.toExponential(2)} cm/s (3.00 × 10¹⁰ cm/s) and recorded C=O wavenumber ν̃ = ${peak.wavenumberCm1} cm⁻¹: ν = c × ν̃ = (3.00 × 10¹⁰ cm/s) × (${peak.wavenumberCm1} cm⁻¹)`,
        result: `ν = ${freqMantissa} × 10¹³ Hz`,
      },
      {
        title: `2. Reduced Mass μ = m₁m₂ / (m₁ + m₂) for C (${recordedSpec.atom1MassU} u) = O (${recordedSpec.atom2MassU} u)`,
        expression: `μ = (${recordedSpec.atom1MassU} × ${recordedSpec.atom2MassU}) / (${recordedSpec.atom1MassU} + ${recordedSpec.atom2MassU}) u = 192 / 28 u = ${summary.reducedMassU.toFixed(4)} u`,
        result: `μ = ${summary.reducedMassU.toFixed(4)} u`,
      },
      {
        title: '3. Convert Reduced Mass from Atomic Mass Units (u) to Kilograms (kg)',
        expression: `Using 1 u = ${FTIR_AMU_KG.toExponential(2)} kg (1.66 × 10⁻²⁷ kg): μ = ${summary.reducedMassU.toFixed(4)} × 1.66 × 10⁻²⁷ kg`,
        result: `μ = ${muKgMantissa} × 10⁻²⁶ kg`,
      },
      {
        title: '4. Harmonic Oscillator Bond Force Constant k = 4π² μ ν² (from ν = (1/2π) √(k/μ))',
        expression: `k = 4 × π² × (${muKgMantissa} × 10⁻²⁶ kg) × (${freqMantissa} × 10¹³ s⁻¹)²`,
        result: `k = ${summary.measuredForceConstantNm.toFixed(1)} N/m`,
      },
      {
        title: '5. Functional Group Verification & Percentage Error',
        expression: `Functional groups correctly identified: ${summary.correctGroupCount}/${summary.peakCount}. Force constant % Error = |${summary.measuredForceConstantNm.toFixed(1)} − ${summary.acceptedForceConstantNm}| / ${summary.acceptedForceConstantNm} × 100%`,
        result: `k Error = ${summary.percentError.toFixed(2)}%`,
      },
    ];
  }, [summary, recordedSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: `C=O Force Constant k (${recordedSpec.shortName})`,
        value: `${summary.measuredForceConstantNm.toFixed(1)} N/m`,
        subValue: `Accepted: ${summary.acceptedForceConstantNm} N/m`,
        tone: 'emerald' as const,
        testId: 'ftir-result-k',
      },
      {
        label: 'Functional Groups Identified',
        value: `${summary.correctGroupCount} / ${summary.peakCount} Correct`,
        subValue: summary.forcePeak ? `C=O band at ${summary.forcePeak.wavenumberCm1} cm⁻¹` : '—',
        tone: 'sky' as const,
        testId: 'ftir-result-groups',
      },
      {
        label: 'Percentage Error (k)',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `μ = ${summary.reducedMassU.toFixed(4)} u`,
        tone: 'amber' as const,
        testId: 'ftir-result-error',
      },
    ],
    [summary, recordedSpec]
  );

  const lockMessage =
    summary.lockReason ??
    `Record at least ${FTIR_MIN_PEAKS} FTIR absorption dips (including the strong C=O stretch peak with correct functional group labels) to unlock Calculation and Result.`;

  const resultStatement =
    summary.ready && summary.forcePeak
      ? `From the mid-IR FTIR transmittance spectrum of ${recordedSpec.name} (4000–400 cm⁻¹), all ${summary.correctGroupCount}/${summary.peakCount} functional group bands were identified correctly. Using the strong C=O stretching band at ν̃ = ${summary.forcePeak.wavenumberCm1} cm⁻¹ (ν = ${(summary.vibrationalFreqHz / 1e13).toFixed(4)} × 10¹³ Hz) and reduced mass μ = ${summary.reducedMassU.toFixed(4)} u (${(summary.reducedMassKg / 1e-26).toFixed(4)} × 10⁻²⁶ kg), the calculated C=O force constant is k = ${summary.measuredForceConstantNm.toFixed(1)} N/m compared with the accepted value of ${summary.acceptedForceConstantNm} N/m (${summary.percentError.toFixed(2)}% error).`
      : lockMessage;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready) return undefined;
    const sorted = [...readings].sort((a, b) => a.wavenumberCm1 - b.wavenumberCm1);
    return {
      title: `FTIR Recorded Absorption Bands — ${recordedSpec.shortName}`,
      xLabel: 'Wavenumber ν̃ (cm⁻¹)',
      yLabel: 'Transmittance (%T)',
      series: [
        {
          name: 'Recorded Absorption Dips',
          points: sorted.map((r) => ({ x: r.wavenumberCm1, y: r.transmittancePct })),
          kind: 'scatter',
          color: '#0284c7',
        },
      ],
    };
  }, [summary, readings, recordedSpec]);

  const reportRows: (string | number)[][] = useMemo(
    () =>
      [...readings]
        .sort((a, b) => b.wavenumberCm1 - a.wavenumberCm1)
        .map((r, idx) => [
          idx + 1,
          r.wavenumberCm1,
          r.transmittancePct.toFixed(1),
          r.wavenumberCm1 >= 1500 ? 'Functional Group' : 'Fingerprint',
          r.isForceConstantPeak ? `${r.assignedGroupLabel} ★` : r.assignedGroupLabel,
        ]),
    [readings]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={FTIR_TEXTS.title}
      subtitle={FTIR_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={FTIR_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {FTIR_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <span>
                <span className="text-slate-400">ν̃ </span>
                <strong className="text-amber-300">{powerOn ? `${clampedWn} cm⁻¹` : 'OFF'}</strong>
              </span>
              <span>
                <span className="text-slate-400">Bands </span>
                <strong className="text-emerald-300">{readings.length}/{FTIR_MIN_PEAKS}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={!powerOn ? handleTogglePower : !backgroundScanned ? handleRunBackground : handleRecordPeak}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                !powerOn ? 'bg-amber-500 text-slate-950' : !backgroundScanned ? 'bg-sky-400 text-slate-950' : 'bg-emerald-500 text-slate-950'
              }`}
            >
              {!powerOn ? 'Power ON' : !backgroundScanned ? 'BG Scan' : 'Record Band'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={FTIR_TEXTS.title}
          subtitle={FTIR_TEXTS.subtitle}
          tableHeading={`FTIR Absorption Bands (${recordedSpec.name})`}
          content={FTIR_REPORT}
          columns={['#', 'Wavenumber ν̃ (cm⁻¹)', 'Transmittance (%T)', 'IR Region', 'Functional Group']}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <FtirSpectroscopySvg
          powerOn={powerOn}
          backgroundScanned={backgroundScanned}
          sample={spec}
          measurement={currentMeasurement}
        />

        {/* Sticky Readout Strip */}
        <div className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Wavenumber ν̃</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? `${clampedWn} cm⁻¹` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Transmittance %T</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn ? `${currentMeasurement.transmittancePct.toFixed(1)}%` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Spectral Region</div>
              <div className="font-bold text-slate-100 mt-0.5">
                {powerOn ? (clampedWn >= 1500 ? 'Functional (>1500)' : 'Fingerprint (<1500)') : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Dip Status</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn ? (currentMeasurement.isOnBand ? 'Band Detected' : 'Baseline') : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-orange-400' : 'text-slate-400'}`} aria-hidden="true" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  FTIR Spectrometer Controls (4000 – 400 cm⁻¹)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Unlock criteria: Power ON → Run Background Scan → Record ≥ {FTIR_MIN_PEAKS} distinct absorption dips (including C=O stretch) with correct functional group labels.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="ftir-power-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-100 border border-slate-700 hover:border-amber-500/60'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{powerOn ? 'FTIR Power: ON (Turn OFF)' : 'FTIR Power: OFF (Turn ON)'}</span>
              </button>
              <button
                type="button"
                onClick={handleRunBackground}
                data-testid="ftir-bg-scan"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer border ${
                  backgroundScanned
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : powerOn
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                      : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{backgroundScanned ? 'Background Scan Complete' : 'Run Background Scan (KBr/Air)'}</span>
              </button>
            </div>
          </div>

          {summary.setupMismatch && (
            <div
              data-testid="ftir-setup-mismatch"
              role="status"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Sample changed to <strong>{spec.shortName}</strong> while recorded bands belong to{' '}
                  <strong>{recordedSpec.shortName}</strong>. Results are frozen until restored or cleared.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreSample}
                data-testid="ftir-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore {recordedSpec.shortName}</span>
              </button>
            </div>
          )}

          {/* Sample Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
              Sample Preparation Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {FTIR_SAMPLE_LIST.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSample(s.id)}
                  data-testid={`ftir-sample-${s.id}`}
                  className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                    s.id === sampleId
                      ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                      : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-semibold">{s.name}</div>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">{s.prepMethod}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Wavenumber Slider (decreasing visual convention explained) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="ftir-wn-slider" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Wavenumber Cursor (ν̃: 4000 → 400 cm⁻¹)
              </label>
              <span className="px-2.5 py-1 rounded bg-[#070c18] border border-slate-800 text-xs font-mono font-bold text-amber-300">
                ν̃ = {clampedWn} cm⁻¹
              </span>
            </div>
            <input
              id="ftir-wn-slider"
              type="range"
              min={FTIR_MIN_CM1}
              max={FTIR_MAX_CM1}
              step={5}
              value={FTIR_MAX_CM1 + FTIR_MIN_CM1 - clampedWn}
              onChange={(e) => setWavenumberCm1(FTIR_MAX_CM1 + FTIR_MIN_CM1 - Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>4000 cm⁻¹ (Functional Group Region)</span>
              <span className="text-purple-400">1500 cm⁻¹ Boundary</span>
              <span>400 cm⁻¹ (Fingerprint Region)</span>
            </div>
          </div>

          {/* Quick Tune Absorption Band Chips */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Quick Tune to Observed Absorption Dips
            </div>
            <div className="flex flex-wrap gap-2">
              {spec.bands.map((b, idx) => {
                const isSelected = Math.abs(clampedWn - b.wavenumberCm1) < 15;
                const recorded = isDuplicateFtirPeak(readings, b.wavenumberCm1);
                const exactT = evaluateFtirSpectrum(sampleId, b.wavenumberCm1, true).transmittancePct;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setWavenumberCm1(b.wavenumberCm1);
                      setSelectedGroupId(b.groupId);
                    }}
                    data-testid={`ftir-tune-band-${idx + 1}`}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : recorded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-700 bg-[#070c18] text-slate-200 hover:border-sky-500/60'
                    }`}
                  >
                    {b.wavenumberCm1} cm⁻¹ ({exactT.toFixed(1)}% T)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Functional Group Assignment + Record Action Row */}
          <div className="flex flex-wrap items-end justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex-1 min-w-[230px] space-y-1.5">
              <label htmlFor="ftir-group-select" className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                Assign Functional Group for This Dip
              </label>
              <select
                id="ftir-group-select"
                data-testid="ftir-group-select"
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value as FtirGroupId)}
                className="w-full rounded-lg border border-slate-700 bg-[#070c18] px-3 py-2.5 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                {FTIR_GROUP_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.rangeHint})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleRecordPeak}
              data-testid="ftir-record-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Record Absorption Peak</span>
            </button>
          </div>

          {statusMessage && (
            <p
              data-testid="ftir-status"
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

      {/* Data Table */}
      <section id="data-table" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">{STANDING_TEXTS.tableHeading}</h2>
            <span className="text-xs font-mono text-slate-400" data-testid="ftir-table-count">
              ({readings.length} {readings.length === 1 ? 'band' : 'bands'})
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Sample: {recordedSpec.name} · Target Bond for Force Constant: C=O (m₁ = 12 u, m₂ = 16 u)
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Wavenumber ν̃ (cm⁻¹)</th>
                <th className="py-2.5 px-3">Transmittance (%T)</th>
                <th className="py-2.5 px-3">Region</th>
                <th className="py-2.5 px-3">Functional Group</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                    No FTIR bands recorded yet. Power ON, run Background Scan, and record at least {FTIR_MIN_PEAKS} dips including C=O stretch.
                  </td>
                </tr>
              ) : (
                readings.map((r, i) => (
                  <tr
                    key={r.id}
                    className={r.isForceConstantPeak ? 'bg-emerald-500/10' : 'hover:bg-slate-800/30'}
                  >
                    <td className="py-2.5 px-3 text-slate-400">{i + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-amber-300">{r.wavenumberCm1}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.transmittancePct.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-xs font-sans text-slate-300">
                      {r.wavenumberCm1 >= 1500 ? 'Functional Group' : 'Fingerprint'}
                    </td>
                    <td className="py-2.5 px-3 text-xs font-sans">
                      <span className={r.isCorrectGroup ? 'text-slate-100 font-medium' : 'text-rose-300 font-medium'}>
                        {r.assignedGroupLabel}
                      </span>
                      {r.isForceConstantPeak && (
                        <span className="ml-1.5 text-emerald-300 font-mono font-semibold">★ Used for k</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete band at ${r.wavenumberCm1} inverse centimeters`}
                        className="inline-flex items-center justify-center p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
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
        <LocalSaveNote />
      </section>

      <section id="graph" className="scroll-mt-20">
        <FtirSpectroscopyGraph sampleId={sampleId} readings={readings} summary={summary} />
      </section>

      <CalculationSection
        formula="ν = c · ν̃ (c = 3.00 × 10¹⁰ cm/s)  |  μ = m₁m₂/(m₁ + m₂)  |  k = 4π² μ ν²"
        steps={calculationSteps}
        emptyText={lockMessage}
      />

      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={FTIR_MIN_PEAKS}
        locked={!summary.ready}
        requirementLabel="correctly assigned FTIR bands (including C=O stretch)"
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSpec.shortName}</strong> spectrum. Restore or clear to switch samples.
            </span>
          ) : !summary.ready && readings.length >= FTIR_MIN_PEAKS ? (
            <span>{lockMessage}</span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      <PrecautionsSection items={FTIR_PRECAUTIONS} />

      <GenericVivaSection heading={STANDING_TEXTS.vivaHeading} questions={FTIR_VIVA} />
    </ExperimentShell>
  );
};

export default FtirSpectroscopyPage;
