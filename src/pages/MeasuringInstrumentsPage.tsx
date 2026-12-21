import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { STANDING_TEXTS } from '../data/experimentsContent';
import {
  MEASURING_REPORT,
  MEASURING_TABS,
  MEASURING_VIVA,
} from '../data/measuringInstrumentsContent';
import {
  AVO_CIRCUITS,
  AVO_RANGES,
  AvoCircuitId,
  AvoMode,
  CALIPERS_OBJECTS,
  CalipersObjectId,
  InstrumentTabId,
  MeasuringPracticeReading,
  PracticeCheckResult,
  SCREW_OBJECTS,
  SPHEROMETER_SURFACES,
  ScrewObjectId,
  SpherometerSurfaceId,
  ZeroErrorMode,
  calculateSagittaCm,
  calipersObservedForObject,
  checkPracticeAnswer,
  computeAvoReading,
  computeCalipersReading,
  computeMeasuringSummary,
  computeScrewGaugeReading,
  computeSpherometerReading,
  generateCalipersPractice,
  generateScrewPractice,
  generateSpherometerPractice,
  roundTo,
  screwObservedForObject,
} from '../utils/measuringInstruments';
import { ExperimentShell } from '../components/ExperimentShell';
import { MobileStickyBar } from '../components/MobileStickyBar';
import { SlideCalipersSim } from '../components/instruments/SlideCalipersSim';
import { ScrewGaugeSim } from '../components/instruments/ScrewGaugeSim';
import { SpherometerSim } from '../components/instruments/SpherometerSim';
import { AvoMeterSim } from '../components/instruments/AvoMeterSim';
import { CalculationSection, CalculationStep } from '../components/CalculationSection';
import { ResultSection } from '../components/ResultSection';
import { PrecautionsSection } from '../components/PrecautionsSection';
import { GenericVivaSection } from '../components/GenericVivaSection';
import { GenericLabReportModal } from '../components/GenericLabReportModal';

interface MeasuringInstrumentsPageProps {
  onBackHome: () => void;
}

const TAB_ORDER: InstrumentTabId[] = [
  'slide-calipers',
  'screw-gauge',
  'spherometer',
  'avo-meter',
];

const ZERO_ERROR_OPTIONS: { id: ZeroErrorMode; label: string }[] = [
  { id: 'none', label: 'No Error (0)' },
  { id: 'positive', label: 'Positive (+)' },
  { id: 'negative', label: 'Negative (−)' },
];

export const MeasuringInstrumentsPage: React.FC<MeasuringInstrumentsPageProps> = ({
  onBackHome,
}) => {
  const [activeTab, setActiveTab] = useState<InstrumentTabId>('slide-calipers');
  const [reportOpen, setReportOpen] = useState(false);
  const [readings, setReadings] = useState<MeasuringPracticeReading[]>([]);
  const nextSeqRef = useRef(1);

  // Tab 1: Slide Calipers state
  const [calObjId, setCalObjId] = useState<CalipersObjectId>('coin');
  const [calZeroErr, setCalZeroErr] = useState<ZeroErrorMode>('none');
  const [calJawCm, setCalJawCm] = useState<number>(2.46);
  const [calPractice, setCalPractice] = useState(false);
  const [calPracticeTarget, setCalPracticeTarget] = useState<{
    trueSizeCm: number;
    objectLabel: string;
  }>(() => ({ trueSizeCm: 2.74, objectLabel: 'Coin (মুদ্রা)' }));
  const [calAnswer, setCalAnswer] = useState('');
  const [calCheck, setCalCheck] = useState<PracticeCheckResult | null>(null);

  // Tab 2: Screw Gauge state
  const [sgObjId, setSgObjId] = useState<ScrewObjectId>('copper-wire');
  const [sgZeroErr, setSgZeroErr] = useState<ZeroErrorMode>('none');
  const [sgPosMm, setSgPosMm] = useState<number>(1.28);
  const [sgPractice, setSgPractice] = useState(false);
  const [sgPracticeTarget, setSgPracticeTarget] = useState<{
    trueThicknessMm: number;
    objectLabel: string;
  }>(() => ({ trueThicknessMm: 1.63, objectLabel: 'Copper Wire (তামার তার)' }));
  const [sgAnswer, setSgAnswer] = useState('');
  const [sgCheck, setSgCheck] = useState<PracticeCheckResult | null>(null);

  // Tab 3: Spherometer state
  const [spSurfaceId, setSpSurfaceId] = useState<SpherometerSurfaceId>('convex-lens');
  const [spLegD, setSpLegD] = useState<number>(4.0);
  const [spHMm, setSpHMm] = useState<number>(() =>
    roundTo(calculateSagittaCm(20.0, 4.0) * 10, 2)
  );
  const [spPractice, setSpPractice] = useState(false);
  const [spPracticeTarget, setSpPracticeTarget] = useState<{
    legSideDCm: number;
    hMm: number;
    trueRadiusCm: number;
    objectLabel: string;
  }>(() => ({
    legSideDCm: 4.0,
    hMm: 1.34,
    trueRadiusCm: 19.97,
    objectLabel: 'Curved Surface (d=4.0 cm, h=1.34 mm)',
  }));
  const [spAnswer, setSpAnswer] = useState('');
  const [spCheck, setSpCheck] = useState<PracticeCheckResult | null>(null);

  // Tab 4: AVO Meter state
  const [avoMode, setAvoMode] = useState<AvoMode>('DCV');
  const [avoRangeId, setAvoRangeId] = useState<string>('10V');
  const [avoCircuitId, setAvoCircuitId] = useState<AvoCircuitId>('battery-dc');
  const [avoLiveOhm, setAvoLiveOhm] = useState<boolean>(false);
  const [avoZeroAdj, setAvoZeroAdj] = useState<boolean>(true);

  const tabMeta = MEASURING_TABS[activeTab];

  // Derived active physics readings
  const activeCalObj =
    CALIPERS_OBJECTS.find((o) => o.id === calObjId) ?? CALIPERS_OBJECTS[0];
  const calTrueSize = calPractice
    ? calPracticeTarget.trueSizeCm
    : activeCalObj.trueSizeCm;
  const calReading = useMemo(
    () => computeCalipersReading(calJawCm, calZeroErr),
    [calJawCm, calZeroErr]
  );

  const activeSgObj =
    SCREW_OBJECTS.find((o) => o.id === sgObjId) ?? SCREW_OBJECTS[0];
  const sgTrueThickness = sgPractice
    ? sgPracticeTarget.trueThicknessMm
    : activeSgObj.trueThicknessMm;
  const sgReading = useMemo(
    () => computeScrewGaugeReading(sgPosMm, sgZeroErr),
    [sgPosMm, sgZeroErr]
  );

  const activeSpD = spPractice ? spPracticeTarget.legSideDCm : spLegD;
  const activeSpHMm = spPractice ? spPracticeTarget.hMm : spHMm;
  const spReading = useMemo(
    () => computeSpherometerReading(activeSpD, activeSpHMm),
    [activeSpD, activeSpHMm]
  );

  const avoRangeList = AVO_RANGES[avoMode];
  const activeAvoRange =
    avoRangeList.find((r) => r.id === avoRangeId) ?? avoRangeList[0];
  const activeAvoCircuit =
    AVO_CIRCUITS.find((c) => c.id === avoCircuitId) ?? AVO_CIRCUITS[0];
  const avoReading = useMemo(
    () => computeAvoReading(avoMode, activeAvoRange.id, avoCircuitId, avoLiveOhm, avoZeroAdj),
    [avoMode, activeAvoRange.id, avoCircuitId, avoLiveOhm, avoZeroAdj]
  );

  const summary = useMemo(() => computeMeasuringSummary(readings), [readings]);

  // Handlers
  const selectCalipersObject = (objId: CalipersObjectId) => {
    const obj = CALIPERS_OBJECTS.find((o) => o.id === objId);
    if (!obj) return;
    setCalPractice(false);
    setCalObjId(objId);
    setCalJawCm(calipersObservedForObject(obj.trueSizeCm, calZeroErr));
    setCalCheck(null);
  };

  const changeCalipersZeroError = (mode: ZeroErrorMode) => {
    setCalZeroErr(mode);
    setCalJawCm(calipersObservedForObject(calTrueSize, mode));
    setCalCheck(null);
  };

  const startCalipersPractice = () => {
    const target = generateCalipersPractice();
    setCalPractice(true);
    setCalPracticeTarget(target);
    setCalJawCm(calipersObservedForObject(target.trueSizeCm, calZeroErr));
    setCalAnswer('');
    setCalCheck(null);
  };

  const checkCalipersPractice = () => {
    const res = checkPracticeAnswer(
      calAnswer,
      calPracticeTarget.trueSizeCm,
      0.01,
      'cm',
      'মনে রাখো: সঠিক মান = MSR + (0.01 × VSR) − Zero Error।'
    );
    setCalCheck(res);
  };

  const selectScrewObject = (objId: ScrewObjectId) => {
    const obj = SCREW_OBJECTS.find((o) => o.id === objId);
    if (!obj) return;
    setSgPractice(false);
    setSgObjId(objId);
    setSgPosMm(screwObservedForObject(obj.trueThicknessMm, sgZeroErr));
    setSgCheck(null);
  };

  const changeScrewZeroError = (mode: ZeroErrorMode) => {
    setSgZeroErr(mode);
    setSgPosMm(screwObservedForObject(sgTrueThickness, mode));
    setSgCheck(null);
  };

  const startScrewPractice = () => {
    const target = generateScrewPractice();
    setSgPractice(true);
    setSgPracticeTarget(target);
    setSgPosMm(screwObservedForObject(target.trueThicknessMm, sgZeroErr));
    setSgAnswer('');
    setSgCheck(null);
  };

  const checkScrewPractice = () => {
    const res = checkPracticeAnswer(
      sgAnswer,
      sgPracticeTarget.trueThicknessMm,
      0.01,
      'mm',
      'মনে রাখো: সঠিক মান = Sleeve + (0.01 × Thimble) − Zero Error।'
    );
    setSgCheck(res);
  };

  const selectSpherometerSurface = (surfaceId: SpherometerSurfaceId) => {
    const spec = SPHEROMETER_SURFACES.find((s) => s.id === surfaceId);
    if (!spec) return;
    setSpPractice(false);
    setSpSurfaceId(surfaceId);
    setSpHMm(spec.radiusCm ? roundTo(calculateSagittaCm(spec.radiusCm, spLegD) * 10, 2) : 0);
    setSpCheck(null);
  };

  const changeSpherometerD = (nextD: number) => {
    setSpLegD(nextD);
    if (!spPractice) {
      const spec = SPHEROMETER_SURFACES.find((s) => s.id === spSurfaceId);
      if (spec?.radiusCm) {
        setSpHMm(roundTo(calculateSagittaCm(spec.radiusCm, nextD) * 10, 2));
      }
    }
  };

  const startSpherometerPractice = () => {
    const target = generateSpherometerPractice();
    setSpPractice(true);
    setSpPracticeTarget(target);
    setSpAnswer('');
    setSpCheck(null);
  };

  const checkSpherometerPractice = () => {
    const res = checkPracticeAnswer(
      spAnswer,
      spPracticeTarget.trueRadiusCm,
      0.25,
      'cm',
      'মনে রাখো: h কে cm-এ রূপান্তর করে R = d²/(6h) + h/2 বসাও।'
    );
    setSpCheck(res);
  };

  const selectAvoMode = (mode: AvoMode) => {
    setAvoMode(mode);
    setAvoRangeId(AVO_RANGES[mode][Math.min(1, AVO_RANGES[mode].length - 1)].id);
    if (mode !== 'OHM') setAvoLiveOhm(false);
  };

  const pushReading = (row: Omit<MeasuringPracticeReading, 'id' | 'index'>) => {
    const idx = nextSeqRef.current++;
    setReadings((prev) => [...prev, { ...row, id: `mi-${idx}`, index: idx }]);
  };

  const handleAddCurrentReading = () => {
    if (activeTab === 'slide-calipers') {
      const val = calPractice && calCheck ? calCheck.enteredValue : calReading.correctedCm;
      const tru = calTrueSize;
      const absErr = roundTo(Math.abs(val - tru), 3);
      const pctErr = tru > 0 ? roundTo((absErr / tru) * 100, 2) : 0;
      pushReading({
        instrumentTab: 'slide-calipers',
        instrumentLabel: 'Slide Calipers',
        objectLabel: calPractice ? calPracticeTarget.objectLabel : activeCalObj.englishName,
        readingText: `${val.toFixed(2)} cm`,
        trueValueText: `${tru.toFixed(2)} cm`,
        readingValue: val,
        trueValue: tru,
        unit: 'cm',
        absError: absErr,
        pctError: pctErr,
        isCorrect: absErr <= 0.015,
      });
    } else if (activeTab === 'screw-gauge') {
      const val = sgPractice && sgCheck ? sgCheck.enteredValue : sgReading.correctedMm;
      const tru = sgTrueThickness;
      const absErr = roundTo(Math.abs(val - tru), 3);
      const pctErr = tru > 0 ? roundTo((absErr / tru) * 100, 2) : 0;
      pushReading({
        instrumentTab: 'screw-gauge',
        instrumentLabel: 'Screw Gauge',
        objectLabel: sgPractice ? sgPracticeTarget.objectLabel : activeSgObj.englishName,
        readingText: `${val.toFixed(2)} mm`,
        trueValueText: `${tru.toFixed(2)} mm`,
        readingValue: val,
        trueValue: tru,
        unit: 'mm',
        absError: absErr,
        pctError: pctErr,
        isCorrect: absErr <= 0.015,
      });
    } else if (activeTab === 'spherometer') {
      const spec = SPHEROMETER_SURFACES.find((s) => s.id === spSurfaceId);
      const tru = spPractice ? spPracticeTarget.trueRadiusCm : spec?.radiusCm ?? 0;
      const val =
        spPractice && spCheck ? spCheck.enteredValue : spReading.radiusCm ?? 0;
      if (tru <= 0) return;
      const absErr = roundTo(Math.abs(val - tru), 3);
      const pctErr = tru > 0 ? roundTo((absErr / tru) * 100, 2) : 0;
      pushReading({
        instrumentTab: 'spherometer',
        instrumentLabel: 'Spherometer',
        objectLabel: spPractice
          ? spPracticeTarget.objectLabel
          : spec?.englishName ?? 'Lens',
        readingText: `${val.toFixed(2)} cm`,
        trueValueText: `${tru.toFixed(2)} cm`,
        readingValue: val,
        trueValue: tru,
        unit: 'cm',
        absError: absErr,
        pctError: pctErr,
        isCorrect: absErr <= 0.25,
      });
    } else {
      if (avoReading.warning === 'wrong-mode' || avoReading.warning === 'live-ohm-danger' || avoReading.warning === 'overload') {
        return;
      }
      const val = avoReading.displayedText.includes(' ')
        ? Number(avoReading.displayedText.split(' ')[0])
        : activeAvoCircuit.trueValue;
      const tru = activeAvoCircuit.trueValue;
      const absErr = roundTo(Math.abs(val - tru), 3);
      const pctErr = tru > 0 ? roundTo((absErr / tru) * 100, 2) : 0;
      pushReading({
        instrumentTab: 'avo-meter',
        instrumentLabel: 'AVO Meter',
        objectLabel: `${activeAvoCircuit.englishName} (${avoMode} ${activeAvoRange.label})`,
        readingText: `${val} ${activeAvoCircuit.unit}`,
        trueValueText: `${tru} ${activeAvoCircuit.unit}`,
        readingValue: val,
        trueValue: tru,
        unit: activeAvoCircuit.unit,
        absError: absErr,
        pctError: pctErr,
        isCorrect: pctErr <= 2,
      });
    }
  };

  // Calculation section steps for the active instrument
  const calculationSteps = useMemo<CalculationStep[]>(() => {
    if (activeTab === 'slide-calipers') {
      return [
        {
          title: 'Vernier Constant (VC)',
          expression: 'VC = 1 MSD / N = 0.1 cm / 10',
          result: '0.01 cm',
        },
        {
          title: 'Total Reading (Slide Calipers)',
          expression: `Total = ${calReading.msrCm.toFixed(1)} + (0.01 × ${calReading.vsrDiv}) − (${calReading.zeroErrorCm.toFixed(2)})`,
          result: `${calReading.correctedCm.toFixed(2)} cm`,
        },
      ];
    }
    if (activeTab === 'screw-gauge') {
      return [
        {
          title: 'Least Count (LC)',
          expression: 'LC = Pitch / Divisions = 0.5 mm / 50',
          result: '0.01 mm',
        },
        {
          title: 'Total Reading (Screw Gauge)',
          expression: `Total = ${sgReading.sleeveReadingMm.toFixed(1)} + (0.01 × ${sgReading.thimbleDiv}) − (${sgReading.zeroErrorMm.toFixed(2)})`,
          result: `${sgReading.correctedMm.toFixed(2)} mm`,
        },
      ];
    }
    if (activeTab === 'spherometer') {
      return [
        {
          title: 'Least Count & Sagitta (h)',
          expression: `LC = 1.0/100 = 0.01 mm | h = ${spReading.mainScaleMm} + (0.01 × ${spReading.circularDiv}) = ${spReading.hMm.toFixed(2)} mm`,
          result: `${spReading.hCm.toFixed(4)} cm`,
        },
        {
          title: 'Radius of Curvature (R)',
          expression:
            spReading.radiusCm !== null
              ? `R = (${spReading.legSideDCm.toFixed(1)})² / (6 × ${spReading.hCm.toFixed(4)}) + ${spReading.hCm.toFixed(4)} / 2`
              : 'Flat surface (h = 0) ⇒ R = ∞',
          result: spReading.radiusCm !== null ? `${spReading.radiusCm.toFixed(2)} cm` : '∞',
        },
      ];
    }
    return [
      {
        title: `AVO Meter (${avoMode} · ${activeAvoRange.label})`,
        expression: `Circuit: ${activeAvoCircuit.englishName} | Connection: ${activeAvoCircuit.connectionType}`,
        result: avoReading.displayedText,
      },
    ];
  }, [activeTab, calReading, sgReading, spReading, avoMode, activeAvoRange.label, activeAvoCircuit, avoReading.displayedText]);

  const calculationSummary = useMemo(() => {
    if (readings.length === 0 || summary.averagePctError === null || summary.accuracyPct === null) {
      return [];
    }
    return [
      `Total readings: ${summary.count} (${summary.correctCount} correct)`,
      `Average Error (%) = ${summary.averagePctError.toFixed(2)}% | Accuracy = ${summary.accuracyPct.toFixed(1)}%`,
    ];
  }, [readings.length, summary]);

  const tabBar = (
    <div
      role="tablist"
      aria-label="Measuring Instruments"
      className="grid grid-cols-2 lg:grid-cols-4 gap-2"
    >
      {TAB_ORDER.map((id) => {
        const meta = MEASURING_TABS[id];
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            data-testid={`tab-${id}`}
            onClick={() => setActiveTab(id)}
            className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold text-center leading-snug transition-colors cursor-pointer ${
              isActive
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#111827] text-slate-300 border-slate-800 hover:border-slate-600'
            }`}
          >
            <span className="sm:hidden">{meta.shortLabel}</span>
            <span className="hidden sm:inline">{meta.label}</span>
          </button>
        );
      })}
    </div>
  );

  // Mobile sticky bar stays synced with active tab
  const stickyBar = (
    <MobileStickyBar>
      {activeTab === 'slide-calipers' && (
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono text-amber-300 font-semibold tabular-nums shrink-0">
            {calPractice ? `MSR:${calReading.msrCm.toFixed(1)} V:${calReading.vsrDiv}` : `${calReading.correctedCm.toFixed(2)} cm`}
          </span>
          <input
            type="range"
            min={0}
            max={5.8}
            step={0.01}
            value={calJawCm}
            aria-label="Vernier jaw position cm"
            onChange={(e) => setCalJawCm(parseFloat(e.target.value))}
            className="lab-slider flex-1 min-w-0 cursor-pointer"
          />
        </div>
      )}
      {activeTab === 'screw-gauge' && (
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono text-amber-300 font-semibold tabular-nums shrink-0">
            {sgPractice ? `S:${sgReading.sleeveReadingMm.toFixed(1)} T:${sgReading.thimbleDiv}` : `${sgReading.correctedMm.toFixed(2)} mm`}
          </span>
          <input
            type="range"
            min={0}
            max={4.8}
            step={0.01}
            value={sgPosMm}
            aria-label="Screw gauge thimble position mm"
            onChange={(e) => setSgPosMm(parseFloat(e.target.value))}
            className="lab-slider flex-1 min-w-0 cursor-pointer"
          />
        </div>
      )}
      {activeTab === 'spherometer' && (
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono text-amber-300 font-semibold tabular-nums shrink-0">
            h:{spReading.hMm.toFixed(2)}mm
          </span>
          <input
            type="range"
            min={0}
            max={4.5}
            step={0.01}
            value={activeSpHMm}
            aria-label="Spherometer height h mm"
            disabled={spPractice}
            onChange={(e) => setSpHMm(parseFloat(e.target.value))}
            className="lab-slider flex-1 min-w-0 cursor-pointer"
          />
        </div>
      )}
      {activeTab === 'avo-meter' && (
        <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <span className="text-sky-300 font-semibold">{avoMode} · {activeAvoRange.label}</span>
          <span className={avoReading.warning !== 'none' ? 'text-red-400 font-semibold' : 'text-emerald-400 font-semibold'}>
            {avoReading.displayedText}
          </span>
        </div>
      )}
      <button
        type="button"
        onClick={handleAddCurrentReading}
        data-testid="mobile-add-reading-btn"
        className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 active:bg-amber-400 cursor-pointer whitespace-nowrap"
      >
        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>রিডিং যোগ করুন</span>
      </button>
    </MobileStickyBar>
  );

  return (
    <ExperimentShell
      experimentId="measuring-instruments"
      title="Measuring Instruments: Slide Calipers, Screw Gauge, Spherometer, AVO Meter"
      subtitle="যন্ত্র পরিচিতি"
      printButtonLabel={STANDING_TEXTS.printReportButton}
      onBackHome={onBackHome}
      onOpenReport={() => setReportOpen(true)}
      footerFormula={tabMeta.formula}
      learningGuide={tabMeta.guide}
      topSlot={tabBar}
      mobileStickyBar={stickyBar}
      reportModal={
        <GenericLabReportModal
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          title="Measuring Instruments: Slide Calipers, Screw Gauge, Spherometer, AVO Meter"
          subtitle="যন্ত্র পরিচিতি"
          tableHeading="Observation Table — Measuring Instruments"
          content={MEASURING_REPORT}
          columns={['#', 'Instrument', 'Object', 'Reading', 'True Value', 'Error (%)']}
          rows={readings.map((r) => [
            String(r.index),
            r.instrumentLabel,
            r.objectLabel,
            r.readingText,
            r.trueValueText,
            `${r.pctError.toFixed(2)}%`,
          ])}
          calculationSteps={calculationSteps}
          calculationSummary={calculationSummary}
          resultItems={[
            { label: 'Total Readings', value: String(summary.count) },
            {
              label: 'Average Error (%)',
              value: summary.averagePctError !== null ? `${summary.averagePctError.toFixed(2)}%` : '—',
            },
            {
              label: 'Accuracy',
              value: summary.accuracyPct !== null ? `${summary.accuracyPct.toFixed(1)}%` : '—',
            },
          ]}
        />
      }
    >
      {/* Active Instrument Apparatus Simulation */}
      <section id="apparatus" className="scroll-mt-20 space-y-2.5 md:space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base md:text-lg font-semibold text-slate-100">
            {STANDING_TEXTS.apparatusHeading}
          </h2>
          <span className="text-xs font-mono text-amber-300">{tabMeta.label}</span>
        </div>

        {activeTab === 'slide-calipers' && (
          <SlideCalipersSim
            objectId={calObjId}
            practiceMode={calPractice}
            trueObjectSizeCm={calTrueSize}
            jawPositionCm={calJawCm}
            reading={calReading}
            zeroErrorMode={calZeroErr}
          />
        )}
        {activeTab === 'screw-gauge' && (
          <ScrewGaugeSim
            objectId={sgObjId}
            practiceMode={sgPractice}
            trueThicknessMm={sgTrueThickness}
            positionMm={sgPosMm}
            reading={sgReading}
            zeroErrorMode={sgZeroErr}
          />
        )}
        {activeTab === 'spherometer' && (
          <SpherometerSim
            surfaceId={spSurfaceId}
            practiceMode={spPractice}
            reading={spReading}
          />
        )}
        {activeTab === 'avo-meter' && (
          <AvoMeterSim
            mode={avoMode}
            rangeLabel={activeAvoRange.label}
            circuitId={avoCircuitId}
            reading={avoReading}
            zeroAdjusted={avoZeroAdj}
          />
        )}
      </section>

      {/* Controls & Practice Mode */}
      <section id="readings" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-3.5 md:p-6 space-y-4">
          {activeTab === 'slide-calipers' && (
            <>
              <div className="flex flex-wrap gap-2">
                {CALIPERS_OBJECTS.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => selectCalipersObject(obj.id)}
                    className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      !calPractice && calObjId === obj.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {obj.englishName} ({obj.banglaName})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[15px] md:text-sm">
                    <span className="text-slate-200 font-medium">Jaw Position (cm)</span>
                    <span className="font-mono text-amber-300 tabular-nums">{calJawCm.toFixed(2)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5.8}
                    step={0.01}
                    value={calJawCm}
                    onChange={(e) => setCalJawCm(parseFloat(e.target.value))}
                    className="lab-slider w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="text-[15px] md:text-sm text-slate-200 font-medium">Zero Error Demo</div>
                  <div className="grid grid-cols-3 gap-2">
                    {ZERO_ERROR_OPTIONS.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => changeCalipersZeroError(z.id)}
                        className={`min-h-[44px] md:min-h-0 px-2 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                          calZeroErr === z.id
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono tabular-nums pt-2 border-t border-slate-800">
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">MSR</div>
                  <div className="text-base font-semibold text-amber-300">{calReading.msrCm.toFixed(1)} cm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Vernier Div (VSR)</div>
                  <div className="text-base font-semibold text-red-400">{calReading.vsrDiv}</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Uncorrected</div>
                  <div className="text-base font-semibold text-slate-200">{calReading.totalReadingCm.toFixed(2)} cm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Corrected</div>
                  <div className="text-base font-semibold text-emerald-400">
                    {calPractice ? '?? cm' : `${calReading.correctedCm.toFixed(2)} cm`}
                  </div>
                </div>
              </div>

              <PracticeBar
                isPractice={calPractice}
                promptText={
                  calPractice
                    ? `বস্তু: ${calPracticeTarget.objectLabel} | Zero Error: ${calReading.zeroErrorCm >= 0 ? '+' : ''}${calReading.zeroErrorCm.toFixed(2)} cm — স্কেল দেখে সঠিক মান (cm) লেখো:`
                    : 'এলোমেলো বস্তুর সঠিক মান নিজে বের করে পরীক্ষা করতে Practice Mode চালু করো।'
                }
                answer={calAnswer}
                unit="cm"
                checkResult={calCheck}
                onStartPractice={startCalipersPractice}
                onAnswerChange={setCalAnswer}
                onCheck={checkCalipersPractice}
                onAddReading={handleAddCurrentReading}
              />
            </>
          )}

          {activeTab === 'screw-gauge' && (
            <>
              <div className="flex flex-wrap gap-2">
                {SCREW_OBJECTS.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => selectScrewObject(obj.id)}
                    className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      !sgPractice && sgObjId === obj.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {obj.englishName} ({obj.banglaName})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[15px] md:text-sm">
                    <span className="text-slate-200 font-medium">Thimble Position (mm)</span>
                    <span className="font-mono text-amber-300 tabular-nums">{sgPosMm.toFixed(2)} mm</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4.8}
                    step={0.01}
                    value={sgPosMm}
                    onChange={(e) => setSgPosMm(parseFloat(e.target.value))}
                    className="lab-slider w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="text-[15px] md:text-sm text-slate-200 font-medium">Zero Error Demo</div>
                  <div className="grid grid-cols-3 gap-2">
                    {ZERO_ERROR_OPTIONS.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => changeScrewZeroError(z.id)}
                        className={`min-h-[44px] md:min-h-0 px-2 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                          sgZeroErr === z.id
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono tabular-nums pt-2 border-t border-slate-800">
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Sleeve</div>
                  <div className="text-base font-semibold text-amber-300">{sgReading.sleeveReadingMm.toFixed(1)} mm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Thimble Div</div>
                  <div className="text-base font-semibold text-red-400">{sgReading.thimbleDiv}</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">LC (0.5/50)</div>
                  <div className="text-base font-semibold text-sky-300">0.01 mm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Corrected</div>
                  <div className="text-base font-semibold text-emerald-400">
                    {sgPractice ? '?? mm' : `${sgReading.correctedMm.toFixed(2)} mm`}
                  </div>
                </div>
              </div>

              <PracticeBar
                isPractice={sgPractice}
                promptText={
                  sgPractice
                    ? `বস্তু: ${sgPracticeTarget.objectLabel} | Zero Error: ${sgReading.zeroErrorMm >= 0 ? '+' : ''}${sgReading.zeroErrorMm.toFixed(2)} mm — সঠিক পুরুত্ব (mm) লেখো:`
                    : 'Practice Mode চালু করে এলোমেলো তার বা পাতের পুরুত্ব নিজে নির্ণয় করো।'
                }
                answer={sgAnswer}
                unit="mm"
                checkResult={sgCheck}
                onStartPractice={startScrewPractice}
                onAnswerChange={setSgAnswer}
                onCheck={checkScrewPractice}
                onAddReading={handleAddCurrentReading}
              />
            </>
          )}

          {activeTab === 'spherometer' && (
            <>
              <div className="flex flex-wrap gap-2">
                {SPHEROMETER_SURFACES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSpherometerSurface(s.id)}
                    className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      !spPractice && spSurfaceId === s.id
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {s.englishName} ({s.banglaName})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[15px] md:text-sm">
                    <span className="text-slate-200 font-medium">Leg Triangle Side d (cm)</span>
                    <span className="font-mono text-amber-300 tabular-nums">{activeSpD.toFixed(1)} cm</span>
                  </div>
                  <input
                    type="range"
                    min={3.0}
                    max={6.0}
                    step={0.1}
                    disabled={spPractice}
                    value={activeSpD}
                    onChange={(e) => changeSpherometerD(parseFloat(e.target.value))}
                    className="lab-slider w-full cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[15px] md:text-sm">
                    <span className="text-slate-200 font-medium">Sagitta Height h (mm)</span>
                    <span className="font-mono text-emerald-300 tabular-nums">{activeSpHMm.toFixed(2)} mm</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={4.5}
                    step={0.01}
                    disabled={spPractice}
                    value={activeSpHMm}
                    onChange={(e) => setSpHMm(parseFloat(e.target.value))}
                    className="lab-slider w-full cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono tabular-nums pt-2 border-t border-slate-800">
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Main Scale</div>
                  <div className="text-base font-semibold text-amber-300">{spReading.mainScaleMm} mm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Circular Div</div>
                  <div className="text-base font-semibold text-red-400">{spReading.circularDiv}</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">LC (1.0/100)</div>
                  <div className="text-base font-semibold text-sky-300">0.01 mm</div>
                </div>
                <div className="rounded-lg bg-[#0b1120] border border-slate-800 p-2.5">
                  <div className="text-[11px] text-slate-400">Radius R</div>
                  <div className="text-base font-semibold text-emerald-400">
                    {spPractice ? '?? cm' : spReading.radiusCm !== null ? `${spReading.radiusCm.toFixed(2)} cm` : '∞'}
                  </div>
                </div>
              </div>

              <PracticeBar
                isPractice={spPractice}
                promptText={
                  spPractice
                    ? `প্রদত্ত d = ${spPracticeTarget.legSideDCm.toFixed(1)} cm এবং h = ${spPracticeTarget.hMm.toFixed(2)} mm (${(spPracticeTarget.hMm / 10).toFixed(4)} cm) — সূত্র R = d²/(6h) + h/2 দিয়ে R (cm) বের করো:`
                    : 'Practice Mode চালু করে প্রদত্ত d ও h থেকে নিজে R হিসাব করো।'
                }
                answer={spAnswer}
                unit="cm"
                checkResult={spCheck}
                onStartPractice={startSpherometerPractice}
                onAnswerChange={setSpAnswer}
                onCheck={checkSpherometerPractice}
                onAddReading={handleAddCurrentReading}
              />
            </>
          )}

          {activeTab === 'avo-meter' && (
            <>
              <div className="space-y-2">
                <div className="text-[15px] md:text-sm text-slate-200 font-medium">Circuit to Measure</div>
                <div className="flex flex-wrap gap-2">
                  {AVO_CIRCUITS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setAvoCircuitId(c.id)}
                      className={`min-h-[44px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                        avoCircuitId === c.id
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      {c.englishName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-[15px] md:text-sm text-slate-200 font-medium">Selector Mode</div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['DCV', 'ACV', 'DCA', 'OHM'] as AvoMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => selectAvoMode(m)}
                        className={`min-h-[44px] md:min-h-0 px-2 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                          avoMode === m
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {m === 'OHM' ? 'Ω' : m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[15px] md:text-sm text-slate-200 font-medium">Range</div>
                  <div className="grid grid-cols-3 gap-2">
                    {avoRangeList.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setAvoRangeId(r.id)}
                        className={`min-h-[44px] md:min-h-0 px-2 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                          activeAvoRange.id === r.id
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border-slate-700 text-slate-300'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setAvoZeroAdj((p) => !p)}
                  className={`min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                    avoZeroAdj
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  }`}
                >
                  Zero Adjust: {avoZeroAdj ? 'ON (সঠিক শূন্য)' : 'OFF (ত্রুটি দেখাচ্ছে)'}
                </button>
                {avoMode === 'OHM' && (
                  <button
                    type="button"
                    onClick={() => setAvoLiveOhm((p) => !p)}
                    className={`min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      avoLiveOhm
                        ? 'bg-red-500/20 border-red-400 text-red-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300'
                    }`}
                  >
                    Live Circuit Test: {avoLiveOhm ? 'POWER ON (বিপদ!)' : 'POWER OFF (নিরাপদ)'}
                  </button>
                )}
              </div>

              {avoReading.warningBangla && (
                <div
                  role="alert"
                  className={`rounded-lg border p-3 text-sm flex items-start gap-2.5 ${
                    avoReading.warning === 'live-ohm-danger' || avoReading.warning === 'overload'
                      ? 'border-red-500/50 bg-red-500/10 text-red-200'
                      : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{avoReading.warningBangla}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleAddCurrentReading}
                disabled={
                  avoReading.warning === 'wrong-mode' ||
                  avoReading.warning === 'live-ohm-danger' ||
                  avoReading.warning === 'overload'
                }
                data-testid="mi-add-reading"
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>রিডিং যোগ করুন</span>
              </button>
            </>
          )}
        </div>
      </section>

      {/* Shared Practice Data Table */}
      <section id="data-table" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800 bg-[#111827] overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-4 md:px-5 py-3 md:py-4 border-b border-slate-800">
            <h2 className="text-base md:text-lg font-semibold text-slate-100">
              {STANDING_TEXTS.tableHeading}
            </h2>
            {readings.length > 0 && (
              <button
                type="button"
                onClick={() => setReadings([])}
                className="min-h-[36px] md:min-h-0 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-red-300 rounded-md border border-slate-700 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div className="overflow-x-auto md:overflow-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-[#0d1424] text-[11px] sm:text-xs font-mono text-slate-400">
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">#</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Instrument</th>
                  <th className="hidden sm:table-cell py-3 px-4">Object</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Reading</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">True</th>
                  <th className="py-2.5 px-2 sm:py-3 sm:px-4">Error %</th>
                  <th className="py-2.5 px-1.5 sm:py-3 sm:px-4 text-right">
                    <span className="sr-only sm:not-sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-xs sm:text-sm font-mono text-slate-500">
                      — রিডিং যোগ করুন —
                    </td>
                  </tr>
                ) : (
                  readings.map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-slate-800/70 last:border-b-0 text-xs sm:text-sm font-mono tabular-nums"
                    >
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-400">{r.index}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-slate-200">{r.instrumentLabel}</td>
                      <td className="hidden sm:table-cell py-3 px-4 text-slate-400">{r.objectLabel}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-amber-300">{r.readingText}</td>
                      <td className="py-2.5 px-2 sm:py-3 sm:px-4 text-sky-300">{r.trueValueText}</td>
                      <td className={`py-2.5 px-2 sm:py-3 sm:px-4 font-semibold ${r.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                        {r.pctError.toFixed(2)}%
                      </td>
                      <td className="py-2 px-1 sm:py-3 sm:px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setReadings((prev) => prev.filter((item) => item.id !== r.id))}
                          aria-label={`Delete reading #${r.index}`}
                          className="inline-flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Calculation */}
      <CalculationSection
        formula={tabMeta.formula}
        steps={calculationSteps}
        summaryLines={calculationSummary}
      />

      {/* Result */}
      <ResultSection
        items={[
          {
            label: 'Average Error (%)',
            value: summary.averagePctError !== null ? `${summary.averagePctError.toFixed(2)}%` : '—',
            tone: 'amber',
          },
          {
            label: 'Accuracy (%)',
            value: summary.accuracyPct !== null ? `${summary.accuracyPct.toFixed(1)}%` : '—',
            tone: 'emerald',
          },
          { label: 'Count', value: `${summary.count}`, tone: 'slate' },
        ]}
      />

      {/* Precautions for Active Instrument */}
      <PrecautionsSection items={tabMeta.precautions} />

      {/* 8 Viva Questions covering all 4 instruments */}
      <GenericVivaSection heading={STANDING_TEXTS.vivaHeading} questions={MEASURING_VIVA} />
    </ExperimentShell>
  );
};

interface PracticeBarProps {
  isPractice: boolean;
  promptText: string;
  answer: string;
  unit: string;
  checkResult: PracticeCheckResult | null;
  onStartPractice: () => void;
  onAnswerChange: (val: string) => void;
  onCheck: () => void;
  onAddReading: () => void;
}

const PracticeBar: React.FC<PracticeBarProps> = ({
  isPractice,
  promptText,
  answer,
  unit,
  checkResult,
  onStartPractice,
  onAnswerChange,
  onCheck,
  onAddReading,
}) => (
  <div className="pt-3 border-t border-slate-800 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-[15px] md:text-sm text-slate-300 leading-relaxed">{promptText}</p>
      <button
        type="button"
        onClick={onStartPractice}
        className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2 text-xs font-semibold rounded-lg border border-emerald-500/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer whitespace-nowrap"
      >
        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{isPractice ? 'নতুন অনুশীলন' : 'Practice Mode'}</span>
      </button>
    </div>

    {isPractice && (
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="number"
          step="0.01"
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder={`উত্তর লিখো (${unit})`}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-lg border border-slate-700 bg-[#0b1120] text-sm font-mono text-slate-100 focus:outline-none focus:border-amber-500"
        />
        <button
          type="button"
          onClick={onCheck}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold rounded-lg bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer whitespace-nowrap"
        >
          যাচাই করো
        </button>
      </div>
    )}

    {checkResult && (
      <div
        role="status"
        className={`rounded-lg border p-3 text-[15px] md:text-sm flex items-start gap-2.5 ${
          checkResult.isCorrect
            ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-200'
            : 'border-red-500/45 bg-red-500/10 text-red-200'
        }`}
      >
        {checkResult.isCorrect ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <span>{checkResult.explanationBangla}</span>
      </div>
    )}

    <button
      type="button"
      onClick={onAddReading}
      data-testid="mi-add-reading"
      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] md:min-h-0 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 cursor-pointer"
    >
      <Plus className="w-4 h-4" aria-hidden="true" />
      <span>রিডিং যোগ করুন</span>
    </button>
  </div>
);
