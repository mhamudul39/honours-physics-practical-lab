import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { ExperimentShell } from '../components/ExperimentShell';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { ResultSection } from '../components/ResultSection';
import { XrayBraggGraph } from '../components/XrayBraggGraph';
import { XrayBraggSvg } from '../components/XrayBraggSvg';
import {
  XRAY_BRAGG_PRECAUTIONS,
  XRAY_BRAGG_REPORT,
  XRAY_BRAGG_TEXTS,
  XRAY_BRAGG_VIVA,
} from '../data/content/x-ray-diffraction-bragg-law';
import type { ExperimentPageProps } from '../data/experimentsRegistry';
import type { PrintGraphConfig } from '../utils/printGraphMath';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import {
  XRAY_CRYSTALS,
  XRAY_CRYSTAL_LIST,
  XRAY_MIN_READINGS,
  XRAY_SOURCE_LIST,
  XRAY_SOURCE_PRESETS,
  XRAY_TWO_THETA_MAX,
  XRAY_TWO_THETA_MIN,
  XrayBraggReading,
  XrayCrystalId,
  XraySourceId,
  computeDetectorIntensityCps,
  computeXrayLiveState,
  computeXraySummary,
  createXrayReading,
  makeXraySetupSignature,
  roundTo,
  validateXrayReading,
} from '../utils/xrayBragg';

const EXPERIMENT_ID = 'x-ray-diffraction-bragg-law';

export const XrayBraggPage: React.FC<ExperimentPageProps> = ({ onBackHome }) => {
  const [readings, setReadings, clearReadings] = useExperimentReadings<XrayBraggReading>(
    EXPERIMENT_ID,
    {
      dedupeKey: (r) => `${r.setupSignature}-n${r.orderN}-${r.twoThetaDeg.toFixed(1)}`,
    }
  );

  const initialSettings = useMemo(
    () =>
      loadInitialSettings(EXPERIMENT_ID, {
        crystalId: (readings[0]?.crystalId ?? 'nacl200') as XrayCrystalId,
        sourceId: 'cuKa' as XraySourceId,
        wavelengthInput: String(readings[0]?.wavelengthAngstrom ?? XRAY_SOURCE_PRESETS.cuKa.wavelengthAngstrom),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // X-Ray Tube HV Power ALWAYS starts OFF (including after reload)
  const [powerOn, setPowerOn] = useState(false);
  const [crystalId, setCrystalId] = useState<XrayCrystalId>(initialSettings.crystalId);
  const [sourceId, setSourceId] = useState<XraySourceId>(initialSettings.sourceId);
  const [wavelengthInput, setWavelengthInput] = useState<string>(initialSettings.wavelengthInput);
  const [twoThetaDeg, setTwoThetaDeg] = useState<number>(20.0);
  const [selectedOrderN, setSelectedOrderN] = useState<number>(1);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  usePersistExperimentSettings(EXPERIMENT_ID, { crystalId, sourceId, wavelengthInput });

  const parsedLambda = wavelengthInput.trim() === '' ? Number.NaN : Number(wavelengthInput);

  const live = useMemo(
    () =>
      computeXrayLiveState({
        powerOn,
        crystalId,
        wavelengthAngstrom: parsedLambda,
        twoThetaDeg,
        selectedOrderN,
      }),
    [powerOn, crystalId, parsedLambda, twoThetaDeg, selectedOrderN]
  );

  const currentSig = useMemo(
    () =>
      makeXraySetupSignature(
        crystalId,
        live.validWavelength ? live.wavelengthAngstrom : 1.5406
      ),
    [crystalId, live.validWavelength, live.wavelengthAngstrom]
  );

  const validation = useMemo(() => validateXrayReading(live, readings), [live, readings]);
  const summary = useMemo(
    () => computeXraySummary(readings, currentSig),
    [readings, currentSig]
  );

  const activeCrystal = XRAY_CRYSTALS[crystalId];
  const recordedCrystal = summary.recordedSetup
    ? XRAY_CRYSTALS[summary.recordedSetup.crystalId]
    : activeCrystal;
  const recordedLambda = summary.recordedSetup?.wavelengthAngstrom ?? live.wavelengthAngstrom;

  const handleTogglePower = () => {
    setPowerOn((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? `X-Ray Tube HV Power ON — ${activeCrystal.shortLabel}, λ = ${live.wavelengthAngstrom.toFixed(4)} Å. Sweep 2θ to locate Bragg peaks.`
          : 'X-Ray Tube HV Power switched OFF safely.'
      );
      return next;
    });
  };

  const handleSelectCrystal = (id: XrayCrystalId) => {
    setCrystalId(id);
    const nextSig = makeXraySetupSignature(id, live.wavelengthAngstrom);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'Crystal sample changed after recording. Existing peaks and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Mounted ${XRAY_CRYSTALS[id].name} on goniometer stage.`);
    }
  };

  const handleSelectSource = (id: Exclude<XraySourceId, 'custom'>) => {
    const preset = XRAY_SOURCE_PRESETS[id];
    setSourceId(id);
    setWavelengthInput(String(preset.wavelengthAngstrom));
    const nextSig = makeXraySetupSignature(crystalId, preset.wavelengthAngstrom);
    if (readings.length > 0 && readings[0].setupSignature !== nextSig) {
      setStatusMessage(
        'X-ray wavelength changed after recording. Existing peaks and Result stay visible and frozen under the recorded setup.'
      );
    } else {
      setStatusMessage(`Selected ${preset.label} monochromatic source.`);
    }
  };

  const handleRestoreRecordedSetup = () => {
    if (summary.recordedSetup) {
      const rs = summary.recordedSetup;
      setCrystalId(rs.crystalId);
      setWavelengthInput(String(rs.wavelengthAngstrom));
      const matched = XRAY_SOURCE_LIST.find(
        (s) => Math.abs(s.wavelengthAngstrom - rs.wavelengthAngstrom) < 1e-4
      );
      setSourceId(matched ? matched.id : 'custom');
      setStatusMessage(
        `Restored recorded setup: ${XRAY_CRYSTALS[rs.crystalId].shortLabel} · λ = ${rs.wavelengthAngstrom.toFixed(4)} Å.`
      );
    }
  };

  const adjustTwoTheta = (delta: number) => {
    setTwoThetaDeg((prev) =>
      roundTo(Math.min(XRAY_TWO_THETA_MAX, Math.max(XRAY_TWO_THETA_MIN, prev + delta)), 2)
    );
  };

  const handleRecordReading = () => {
    if (!validation.ok) {
      setStatusMessage(validation.reason ?? 'Cannot record diffraction peak yet.');
      return;
    }
    const row = createXrayReading(live);
    setReadings((prev) => [...prev, row]);
    setStatusMessage(
      `Recorded Peak n = ${row.orderN} at 2θ = ${row.twoThetaDeg.toFixed(2)}° (θ = ${row.thetaDeg.toFixed(2)}°), I = ${row.intensityCps} cps → d = ${row.dAngstrom.toFixed(4)} Å.`
    );
    setSelectedOrderN((n) => Math.min(4, n + 1));
  };

  const handleDeleteReading = (id: string) => {
    setReadings((prev) => prev.filter((r) => r.id !== id));
    setStatusMessage('Removed diffraction peak from observation table.');
  };

  const handleClearReadings = () => {
    clearReadings();
    setSelectedOrderN(1);
    setStatusMessage('Cleared all recorded Bragg diffraction readings.');
  };

  const handleResetWorkbench = () => {
    setPowerOn(false);
    setTwoThetaDeg(20.0);
    setSelectedOrderN(1);
    setStatusMessage('Bragg diffractometer reset. X-Ray HV Power is OFF.');
  };

  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (summary.sortedReadings.length === 0) return [];
    const steps: CalculationStep[] = summary.sortedReadings.map((r, idx) => {
      const sinT = Math.sin((r.thetaDeg * Math.PI) / 180);
      const dCalc = (r.orderN * r.wavelengthAngstrom) / (2 * sinT);
      return {
        title: `${idx + 1}. Peak Order n = ${r.orderN} at 2θ = ${r.twoThetaDeg.toFixed(2)}° (θ = ${r.thetaDeg.toFixed(3)}°)`,
        expression: `d_${r.orderN} = (n · λ) / (2 sin θ) = (${r.orderN} × ${r.wavelengthAngstrom.toFixed(4)}) / (2 × sin ${r.thetaDeg.toFixed(3)}°) = ${(r.orderN * r.wavelengthAngstrom).toFixed(4)} / ${(2 * sinT).toFixed(5)}`,
        result: `${dCalc.toFixed(4)} Å`,
      };
    });

    if (
      summary.isUnlocked &&
      summary.meanDAngstrom !== null &&
      summary.referenceDAngstrom !== null &&
      summary.pctError !== null &&
      summary.identifiedPlane
    ) {
      const ds = summary.sortedReadings.map((r) =>
        ((r.orderN * r.wavelengthAngstrom) / (2 * Math.sin((r.thetaDeg * Math.PI) / 180))).toFixed(4)
      );
      steps.push({
        title: `${steps.length + 1}. Mean Interplanar Lattice Spacing d (${summary.distinctReadingsCount} Distinct Peaks)`,
        expression: `d̄ = (${ds.join(' + ')}) / ${summary.sortedReadings.length}`,
        result: `${summary.meanDAngstrom.toFixed(4)} Å`,
      });
      steps.push({
        title: `${steps.length + 1}. Percentage Error & Crystal Plane Identification`,
        expression: `% Error = |${summary.meanDAngstrom.toFixed(4)} − ${summary.referenceDAngstrom.toFixed(4)}| / ${summary.referenceDAngstrom.toFixed(4)} × 100%`,
        result: `${summary.pctError.toFixed(2)}% · Identified: ${summary.identifiedPlane.planeHkl}`,
      });
    }

    return steps;
  }, [summary]);

  const calculationSummary = useMemo<string[]>(() => {
    if (
      !summary.isUnlocked ||
      summary.meanDAngstrom === null ||
      summary.referenceDAngstrom === null ||
      summary.pctError === null ||
      !summary.identifiedPlane
    ) {
      return [];
    }
    return [
      `Measured mean interplanar lattice spacing: d = ${summary.meanDAngstrom.toFixed(4)} Å (reference ${summary.referenceDAngstrom.toFixed(4)} Å, error ${summary.pctError.toFixed(2)}%).`,
      `Identified crystal plane: ${summary.identifiedPlane.label} (${summary.identifiedPlane.planeHkl}).`,
    ];
  }, [summary]);

  const reportTableHeaders = [
    'Order n',
    '2θ (deg)',
    'θ (deg)',
    'sin θ',
    'Intensity (cps)',
    'd = nλ/(2sinθ) (Å)',
  ];

  const reportTableRows = summary.sortedReadings.map((r) => {
    const sinT = Math.sin((r.thetaDeg * Math.PI) / 180);
    const dVal = (r.orderN * r.wavelengthAngstrom) / (2 * sinT);
    return [
      String(r.orderN),
      r.twoThetaDeg.toFixed(2),
      r.thetaDeg.toFixed(3),
      sinT.toFixed(5),
      String(r.intensityCps),
      dVal.toFixed(4),
    ];
  });

  const reportGraph: PrintGraphConfig | undefined = useMemo(() => {
    if (summary.sortedReadings.length < 2 || !summary.recordedSetup) return undefined;
    const xs = summary.sortedReadings.map((r) => r.twoThetaDeg);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const curvePts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 140; i++) {
      const xv = minX + (i / 140) * (maxX - minX);
      curvePts.push({
        x: xv,
        y: computeDetectorIntensityCps(
          summary.recordedSetup.crystalId,
          summary.recordedSetup.wavelengthAngstrom,
          xv
        ),
      });
    }
    return {
      title: `X-Ray Diffractogram: Intensity vs 2θ — ${recordedCrystal.shortLabel} (λ = ${recordedLambda.toFixed(4)} Å)`,
      xLabel: 'Detector Angle 2θ (deg)',
      yLabel: 'Intensity (cps)',
      series: [
        {
          name: 'Intensity I(2θ)',
          kind: 'line',
          color: '#0284c7',
          points: curvePts,
        },
        {
          name: 'Recorded Bragg Peaks',
          kind: 'scatter',
          color: '#d97706',
          points: summary.sortedReadings.map((r) => ({ x: r.twoThetaDeg, y: r.intensityCps })),
        },
      ],
    };
  }, [summary.sortedReadings, summary.recordedSetup, recordedCrystal.shortLabel, recordedLambda]);

  const mobileBar = (
    <MobileStickyBar>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className={powerOn ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
          {powerOn ? 'HV ON' : 'HV OFF'}
        </span>
        <span className="text-sky-300">2θ={live.twoThetaDeg.toFixed(1)}°</span>
        <span className={live.onBraggPeak ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
          {powerOn && live.intensityCps !== null ? `${live.intensityCps} cps` : '—'}
        </span>
        <span className="text-slate-300" data-testid="xrd-mobile-progress">
          {summary.totalReadings} pks
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleTogglePower}
          className={`px-2 py-2 rounded-lg font-mono text-xs font-bold border ${
            powerOn
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900 border-slate-700 text-slate-300'
          }`}
        >
          {powerOn ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => adjustTwoTheta(0.5)}
          className="px-2 py-2 rounded-lg bg-sky-950/80 border border-sky-500/50 text-sky-200 font-mono text-xs font-bold"
        >
          +0.5°
        </button>
        <button
          type="button"
          onClick={handleRecordReading}
          className={`flex-1 py-2 px-2 rounded-lg font-mono text-xs font-bold ${
            validation.ok
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          + Record n={selectedOrderN}
        </button>
      </div>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title="X-Ray Diffraction and Bragg Law"
      subtitle="Determining Crystal Lattice Spacing d from θ–2θ Bragg Diffraction Peaks (2d sin θ = nλ)"
      footerFormula={XRAY_BRAGG_TEXTS.formulaBanner}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      mobileStickyBar={mobileBar}
      topSlot={
        <section
          className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-1.5"
          data-testid="xrd-objective"
        >
          <p className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Objective
          </p>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
            {XRAY_BRAGG_TEXTS.objective}
          </p>
        </section>
      }
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          experimentId={EXPERIMENT_ID}
          title="X-Ray Diffraction and Bragg Law"
          subtitle={`${recordedCrystal.name} · λ = ${recordedLambda.toFixed(4)} Å`}
          tableHeading="Observation Table: Bragg Diffraction Peaks (2θ, θ, Order n, Intensity & d)"
          content={XRAY_BRAGG_REPORT}
          columns={reportTableHeaders}
          rows={reportTableRows}
          graph={reportGraph}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={
            summary.isUnlocked &&
            summary.meanDAngstrom !== null &&
            summary.pctError !== null &&
            summary.identifiedPlane
              ? [
                  {
                    label: 'Interplanar Lattice Spacing d',
                    value: `${summary.meanDAngstrom.toFixed(4)} Å (${summary.pctError.toFixed(2)}% error vs ${summary.referenceDAngstrom!.toFixed(4)} Å)`,
                  },
                  {
                    label: 'Identified Crystal Plane',
                    value: `${summary.identifiedPlane.label} (${summary.identifiedPlane.planeHkl})`,
                  },
                ]
              : [
                  {
                    label: 'Status',
                    value:
                      summary.unlockReason ??
                      'Record ≥3 distinct Bragg peaks to determine lattice spacing d.',
                  },
                ]
          }
        />
      }
    >
      {/* Labelled Bragg Diffractometer Apparatus Diagram */}
      <section id="apparatus" className="scroll-mt-20">
        <XrayBraggSvg live={live} />
      </section>

      {/* Interactive Diffractometer Controls */}
      <section className="rounded-xl border border-slate-800 bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Bragg Diffractometer Controls — HV Supply, Source λ, Crystal &amp; 2θ Scan
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetWorkbench}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Diffractometer
          </button>
        </div>

        {/* Row 1: HV Power + X-Ray Source Wavelength + Crystal Sample */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              1. X-Ray Tube HV Power
            </span>
            <button
              type="button"
              onClick={handleTogglePower}
              data-testid="xrd-power-toggle"
              className={`w-full py-2.5 px-3 rounded-lg font-mono text-sm font-bold border inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                powerOn
                  ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300 hover:bg-emerald-950'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-200'
              }`}
            >
              <Power className="w-4 h-4" aria-hidden="true" />
              {powerOn ? 'X-Ray HV Power ON' : 'X-Ray HV Power OFF'}
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="xrd-lambda-input" className="block text-xs font-mono text-slate-400">
              2. X-Ray Source Wavelength λ (Å)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-1.5">
              {XRAY_SOURCE_LIST.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSource(s.id)}
                  data-testid={`xrd-source-${s.id}`}
                  className={`px-2 py-1 rounded text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    sourceId === s.id
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <input
              id="xrd-lambda-input"
              type="number"
              step="0.0001"
              min="0.4"
              max="2.5"
              value={wavelengthInput}
              onChange={(e) => {
                setSourceId('custom');
                setWavelengthInput(e.target.value);
              }}
              data-testid="xrd-lambda-input"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-mono text-slate-400">
              3. Single-Crystal Sample on Stage
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {XRAY_CRYSTAL_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCrystal(c.id)}
                  data-testid={`xrd-crystal-${c.id}`}
                  className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                    crystalId === c.id
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {c.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Setup Mismatch Warning */}
        {summary.setupMismatch && summary.mismatchDetail && (
          <div
            className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200"
            data-testid="xrd-setup-warning"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Crystal or X-ray wavelength changed after recording {summary.totalReadings}{' '}
                peak(s). <strong>{summary.mismatchDetail}</strong> Existing rows and Result stay
                visible and frozen under the recorded setup.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestoreRecordedSetup}
              data-testid="xrd-restore-setup"
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs cursor-pointer"
            >
              Restore Recorded Setup
            </button>
          </div>
        )}

        {/* Row 2: Rotating Detector Angle 2θ & Order n */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <label htmlFor="xrd-2theta-slider" className="text-slate-300 font-semibold">
              4. Rotate Detector Arm Angle 2θ ({XRAY_TWO_THETA_MIN}° to {XRAY_TWO_THETA_MAX}°)
            </label>
            <span className="text-sky-300 font-bold" data-testid="xrd-2theta-readout">
              2θ = {live.twoThetaDeg.toFixed(2)}° · θ = {live.thetaDeg.toFixed(3)}° · Counter:{' '}
              <span className={live.onBraggPeak ? 'text-emerald-300' : 'text-slate-300'}>
                {live.powerOn && live.intensityCps !== null ? `${live.intensityCps} cps` : '—'}
              </span>
            </span>
          </div>

          <input
            id="xrd-2theta-slider"
            type="range"
            min={XRAY_TWO_THETA_MIN}
            max={XRAY_TWO_THETA_MAX}
            step={0.05}
            value={live.twoThetaDeg}
            onChange={(e) => setTwoThetaDeg(Number(e.target.value))}
            data-testid="xrd-2theta-slider"
            className="w-full accent-sky-400 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {[-5, -1, -0.1, 0.1, 1, 5].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => adjustTwoTheta(d)}
                  data-testid={`xrd-step-${d}`}
                  className="px-2.5 py-1.5 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 cursor-pointer"
                >
                  {d > 0 ? `+${d}°` : `${d}°`}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 ml-1 text-slate-400">
                <span>2θ:</span>
                <input
                  type="number"
                  step="0.05"
                  min={XRAY_TWO_THETA_MIN}
                  max={XRAY_TWO_THETA_MAX}
                  value={twoThetaDeg}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) setTwoThetaDeg(v);
                  }}
                  data-testid="xrd-2theta-input"
                  className="w-20 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-slate-100"
                />
              </label>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-slate-400">5. Order n:</span>
              {[1, 2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSelectedOrderN(n)}
                  data-testid={`xrd-order-${n}`}
                  className={`px-2.5 py-1.5 rounded font-bold border cursor-pointer transition-colors ${
                    selectedOrderN === n
                      ? 'bg-amber-500 border-amber-400 text-slate-950'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                  }`}
                >
                  n={n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status / Gate Notice */}
        {(statusMessage ||
          (!validation.ok &&
            validation.reason &&
            !/duplicate|already recorded/i.test(validation.reason))) && (
          <div className="space-y-1">
            {statusMessage && (
              <p
                className="text-xs font-mono text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2"
                data-testid="xrd-status-msg"
              >
                {statusMessage}
              </p>
            )}
            {!validation.ok &&
              validation.reason &&
              !/duplicate|already recorded/i.test(validation.reason) && (
                <p
                  className="text-xs font-mono text-amber-300/90 px-1"
                  data-testid="xrd-gate-reason"
                >
                  Note: {validation.reason}
                </p>
              )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleRecordReading}
            data-testid="xrd-add-reading"
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-sm font-bold cursor-pointer transition-colors ${
              validation.ok
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Peak (n = {selectedOrderN}, 2θ = {live.twoThetaDeg.toFixed(2)}°)
          </button>

          <span className="text-xs font-mono text-slate-300" data-testid="xrd-readings-progress">
            Recorded peaks:{' '}
            <strong className="text-amber-300">{summary.totalReadings}</strong> /{' '}
            {XRAY_MIN_READINGS}+ required ({summary.distinctReadingsCount} distinct)
          </span>
        </div>
      </section>

      {/* Observation Table */}
      <section id="data-table" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">
              Observation Table — {recordedCrystal.shortLabel} (λ = {recordedLambda.toFixed(4)} Å)
            </h2>
          </div>
          {readings.length > 0 && <ConfirmClearButton onConfirm={handleClearReadings} />}
        </div>

        <LocalSaveNote />

        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full text-left border-collapse text-xs sm:text-sm font-mono"
              data-testid="xrd-data-table"
            >
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                  <th className="py-2.5 px-3">Order n</th>
                  <th className="py-2.5 px-3">2θ (deg)</th>
                  <th className="py-2.5 px-3">θ (deg)</th>
                  <th className="py-2.5 px-3">sin θ</th>
                  <th className="py-2.5 px-3">Intensity (cps)</th>
                  <th className="py-2.5 px-3">d (Å)</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                      No diffraction peaks recorded yet. Switch X-Ray HV Power ON, sweep 2θ to find at least 3 Bragg peaks (n = 1, 2, 3), and record each peak.
                    </td>
                  </tr>
                ) : (
                  summary.sortedReadings.map((r) => {
                    const sinT = Math.sin((r.thetaDeg * Math.PI) / 180);
                    const dVal = (r.orderN * r.wavelengthAngstrom) / (2 * sinT);
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 text-amber-300 font-bold">{r.orderN}</td>
                        <td className="py-2 px-3 text-sky-300 font-bold">{r.twoThetaDeg.toFixed(2)}°</td>
                        <td className="py-2 px-3 text-slate-200">{r.thetaDeg.toFixed(3)}°</td>
                        <td className="py-2 px-3 text-slate-300">{sinT.toFixed(5)}</td>
                        <td className="py-2 px-3 text-emerald-300">{r.intensityCps}</td>
                        <td className="py-2 px-3 text-emerald-200 font-bold">{dVal.toFixed(4)}</td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteReading(r.id)}
                            aria-label={`Delete Bragg peak order ${r.orderN} at 2theta ${r.twoThetaDeg.toFixed(2)} degrees`}
                            className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Intensity vs 2-theta Diffractogram */}
      <XrayBraggGraph summary={summary} />

      {/* Step-by-Step Calculation */}
      <CalculationSection
        formula={XRAY_BRAGG_TEXTS.formulaBanner}
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText="Switch X-Ray HV Power ON and record at least 3 distinct Bragg diffraction peaks to compute interplanar lattice spacing d."
      />

      {/* Result Section */}
      <ResultSection
        readingsCount={summary.totalReadings}
        minReadings={XRAY_MIN_READINGS}
        locked={!summary.isUnlocked}
        lockReason={summary.unlockReason ?? undefined}
        requirementLabel="Distinct Bragg diffraction peaks"
        notice={
          summary.setupMismatch && summary.mismatchDetail ? (
            <span>
              <strong>Frozen on recorded setup:</strong> {summary.mismatchDetail} Recorded peaks
              and Result stay visible and frozen.
            </span>
          ) : undefined
        }
        items={[
          {
            label: 'Interplanar Lattice Spacing d (Å)',
            value:
              summary.isUnlocked && summary.meanDAngstrom !== null
                ? `${summary.meanDAngstrom.toFixed(4)} Å`
                : '—',
            subValue:
              summary.isUnlocked &&
              summary.referenceDAngstrom !== null &&
              summary.pctError !== null
                ? `Reference d = ${summary.referenceDAngstrom.toFixed(4)} Å · Error: ${summary.pctError.toFixed(2)}%`
                : undefined,
            tone: summary.isUnlocked ? 'emerald' : 'slate',
            testId: 'xrd-result-d',
          },
          {
            label: 'Identified Crystal Plane',
            value:
              summary.isUnlocked && summary.identifiedPlane
                ? summary.identifiedPlane.planeHkl
                : '—',
            subValue:
              summary.isUnlocked && summary.identifiedPlane
                ? `${summary.identifiedPlane.label} (${recordedCrystal.crystalSystem})`
                : undefined,
            tone: summary.isUnlocked ? 'amber' : 'slate',
            testId: 'xrd-result-plane',
          },
        ]}
        discussion={
          summary.isUnlocked &&
          summary.meanDAngstrom !== null &&
          summary.pctError !== null &&
          summary.identifiedPlane ? (
            <p>
              <strong className="text-slate-100">Bragg Analysis:</strong> Across{' '}
              {summary.distinctReadingsCount} distinct diffraction peaks recorded at λ ={' '}
              {recordedLambda.toFixed(4)} Å, Bragg’s law d = nλ / (2 sin θ) yielded a mean
              interplanar lattice spacing of{' '}
              <strong className="text-emerald-300">{summary.meanDAngstrom.toFixed(4)} Å</strong>{' '}
              (percentage error {summary.pctError.toFixed(2)}% vs standard{' '}
              {summary.referenceDAngstrom!.toFixed(4)} Å), confirming diffraction from the{' '}
              <strong className="text-amber-300">{summary.identifiedPlane.label}</strong> crystal
              planes.
            </p>
          ) : undefined
        }
      />

      {/* Precautions */}
      <PrecautionsSection items={XRAY_BRAGG_PRECAUTIONS} />

      {/* Viva Voce */}
      <GenericVivaSection
        heading="Viva Voce — X-Ray Diffraction and Bragg Law"
        questions={XRAY_BRAGG_VIVA}
      />
    </ExperimentShell>
  );
};
