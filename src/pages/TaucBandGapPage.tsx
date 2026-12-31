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
import { TaucBandGapSvg } from '../components/TaucBandGapSvg';
import { TaucBandGapGraph } from '../components/TaucBandGapGraph';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import { STANDING_TEXTS } from '../data/sharedTexts';
import {
  TAUC_HC_EV_NM,
  TAUC_LAMBDA_MAX_NM,
  TAUC_LAMBDA_MIN_NM,
  TAUC_LN10,
  TAUC_MATERIALS,
  TAUC_MATERIAL_LIST,
  TAUC_MIN_LINEAR_POINTS,
  TAUC_MIN_READINGS,
  TAUC_SCALE_DIVISOR,
  createTaucReading,
  evaluateUvVisMeasurement,
  isDuplicateWavelength,
  summarizeTaucExperiment,
  thicknessNmToCm,
  type TaucMaterialId,
  type TaucRecordedReading,
} from '../utils/taucBandGap';
import {
  TAUC_PRECAUTIONS,
  TAUC_REPORT,
  TAUC_TEXTS,
  TAUC_VIVA,
} from '../data/content/band-gap-tauc-plot';

const EXPERIMENT_ID = 'band-gap-tauc-plot';

interface TaucBandGapPageProps {
  onBackHome: () => void;
}

export const TaucBandGapPage: React.FC<TaucBandGapPageProps> = ({
  onBackHome,
}) => {
  const [readings, setReadings] = useExperimentReadings<TaucRecordedReading>(EXPERIMENT_ID);

  const initialSettings = useMemo(
    () =>
      loadInitialSettings<{
        materialId: TaucMaterialId;
        thicknessNm: number;
        baselineZeroed: boolean;
      }>(EXPERIMENT_ID, {
        materialId: readings[0]?.materialId ?? 'zno',
        thicknessNm:
          readings[0]?.thicknessNm ?? TAUC_MATERIALS.zno.defaultThicknessNm,
        baselineZeroed: readings.length > 0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Spectrophotometer ALWAYS starts power OFF, including after reload
  const [powerOn, setPowerOn] = useState<boolean>(false);
  const [baselineZeroed, setBaselineZeroed] = useState<boolean>(
    initialSettings.baselineZeroed || readings.length > 0
  );
  const [materialId, setMaterialId] = useState<TaucMaterialId>(initialSettings.materialId);
  const [thicknessNm, setThicknessNm] = useState<number>(initialSettings.thicknessNm);
  const [wavelengthNm, setWavelengthNm] = useState<number>(550);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'warn' | 'ok'>('info');
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  usePersistExperimentSettings(EXPERIMENT_ID, {
    materialId,
    thicknessNm,
    baselineZeroed,
  });

  const spec = TAUC_MATERIALS[materialId];
  const clampedLambda = Math.max(
    TAUC_LAMBDA_MIN_NM,
    Math.min(TAUC_LAMBDA_MAX_NM, wavelengthNm)
  );

  const currentMeasurement = useMemo(
    () =>
      evaluateUvVisMeasurement(
        materialId,
        thicknessNm,
        clampedLambda,
        powerOn,
        baselineZeroed
      ),
    [materialId, thicknessNm, clampedLambda, powerOn, baselineZeroed]
  );

  const summary = useMemo(
    () => summarizeTaucExperiment(readings, { materialId, thicknessNm }),
    [readings, materialId, thicknessNm]
  );

  const recordedSpec = TAUC_MATERIALS[summary.recordedSetup.materialId];
  const linearIdSet = useMemo(
    () => new Set(summary.fit?.linearPointIds ?? []),
    [summary.fit]
  );

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusTone('info');
      setStatusMessage(
        next
          ? baselineZeroed
            ? 'UV-Visible spectrophotometer powered ON. Saved blank glass baseline calibration is restored (you can re-zero anytime).'
            : 'UV-Visible spectrophotometer powered ON. Insert the blank glass substrate and click "Zero Baseline (Blank Glass)" before recording film absorbance.'
          : 'Spectrophotometer powered OFF. Saved blank glass baseline calibration is retained.'
      );
      return next;
    });
  };

  const handleZeroBaseline = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage(
        'Turn ON the spectrophotometer power before running the blank glass baseline auto-zero.'
      );
      return;
    }
    setBaselineZeroed(true);
    setStatusTone('ok');
    setStatusMessage(
      'Blank glass substrate baseline auto-zeroed across 300–800 nm (A = 0.000). Substrate absorption and surface reflection are now subtracted.'
    );
  };

  const handleSelectMaterial = (nextMaterial: TaucMaterialId) => {
    setMaterialId(nextMaterial);
    setThicknessNm(TAUC_MATERIALS[nextMaterial].defaultThicknessNm);
    setStatusMessage(null);
  };

  const handleSelectThickness = (nextThickness: number) => {
    setThicknessNm(nextThickness);
    setStatusMessage(null);
  };

  const handleRestoreRecordedSetup = () => {
    setMaterialId(summary.recordedSetup.materialId);
    setThicknessNm(summary.recordedSetup.thicknessNm);
    setStatusTone('info');
    setStatusMessage(
      `Restored specimen setup to ${recordedSpec.shortName} (t = ${summary.recordedSetup.thicknessNm} nm) to match your recorded spectrum.`
    );
  };

  const handleRecordReading = () => {
    if (!powerOn) {
      setStatusTone('warn');
      setStatusMessage(
        'Spectrophotometer is OFF. Turn ON power and run blank glass baseline zeroing before recording.'
      );
      return;
    }

    if (!baselineZeroed) {
      setStatusTone('warn');
      setStatusMessage(
        'Baseline not zeroed yet. Click "Zero Baseline (Blank Glass)" first so the blank glass absorbance is subtracted.'
      );
      return;
    }

    if (summary.setupMismatch) {
      setStatusTone('warn');
      setStatusMessage(
        `Current setup (${spec.shortName}, t = ${thicknessNm} nm) differs from recorded readings (${recordedSpec.shortName}, t = ${summary.recordedSetup.thicknessNm} nm). Click "Restore" or clear the table first.`
      );
      return;
    }

    if (isDuplicateWavelength(readings, clampedLambda)) {
      setStatusTone('warn');
      setStatusMessage(
        `Duplicate wavelength refused: a reading near λ = ${clampedLambda.toFixed(1)} nm is already recorded. Move at least 3 nm to a new wavelength.`
      );
      return;
    }

    const created = createTaucReading(
      { materialId, thicknessNm },
      currentMeasurement,
      `tauc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    );

    setReadings((prev) =>
      [...prev, created].sort((a, b) => a.wavelengthNm - b.wavelengthNm)
    );
    setStatusTone('ok');
    setStatusMessage(
      `Recorded λ = ${created.wavelengthNm.toFixed(1)} nm (hν = ${created.photonEnergyEv.toFixed(3)} eV, A = ${created.absorbance.toFixed(3)}, (α hν)² = ${(created.taucY / TAUC_SCALE_DIVISOR).toFixed(2)} × 10¹⁰ cm⁻² eV²).`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage(null);
  };

  const handleClearReadings = () => {
    setReadings([]);
    setStatusTone('info');
    setStatusMessage('All recorded UV-Visible absorbance readings cleared.');
  };

  // CRITICAL: Do NOT reveal final answer values in Calculation before Result unlocks!
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.ready || !summary.fit) return [];

    const fit = summary.fit;
    const linearPoints = readings
      .filter((r) => linearIdSet.has(r.id))
      .sort((a, b) => a.photonEnergyEv - b.photonEnergyEv);
    const samplePt = linearPoints[Math.floor(linearPoints.length / 2)] ?? readings[0];
    const tNm = summary.recordedSetup.thicknessNm;
    const tCm = thicknessNmToCm(tNm);
    const slopeScaled = fit.slope / TAUC_SCALE_DIVISOR;
    const interceptScaled = fit.intercept / TAUC_SCALE_DIVISOR;

    return [
      {
        title: '1. Convert Wavelength to Photon Energy E = hν = 1240 / λ (nm)',
        expression: `Using sample point λ = ${samplePt.wavelengthNm.toFixed(1)} nm in the linear UV absorption region: hν = ${TAUC_HC_EV_NM} / ${samplePt.wavelengthNm.toFixed(1)}`,
        result: `hν = ${samplePt.photonEnergyEv.toFixed(3)} eV`,
      },
      {
        title: '2. Convert Film Thickness (nm → cm) & Compute Absorption Coefficient α = 2.303 A / t',
        expression: `Film thickness t = ${tNm} nm = ${tCm.toExponential(2)} cm (1 nm = 10⁻⁷ cm). At λ = ${samplePt.wavelengthNm.toFixed(1)} nm with baseline-corrected A = ${samplePt.absorbance.toFixed(3)}: α = (${TAUC_LN10} × ${samplePt.absorbance.toFixed(3)}) / (${tCm.toExponential(2)} cm)`,
        result: `α = ${Math.round(samplePt.alphaCm1).toLocaleString()} cm⁻¹`,
      },
      {
        title: '3. Compute Direct-Allowed Tauc Ordinate (α hν)²',
        expression: `For a direct allowed transition (exponent 2): (α hν)² = (${Math.round(samplePt.alphaCm1).toLocaleString()} cm⁻¹ × ${samplePt.photonEnergyEv.toFixed(3)} eV)²`,
        result: `(α hν)² = ${(samplePt.taucY / TAUC_SCALE_DIVISOR).toFixed(2)} × 10¹⁰ cm⁻² eV²`,
      },
      {
        title: `4. Linear Regression on the Linear Region Above the Edge (${summary.linearPointCount} points, excluding ${summary.tailPointCount} tail/baseline points)`,
        expression: `Fitting (α hν)² = m (hν) + b over hν = ${fit.minFitEnergyEv.toFixed(2)}–${fit.maxFitEnergyEv.toFixed(2)} eV gives slope m = ${slopeScaled.toFixed(2)} × 10¹⁰ cm⁻² eV and intercept b = ${interceptScaled.toFixed(2)} × 10¹⁰ cm⁻² eV² (R² = ${fit.rSquared.toFixed(4)}). Setting (α hν)² = 0 gives Eg = −b / m = ${(-interceptScaled).toFixed(2)} / ${slopeScaled.toFixed(2)}`,
        result: `Eg = ${summary.measuredBandGapEv.toFixed(2)} eV`,
      },
      {
        title: '5. Comparison with Accepted Optical Band Gap & Percentage Error',
        expression: `For ${recordedSpec.name}, accepted Eg = ${summary.acceptedBandGapEv.toFixed(2)} eV. % Error = |${summary.measuredBandGapEv.toFixed(2)} − ${summary.acceptedBandGapEv.toFixed(2)}| / ${summary.acceptedBandGapEv.toFixed(2)} × 100%`,
        result: `Error = ${summary.percentError.toFixed(2)}%`,
      },
    ];
  }, [summary, readings, linearIdSet, recordedSpec]);

  const resultItems = useMemo(
    () => [
      {
        label: `Optical Band Gap Eg (${recordedSpec.shortName})`,
        value: `${summary.measuredBandGapEv.toFixed(2)} eV`,
        subValue: `Accepted: ${summary.acceptedBandGapEv.toFixed(2)} eV`,
        tone: 'emerald' as const,
        testId: 'tauc-result-eg',
      },
      {
        label: 'Linear Fit Quality (R²)',
        value: summary.fit ? summary.fit.rSquared.toFixed(4) : '—',
        subValue: `${summary.linearPointCount} linear pts (${summary.tailPointCount} tail excluded)`,
        tone: 'sky' as const,
        testId: 'tauc-result-r2',
      },
      {
        label: 'Percentage Error',
        value: `${summary.percentError.toFixed(2)}%`,
        subValue: `Film thickness t = ${summary.recordedSetup.thicknessNm} nm`,
        tone: 'amber' as const,
        testId: 'tauc-result-error',
      },
    ],
    [summary, recordedSpec]
  );

  const lockMessage =
    summary.lockReason ??
    `Record absorbance at least at ${TAUC_MIN_READINGS} wavelengths across 300–800 nm to unlock the Tauc calculation and Result.`;

  const resultStatement = summary.ready && summary.fit
    ? `From ${summary.readingCount} baseline-corrected UV-Visible absorbance readings of the ${recordedSpec.name} (thickness t = ${summary.recordedSetup.thicknessNm} nm = ${thicknessNmToCm(summary.recordedSetup.thicknessNm).toExponential(2)} cm), fitting the direct-allowed Tauc plot (α hν)² vs hν across the ${summary.linearPointCount} linear high-absorption points (hν = ${summary.fit.minFitEnergyEv.toFixed(2)}–${summary.fit.maxFitEnergyEv.toFixed(2)} eV, R² = ${summary.fit.rSquared.toFixed(4)}) and extrapolating to (α hν)² = 0 yields an optical band gap Eg = ${summary.measuredBandGapEv.toFixed(2)} eV, compared with the accepted value of ${summary.acceptedBandGapEv.toFixed(2)} eV (${summary.percentError.toFixed(2)}% error).`
    : lockMessage;

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (!summary.ready || !summary.fit) return undefined;
    const sorted = [...readings].sort((a, b) => a.photonEnergyEv - b.photonEnergyEv);
    const { slope, intercept, bandGapEv, maxFitEnergyEv } = summary.fit;
    const yEnd = (slope * maxFitEnergyEv + intercept) / TAUC_SCALE_DIVISOR;
    return {
      title: `Tauc Plot — ${recordedSpec.shortName} Thin Film ((α hν)² vs hν)`,
      xLabel: 'Photon Energy hν (eV)',
      yLabel: '(α hν)² (× 10¹⁰ cm⁻² eV²)',
      series: [
        {
          name: 'Measured Tauc Points',
          points: sorted.map((r) => ({
            x: r.photonEnergyEv,
            y: r.taucY / TAUC_SCALE_DIVISOR,
          })),
          kind: 'scatter',
          color: '#0284c7',
        },
        {
          name: `Linear Fit Extrapolation (Eg = ${bandGapEv.toFixed(2)} eV)`,
          points: [
            { x: bandGapEv, y: 0 },
            { x: maxFitEnergyEv, y: yEnd },
          ],
          kind: 'line',
          color: '#059669',
        },
      ],
    };
  }, [summary, readings, recordedSpec]);

  const reportRows: (string | number)[][] = useMemo(() => {
    const sorted = [...readings].sort((a, b) => a.wavelengthNm - b.wavelengthNm);
    return sorted.map((r, idx) => [
      idx + 1,
      r.wavelengthNm.toFixed(1),
      r.photonEnergyEv.toFixed(3),
      r.absorbance.toFixed(3),
      Math.round(r.alphaCm1).toLocaleString(),
      (r.taucY / TAUC_SCALE_DIVISOR).toFixed(2),
      summary.ready && linearIdSet.has(r.id) ? 'Linear Fit' : 'Tail / Base',
    ]);
  }, [readings, summary.ready, linearIdSet]);

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={TAUC_TEXTS.title}
      subtitle={TAUC_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={TAUC_TEXTS.footerFormula}
      topSlot={
        <section className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-2">
          <h2 className="text-xs sm:text-sm font-mono uppercase tracking-wider text-sky-400">
            Objective
          </h2>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {TAUC_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="flex items-center gap-1">
                <span className="text-slate-400">λ</span>
                <span className="font-bold text-amber-300">
                  {powerOn ? `${clampedLambda.toFixed(0)} nm` : 'OFF'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-400">A</span>
                <span className="font-bold text-sky-300">
                  {powerOn
                    ? (baselineZeroed
                        ? currentMeasurement.correctedAbsorbance
                        : currentMeasurement.rawAbsorbance
                      ).toFixed(3)
                    : 'OFF'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-400">Pts</span>
                <span className="font-bold text-emerald-300">
                  {readings.length}/{TAUC_MIN_READINGS}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={
                !powerOn
                  ? handleTogglePower
                  : !baselineZeroed
                    ? handleZeroBaseline
                    : handleRecordReading
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                !powerOn
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : !baselineZeroed
                    ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
              }`}
            >
              {!powerOn ? 'Power ON' : !baselineZeroed ? 'Zero Blank' : 'Record'}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={TAUC_TEXTS.title}
          subtitle={TAUC_TEXTS.subtitle}
          tableHeading={`UV-Visible Absorption & Tauc Data (${recordedSpec.shortName}, t = ${summary.recordedSetup.thicknessNm} nm)`}
          content={TAUC_REPORT}
          columns={[
            '#',
            'λ (nm)',
            'hν (eV)',
            'Absorbance A',
            'α (cm⁻¹)',
            '(α hν)² (× 10¹⁰)',
            'Region',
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
        <TaucBandGapSvg
          powerOn={powerOn}
          baselineZeroed={baselineZeroed}
          material={spec}
          thicknessNm={thicknessNm}
          wavelengthNm={clampedLambda}
          photonEnergyEv={currentMeasurement.photonEnergyEv}
          absorbance={
            baselineZeroed
              ? currentMeasurement.correctedAbsorbance
              : currentMeasurement.rawAbsorbance
          }
          transmittancePercent={currentMeasurement.transmittancePercent}
          region={currentMeasurement.region}
        />

        {/* Readout Strip below diagram — sticky on phone until the Graph section */}
        <div
          data-testid="tauc-sticky-readout"
          className="sticky top-[56px] z-20 md:static rounded-xl border border-slate-700/90 bg-[#0d1424]/95 backdrop-blur-md p-3 sm:p-4 shadow-lg"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Wavelength λ</div>
              <div className="font-bold text-slate-100 mt-0.5" data-testid="tauc-lambda-readout">
                {powerOn ? `${clampedLambda.toFixed(1)} nm` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">Photon Energy hν</div>
              <div className="font-bold text-amber-300 mt-0.5">
                {powerOn ? `${currentMeasurement.photonEnergyEv.toFixed(3)} eV` : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">
                {baselineZeroed ? 'Absorbance A (Zeroed)' : 'Raw Absorbance A'}
              </div>
              <div className="font-bold text-sky-300 mt-0.5" data-testid="tauc-abs-readout">
                {powerOn
                  ? `${(baselineZeroed ? currentMeasurement.correctedAbsorbance : currentMeasurement.rawAbsorbance).toFixed(3)} AU`
                  : 'OFF'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070c18] px-3 py-2">
              <div className="text-slate-400">(α hν)² (× 10¹⁰)</div>
              <div className="font-bold text-emerald-300 mt-0.5">
                {powerOn && baselineZeroed
                  ? `${(currentMeasurement.taucY / TAUC_SCALE_DIVISOR).toFixed(2)}`
                  : 'OFF'}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive UV-Vis Spectrophotometer Control Panel */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-5">
          {/* Power Switch & Blank Glass Baseline Auto-Zero */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal
                className={`w-5 h-5 shrink-0 mt-0.5 ${powerOn ? 'text-sky-400' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-100">
                  UV-Visible Spectrophotometer Controls
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Power ON the D₂/W-Halogen lamps, zero the baseline with the blank glass substrate, then scan 300–800 nm.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleTogglePower}
                data-testid="tauc-power-toggle"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer ${
                  powerOn
                    ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                    : 'bg-slate-800 text-slate-100 border border-slate-700 hover:border-amber-500/60'
                }`}
              >
                <Power className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{powerOn ? 'Power: ON (Turn OFF)' : 'Power: OFF (Turn ON)'}</span>
              </button>
              <button
                type="button"
                onClick={handleZeroBaseline}
                data-testid="tauc-zero-baseline"
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer border ${
                  baselineZeroed
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                    : powerOn
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                      : 'border-slate-800 bg-slate-900 text-slate-500'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {baselineZeroed ? 'Blank Baseline Zeroed' : 'Zero Baseline (Blank Glass)'}
                </span>
              </button>
            </div>
          </div>

          {/* Setup Freeze Banner when material or thickness changed after recording */}
          {summary.setupMismatch && (
            <div
              data-testid="tauc-setup-mismatch"
              role="status"
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2 text-xs sm:text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" aria-hidden="true" />
                <span>
                  Setup changed to <strong>{spec.shortName} (t = {thicknessNm} nm)</strong>, while your recorded spectrum belongs to{' '}
                  <strong>{recordedSpec.shortName} (t = {summary.recordedSetup.thicknessNm} nm)</strong>. Existing results are frozen to avoid mixing films.
                </span>
              </div>
              <button
                type="button"
                onClick={handleRestoreRecordedSetup}
                data-testid="tauc-restore-setup"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Restore {recordedSpec.shortName} ({summary.recordedSetup.thicknessNm} nm)
                </span>
              </button>
            </div>
          )}

          {/* Semiconductor Thin Film & Thickness Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Semiconductor Thin Film Specimen
                </label>
                <span className="text-xs font-mono text-slate-400">
                  {spec.transitionType}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {TAUC_MATERIAL_LIST.map((m) => {
                  const active = m.id === materialId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMaterial(m.id)}
                      data-testid={`tauc-material-${m.id}`}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                          : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-sm font-semibold">{m.name}</div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">
                        {m.structureNote}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                Film Thickness (t)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {spec.thicknessOptionsNm.map((opt) => {
                  const active = opt === thicknessNm;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectThickness(opt)}
                      data-testid={`tauc-thickness-${opt}`}
                      className={`px-2 py-2.5 rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : 'border-slate-800 bg-[#070c18] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {opt} nm
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                t = {thicknessNm} nm = {thicknessNmToCm(thicknessNm).toExponential(2)} cm
              </p>
            </div>
          </div>

          {/* Monochromator Wavelength Scan Slider & Step Controls */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="tauc-wavelength-slider"
                className="text-xs font-mono uppercase tracking-wider text-slate-400"
              >
                Monochromator Wavelength Scan (λ: 300–800 nm)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setWavelengthNm((v) => Math.max(TAUC_LAMBDA_MIN_NM, v - 10))
                  }
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-sky-500/60 cursor-pointer"
                >
                  −10 nm
                </button>
                <span className="px-2.5 py-1 rounded bg-[#070c18] border border-slate-800 text-xs font-mono font-bold text-amber-300 tabular-nums">
                  {clampedLambda.toFixed(1)} nm ({currentMeasurement.photonEnergyEv.toFixed(3)} eV)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setWavelengthNm((v) => Math.min(TAUC_LAMBDA_MAX_NM, v + 10))
                  }
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-xs font-mono text-slate-200 hover:border-sky-500/60 cursor-pointer"
                >
                  +10 nm
                </button>
              </div>
            </div>
            <input
              id="tauc-wavelength-slider"
              type="range"
              min={TAUC_LAMBDA_MIN_NM}
              max={TAUC_LAMBDA_MAX_NM}
              step={1}
              value={clampedLambda}
              onChange={(e) => setWavelengthNm(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-500">
              <span>300 nm (4.13 eV · UV)</span>
              <span className="text-purple-400">340–410 nm (Edge Region)</span>
              <span>800 nm (1.55 eV · Visible/NIR)</span>
            </div>
          </div>

          {/* Suggested Wavelength Preset Chips (closer spacing across absorption edge) */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Quick Tune Monochromator Wavelength (Closer Steps Across UV Edge)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {spec.suggestedWavelengthsNm.map((nm) => {
                const isSelected = Math.abs(clampedLambda - nm) < 0.6;
                const alreadyRecorded = isDuplicateWavelength(readings, nm);
                return (
                  <button
                    key={nm}
                    type="button"
                    onClick={() => setWavelengthNm(nm)}
                    data-testid={`tauc-tune-${nm}`}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                        : alreadyRecorded
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                          : nm <= 400
                            ? 'border-purple-500/35 bg-[#070c18] text-purple-200 hover:border-purple-400'
                            : 'border-slate-700 bg-[#070c18] text-slate-200 hover:border-sky-500/60'
                    }`}
                  >
                    {nm} nm
                  </button>
                );
              })}
            </div>
          </div>

          {/* Record Reading Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="space-y-1 text-xs text-slate-400">
              <p>
                Unlock requires: <strong className="text-slate-200">{TAUC_MIN_READINGS}+ wavelengths</strong> across 300–800 nm, <strong className="text-amber-300">{TAUC_MIN_LINEAR_POINTS}+ points in the UV linear region</strong>, and <strong className="text-sky-300">2+ tail/baseline points</strong>.
              </p>
              <p className="font-mono text-slate-300" data-testid="tauc-requirements-progress">
                Total: <strong className={readings.length >= TAUC_MIN_READINGS ? 'text-emerald-300' : 'text-amber-300'}>{readings.length}/{TAUC_MIN_READINGS}+</strong> · Linear UV region:{' '}
                <strong className={summary.linearPointCount >= TAUC_MIN_LINEAR_POINTS ? 'text-emerald-300' : 'text-amber-300'}>{summary.linearPointCount}/{TAUC_MIN_LINEAR_POINTS}+</strong> · Tail:{' '}
                <strong className={summary.tailPointCount >= 2 ? 'text-emerald-300' : 'text-sky-300'}>{summary.tailPointCount}/2+</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleRecordReading}
              data-testid="tauc-record-btn"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Record Absorbance</span>
            </button>
          </div>

          {statusMessage && (
            <p
              data-testid="tauc-status"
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
      <section
        id="data-table"
        className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0d1424] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-100">
              {STANDING_TEXTS.tableHeading}
            </h2>
            <span className="text-xs font-mono text-slate-400" data-testid="tauc-table-count">
              ({readings.length} {readings.length === 1 ? 'reading' : 'readings'})
            </span>
          </div>
          {readings.length > 0 && (
            <ConfirmClearButton onConfirm={handleClearReadings} />
          )}
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Recorded Film: {recordedSpec.name} · Thickness t = {summary.recordedSetup.thicknessNm} nm ({thicknessNmToCm(summary.recordedSetup.thicknessNm).toExponential(2)} cm) · Blank glass baseline subtracted
        </p>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#070c18] text-slate-300 font-mono border-b border-slate-800">
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">λ (nm)</th>
                <th className="py-2.5 px-3">hν (eV)</th>
                <th className="py-2.5 px-3">Absorbance A</th>
                <th className="py-2.5 px-3">α (cm⁻¹)</th>
                <th className="py-2.5 px-3">(α hν)² (× 10¹⁰)</th>
                <th className="py-2.5 px-3">Fit Role</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 font-mono">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 px-4 text-center text-slate-500">
                    No UV-Visible readings recorded yet. Power ON, zero the blank glass baseline, and record at least {TAUC_MIN_READINGS} wavelengths across 300–800 nm.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => {
                  const inFit = summary.ready && linearIdSet.has(r.id);
                  return (
                    <tr
                      key={r.id}
                      className={inFit ? 'bg-amber-500/10' : 'hover:bg-slate-800/30'}
                    >
                      <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-3 text-slate-100 font-semibold">
                        {r.wavelengthNm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-3 text-amber-300">
                        {r.photonEnergyEv.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-sky-300">
                        {r.absorbance.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-200">
                        {Math.round(r.alphaCm1).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-emerald-300 font-semibold">
                        {(r.taucY / TAUC_SCALE_DIVISOR).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-xs font-sans">
                        {summary.ready ? (
                          inFit ? (
                            <span className="text-amber-300 font-medium">Linear Region</span>
                          ) : (
                            <span className="text-slate-400">Tail / Baseline</span>
                          )
                        ) : (
                          <span className="text-slate-500">Pending</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete reading at ${r.wavelengthNm.toFixed(1)} nanometers`}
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

      {/* Live Graphs: Absorbance vs Wavelength + Tauc Plot */}
      <section id="graph" className="scroll-mt-20">
        <TaucBandGapGraph readings={readings} summary={summary} />
      </section>

      {/* Step-by-Step Calculation (Locked until 10+ valid readings spanning edge & linear region) */}
      <CalculationSection
        formula="hν = 1240 / λ (eV)  |  α = 2.303 A / t (cm⁻¹)  |  (α hν)² = C (hν − E_g)"
        steps={calculationSteps}
        locked={!summary.ready}
        lockMessage={lockMessage}
        emptyText={lockMessage}
      />

      {/* Result with Percentage Error */}
      <ResultSection
        items={resultItems}
        readingsCount={readings.length}
        minReadings={TAUC_MIN_READINGS}
        locked={!summary.ready}
        lockReason={lockMessage}
        requirementLabel={`distinct wavelengths across 300–800 nm including ≥${TAUC_MIN_LINEAR_POINTS} UV linear-region points and ≥2 tail points (linear: ${summary.linearPointCount}/${TAUC_MIN_LINEAR_POINTS}+, tail: ${summary.tailPointCount}/2+)`}
        notice={
          summary.setupMismatch ? (
            <span>
              Result is frozen to your recorded{' '}
              <strong>
                {recordedSpec.shortName} (t = {summary.recordedSetup.thicknessNm} nm)
              </strong>{' '}
              spectrum. Restore that setup or clear the table to analyze {spec.shortName}.
            </span>
          ) : undefined
        }
        discussion={summary.ready ? <p>{resultStatement}</p> : undefined}
      />

      {/* Precautions */}
      <PrecautionsSection items={TAUC_PRECAUTIONS} />

      {/* 8 Viva Questions with hidden answers */}
      <GenericVivaSection
        heading={STANDING_TEXTS.vivaHeading}
        questions={TAUC_VIVA}
      />
    </ExperimentShell>
  );
};

export default TaucBandGapPage;
