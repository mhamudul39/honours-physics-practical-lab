import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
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
import { WilliamsonHallSvg } from '../components/WilliamsonHallSvg';
import { WilliamsonHallGraph } from '../components/WilliamsonHallGraph';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  WH_K_FACTOR,
  WH_LAMBDA_NM,
  WH_MIN_2THETA_SPAN_DEG,
  WH_MIN_PEAKS,
  WH_SAMPLES,
  WH_SAMPLE_LIST,
  createWhReading,
  evaluateWhDiffractometer,
  isDuplicateWhPeak,
  summarizeWhExperiment,
  type WhRecordedReading,
  type WhSampleId,
} from '../utils/williamsonHall';
import {
  WH_PRECAUTIONS,
  WH_REPORT,
  WH_TEXTS,
  WH_VIVA,
} from '../data/content/strain-williamson-hall';

const EXPERIMENT_ID = 'strain-williamson-hall';

interface WilliamsonHallPageProps {
  onBackHome: () => void;
}

export const WilliamsonHallPage: React.FC<WilliamsonHallPageProps> = ({
  onBackHome,
}) => {
  const [readings, setReadings] = useExperimentReadings<WhRecordedReading>(EXPERIMENT_ID);

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        sampleId: WhSampleId;
        standardCalibrated: boolean;
      }>(EXPERIMENT_ID, {
        sampleId: readings[0]?.sampleId ?? 'zno',
        standardCalibrated: readings.length > 0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // X-ray diffractometer ALWAYS starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [standardCalibrated, setStandardCalibrated] = useState<boolean>(
    initialSettings.standardCalibrated || readings.length > 0
  );
  const [sampleId, setSampleId] = useState<WhSampleId>(initialSettings.sampleId);
  const [twoThetaDeg, setTwoThetaDeg] = useState<number>(
    WH_SAMPLES[initialSettings.sampleId].peaks[0].twoThetaDeg
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { sampleId, standardCalibrated });

  const spec = WH_SAMPLES[sampleId];
  const clampedAngle = Math.max(spec.scanMinDeg, Math.min(spec.scanMaxDeg, twoThetaDeg));

  const currentMeasurement = useMemo(
    () => evaluateWhDiffractometer(sampleId, clampedAngle, powerOn),
    [sampleId, clampedAngle, powerOn]
  );

  const summary = useMemo(
    () => summarizeWhExperiment(readings, sampleId),
    [readings, sampleId]
  );

  const recordedSpec = WH_SAMPLES[summary.recordedSampleId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? standardCalibrated
            ? `Cu Kα X-ray diffractometer energized (interlocked shield closed). Saved LaB₆ instrumental calibration (β_inst = ${spec.instrumentalFwhmDeg.toFixed(2)}°) is restored.`
            : 'Cu Kα X-ray diffractometer energized (interlocked shield closed). Run the LaB₆ standard calibration first to obtain β_inst = 0.10°.'
          : 'Cu Kα X-ray tube powered OFF. Saved LaB₆ instrumental calibration is retained.'
      );
      return next;
    });
  };

  const handleCalibrateStandard = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('Turn ON the Cu Kα X-ray diffractometer before calibrating with the LaB₆ standard.');
      return;
    }
    setStandardCalibrated(true);
    setStatusTone('ok');
    setStatusMessage(
      `LaB₆ crystalline standard measured: instrumental broadening βinst = ${spec.instrumentalFwhmDeg.toFixed(2)}°. All recorded peak FWHMs will be corrected via β = βobs − βinst.`
    );
  };

  const handleSelectSample = (nextSample: WhSampleId) => {
    setSampleId(nextSample);
    setTwoThetaDeg(WH_SAMPLES[nextSample].peaks[0].twoThetaDeg);
    setStatusMessage(null);
  };

  const handleRestoreSample = () => {
    setSampleId(summary.recordedSampleId);
    setTwoThetaDeg(recordedSpec.peaks[0].twoThetaDeg);
    setStatusTone('info');
    setStatusMessage(`Restored nanopowder sample to ${recordedSpec.name}.`);
  };

  const handleRecordPeak = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage('X-ray tube is OFF. Turn ON power and calibrate the LaB₆ standard before recording peaks.');
      return;
    }
    if (!standardCalibrated) {
      setStatusTone('warn');
      setStatusMessage('Calibrate the LaB₆ standard first so instrumental broadening βinst is subtracted from each peak FWHM.');
      return;
    }
    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Sample changed to ${spec.shortName} while recorded peaks belong to ${recordedSpec.shortName}. Click "Restore" or clear the table first.`
      );
      return;
    }
    if (!currentMeasurement.isOnPeak || !currentMeasurement.matchedPeak) {
      setStatusTone('warn');
      setStatusMessage(
        'No Bragg diffraction peak at this 2θ angle (background only). Tune 2θ onto a diffraction peak maximum before recording.'
      );
      return;
    }
    if (isDuplicateWhPeak(readings, currentMeasurement.matchedPeak.twoThetaDeg)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate peak refused: ${currentMeasurement.matchedPeak.hkl} at 2θ = ${currentMeasurement.matchedPeak.twoThetaDeg.toFixed(2)}° is already recorded.`
      );
      return;
    }

    const created = createWhReading(
      sampleId,
      currentMeasurement,
      `wh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    );
    if (!created) return;

    setReadings((prev) => [...prev, created].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg));
    setStatusTone('ok');
    setStatusMessage(
      `Recorded ${created.hkl} peak at 2θ = ${created.twoThetaDeg.toFixed(2)}° (βcorr = ${created.correctedFwhmDeg.toFixed(3)}° = ${(created.correctedFwhmRad * 1000).toFixed(2)} × 10⁻³ rad).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusTone('info');
    setStatusMessage('All recorded diffraction peaks cleared.');
  };

  // CRITICAL: Do NOT reveal final D or ε before Result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || !summary.fit) return [];

    const fit = summary.fit;
    const samplePt = [...readings].sort((a, b) => a.twoThetaDeg - b.twoThetaDeg)[0];

    return [
      {
        title: '1. Instrumental Broadening Subtraction & Degree-to-Radian Conversion',
        expression: `For ${samplePt.hkl} at 2θ = ${samplePt.twoThetaDeg.toFixed(2)}° (θ = ${samplePt.thetaDeg.toFixed(2)}°): βcorr = βobs − βinst = ${samplePt.observedFwhmDeg.toFixed(3)}° − ${samplePt.instrumentalFwhmDeg.toFixed(2)}° = ${samplePt.correctedFwhmDeg.toFixed(3)}°. Converting to radians: β (rad) = ${samplePt.correctedFwhmDeg.toFixed(3)}° × (π / 180)`,
        result: `β = ${(samplePt.correctedFwhmRad * 1000).toFixed(3)} × 10⁻³ rad`,
      },
      {
        title: '2. Williamson-Hall Coordinates x = 4 sin θ and y = β cos θ',
        expression: `At θ = ${samplePt.thetaDeg.toFixed(2)}°: x = 4 sin(${samplePt.thetaDeg.toFixed(2)}°) = ${samplePt.xFourSinTheta.toFixed(4)}; y = (${(samplePt.correctedFwhmRad * 1000).toFixed(3)} × 10⁻³ rad) × cos(${samplePt.thetaDeg.toFixed(2)}°)`,
        result: `y = ${(samplePt.yBetaCosThetaRad * 1000).toFixed(3)} × 10⁻³ rad`,
      },
      {
        title: `3. Linear Fit to β cos θ = Kλ / D + 4 ε sin θ (${summary.peakCount} peaks, R² = ${fit.rSquared.toFixed(4)})`,
        expression: `Ordinary least-squares fit of β cos θ vs 4 sin θ yields slope m = ε = ${(fit.slopeStrain * 1000).toFixed(3)} × 10⁻³ and y-intercept c = Kλ / D = ${(fit.interceptRad * 1000).toFixed(3)} × 10⁻³ rad.`,
        result: `ε = ${(fit.slopeStrain * 1000).toFixed(3)} × 10⁻³ (${(fit.slopeStrain * 100).toFixed(3)}%)`,
      },
      {
        title: '4. Crystallite Size D = Kλ / (y-intercept) & Comparison with Scherrer-Only Estimate',
        expression: `With K = ${WH_K_FACTOR} and Cu Kα λ = ${WH_LAMBDA_NM} nm: D = (${WH_K_FACTOR} × ${WH_LAMBDA_NM} nm) / (${fit.interceptRad.toExponential(4)} rad) = ${summary.measuredSizeNm.toFixed(2)} nm. (By contrast, Scherrer-only on ${samplePt.hkl} gives only ${summary.scherrerOnlySizeNm.toFixed(1)} nm because it neglects microstrain.)`,
        result: `D = ${summary.measuredSizeNm.toFixed(2)} nm`,
      },
      {
        title: '5. Percentage Errors Against Accepted Values',
        expression: `Size Error = |${summary.measuredSizeNm.toFixed(2)} − ${summary.acceptedSizeNm.toFixed(1)}| / ${summary.acceptedSizeNm.toFixed(1)} × 100% = ${summary.sizePercentError.toFixed(2)}%; Strain Error = |${(summary.measuredStrain * 100).toFixed(3)}% − ${(summary.acceptedStrain * 100).toFixed(3)}%| / ${(summary.acceptedStrain * 100).toFixed(3)}% × 100% = ${summary.strainPercentError.toFixed(2)}%`,
        result: `D Error: ${summary.sizePercentError.toFixed(2)}% · ε Error: ${summary.strainPercentError.toFixed(2)}%`,
      },
    ];
  }, [summary, readings]);

  const resultItems = useMemo(
    () => [
      {
        label: `Crystallite Size D (${recordedSpec.shortName})`,
        value: `${summary.measuredSizeNm.toFixed(2)} nm`,
        subValue: `Accepted: ${summary.acceptedSizeNm.toFixed(1)} nm (${summary.sizePercentError.toFixed(2)}% error)`,
        tone: 'emerald' as const,
        testId: 'wh-result-size',
      },
      {
        label: 'Lattice Microstrain ε',
        value: `${(summary.measuredStrain * 1000).toFixed(2)} × 10⁻³ (${(summary.measuredStrain * 100).toFixed(3)}%)`,
        subValue: `Accepted: ${(summary.acceptedStrain * 1000).toFixed(2)} × 10⁻³ (${summary.strainPercentError.toFixed(2)}% error)`,
        tone: 'sky' as const,
        testId: 'wh-result-strain',
      },
      {
        label: 'Scherrer-Only Apparent Size',
        value: `${summary.scherrerOnlySizeNm.toFixed(1)} nm`,
        subValue: `Underestimates D when strain ε > 0`,
        tone: 'amber' as const,
        testId: 'wh-result-scherrer',
      },
    ],
    [summary, recordedSpec]
  );

  const lockMessage =
    summary.lockReason ??
    `Record at least ${WH_MIN_PEAKS} peaks spanning at least ${WH_MIN_2THETA_SPAN_DEG}° in 2θ to unlock the Williamson-Hall fit and Result.`;

  const resultStatement =
    summary.ready && summary.fit
      ? `From ${summary.peakCount} instrumental-corrected Cu Kα diffraction peaks of ${recordedSpec.name} (2θ span ${summary.twoThetaSpanDeg.toFixed(1)}°), the Williamson-Hall linear fit (R² = ${summary.fit.rSquared.toFixed(4)}) yields a positive slope giving lattice microstrain ε = ${(summary.measuredStrain * 1000).toFixed(2)} × 10⁻³ (${(summary.measuredStrain * 100).toFixed(3)}%, ${summary.strainPercentError.toFixed(2)}% error vs accepted ${(summary.acceptedStrain * 100).toFixed(3)}%) and a y-intercept giving true crystallite size D = ${summary.measuredSizeNm.toFixed(2)} nm (${summary.sizePercentError.toFixed(2)}% error vs accepted ${summary.acceptedSizeNm.toFixed(1)} nm). Ignoring strain via the Scherrer equation alone underestimates the size as ${summary.scherrerOnlySizeNm.toFixed(1)} nm.`
      : lockMessage;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready || !summary.fit) return undefined;
    const sorted = [...readings].sort((a, b) => a.xFourSinTheta - b.xFourSinTheta);
    const { slopeStrain, interceptRad, maxX } = summary.fit;
    return {
      title: `Williamson-Hall Plot — ${recordedSpec.shortName} (β cos θ vs 4 sin θ)`,
      xLabel: '4 sin θ',
      yLabel: 'β cos θ (× 10⁻³ rad)',
      series: [
        {
          name: 'Recorded XRD Peaks',
          points: sorted.map((r) => ({ x: r.xFourSinTheta, y: r.yBetaCosThetaRad * 1000 })),
          kind: 'scatter',
          color: '#0284c7',
        },
        {
          name: `Linear Fit (ε = ${(slopeStrain * 100).toFixed(3)}%, D = ${summary.measuredSizeNm.toFixed(1)} nm)`,
          points: [
            { x: 0, y: interceptRad * 1000 },
            { x: maxX, y: (slopeStrain * maxX + interceptRad) * 1000 },
          ],
          kind: 'line',
          color: '#059669',
        },
      ],
    };
  }, [summary, readings, recordedSpec]);

  const reportRows: (string | number)[][] = useMemo(
    () =>
      [...readings]
        .sort((a, b) => a.twoThetaDeg - b.twoThetaDeg)
        .map((r, i) => [
          i + 1,
          r.hkl,
          r.twoThetaDeg.toFixed(2),
          r.observedFwhmDeg.toFixed(3),
          r.correctedFwhmDeg.toFixed(3),
          (r.correctedFwhmRad * 1000).toFixed(2),
          r.xFourSinTheta.toFixed(3),
          (r.yBetaCosThetaRad * 1000).toFixed(2),
        ]),
    [readings]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={WH_TEXTS.title}
      subtitle={WH_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={WH_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {WH_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="flex items-center gap-1">
                <span className="text-slate-400">2θ</span>
                <span className="font-bold text-amber-300">
                  {powerOn ? `${clampedAngle.toFixed(2)}°` : 'OFF'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-400">Peaks</span>
                <span className="font-bold text-emerald-300">
                  {readings.length}/{WH_MIN_PEAKS}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={
                !powerOn
                  ? handleTogglePower
                  : !standardCalibrated
                    ? handleCalibrateStandard
                    : handleRecordPeak
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                !powerOn
                  ? 'bg-amber-500 text-slate-950'
                  : !standardCalibrated
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950'
              }`}
            >
              {!powerOn ? 'Power ON' : !standardCalibrated ? 'Calibrate' : 'Record Peak'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={WH_TEXTS.title}
          subtitle={WH_TEXTS.subtitle}
          tableHeading={`Williamson-Hall XRD Peak Observations (${recordedSpec.shortName}, βinst = ${recordedSpec.instrumentalFwhmDeg.toFixed(2)}°)`}
          content={WH_REPORT}
          columns={[
            '#',
            '(hkl)',
            '2θ (°)',
            'βobs (°)',
            'βcorr (°)',
            'β (×10⁻³ rad)',
            '4 sin θ',
            'β cos θ (×10⁻³)',
          ]}
          rows={reportRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={summary.ready ? [resultStatement] : []}
          resultItems={resultItems}
        />
      }
    >
      <section id="apparatus" className="scroll-mt-20 space-y-4">
        <WilliamsonHallSvg
          powerOn={powerOn}
          standardCalibrated={standardCalibrated}
          sample={spec}
          measurement={currentMeasurement}
        />

        {/* Sticky Readout Below Diagram */}
        <div className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Angle 2θ</div>
              <div className="font-bold text-slate-100 mt-0.5">
                {powerOn ? `${clampedAngle.toFixed(2)}°` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Peak (hkl)</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? (currentMeasurement.matchedPeak?.hkl ?? 'Background') : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Corr. FWHM β</div>
              <div className="font-bold text-sky-300 mt-0.5">
                {powerOn && currentMeasurement.isOnPeak && standardCalibrated
                  ? `${currentMeasurement.correctedFwhmDeg.toFixed(3)}°`
                  : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">β cos θ (×10⁻³ rad)</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn && currentMeasurement.isOnPeak && standardCalibrated
                  ? (currentMeasurement.yBetaCosThetaRad * 1000).toFixed(2)
                  : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-amber-400' : 'text-slate-400'}`} aria-hidden="true" />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  Cu Kα Diffractometer Controls (λ = {WH_LAMBDA_NM} nm)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Unlock criteria: Power ON → Calibrate LaB₆ standard (βinst = 0.10°) → Record ≥ {WH_MIN_PEAKS} peaks spanning ≥ {WH_MIN_2THETA_SPAN_DEG}° in 2θ.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="wh-power-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-100 border border-slate-700 hover:border-amber-500/60'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{powerOn ? 'X-Ray Tube: ON (Turn OFF)' : 'X-Ray Tube: OFF (Turn ON)'}</span>
              </button>
              <button
                type="button"
                onClick={handleCalibrateStandard}
                data-testid="wh-calibrate-standard"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer border ${
                  standardCalibrated
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : powerOn
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                      : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{standardCalibrated ? 'LaB₆ Calibrated (βinst = 0.10°)' : 'Calibrate LaB₆ Standard'}</span>
              </button>
            </div>
          </div>

          {summary.setupMismatch && (
            <div
              data-testid="wh-setup-mismatch"
              role="status"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Sample changed to <strong>{spec.shortName}</strong> while your recorded peaks belong to{' '}
                  <strong>{recordedSpec.shortName}</strong>. Results are frozen until restored or cleared.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreSample}
                data-testid="wh-restore-setup"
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
              Nanopowder Specimen
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {WH_SAMPLE_LIST.map((s) => {
                const active = s.id === sampleId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSample(s.id)}
                    data-testid={`wh-sample-${s.id}`}
                    className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                        : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold">{s.name}</div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">
                      {s.crystalStructure} · {s.peaks.length} indexed reflections
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2θ Scan Slider */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="wh-angle-slider" className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Goniometer Angle Scan (2θ)
              </label>
              <span className="px-2.5 py-1 rounded bg-[#070c18] border border-slate-800 text-xs font-mono font-bold text-amber-300 tabular-nums">
                2θ = {clampedAngle.toFixed(2)}° (θ = {(clampedAngle / 2).toFixed(2)}°)
              </span>
            </div>
            <input
              id="wh-angle-slider"
              type="range"
              min={spec.scanMinDeg}
              max={spec.scanMaxDeg}
              step={0.05}
              value={clampedAngle}
              onChange={(e) => setTwoThetaDeg(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Quick Tune Bragg Peak Chips */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Quick Tune Goniometer to Indexed Peaks
            </div>
            <div className="flex flex-wrap gap-2">
              {spec.peaks.map((p, idx) => {
                const isSelected = Math.abs(clampedAngle - p.twoThetaDeg) < 0.2;
                const recorded = isDuplicateWhPeak(readings, p.twoThetaDeg);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setTwoThetaDeg(p.twoThetaDeg)}
                    data-testid={`wh-tune-peak-${idx + 1}`}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : recorded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-700 bg-[#070c18] text-slate-200 hover:border-sky-500/60'
                    }`}
                  >
                    {p.hkl} · {p.twoThetaDeg.toFixed(2)}°
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <p className="text-xs text-slate-400">
              Minimum required: <strong className="text-slate-200">{WH_MIN_PEAKS} peaks</strong> spanning at least <strong className="text-slate-200">{WH_MIN_2THETA_SPAN_DEG}°</strong> in 2θ.
            </p>
            <button
              type="button"
              onClick={handleRecordPeak}
              data-testid="wh-record-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Record XRD Peak</span>
            </button>
          </div>

          {statusMessage && (
            <p
              data-testid="wh-status"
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
            <span className="text-xs font-mono text-slate-400" data-testid="wh-table-count">
              ({readings.length} {readings.length === 1 ? 'peak' : 'peaks'})
            </span>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Sample: {recordedSpec.name} · Cu Kα λ = {WH_LAMBDA_NM} nm · K = {WH_K_FACTOR} · LaB₆ βinst = {recordedSpec.instrumentalFwhmDeg.toFixed(2)}°
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                <th className="py-2.5 px-3">(hkl)</th>
                <th className="py-2.5 px-3">2θ (°)</th>
                <th className="py-2.5 px-3">βobs (°)</th>
                <th className="py-2.5 px-3">βcorr (°)</th>
                <th className="py-2.5 px-3">β (×10⁻³ rad)</th>
                <th className="py-2.5 px-3">4 sin θ</th>
                <th className="py-2.5 px-3">β cos θ (×10⁻³)</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                    No diffraction peaks recorded yet. Power ON, calibrate LaB₆ standard, and record at least {WH_MIN_PEAKS} peaks.
                  </td>
                </tr>
              ) : (
                readings.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-amber-300 font-semibold">{r.hkl}</td>
                    <td className="py-2.5 px-3 text-slate-100">{r.twoThetaDeg.toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-300">{r.observedFwhmDeg.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-sky-300">{r.correctedFwhmDeg.toFixed(3)}</td>
                    <td className="py-2.5 px-3 text-slate-200">{(r.correctedFwhmRad * 1000).toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-slate-100">{r.xFourSinTheta.toFixed(4)}</td>
                    <td className="py-2.5 px-3 text-emerald-300 font-semibold">{(r.yBetaCosThetaRad * 1000).toFixed(2)}</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteReading(r.id)}
                        aria-label={`Delete peak ${r.hkl} at ${r.twoThetaDeg.toFixed(2)} degrees`}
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
        <WilliamsonHallGraph sampleId={sampleId} readings={readings} summary={summary} />
      </section>

      <CalculationSection
        formula="β cos θ = Kλ / D + 4 ε sin θ  |  β (rad) = β (°) × π / 180"
        steps={calculationSteps}
        emptyText={lockMessage}
      />

      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={WH_MIN_PEAKS}
        locked={!summary.ready}
        requirementLabel={`distinct peaks spanning at least ${WH_MIN_2THETA_SPAN_DEG}° in 2θ`}
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded <strong>{recordedSpec.shortName}</strong> peaks. Restore that sample or clear the table to analyze {spec.shortName}.
            </span>
          ) : !summary.ready && readings.length >= WH_MIN_PEAKS ? (
            <span>{lockMessage}</span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      <PrecautionsSection items={WH_PRECAUTIONS} />

      <GenericVivaSection heading={STANDING_TEXTS.vivaHeading} questions={WH_VIVA} />
    </ExperimentShell>
  );
};

export default WilliamsonHallPage;
