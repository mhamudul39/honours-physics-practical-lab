import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Plus,
  Power,
  RotateCcw,
  Sliders,
  Table2,
  Trash2,
} from 'lucide-react';
import { ExperimentShell } from '../components/ExperimentShell';
import { SpectrometerSetupSvg } from '../components/SpectrometerSetupSvg';
import { SpectrometerSetupGraphSection } from '../components/SpectrometerSetupGraphSection';
import { CalculationSection } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { ConfirmClearButton } from '../components/ConfirmClearButton';
import { LocalSaveNote } from '../components/LocalSaveNote';
import { GenericLabReportModal } from '../components/GenericLabReportModal';
import {
  FOCUS_TARGETS,
  MIN_SPECTROMETER_ANGLES,
  SPECTROMETER_CHALLENGES,
  SPECTROMETER_VC_ARCMIN,
  SpectrometerAngleReading,
  checkVernierInput,
  computeSpectrometerSummary,
  evaluateSpectrometerAlignment,
  formatDegMin,
  validateSpectrometerRecord,
} from '../utils/spectrometerSetup';
import { SPECTROMETER_SETUP_REPORT, SPECTROMETER_SETUP_TEXTS, SPECTROMETER_SETUP_VIVA } from '../data/content/spectrometer-setup';
import { getNextReadingSeq } from '../utils/experimentStorage';
import {
  loadInitialSettings,
  useExperimentReadings,
  usePersistExperimentSettings,
} from '../utils/useExperimentReadings';
import { buildAlignedAxis } from '../utils/graphAxis';
import { PrintGraphSeries } from '../utils/printGraphMath';

const EXPERIMENT_ID = 'spectrometer-setup';

interface SpectrometerSetupPageProps {
  onBackHome: () => void;
}

type StoredSpecSettings = {
  eyepieceFocus: number;
  telescopeFocus: number;
  collimatorFocus: number;
  levelX: number;
  levelY: number;
  challengeIndex: number;
};

const DEFAULT_SETTINGS: StoredSpecSettings = {
  eyepieceFocus: 20,
  telescopeFocus: 25,
  collimatorFocus: 20,
  levelX: 5,
  levelY: -4,
  challengeIndex: 0,
};

export const SpectrometerSetupPage: React.FC<SpectrometerSetupPageProps> = ({
  onBackHome,
}) => {
  const initialSettings = useMemo(
    () => loadInitialSettings<StoredSpecSettings>(EXPERIMENT_ID, DEFAULT_SETTINGS),
    []
  );

  // Spectral lamp starts OFF
  const [lampOn, setLampOn] = useState(false);
  const [eyepieceFocus, setEyepieceFocus] = useState<number>(initialSettings.eyepieceFocus);
  const [telescopeFocus, setTelescopeFocus] = useState<number>(initialSettings.telescopeFocus);
  const [collimatorFocus, setCollimatorFocus] = useState<number>(initialSettings.collimatorFocus);
  const [levelX, setLevelX] = useState<number>(initialSettings.levelX);
  const [levelY, setLevelY] = useState<number>(initialSettings.levelY);
  const [challengeIndex, setChallengeIndex] = useState<number>(
    Math.max(0, Math.min(SPECTROMETER_CHALLENGES.length - 1, initialSettings.challengeIndex))
  );

  const [studentDegStr, setStudentDegStr] = useState('');
  const [studentMinStr, setStudentMinStr] = useState('');
  const [checkedResult, setCheckedResult] = useState<{
    challengeId: string;
    studentDeg: number;
    studentMin: number;
    studentAngleDeg: number;
    errorArcmin: number;
    withinTolerance: boolean;
  } | null>(null);

  const [readings, setReadings, clearReadings] =
    useExperimentReadings<SpectrometerAngleReading>(EXPERIMENT_ID);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  usePersistExperimentSettings<StoredSpecSettings>(EXPERIMENT_ID, {
    eyepieceFocus,
    telescopeFocus,
    collimatorFocus,
    levelX,
    levelY,
    challengeIndex,
  });

  const challenge = SPECTROMETER_CHALLENGES[challengeIndex];

  useEffect(() => {
    setCheckedResult(null);
    setStudentDegStr('');
    setStudentMinStr('');
    setStatusMessage(null);
  }, [challengeIndex]);

  const alignment = useMemo(
    () =>
      evaluateSpectrometerAlignment({
        lampOn,
        eyepieceFocus,
        telescopeFocus,
        collimatorFocus,
        levelX,
        levelY,
      }),
    [lampOn, eyepieceFocus, telescopeFocus, collimatorFocus, levelX, levelY]
  );

  const isCurrentChecked = checkedResult !== null && checkedResult.challengeId === challenge.id;

  const checkAllowed = alignment.readyToMeasure;
  const checkDisabledReason = !alignment.lampOn
    ? 'Switch the spectral lamp ON first.'
    : !alignment.opticalAligned
    ? 'Adjust eyepiece, telescope, and collimator focus until sharpness reaches green.'
    : !alignment.tableLevelled
    ? 'Level the prism table until the spirit bubble sits inside the center circle.'
    : null;

  const recordValidation = useMemo(
    () =>
      validateSpectrometerRecord({
        alignment,
        challenge,
        checked: isCurrentChecked,
        existingReadings: readings,
      }),
    [alignment, challenge, isCurrentChecked, readings]
  );

  const summary = useMemo(() => computeSpectrometerSummary(readings), [readings]);
  const unlocked = summary.unlocked;

  const handleCheckAnswer = () => {
    if (!checkAllowed) {
      setStatusMessage(checkDisabledReason ?? 'Complete optical alignment and table levelling first.');
      return;
    }
    const deg = Number(studentDegStr);
    const min = Number(studentMinStr);
    if (studentDegStr.trim() === '' || studentMinStr.trim() === '') {
      setStatusMessage('Enter both Degrees and Minutes read from the vernier scale before checking.');
      return;
    }
    const res = checkVernierInput(challenge, deg, min);
    if (!res.validInput) {
      setStatusMessage(res.reason ?? 'Invalid degree/minute values.');
      return;
    }
    setCheckedResult({
      challengeId: challenge.id,
      studentDeg: Math.floor(deg),
      studentMin: Math.round(min),
      studentAngleDeg: res.studentAngleDeg,
      errorArcmin: res.errorArcmin,
      withinTolerance: res.withinTolerance,
    });
    setStatusMessage(
      res.withinTolerance
        ? `Verified! True angle is ${formatDegMin(challenge.trueDeg, challenge.trueMin)} (error ${res.errorArcmin >= 0 ? '+' : ''}${res.errorArcmin}'). Click Record Verified Reading.`
        : `Checked: True angle is ${formatDegMin(challenge.trueDeg, challenge.trueMin)} (difference ${res.errorArcmin >= 0 ? '+' : ''}${res.errorArcmin}'). You may record or refine your reading.`
    );
  };

  const handleRecordReading = () => {
    if (!recordValidation.allowed || !checkedResult) {
      setStatusMessage(recordValidation.reason ?? 'Check your angle reading first.');
      return;
    }
    const nextId = getNextReadingSeq(readings.map((r) => ({ index: r.id })));
    const entry: SpectrometerAngleReading = {
      id: nextId,
      challengeId: challenge.id,
      challengeLabel: challenge.label,
      studentDeg: checkedResult.studentDeg,
      studentMin: checkedResult.studentMin,
      studentAngleDeg: checkedResult.studentAngleDeg,
      trueDeg: challenge.trueDeg,
      trueMin: challenge.trueMin,
      trueAngleDeg: challenge.trueAngleDeg,
      errorArcmin: checkedResult.errorArcmin,
      withinTolerance: checkedResult.withinTolerance,
    };
    setReadings((prev) => [...prev, entry]);
    setStatusMessage(
      `Recorded ${challenge.label}: Measured ${formatDegMin(entry.studentDeg, entry.studentMin)} vs True ${formatDegMin(entry.trueDeg, entry.trueMin)} (error ${entry.errorArcmin}').`
    );
  };

  const handleResetBench = () => {
    setLampOn(false);
    setEyepieceFocus(DEFAULT_SETTINGS.eyepieceFocus);
    setTelescopeFocus(DEFAULT_SETTINGS.telescopeFocus);
    setCollimatorFocus(DEFAULT_SETTINGS.collimatorFocus);
    setLevelX(DEFAULT_SETTINGS.levelX);
    setLevelY(DEFAULT_SETTINGS.levelY);
    setChallengeIndex(0);
    setCheckedResult(null);
    setStudentDegStr('');
    setStudentMinStr('');
    setStatusMessage('Spectrometer bench reset (lamp OFF, optical focus and table tilt restored to unaligned state).');
  };

  const calculationSteps = useMemo(() => {
    if (!unlocked || summary.meanAbsErrorArcmin === null) return [];
    const first = readings[0];
    return [
      {
        title: 'Step 1 — Vernier Constant (Least Count) of Spectrometer',
        expression: '1 MSD = 30\' (0.5°), 30 VSD = 29 MSD ⇒ VC = 1 MSD − 1 VSD = 30\' / 30',
        result: `VC = ${SPECTROMETER_VC_ARCMIN}' (0.0167°)`,
      },
      {
        title: 'Step 2 — Sample Angle Formula (Reading #1)',
        expression: `Angle = MSR + (VSR × VC) = ${formatDegMin(first.studentDeg, first.studentMin)} vs True ${formatDegMin(first.trueDeg, first.trueMin)}`,
        result: `Error = ${first.errorArcmin >= 0 ? '+' : ''}${first.errorArcmin}'`,
      },
      {
        title: 'Step 3 — Mean Absolute Reading Error Across Practice Angles',
        expression: `Mean |Δθ| = Σ|θ_measured − θ_true| / ${readings.length}`,
        result: `${summary.meanAbsErrorArcmin.toFixed(2)}' (Max = ${summary.maxErrorArcmin?.toFixed(1)}')`,
      },
      {
        title: 'Step 4 — Vernier Reading Accuracy & Mean Percentage Error',
        expression: `${readings.filter((r) => r.withinTolerance).length} / ${readings.length} readings within ±2'`,
        result: `${summary.accuracyPct?.toFixed(1)}% accuracy (Mean % error = ${summary.percentErrorAngle?.toFixed(3)}%)`,
      },
    ];
  }, [readings, summary, unlocked]);

  const calculationSummary = useMemo(() => {
    if (!unlocked || summary.meanAbsErrorArcmin === null) return [];
    return [
      `Spectrometer Vernier Constant (VC) = 1 arcminute (1/60° = 0.0167°)`,
      `Distinct Verified Practice Angles: ${summary.distinctAngleCount}`,
      `Mean Absolute Reading Error: ${summary.meanAbsErrorArcmin.toFixed(2)}' · Accuracy (within ±2'): ${summary.accuracyPct?.toFixed(1)}%`,
    ];
  }, [summary, unlocked]);

  const reportGraph = useMemo(() => {
    const vals = readings.flatMap((r) => [r.trueAngleDeg, r.studentAngleDeg]);
    const axis = buildAlignedAxis(0, Math.max(240, ...vals), 5, { clampMinZero: true });
    const series: PrintGraphSeries[] = [];
    if (unlocked) {
      series.push({
        name: 'Ideal y = x Calibration',
        kind: 'line',
        points: [
          { x: axis.min, y: axis.min },
          { x: axis.max, y: axis.max },
        ],
        color: '#059669',
      });
    }
    if (readings.length > 0) {
      series.push({
        name: 'Verified Vernier Readings',
        kind: 'scatter',
        points: readings.map((r) => ({ x: r.trueAngleDeg, y: r.studentAngleDeg })),
        color: '#2563eb',
      });
    }
    return {
      title: 'Spectrometer Vernier Calibration: Measured Angle vs True Angle',
      xLabel: 'True Spectrometer Angle (°)',
      yLabel: 'Measured Vernier Reading (°)',
      xDomain: [axis.min, axis.max] as [number, number],
      yDomain: [axis.min, axis.max] as [number, number],
      emptyNote: `Verify at least ${MIN_SPECTROMETER_ANGLES} distinct vernier practice angles to plot the calibration check.`,
      series,
    };
  }, [readings, unlocked]);

  const reportRows = useMemo(
    () =>
      readings.map((r, idx) => [
        idx + 1,
        r.challengeLabel,
        formatDegMin(r.studentDeg, r.studentMin),
        formatDegMin(r.trueDeg, r.trueMin),
        `${r.errorArcmin >= 0 ? '+' : ''}${r.errorArcmin}'`,
        r.withinTolerance ? 'Pass' : 'Review',
      ]),
    [readings]
  );

  const reportResultItems = useMemo(
    () => [
      {
        label: 'Vernier Constant (VC)',
        value: unlocked ? "1' (0.0167°)" : 'Locked (need >= 3 angles)',
      },
      {
        label: 'Mean Absolute Reading Error',
        value:
          unlocked && summary.meanAbsErrorArcmin !== null
            ? `${summary.meanAbsErrorArcmin.toFixed(2)}'`
            : 'Locked',
      },
      {
        label: 'Accuracy (within ±2′)',
        value:
          unlocked && summary.accuracyPct !== null
            ? `${summary.accuracyPct.toFixed(1)}%`
            : 'Locked',
      },
    ],
    [summary, unlocked]
  );

  return (
    <ExperimentShell
      experimentId={EXPERIMENT_ID}
      title={SPECTROMETER_SETUP_TEXTS.title}
      subtitle={SPECTROMETER_SETUP_TEXTS.subtitle}
      onBackHome={onBackHome}
      onOpenReport={() => setShowReport(true)}
      footerFormula={SPECTROMETER_SETUP_REPORT.formula}
      topSlot={
        <div
          className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300"
          data-testid="spec-objective"
        >
          <span className="font-semibold text-amber-400">Objective: </span>
          {SPECTROMETER_SETUP_REPORT.objective}
        </div>
      }
      mobileStickyBar={
        <MobileStickyBar>
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className={lampOn ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {lampOn ? 'LAMP ON' : 'LAMP OFF'}
              </span>
              <span className={alignment.opticalAligned ? 'text-emerald-300' : 'text-amber-300'}>
                Focus {alignment.focusSharpnessPct}%
              </span>
              <span className={alignment.tableLevelled ? 'text-emerald-300' : 'text-amber-300'}>
                {alignment.tableLevelled ? 'Level ✓' : 'Tilted'}
              </span>
              <span className="text-slate-400">
                {summary.distinctAngleCount}/{MIN_SPECTROMETER_ANGLES}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="spec-mobile-lamp"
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
                aria-disabled={!recordValidation.allowed}
                data-testid="spec-mobile-add-reading"
                className={`flex-1 min-h-[44px] px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                  recordValidation.allowed
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                }`}
              >
                <Plus className="w-4 h-4" />
                {recordValidation.allowed
                  ? 'Record Verified Angle'
                  : !lampOn
                  ? 'Switch Lamp ON First'
                  : !alignment.readyToMeasure
                  ? 'Focus & Level First'
                  : 'Check Angle First'}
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
          title={SPECTROMETER_SETUP_TEXTS.title}
          subtitle={SPECTROMETER_SETUP_TEXTS.subtitle}
          tableHeading={SPECTROMETER_SETUP_TEXTS.tableHeading}
          content={SPECTROMETER_SETUP_REPORT}
          columns={['Obs #', 'Target', 'Measured', 'True Angle', 'Error', 'Status']}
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
            Labelled Optical Spectrometer (Collimator, Prism Table, Telescope &amp; Vernier Scale)
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-0.5">
            Main Scale: 0.5° (30&apos;) divisions · Vernier Scale: 30 divisions = 29 MSD · Vernier Constant = 1&apos;
          </p>
        </div>
        <SpectrometerSetupSvg alignment={alignment} challenge={challenge} />
      </section>

      {/* Section 2: Interactive Simulation */}
      <section id="simulation" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              Interactive Spectrometer Alignment &amp; Vernier Reading Trainer
            </h2>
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
          {/* Left: Lamp, Focus & Prism Table Levelling */}
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-4 space-y-4">
            {/* 1. Spectral Lamp Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <p className="text-xs font-mono text-slate-400">1. SPECTRAL LAMP POWER</p>
                <p className="text-sm font-semibold text-white">
                  {lampOn ? 'Lamp ON — Collimator Slit Illuminated' : 'Lamp OFF — Starts Unpowered'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                data-testid="spec-lamp-toggle"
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

            {/* 2. Optical Focusing */}
            <div className="space-y-2.5 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">2. OPTICAL FOCUSING (SCHUSTER&apos;S ALIGNMENT)</span>
                <span
                  data-testid="spec-focus-status"
                  className={`text-xs font-mono font-bold ${
                    alignment.opticalAligned ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {alignment.opticalAligned ? 'Sharp Focus ✓' : `Sharpness ${alignment.focusSharpnessPct}%`}
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <label htmlFor="spec-eyepiece">Eyepiece Focus (Crosswire sharp at {FOCUS_TARGETS.eyepiece})</label>
                  <span>{eyepieceFocus}</span>
                </div>
                <input
                  id="spec-eyepiece"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={eyepieceFocus}
                  onChange={(e) => setEyepieceFocus(Number(e.target.value))}
                  data-testid="spec-eyepiece-slider"
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <label htmlFor="spec-telescope">Telescope Focus (Parallel rays at {FOCUS_TARGETS.telescope})</label>
                  <span>{telescopeFocus}</span>
                </div>
                <input
                  id="spec-telescope"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={telescopeFocus}
                  onChange={(e) => setTelescopeFocus(Number(e.target.value))}
                  data-testid="spec-telescope-slider"
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-slate-300">
                  <label htmlFor="spec-collimator">Collimator Focus (Slit image sharp at {FOCUS_TARGETS.collimator})</label>
                  <span>{collimatorFocus}</span>
                </div>
                <input
                  id="spec-collimator"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={collimatorFocus}
                  onChange={(e) => setCollimatorFocus(Number(e.target.value))}
                  data-testid="spec-collimator-slider"
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>

            {/* 3. Prism Table Levelling */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">3. PRISM TABLE LEVELLING SCREWS (CENTER BUBBLE AT 0, 0)</span>
                <span
                  data-testid="spec-level-status"
                  className={`text-xs font-mono font-bold ${
                    alignment.tableLevelled ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {alignment.tableLevelled ? 'Levelled ✓' : `Offset (${levelX}, ${levelY})`}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono text-slate-300">
                    <label htmlFor="spec-level-x">Screw X (Left–Right)</label>
                    <span>{levelX}</span>
                  </div>
                  <input
                    id="spec-level-x"
                    type="range"
                    min={-10}
                    max={10}
                    step={1}
                    value={levelX}
                    onChange={(e) => setLevelX(Number(e.target.value))}
                    data-testid="spec-level-x-slider"
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono text-slate-300">
                    <label htmlFor="spec-level-y">Screw Y (Front–Back)</label>
                    <span>{levelY}</span>
                  </div>
                  <input
                    id="spec-level-y"
                    type="range"
                    min={-10}
                    max={10}
                    step={1}
                    value={levelY}
                    onChange={(e) => setLevelY(Number(e.target.value))}
                    data-testid="spec-level-y-slider"
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Practice Angle Verification (Hidden Until Checked!) */}
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#111827] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-mono text-slate-400">
                  4. PRACTICE VERNIER READING (ANSWER HIDDEN UNTIL CHECKED)
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {SPECTROMETER_CHALLENGES.map((ch, idx) => {
                    const recorded = readings.some((r) => r.challengeId === ch.id);
                    const active = idx === challengeIndex;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setChallengeIndex(idx)}
                        data-testid={`spec-challenge-${idx + 1}`}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-mono border transition-colors ${
                          active
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                            : recorded
                            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        Angle #{idx + 1} {recorded ? '✓' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hidden / Revealed Answer Box */}
              <div
                data-testid="spec-answer-panel"
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">True Angle ({challenge.label})</span>
                  <span className="text-amber-300 font-semibold">
                    {isCurrentChecked ? 'Revealed After Check' : 'Hidden Until Checked'}
                  </span>
                </div>
                {isCurrentChecked ? (
                  <div className="flex items-center justify-between pt-1">
                    <span
                      data-testid="spec-revealed-angle"
                      className="text-lg font-mono font-bold text-emerald-300"
                    >
                      {formatDegMin(challenge.trueDeg, challenge.trueMin)}
                    </span>
                    <span className="text-xs font-mono text-slate-300">
                      MSR = {challenge.msrDeg.toFixed(1)}° · VSR = {challenge.vsrDiv} · Error ={' '}
                      {checkedResult.errorArcmin >= 0 ? '+' : ''}
                      {checkedResult.errorArcmin}&apos;
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 pt-1">
                    Read the Main Scale value left of the yellow 0 arrow and add the green coinciding Vernier mark (× 1&apos;), then click Check Angle Reading.
                  </p>
                )}
              </div>

              {/* Student Entry Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="spec-deg-input" className="text-xs font-mono text-slate-300">
                    Your Reading: Degrees (°)
                  </label>
                  <input
                    id="spec-deg-input"
                    type="number"
                    min={0}
                    max={359}
                    placeholder="0–359"
                    value={studentDegStr}
                    onChange={(e) => setStudentDegStr(e.target.value)}
                    data-testid="spec-deg-input"
                    className="w-full min-h-[42px] px-3 rounded-lg bg-slate-950 border border-slate-700 text-sm font-mono text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="spec-min-input" className="text-xs font-mono text-slate-300">
                    Your Reading: Minutes (&apos;, 0–59)
                  </label>
                  <input
                    id="spec-min-input"
                    type="number"
                    min={0}
                    max={59}
                    placeholder="0–59"
                    value={studentMinStr}
                    onChange={(e) => setStudentMinStr(e.target.value)}
                    data-testid="spec-min-input"
                    className="w-full min-h-[42px] px-3 rounded-lg bg-slate-950 border border-slate-700 text-sm font-mono text-white focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  aria-disabled={!checkAllowed}
                  data-testid="spec-check-angle"
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    checkAllowed
                      ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  Check Angle Reading
                </button>
                <button
                  type="button"
                  onClick={handleRecordReading}
                  aria-disabled={!recordValidation.allowed}
                  data-testid="spec-add-reading"
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    recordValidation.allowed
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      : 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Record ({summary.distinctAngleCount}/{MIN_SPECTROMETER_ANGLES})
                </button>
              </div>

              {!recordValidation.allowed &&
                recordValidation.reason &&
                !/duplicate|already recorded/i.test(recordValidation.reason) && (
                  <p
                    data-testid="spec-disabled-reason"
                    className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    {recordValidation.reason}
                  </p>
                )}

              {statusMessage && (
                <p
                  data-testid="spec-status-message"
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
            <h2 className="text-lg font-bold text-white">Verified Vernier Angle Readings</h2>
            <span className="text-xs font-mono text-slate-400">
              ({summary.distinctAngleCount}/{MIN_SPECTROMETER_ANGLES} distinct practice angles)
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
                <th className="py-2.5 px-3">Practice Target</th>
                <th className="py-2.5 px-3">Your Reading</th>
                <th className="py-2.5 px-3">True Angle</th>
                <th className="py-2.5 px-3">Error (&apos;)</th>
                <th className="py-2.5 px-3">Accuracy</th>
                <th className="py-2.5 px-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody data-testid="spec-readings-tbody" className="divide-y divide-slate-800/80">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 px-4 text-center text-slate-500">
                    No angle readings recorded yet. Align focus, level the table, check at least {MIN_SPECTROMETER_ANGLES} practice angles, and record them.
                  </td>
                </tr>
              ) : (
                readings.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-900/40 text-slate-200">
                    <td className="py-2 px-3 text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-3 text-sky-300 font-semibold">{r.challengeLabel}</td>
                    <td className="py-2 px-3">{formatDegMin(r.studentDeg, r.studentMin)}</td>
                    <td className="py-2 px-3 text-emerald-300">{formatDegMin(r.trueDeg, r.trueMin)}</td>
                    <td className="py-2 px-3 text-amber-300">
                      {r.errorArcmin >= 0 ? '+' : ''}
                      {r.errorArcmin}&apos;
                    </td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          r.withinTolerance
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40'
                            : 'bg-amber-950/70 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        {r.withinTolerance ? 'Within ±2\'' : 'Review'}
                      </span>
                    </td>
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
      <SpectrometerSetupGraphSection readings={readings} summary={summary} />

      {/* Section 5: Step-by-Step Calculation */}
      <CalculationSection
        formula="Vernier Constant VC = 1 MSD / 30 = 30' / 30 = 1'  |  Total Angle = MSR + (VSR × VC)"
        steps={calculationSteps}
        summaryLines={calculationSummary}
        emptyText={`Align the spectrometer, level the prism table, and record at least ${MIN_SPECTROMETER_ANGLES} distinct verified vernier angles to unlock step-by-step calculations.`}
      />

      {/* Section 6: Result & Percentage Error */}
      <ResultSection
        readingsCount={summary.distinctAngleCount}
        minReadings={MIN_SPECTROMETER_ANGLES}
        locked={!unlocked}
        requirementLabel="distinct verified vernier practice angles"
        items={[
          {
            label: 'Vernier Constant (Least Count)',
            value: unlocked ? "1' (0.0167°)" : '—',
            subValue: unlocked ? '30 Vernier divisions = 29 Main Scale divisions (0.5° each)' : undefined,
            tone: 'emerald',
            testId: 'spec-result-vc',
          },
          {
            label: 'Mean Absolute Reading Error',
            value:
              unlocked && summary.meanAbsErrorArcmin !== null
                ? `${summary.meanAbsErrorArcmin.toFixed(2)}'`
                : '—',
            subValue:
              unlocked && summary.percentErrorAngle !== null
                ? `Mean % error = ${summary.percentErrorAngle.toFixed(3)}% · Max = ${summary.maxErrorArcmin?.toFixed(1)}'`
                : undefined,
            tone: 'amber',
            testId: 'spec-result-error',
          },
          {
            label: 'Vernier Reading Accuracy',
            value:
              unlocked && summary.accuracyPct !== null
                ? `${summary.accuracyPct.toFixed(1)}%`
                : '—',
            subValue: unlocked ? `Across ${summary.distinctAngleCount} distinct practice angles` : undefined,
            tone: 'slate',
            testId: 'spec-result-accuracy',
          },
        ]}
        discussion={
          unlocked && summary.meanAbsErrorArcmin !== null ? (
            <p>
              <strong>Result Summary:</strong> The optical spectrometer was aligned for parallel rays and the prism table was levelled via the spirit bubble. Across {summary.distinctAngleCount} distinct practice angles (each kept hidden until checked), the mean absolute vernier reading error was{' '}
              <strong>{summary.meanAbsErrorArcmin.toFixed(2)}&apos;</strong> with{' '}
              <strong>{summary.accuracyPct?.toFixed(1)}%</strong> of readings within ±2&apos;.
            </p>
          ) : undefined
        }
      />

      {/* Section 7: Precautions */}
      <PrecautionsSection items={SPECTROMETER_SETUP_REPORT.precautions} />

      {/* Section 8: 8 Viva Questions */}
      <GenericVivaSection
        heading={SPECTROMETER_SETUP_TEXTS.vivaHeading}
        questions={SPECTROMETER_SETUP_VIVA}
      />
    </ExperimentShell>
  );
};
