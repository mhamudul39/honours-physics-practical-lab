import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { DielectricCapacitorGraph } from '../components/DielectricCapacitorGraph';
import { DielectricCapacitorSvg } from '../components/DielectricCapacitorSvg';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import {
  DIELECTRIC_PRECAUTIONS,
  DIELECTRIC_REPORT,
  DIELECTRIC_TEXTS,
  DIELECTRIC_VIVA,
} from '../data/content/dielectric-constant-capacitor';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  DC_MIN_READINGS,
  DC_SEPARATION_MAX_MM,
  DC_SEPARATION_MIN_MM,
  DC_SEPARATION_STEP_MM,
  DIELECTRIC_MATERIALS,
  DIELECTRIC_MATERIAL_LIST,
  DielectricMaterialId,
  DielectricReading,
  EPSILON_0_F_PER_M,
  PLATE_PRESETS,
  PLATE_PRESET_LIST,
  PlatePresetId,
  STANDARD_DIELECTRIC_TABLE,
  StagedMeasurement,
  computeDielectricLiveState,
  computeDielectricSummary,
  createDielectricReading,
  makeDielectricSetupSignature,
  roundTo,
  validateCaptureStep,
  validatePairedRow,
} from '../utils/dielectricCapacitor';

const EXPERIMENT_ID = 'dielectric-constant-capacitor';

export const DielectricCapacitorPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<DielectricReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}|d=${r.dMm.toFixed(2)}`,
    }
  );

  const initial = loadInitialSettings<{
    materialId?: DielectricMaterialId;
    plateId?: PlatePresetId;
    dMm?: number;
  }>(EXPERIMENT_ID, {});

  // LCR meter ALWAYS starts Power OFF (including after reload) — zero answer leakage
  const [powerOn, setPowerOn] = useState(false);
  const [materialId, setMaterialId] = useState<DielectricMaterialId>(
    initial.materialId && DIELECTRIC_MATERIALS[initial.materialId] ? initial.materialId : 'bakelite'
  );
  const [plateId, setPlateId] = useState<PlatePresetId>(
    initial.plateId && PLATE_PRESETS[initial.plateId] ? initial.plateId : 'd-12cm'
  );
  const [slabInserted, setSlabInserted] = useState(false);
  const [dMm, setDMm] = useState<number>(
    typeof initial.dMm === 'number' &&
      initial.dMm >= DC_SEPARATION_MIN_MM &&
      initial.dMm <= DC_SEPARATION_MAX_MM
      ? initial.dMm
      : 2.0
  );

  const [stagedAir, setStagedAir] = useState<StagedMeasurement | null>(null);
  const [stagedDielectric, setStagedDielectric] = useState<StagedMeasurement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, {
    materialId,
    plateId,
    dMm,
  });

  const live = useMemo(
    () =>
      computeDielectricLiveState({
        powerOn,
        materialId,
        plateId,
        slabInserted,
        dMm,
      }),
    [powerOn, materialId, plateId, slabInserted, dMm]
  );

  const currentSig = makeDielectricSetupSignature(materialId, plateId);
  const summary = useMemo(
    () => computeDielectricSummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeStagedAirPf =
    stagedAir &&
    stagedAir.setupSignature === currentSig &&
    Math.abs(stagedAir.dMm - live.dMm) < 0.01
      ? stagedAir.capacitancePf
      : null;

  const activeStagedDielectricPf =
    stagedDielectric &&
    stagedDielectric.setupSignature === currentSig &&
    Math.abs(stagedDielectric.dMm - live.dMm) < 0.01
      ? stagedDielectric.capacitancePf
      : null;

  const airCaptureVal = useMemo(
    () => validateCaptureStep(live, 'air', readings),
    [live, readings]
  );

  const dielectricCaptureVal = useMemo(
    () => validateCaptureStep(live, 'dielectric', readings),
    [live, readings]
  );

  const pairValidation = useMemo(
    () =>
      validatePairedRow({
        live,
        stagedAir,
        stagedDielectric,
        existing: readings,
      }),
    [live, stagedAir, stagedDielectric, readings]
  );

  const activeMaterial = DIELECTRIC_MATERIALS[materialId];
  const recordedMaterial = summary.recordedSetup
    ? DIELECTRIC_MATERIALS[summary.recordedSetup.materialId]
    : activeMaterial;
  const recordedPlate = summary.recordedSetup
    ? PLATE_PRESETS[summary.recordedSetup.plateId]
    : PLATE_PRESETS[plateId];

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? 'LCR Meter Power ON. Measure Air capacitance C₀ (slab removed) and Dielectric capacitance C (slab inserted) at each separation d.'
          : 'LCR Meter Power OFF. Capacitance display hidden.'
      );
      return next;
    });
  };

  const handleSelectMaterial = (nextMat: DielectricMaterialId) => {
    setMaterialId(nextMat);
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage(`Selected dielectric slab: ${DIELECTRIC_MATERIALS[nextMat].name}.`);
  };

  const handleSelectPlate = (nextPlate: PlatePresetId) => {
    setPlateId(nextPlate);
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage(`Selected parallel plates: ${PLATE_PRESETS[nextPlate].label}.`);
  };

  const handleSetSlabInserted = (inserted: boolean) => {
    setSlabInserted(inserted);
    setStatusMessage(
      inserted
        ? `Inserted ${activeMaterial.shortLabel} slab snugly between plates at d = ${live.dMm.toFixed(2)} mm.`
        : `Removed dielectric slab — air gap active at d = ${live.dMm.toFixed(2)} mm.`
    );
  };

  const handleUpdateD = (nextD: number) => {
    const clamped = roundTo(
      Math.min(DC_SEPARATION_MAX_MM, Math.max(DC_SEPARATION_MIN_MM, nextD)),
      2
    );
    setDMm(clamped);
    if (stagedAir && Math.abs(stagedAir.dMm - clamped) >= 0.01) {
      setStagedAir(null);
    }
    if (stagedDielectric && Math.abs(stagedDielectric.dMm - clamped) >= 0.01) {
      setStagedDielectric(null);
    }
  };

  const adjustD = (delta: number) => {
    handleUpdateD(dMm + delta);
  };

  const handleCaptureAir = () => {
    if (!airCaptureVal.ok) {
      setStatusMessage(airCaptureVal.reason);
      return;
    }
    const valPf = live.measuredCapacitancePf!;
    setStagedAir({
      dMm: live.dMm,
      setupSignature: currentSig,
      capacitancePf: valPf,
    });
    setStatusMessage(
      `Captured Air capacitance C₀ = ${valPf.toFixed(2)} pF at d = ${live.dMm.toFixed(2)} mm. Now insert the ${activeMaterial.shortLabel} slab to capture C.`
    );
  };

  const handleCaptureDielectric = () => {
    if (!dielectricCaptureVal.ok) {
      setStatusMessage(dielectricCaptureVal.reason);
      return;
    }
    const valPf = live.measuredCapacitancePf!;
    setStagedDielectric({
      dMm: live.dMm,
      setupSignature: currentSig,
      capacitancePf: valPf,
    });
    setStatusMessage(
      `Captured Dielectric capacitance C = ${valPf.toFixed(2)} pF at d = ${live.dMm.toFixed(2)} mm.`
    );
  };

  const handleRecordPairedRow = () => {
    if (!pairValidation.ok || activeStagedAirPf === null || activeStagedDielectricPf === null) {
      setStatusMessage(pairValidation.reason);
      return;
    }

    const row = createDielectricReading({
      materialId,
      plateId,
      dMm: live.dMm,
      c0Pf: activeStagedAirPf,
      cPf: activeStagedDielectricPf,
    });
    setReadings((prev) => [...prev, row]);
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage(
      `Recorded d = ${row.dMm.toFixed(2)} mm (1/d = ${row.invDPerM.toFixed(1)} m⁻¹): C₀ = ${row.c0Pf.toFixed(2)} pF, C = ${row.cPf.toFixed(2)} pF, K = ${row.kRatio.toFixed(3)}.`
    );
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed reading from table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage('Cleared all capacitance readings.');
  };

  const handleRestoreRecordedSetup = () => {
    if (!summary.recordedSetup) return;
    setMaterialId(summary.recordedSetup.materialId);
    setPlateId(summary.recordedSetup.plateId);
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage(
      `Restored recorded setup: ${DIELECTRIC_MATERIALS[summary.recordedSetup.materialId].shortLabel}, ${PLATE_PRESETS[summary.recordedSetup.plateId].label}.`
    );
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setSlabInserted(false);
    setDMm(2.0);
    setStagedAir(null);
    setStagedDielectric(null);
    setStatusMessage('Reset bench controls (LCR Meter OFF, Air Gap, d = 2.00 mm). Recorded table kept.');
  };

  // Step-by-step calculation strictly from stored displayed row values
  const calculationSteps: CalculationStep[] = useMemo(() => {
    if (!summary.isUnlocked || summary.meanK === null || summary.referenceK === null) {
      return [];
    }

    const rows = summary.sortedReadings;
    const sumK = rows.reduce((acc, r) => acc + r.kRatio, 0);
    const kListPreview = rows
      .slice(0, 6)
      .map((r) => `${r.cPf.toFixed(2)}/${r.c0Pf.toFixed(2)} = ${r.kRatio.toFixed(3)}`)
      .join(' , ');

    const steps: CalculationStep[] = [
      {
        title: '1. Parallel-Plate Geometry (Vernier Calipers & Micrometer)',
        expression: `D = ${recordedPlate.diameterCm.toFixed(1)} cm → A = π(D/2)² = ${recordedPlate.areaCm2.toFixed(2)} cm² = ${recordedPlate.areaM2.toExponential(4)} m²`,
        result: `${summary.distinctReadingsCount} separations`,
      },
      {
        title: '2. Per-Separation Dielectric Ratio Kᵢ = Cᵢ / C₀,ᵢ',
        expression: `${kListPreview}${rows.length > 6 ? ` … (+${rows.length - 6} more)` : ''}`,
        result: `${rows.length} ratios`,
      },
      {
        title: '3. Mean Dielectric Constant K_mean',
        expression: `K_mean = (Σ Kᵢ) / N = ${sumK.toFixed(4)} / ${rows.length}`,
        result: `${summary.meanK.toFixed(3)}`,
      },
    ];

    if (summary.airFit && summary.dielectricFit && summary.slopeRatioK !== null) {
      steps.push({
        title: '4. Slopes from C vs 1/d Linear Fits (Air & Dielectric)',
        expression: `m₀ = ${summary.airFit.slopePfM.toFixed(4)} pF·m (R²=${summary.airFit.rSquared.toFixed(5)}) | m = ${summary.dielectricFit.slopePfM.toFixed(4)} pF·m (R²=${summary.dielectricFit.rSquared.toFixed(5)})`,
        result: `m/m₀ = ${summary.slopeRatioK.toFixed(3)}`,
      });
      steps.push({
        title: '5. Graphical Permittivity Check (ε₀ = m₀ / A)',
        expression: `ε₀,exp = ${summary.airFit.slopePfM.toFixed(4)} pF·m / ${recordedPlate.areaM2.toExponential(4)} m² vs standard ${(EPSILON_0_F_PER_M * 1e12).toFixed(3)} pF/m`,
        result: `${(summary.expEpsilon0PfPerM ?? 0).toFixed(3)} pF/m`,
      });
    }

    steps.push({
      title: '6. Percentage Error vs Standard Material Value',
      expression: `|${summary.meanK.toFixed(3)} − ${summary.referenceK.toFixed(2)}| / ${summary.referenceK.toFixed(2)} × 100% (${recordedMaterial.name})`,
      result: `${summary.pctErrorMeanK!.toFixed(2)}%`,
    });

    return steps;
  }, [summary, recordedMaterial, recordedPlate]);

  const calculationSummary: string[] = useMemo(() => {
    if (!summary.isUnlocked || summary.meanK === null || summary.referenceK === null) return [];
    const lines = [
      `Mean Dielectric Constant K = ${summary.meanK.toFixed(3)} (Ref: ${summary.referenceK.toFixed(2)}, Error: ${summary.pctErrorMeanK!.toFixed(2)}%)`,
    ];
    if (summary.slopeRatioK !== null) {
      lines.push(
        `Graphical Slope Ratio K_slope = m / m₀ = ${summary.slopeRatioK.toFixed(3)} (Error: ${summary.pctErrorSlopeK!.toFixed(2)}%)`
      );
    }
    if (summary.closestReferenceMatch) {
      lines.push(
        `Closest Standard Table Match: ${summary.closestReferenceMatch.material} (K = ${summary.closestReferenceMatch.kRange})`
      );
    }
    return lines;
  }, [summary]);

  // Direct PDF Report Data
  const reportTableHeaders = [
    'Separation d (mm)',
    '1/d (m⁻¹)',
    'Air C₀ (pF)',
    'Dielectric C (pF)',
    'K = C / C₀',
  ];

  const reportTableRows = useMemo(
    () =>
      summary.sortedReadings.map((r) => [
        r.dMm.toFixed(2),
        r.invDPerM.toFixed(1),
        r.c0Pf.toFixed(2),
        r.cPf.toFixed(2),
        r.kRatio.toFixed(3),
      ]),
    [summary.sortedReadings]
  );

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2) return undefined;
    return {
      title: `Capacitance C vs 1/d — ${recordedMaterial.shortLabel} & Air`,
      xLabel: 'Reciprocal Separation 1/d (m⁻¹)',
      yLabel: 'Capacitance (pF)',
      series: [
        {
          name: `With ${recordedMaterial.shortLabel} (C)`,
          kind: 'line',
          color: '#059669',
          points: summary.sortedReadings.map((r) => ({ x: r.invDPerM, y: r.cPf })),
        },
        {
          name: 'Without Dielectric / Air (C₀)',
          kind: 'line',
          color: '#0284c7',
          points: summary.sortedReadings.map((r) => ({ x: r.invDPerM, y: r.c0Pf })),
        },
      ],
    };
  }, [summary.sortedReadings, recordedMaterial.shortLabel]);

  // Smart mobile sticky button action: capture whichever is active, or add paired row when both captured
  const handleMobilePrimaryAction = () => {
    if (!powerOn) {
      handleRecordPairedRow();
      return;
    }
    if (activeStagedAirPf !== null && activeStagedDielectricPf !== null) {
      handleRecordPairedRow();
      return;
    }
    if (!slabInserted) {
      handleCaptureAir();
    } else {
      handleCaptureDielectric();
    }
  };

  const mobilePrimaryLabel =
    activeStagedAirPf !== null && activeStagedDielectricPf !== null
      ? `Add Row (d=${live.dMm.toFixed(2)})`
      : !slabInserted
        ? `Capture C₀ (d=${live.dMm.toFixed(2)})`
        : `Capture C (d=${live.dMm.toFixed(2)})`;

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={DIELECTRIC_TEXTS.title}
      subtitle="Parallel-Plate Capacitor Method — Capacitance Ratio K = C / C₀ & C vs 1/d Linear Analysis"
      footerFormula={DIELECTRIC_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setIsReportOpen(true)}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="dc-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {DIELECTRIC_TEXTS.objective}
          </p>
        </section>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span
              className={
                !powerOn
                  ? 'text-rose-300 font-bold'
                  : slabInserted
                    ? 'text-emerald-300 font-bold'
                    : 'text-sky-300 font-bold'
              }
            >
              {powerOn ? (slabInserted ? 'SLAB' : 'AIR') : 'LCR OFF'}
            </span>
            <span className="text-amber-300">d={live.dMm.toFixed(2)}mm</span>
            <span
              className={
                powerOn
                  ? slabInserted
                    ? 'text-emerald-300 font-bold'
                    : 'text-sky-300 font-bold'
                  : 'text-slate-400'
              }
            >
              {slabInserted ? 'C=' : 'C₀='}
              {powerOn && live.measuredCapacitancePf !== null
                ? `${live.measuredCapacitancePf.toFixed(1)}pF`
                : '—'}
            </span>
            <span className="text-slate-300" data-testid="dc-mobile-progress">
              {summary.totalReadings} rows
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePower}
              className={`px-2 py-2 rounded-lg text-xs font-mono font-bold border shrink-0 cursor-pointer ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {powerOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => handleSetSlabInserted(!slabInserted)}
              className="px-2 py-2 rounded-lg text-xs font-mono font-bold border border-amber-500/50 bg-amber-950/40 text-amber-200 shrink-0 cursor-pointer"
            >
              {slabInserted ? 'Air' : 'Slab'}
            </button>
            <button
              type="button"
              onClick={handleMobilePrimaryAction}
              className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                powerOn
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {mobilePrimaryLabel}
            </button>
          </div>
        </MobileStickyBar>
      }
      reportModal={
        <GenericLabReportModal
          open={isReportOpen}
          onClose={() => setIsReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title={DIELECTRIC_TEXTS.title}
          subtitle={`${recordedMaterial.name} · ${recordedPlate.label}`}
          tableHeading="Observation Table: Parallel-Plate Capacitance Without (C₀) and With Dielectric (C)"
          content={DIELECTRIC_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked && summary.meanK !== null && summary.referenceK !== null
              ? [
                  {
                    label: 'Mean Dielectric Constant K (C / C₀)',
                    value: `${summary.meanK.toFixed(3)} (dimensionless · ${summary.pctErrorMeanK!.toFixed(2)}% error vs ${summary.referenceK.toFixed(2)})`,
                  },
                  {
                    label: 'Graphical Slope Ratio K (m / m₀)',
                    value:
                      summary.slopeRatioK !== null
                        ? `${summary.slopeRatioK.toFixed(3)} (${summary.pctErrorSlopeK!.toFixed(2)}% error)`
                        : '—',
                  },
                  {
                    label: 'Standard Material Table Match',
                    value: summary.closestReferenceMatch
                      ? `${summary.closestReferenceMatch.material} (K = ${summary.closestReferenceMatch.kRange})`
                      : '—',
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥ 3 distinct separations d with paired (C₀, C) readings to compute K.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <DielectricCapacitorSvg
          live={live}
          stagedAirPf={activeStagedAirPf}
          stagedDielectricPf={activeStagedDielectricPf}
        />
      </section>

      {/* Interactive Capacitor & LCR Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Capacitor Bench Controls — LCR Meter, Slab Material, Plate Area &amp; Micrometer Separation
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Bench
          </button>
        </div>

        {/* Row 1: Power, Dielectric Material, Plate Diameter, Slab Toggle */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. LCR / Capacitance Meter
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="dc-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'LCR Meter ON' : 'LCR Meter OFF'}
            </button>
            <p className="text-[11px] font-mono text-slate-400 leading-snug pt-0.5">
              Zeroed with short shielded coaxial leads (1 kHz test frequency).
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              2. Dielectric Slab Material
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {DIELECTRIC_MATERIAL_LIST.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMaterial(m.id)}
                  data-testid={`dc-mat-${m.id}`}
                  className={`px-2 py-1.5 rounded-lg text-xs font-mono font-semibold border text-left cursor-pointer transition-colors ${
                    materialId === m.id
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {m.shortLabel}
                </button>
              ))}
            </div>
            <p className="text-[11px] font-mono text-slate-400 leading-snug">
              {activeMaterial.description}
            </p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Parallel Plate Area A
            </span>
            <div className="flex flex-col gap-1.5">
              {PLATE_PRESET_LIST.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPlate(p.id)}
                  data-testid={`dc-plate-${p.id}`}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold border text-left cursor-pointer transition-colors ${
                    plateId === p.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              4. Gap Medium (Air vs Slab)
            </span>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => handleSetSlabInserted(false)}
                data-testid="dc-mode-air"
                className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border inline-flex items-center justify-between cursor-pointer transition-colors ${
                  !slabInserted
                    ? 'bg-sky-500 border-sky-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400'
                }`}
              >
                <span>Air Gap (No Slab)</span>
                <span>C₀</span>
              </button>
              <button
                type="button"
                onClick={() => handleSetSlabInserted(true)}
                data-testid="dc-mode-slab"
                className={`px-3 py-2 rounded-lg text-xs font-mono font-bold border inline-flex items-center justify-between cursor-pointer transition-colors ${
                  slabInserted
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  Insert {activeMaterial.shortLabel}
                </span>
                <span>C</span>
              </button>
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="dc-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Dielectric slab material or plate diameter changed after recording{' '}
                {summary.totalReadings} reading(s). <strong>{summary.mismatchDetail}</strong>{' '}
                Existing rows and Result stay visible and frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="dc-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Micrometer Plate Separation d */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="dc-d-slider" className="text-slate-300 font-semibold">
              5. Adjust Micrometer Plate Separation d ({DC_SEPARATION_MIN_MM.toFixed(2)} to{' '}
              {DC_SEPARATION_MAX_MM.toFixed(2)} mm)
            </label>
            <span className="text-sky-300 font-bold" data-testid="dc-live-readout">
              d = {live.dMm.toFixed(2)} mm (1/d = {live.invDPerM.toFixed(1)} m⁻¹) ·{' '}
              {live.slabInserted ? 'C' : 'C₀'} ={' '}
              <span
                className={
                  live.powerOn
                    ? live.slabInserted
                      ? 'text-emerald-300'
                      : 'text-sky-300'
                    : 'text-slate-400'
                }
              >
                {live.powerOn && live.measuredCapacitancePf !== null
                  ? `${live.measuredCapacitancePf.toFixed(2)} pF`
                  : '—'}
              </span>
            </span>
          </div>

          <input
            id="dc-d-slider"
            type="range"
            min={DC_SEPARATION_MIN_MM}
            max={DC_SEPARATION_MAX_MM}
            step={DC_SEPARATION_STEP_MM}
            value={live.dMm}
            onChange={(e) => handleUpdateD(Number(e.target.value))}
            data-testid="dc-d-slider"
            className="w-full accent-emerald-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {[-1.0, -0.5, -0.25, 0.25, 0.5, 1.0].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => adjustD(delta)}
                  data-testid={`dc-step-${delta}`}
                  className="px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
                >
                  {delta > 0 ? `+${delta}` : `${delta}`} mm
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 ml-1 text-slate-400">
                <span>d (mm):</span>
                <input
                  type="number"
                  step="0.25"
                  min={DC_SEPARATION_MIN_MM}
                  max={DC_SEPARATION_MAX_MM}
                  value={dMm}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) handleUpdateD(v);
                  }}
                  data-testid="dc-d-input"
                  className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                />
              </label>
            </div>

            <span className="text-xs font-mono text-slate-400">
              Capture both C₀ (Air) &amp; C (Slab) at the same d
            </span>
          </div>
        </div>

        {/* Row 3: Two-step Paired Capture & Add Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={handleCaptureAir}
            data-testid="dc-capture-air"
            className={`px-3.5 py-2.5 rounded-lg font-mono text-xs font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              activeStagedAirPf !== null
                ? 'bg-sky-950/70 border-sky-400 text-sky-200'
                : airCaptureVal.ok
                  ? 'bg-sky-500 hover:bg-sky-400 border-sky-400 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {activeStagedAirPf !== null && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
            {activeStagedAirPf !== null
              ? `Air C₀ = ${activeStagedAirPf.toFixed(2)} pF`
              : `1. Capture Air C₀ (d=${live.dMm.toFixed(2)})`}
          </button>

          <button
            type="button"
            onClick={handleCaptureDielectric}
            data-testid="dc-capture-slab"
            className={`px-3.5 py-2.5 rounded-lg font-mono text-xs font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              activeStagedDielectricPf !== null
                ? 'bg-emerald-950/70 border-emerald-400 text-emerald-200'
                : dielectricCaptureVal.ok
                  ? 'bg-emerald-500 hover:bg-emerald-400 border-emerald-400 text-slate-950'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            {activeStagedDielectricPf !== null && (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            {activeStagedDielectricPf !== null
              ? `Slab C = ${activeStagedDielectricPf.toFixed(2)} pF`
              : `2. Capture Slab C (d=${live.dMm.toFixed(2)})`}
          </button>

          <button
            type="button"
            onClick={handleRecordPairedRow}
            data-testid="dc-add-reading"
            className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              pairValidation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            3. Add Paired Row to Table
          </button>
        </div>

        {/* Status / Gate Notice */}
        {(statusMessage ||
          (!pairValidation.ok &&
            pairValidation.reason &&
            !/duplicate|already recorded/i.test(pairValidation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="dc-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!pairValidation.ok &&
              pairValidation.reason &&
              !/duplicate|already recorded/i.test(pairValidation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="dc-gate-reason"
                >
                  Next step: {pairValidation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-xs font-mono text-slate-400">
            Same geometry (A, d) required for each C₀ &amp; C pair
          </span>
          <span className="text-xs font-mono text-slate-300" data-testid="dc-readings-progress">
            Recorded separations:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {DC_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — {recordedMaterial.shortLabel} ({recordedPlate.label})
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="dc-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Separation d (mm)</th>
                  <th className="py-2.5 px-3">1/d (m⁻¹)</th>
                  <th className="py-2.5 px-3">Air C₀ (pF)</th>
                  <th className="py-2.5 px-3">Dielectric C (pF)</th>
                  <th className="py-2.5 px-3">K = C / C₀</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4 text-center text-slate-500">
                      No paired capacitance readings recorded yet. Switch LCR Meter ON, capture Air C₀ and Dielectric C at each plate separation d, and add at least 3 distinct separations.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/40">
                      <td className="py-2 px-3 text-amber-300 font-bold">{r.dMm.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-300">{r.invDPerM.toFixed(1)}</td>
                      <td className="py-2 px-3 text-sky-300 font-bold">{r.c0Pf.toFixed(2)}</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">{r.cPf.toFixed(2)}</td>
                      <td className="py-2 px-3 text-slate-100 font-bold">{r.kRatio.toFixed(3)}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteReading(r.id)}
                          aria-label={`Delete capacitance reading at separation ${r.dMm.toFixed(2)} mm`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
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

      {/* Live C vs 1/d Graph */}
      <DielectricCapacitorGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={DIELECTRIC_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch LCR Meter ON and record at least 3 distinct plate separations d with matched (C₀, C) pairs to calculate K = C/C₀ and C vs 1/d slopes."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={DC_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="distinct plate separations d"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded rows and
              Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Dielectric Constant K (Mean C/C₀)',
            value:
              summary.isUnlocked && summary.meanK !== null
                ? summary.meanK.toFixed(3)
                : '—',
            subValue:
              summary.isUnlocked && summary.referenceK !== null && summary.pctErrorMeanK !== null
                ? `Dimensionless · Ref ${summary.referenceK.toFixed(2)} · Error: ${summary.pctErrorMeanK.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'dc-result-k',
          },
          {
            label: 'Slope Ratio K (m / m₀)',
            value:
              summary.isUnlocked && summary.slopeRatioK !== null
                ? summary.slopeRatioK.toFixed(3)
                : '—',
            subValue:
              summary.isUnlocked && summary.pctErrorSlopeK !== null
                ? `From C vs 1/d slopes · Error: ${summary.pctErrorSlopeK.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'sky' : 'slate',
            testId: 'dc-result-k-slope',
          },
          {
            label: 'Standard Table Match',
            value:
              summary.isUnlocked && summary.closestReferenceMatch
                ? summary.closestReferenceMatch.material
                : '—',
            subValue:
              summary.isUnlocked && summary.closestReferenceMatch
                ? `Handbook K: ${summary.closestReferenceMatch.kRange}`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'dc-result-match',
          },
        ]}
        discussion={
          summary.isUnlocked && summary.meanK !== null && summary.referenceK !== null ? (
            <div className="space-y-3">
              <p>
                <strong className="text-slate-100">Material Comparison:</strong> Across{' '}
                {summary.distinctReadingsCount} distinct plate separations on{' '}
                <strong className="text-slate-100">{recordedMaterial.name}</strong> (plate area{' '}
                {recordedPlate.areaCm2.toFixed(2)} cm²), the mean dielectric constant is{' '}
                <strong className="text-emerald-300">K = {summary.meanK.toFixed(3)}</strong>{' '}
                (dimensionless, {summary.pctErrorMeanK!.toFixed(2)}% error vs standard{' '}
                {summary.referenceK.toFixed(2)}), closely matching the graphical C-vs-1/d slope
                ratio{' '}
                <strong className="text-sky-300">
                  K_slope = {(summary.slopeRatioK ?? summary.meanK).toFixed(3)}
                </strong>
                .
              </p>
              <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/60">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 px-3">Standard Dielectric Material</th>
                      <th className="py-2 px-3">Literature K Range</th>
                      <th className="py-2 px-3">Nominal K</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {STANDARD_DIELECTRIC_TABLE.map((row) => {
                      const isMatch = summary.closestReferenceMatch?.material === row.material;
                      return (
                        <tr
                          key={row.material}
                          className={isMatch ? 'bg-emerald-950/40 text-emerald-200 font-bold' : 'text-slate-300'}
                        >
                          <td className="py-1.5 px-3">
                            {row.material} {isMatch ? '← Closest Match' : ''}
                          </td>
                          <td className="py-1.5 px-3">{row.kRange}</td>
                          <td className="py-1.5 px-3">{row.kNominal.toFixed(2)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={DIELECTRIC_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — Dielectric Constant by Capacitor"
        questions={DIELECTRIC_VIVA}
      />
    </ExperimentShell>
  );
};
