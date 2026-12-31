import wavelengthBiprismGuide from './guides/wavelength-biprism';
import newtonsRingsRadiusGuide from './guides/newtons-rings-radius';
import newtonsRingsWavelengthGuide from './guides/newtons-rings-wavelength';
import specificRotationPolarimeterGuide from './guides/specific-rotation-polarimeter';
import springConstantEffectiveMassGuide from './guides/spring-constant-effective-mass';
import meldesExperimentGuide from './guides/meldes-experiment';
import standingWavesHarmonicsGuide from './guides/standing-waves-harmonics';
import lissajousFigureGuide from './guides/lissajous-figure';
import dopplerEffectUltrasonicGuide from './guides/doppler-effect-ultrasonic';
import youngsDoubleSlitGuide from './guides/youngs-double-slit';
import resolvingPowerGratingGuide from './guides/resolving-power-grating';
import singleSlitDiffractionGuide from './guides/single-slit-diffraction';
import michelsonInterferometerGuide from './guides/michelson-interferometer';
import transistorHybridParamsGuide from './guides/transistor-ce-hybrid-params';
import afAmplifierGuide from './guides/af-amplifier';
import phaseShiftOscillatorGuide from './guides/phase-shift-oscillator';
import hartleyColpittsGuide from './guides/hartley-colpitts-oscillator';
import radioReceiverGuide from './guides/transistor-radio-receiver';
import radioTransmitterGuide from './guides/transistor-radio-transmitter';
import fetMosfetGuide from './guides/fet-mosfet-characteristics';
import ujtCharacteristicsGuide from './guides/ujt-characteristics';
import gmCounterPlateauGuide from './guides/gm-counter-plateau';
import inverseSquareGammaGuide from './guides/inverse-square-law-gamma';
import gammaAbsorptionGuide from './guides/gamma-absorption-coefficient';
import photoelectricEffectGuide from './guides/photoelectric-effect';
import bandGapSemiconductorGuide from './guides/band-gap-semiconductor';
import hallEffectGuide from './guides/hall-effect';
import franckHertzGuide from './guides/franck-hertz-experiment';
import thomsonEmGuide from './guides/e-by-m-electron';
import stefanBoltzmannGuide from './guides/stefan-boltzmann-law';
import counterShiftRegisterGuide from './guides/counter-and-shift-register';
import multiplexerDemultiplexerGuide from './guides/multiplexer-and-demultiplexer';
import adcDacGuide from './guides/adc-and-dac';
import opAmpAmplifierGuide from './guides/op-amp-inverting-non-inverting';
import opAmpIntDiffGuide from './guides/op-amp-integrator-differentiator';
import numDiffInterpGuide from './guides/numerical-differentiation-interpolation';
import gaussEliminationGuide from './guides/gauss-elimination-linear-equations';
import odeRungeKuttaGuide from './guides/ode-runge-kutta';
import curveFittingGuide from './guides/curve-fitting-least-squares';
import xrayBraggGuide from './guides/x-ray-diffraction-bragg-law';
import fourProbeGuide from './guides/four-probe-resistivity';
import bhHysteresisGuide from './guides/bh-curve-hysteresis';
import dielectricCapacitorGuide from './guides/dielectric-constant-capacitor';
import solarCellGuide from './guides/solar-cell-characteristics';
import thermistorGuide from './guides/thermistor-temperature-coefficient';
import beerLambertGuide from './guides/beer-lambert-law-spectrophotometer';
import hydrogenBalmerGuide from './guides/atomic-spectra-hydrogen-balmer';
import cubicLatticeGuide from './guides/crystal-structure-cubic-lattice';
import laserGratingGuide from './guides/laser-wavelength-diffraction-grating';
import ultrasonicLiquidGuide from './guides/ultrasonic-velocity-liquid';
import solenoidHallGuide from './guides/magnetic-field-solenoid-hall-probe';
import gmEfficiencyBetaGuide from './guides/gm-efficiency-beta';
import betaMaxEnergyFoilGuide from './guides/beta-max-energy-foil';
import programmingEnvironmentGuide from './guides/programming-environment';
import ioLibraryFunctionsGuide from './guides/io-library-functions';
import selectionLogicGuide from './guides/selection-logic-functions';
import loopsArrayStringPointerGuide from './guides/loops-array-string-pointer';
import cStructureGuide from './guides/c-structure';
import textFileHandlingGuide from './guides/text-file-handling';
import rcWaveShapingGuide from './guides/rc-wave-shaping-op-amp';
import pulseGenerators555Guide from './guides/pulse-generators-astable-monostable';
import booleanMinimizationKmapGuide from './guides/boolean-minimization-kmap';
import combinationalLogicGuide from './guides/combinational-logic-circuits';
import ic555TimerGuide from './guides/ic-555-timer';
import digitalLogicFamiliesGuide from './guides/digital-logic-families';
import matlabEquationsGraphsGuide from './guides/matlab-equations-graphs';
import heatAndWaveEquationGuide from './guides/heat-and-wave-equation';
import sequentialLogicFlipFlopsGuide from './guides/sequential-logic-flip-flops';
import digitalCountersGuide from './guides/digital-counters';
import shiftRegistersGuide from './guides/shift-registers';
import fourProbeGermaniumGuide from './guides/four-probe-germanium';
import ferromagneticCurieGuide from './guides/ferromagnetic-curie-temp';
import magnetoresistanceGuide from './guides/magnetoresistance';
import ferroelectricDielectricGuide from './guides/dielectric-constant-ferroelectric';
import xrdIndexingCubicGuide from './guides/xrd-indexing-cubic-crystal';
import particleSizeScherrerGuide from './guides/particle-size-scherrer';
import ramanSpectraGuide from './guides/raman-spectra-force-constant';
import bandGapTaucPlotGuide from './guides/band-gap-tauc-plot';
import strainWilliamsonHallGuide from './guides/strain-williamson-hall';
import heatFlowPhaseTransitionsGuide from './guides/heat-flow-phase-transitions';
import ftirForceConstantGuide from './guides/ftir-force-constant';
import thinFilmInterferenceGuide from './guides/thin-film-thickness-uv-vis';

export const GUIDE_TEXTS = {
  instrumentHeading: 'Instrument Guide',
  whatItDoes: 'What it does',
  howToUse: 'How to use it',
  commonMistakes: 'Common mistakes',
  beforeStarting: 'Before starting',
  stepGuideHeading: 'Step-by-Step Guide',
  startStepGuide: 'Start Step-by-Step Guide',
  nextStep: 'Next Step',
  prevStep: 'Previous Step',
  closeGuide: 'Close Guide',
  simulationPracticeLabel: 'Try in simulation',
} as const;

/** Kept for compatibility with callers; returns plain ASCII digits. */
export function toBanglaDigits(value: number | string): string {
  return String(value);
}

export interface InstrumentGuideItem {
  id: string;
  /** Matches HighlightGroup partKey inside that experiment's SVG apparatus */
  partKey: string;
  banglaName: string;
  englishName: string;
  whatItDoes: string;
  howToUse: string;
  commonMistakes: string;
  beforeStarting: string;
}

export interface GuideStepItem {
  stepNumber: number;
  title: string;
  /** Real physics laboratory procedure addressed directly to the student */
  instruction: string;
  /** Optional short separated note explaining how to practise this step in the simulation */
  simulationNote?: string;
  /** Optional HighlightGroup partKey to highlight on the apparatus SVG for this step */
  highlightPartKey?: string;
}

export interface ExperimentLearningGuide {
  instruments: InstrumentGuideItem[];
  steps: GuideStepItem[];
}

export const EXPERIMENT_LEARNING_GUIDES: Record<string, ExperimentLearningGuide> = {
  'katers-pendulum': {
    instruments: [
      {
        id: 'kp-rod',
        partKey: 'rod',
        banglaName: 'Metal Rod',
        englishName: 'Metal Rod',
        whatItDoes:
          'Main heavy metal bar of Kater’s pendulum that carries both knife-edges and the fixed and movable masses.',
        howToUse:
          'Hold the rod firmly with both hands when inverting it so it does not strike the wall or bend.',
        commonMistakes:
          'Pulling the rod to a large angle or pushing it sideways instead of releasing gently.',
        beforeStarting:
          'Check that the rod is straight and no screw or collar is loose.',
      },
      {
        id: 'kp-knife',
        partKey: 'knifeEdge',
        banglaName: 'Knife Edge',
        englishName: 'Knife Edge',
        whatItDoes:
          'Sharp triangular edge on which the pendulum swings on the wall bracket. The distance between the two knife-edges is L (100 cm).',
        howToUse:
          'Rest the knife-edge carefully on the flat support plane and release gently to verify smooth swinging.',
        commonMistakes:
          'Placing the knife-edge tilted or scraping it dull, which increases pivot friction.',
        beforeStarting:
          'Inspect both knife-edges to ensure they are sharp, clean, rust-free, and resting on a level bracket.',
      },
      {
        id: 'kp-mass',
        partKey: 'movableMass',
        banglaName: 'Movable Mass',
        englishName: 'Movable Mass',
        whatItDoes:
          'Sliding weight adjusted along the rod to bring the two periods T₁ and T₂ equal.',
        howToUse:
          'Loosen its side clamping screw, slide it to the desired mark x, and tighten the screw firmly.',
        commonMistakes:
          'Swinging the pendulum with a loose screw so the mass slips during oscillation.',
        beforeStarting:
          'Verify that the mass slides smoothly and its clamping screw tightens securely.',
      },
      {
        id: 'kp-fixed-mass',
        partKey: 'fixedMass',
        banglaName: 'Fixed Heavy Mass',
        englishName: 'Fixed Heavy Mass',
        whatItDoes:
          'Heavy disc fixed near one end so the centre of gravity is offset, giving distinct periods when inverted.',
        howToUse:
          'Do not loosen or move this mass. Keep its weight in mind and support it safely while flipping the rod.',
        commonMistakes:
          'Accidentally loosening the fixed mass and shifting its position.',
        beforeStarting:
          'Check that the fixed heavy mass is tightly locked on the rod.',
      },
      {
        id: 'kp-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Measures the total time for a fixed number of oscillations (such as 20 or 50) accurately.',
        howToUse:
          'Start the stopwatch as the pendulum passes the centre equilibrium mark and stop after completing the full count.',
        commonMistakes:
          'Timing only a single oscillation or starting before the pendulum settles.',
        beforeStarting:
          'Reset the stopwatch to 0.00 s and confirm the start/stop button responds cleanly.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Level the wall bracket and inspect knife-edges',
        instruction:
          'Use a spirit level to make the wall support plane strictly horizontal. Clean the rod and verify both knife-edges are sharp, rust-free, and parallel.',
        highlightPartKey: 'rod',
      },
      {
        stepNumber: 2,
        title: 'Verify distance L and fixed mass',
        instruction:
          'Measure the distance L (100 cm) between the two sharp knife-edges with a metre scale and note it down. Confirm the fixed heavy mass is firmly tightened.',
        highlightPartKey: 'fixedMass',
      },
      {
        stepNumber: 3,
        title: 'Position the movable mass',
        instruction:
          'Loosen the clamping screw on the movable mass, place it at a known mark near one end (e.g., 10–15 cm), tighten firmly, and record x.',
        simulationNote: 'Use the x slider below to change the movable mass position.',
        highlightPartKey: 'movableMass',
      },
      {
        stepNumber: 4,
        title: 'Measure T₁ on Knife-Edge 1',
        instruction:
          'Hang the pendulum on Knife-Edge 1. Release it gently at a small angle (< 5°). Once steady, time 20 or 50 complete oscillations (t₁) as it crosses the centre mark and compute T₁ = t₁ / N.',
        simulationNote: 'Select Knife-Edge 1 in the simulation and time the oscillations for T₁.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 5,
        title: 'Invert and measure T₂ on Knife-Edge 2',
        instruction:
          'Carefully invert the pendulum with both hands and hang it on Knife-Edge 2. Swing at a small angle, time the same number of oscillations (t₂) without parallax, and compute T₂.',
        simulationNote: 'Flip to Knife-Edge 2 in the simulation to measure T₂.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 6,
        title: 'Take readings at multiple positions',
        instruction:
          'Shift the movable mass in steps of 5–10 cm and record at least 6–8 sets of (x, T₁, T₂). Repeat each timing twice and take the mean.',
        simulationNote: 'Add a reading to the table below at each different value of x.',
        highlightPartKey: 'movableMass',
      },
      {
        stepNumber: 7,
        title: 'Plot T₁ and T₂ versus x',
        instruction:
          'Plot movable mass position x on the x-axis and periods T₁ and T₂ on the y-axis. Draw two smooth curves and read the common period T = T₁ = T₂ at their intersection.',
        simulationNote: 'Inspect the intersection point of the two curves on the graph below.',
        highlightPartKey: 'rod',
      },
      {
        stepNumber: 8,
        title: 'Calculate g from the formula',
        instruction:
          'Substitute the intersection period T and distance L (in metres) into g = 4π²L / T². Check that all quantities are in SI units.',
        simulationNote: 'Review the step-by-step calculation below using your recorded readings.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 9,
        title: 'Evaluate error and follow precautions',
        instruction:
          'Compare your g with the standard value 9.81 m/s² to find percentage error. Keep fans off, avoid large swing angles, and protect the knife-edges from shock.',
        simulationNote: 'Check the Result and Precautions sections below.',
        highlightPartKey: 'rod',
      },
    ],
  },

  'searles-apparatus': {
    instruments: [
      {
        id: 'sl-ref-wire',
        partKey: 'referenceWire',
        banglaName: 'Reference Wire',
        englishName: 'Reference Wire',
        whatItDoes:
          'Carries a constant dead load to cancel out thermal expansion and any slight yielding of the ceiling support.',
        howToUse:
          'Do not add extra slotted weights to this wire; keep it taut and undisturbed as a reference.',
        commonMistakes:
          'Accidentally placing experimental weights on the reference wire hanger.',
        beforeStarting:
          'Check that both wires hang from the same rigid support and have no kinks.',
      },
      {
        id: 'sl-test-wire',
        partKey: 'testWire',
        banglaName: 'Test Wire',
        englishName: 'Test Wire',
        whatItDoes:
          'The wire whose Young’s modulus (Y) is determined. It stretches slightly as load M is added.',
        howToUse:
          'Wait for the wire to stop oscillating after adding a weight, then measure its extension e with the micrometer screw.',
        commonMistakes:
          'Loading beyond the elastic limit and causing permanent stretching.',
        beforeStarting:
          'Record the wire length (L) and mean radius (r) accurately before loading.',
      },
      {
        id: 'sl-frame',
        partKey: 'frame',
        banglaName: 'Frames & Spirit Level',
        englishName: 'Frames & Spirit Level',
        whatItDoes:
          'Connects the two hanging frames via a sensitive spirit level so even tiny extensions tilt the bubble.',
        howToUse:
          'After adding a load, turn the micrometer screw until the spirit level bubble returns exactly to centre.',
        commonMistakes:
          'Recording the screw reading before the bubble is truly centred.',
        beforeStarting:
          'Ensure the two frames do not touch or rub each other and the bubble is clearly visible.',
      },
      {
        id: 'sl-weight',
        partKey: 'weight',
        banglaName: 'Slotted Weights',
        englishName: 'Slotted Weights',
        whatItDoes:
          'Applies known stretching force (M·g) to the test wire in 0.5 kg steps.',
        howToUse:
          'Place each weight gently on the hanger without jerking and wait for steady equilibrium.',
        commonMistakes:
          'Dropping weights abruptly or bumping the hanger during readings.',
        beforeStarting:
          'Verify each slotted weight mass (0.5 kg) and ensure the hanger hangs freely.',
      },
      {
        id: 'sl-screw',
        partKey: 'screwGauge',
        banglaName: 'Micrometer Screw Gauge',
        englishName: 'Micrometer Screw Gauge',
        whatItDoes:
          'Measures the tiny wire extension (e) down to fractions of a millimetre.',
        howToUse:
          'Always turn the screw in the same direction to avoid backlash error and read both pitch and circular scales.',
        commonMistakes:
          'Reversing the screw back and forth or forcing it tightly.',
        beforeStarting:
          'Note the initial zero reading of the micrometer with only the dead load attached.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Suspend both wires and inspect',
        instruction:
          'Hang the reference wire and test wire side by side from the same rigid ceiling beam. Confirm both are of the same material, kink-free, and clear of each other.',
        highlightPartKey: 'referenceWire',
      },
      {
        stepNumber: 2,
        title: 'Measure wire length L and radius r',
        instruction:
          'Measure the effective length L of the test wire with a metre scale. Use a screw gauge at three spots in two perpendicular directions to find mean diameter d and radius r = d/2.',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 3,
        title: 'Hang the 1.0 kg dead load',
        instruction:
          'Attach a 1.0 kg dead load to both hangers to keep the wires straight and taut. Remember that M in the formula is the additional load added above this dead load.',
        highlightPartKey: 'frame',
      },
      {
        stepNumber: 4,
        title: 'Centre the spirit level for initial reading',
        instruction:
          'With only the dead load hanging, adjust the micrometer screw until the spirit level bubble is centred. Record this initial reading (l₀).',
        highlightPartKey: 'screwGauge',
      },
      {
        stepNumber: 5,
        title: 'Add load M in steps (Loading)',
        instruction:
          'Gently add 0.5 kg steps to the test wire hanger. Wait briefly for creep to settle, re-centre the bubble by turning the screw in one direction, and record extension e.',
        simulationNote: 'In Loading mode below, increase load M and record each reading.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 6,
        title: 'Remove load (Unloading) and find mean e',
        instruction:
          'Load up to 4.0–4.5 kg (staying below the elastic limit ≈ 5.0 kg). Then remove weights step by step, taking Unloading readings at the same loads, and compute the mean extension e.',
        simulationNote: 'Switch to Unloading mode and take matching readings, then check η and σ.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 7,
        title: 'Plot the M versus e graph',
        instruction:
          'Plot load M (kg) on the x-axis and extension e (mm or m) on the y-axis. Draw the best-fit straight line through the origin and find its slope (e/M).',
        simulationNote: 'Inspect the straight-line fit on the graph below.',
        highlightPartKey: 'screwGauge',
      },
      {
        stepNumber: 8,
        title: 'Calculate Young’s Modulus Y',
        instruction:
          'Use Y = (M·g·L) / (π·r²·e) with all values converted to SI units (M in kg; L, r, e in metres) to obtain Y in N/m² (Pa).',
        simulationNote: 'Check the automatic step-by-step calculation below.',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 9,
        title: 'Check error and precautions',
        instruction:
          'Compare mean Y with the standard value (2.0 × 10¹¹ Pa for steel) to find percentage error. Stay within the elastic limit, turn the screw one way only, and avoid swinging hangers.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'frame',
      },
    ],
  },

  flywheel: {
    instruments: [
      {
        id: 'fw-wheel',
        partKey: 'wheel',
        banglaName: 'Flywheel Disc',
        englishName: 'Flywheel Disc',
        whatItDoes:
          'Heavy metal wheel whose moment of inertia (I) is measured. Its mass is concentrated near the rim to store rotational energy.',
        howToUse:
          'Give it a gentle test spin before starting to ensure smooth bearings. Never stop the spinning wheel with your hand.',
        commonMistakes:
          'Pushing the wheel at release or touching the rim while it is rotating.',
        beforeStarting:
          'Ensure the wall bracket is firm and the wheel rotates cleanly without wobbling.',
      },
      {
        id: 'fw-axle',
        partKey: 'axle',
        banglaName: 'Horizontal Axle & Peg',
        englishName: 'Horizontal Axle & Peg',
        whatItDoes:
          'Horizontal shaft (radius r = 1.5 cm) carrying the wheel, with a small peg to hold the string loop.',
        howToUse:
          'Slip the string loop loosely onto the peg so it detaches cleanly the moment the weight reaches the floor.',
        commonMistakes:
          'Tying the string tightly to the peg so it does not release at the bottom.',
        beforeStarting:
          'Confirm axle radius r and check that the bearings have low, steady friction.',
      },
      {
        id: 'fw-thread',
        partKey: 'thread',
        banglaName: 'Thread',
        englishName: 'Thread',
        whatItDoes:
          'Wound around the axle to suspend the falling weight and apply torque to the flywheel.',
        howToUse:
          'Wind the string evenly in a single layer side by side without overlapping coils.',
        commonMistakes:
          'Piling turns on top of one another, which alters the effective axle radius r.',
        beforeStarting:
          'Check that the string is strong, unfrayed, and free of knots.',
      },
      {
        id: 'fw-weight',
        partKey: 'weight',
        banglaName: 'Hanging Weight',
        englishName: 'Hanging Weight',
        whatItDoes:
          'Falling mass (m) whose gravitational potential energy converts into kinetic energy of the flywheel and axle friction.',
        howToUse:
          'Choose a known mass m and release it from rest at height h = 100 cm without pushing.',
        commonMistakes:
          'Giving the weight an initial downward push or recording the wrong mass.',
        beforeStarting:
          'Clear the floor beneath the weight and confirm the fall height h = 100 cm.',
      },
      {
        id: 'fw-chalk',
        partKey: 'chalkMark',
        banglaName: 'Chalk Mark on Rim',
        englishName: 'Chalk Mark on Rim',
        whatItDoes:
          'Visible white mark on the wheel rim used to count complete revolutions (n₁ and n₂) accurately.',
        howToUse:
          'Count one complete revolution each time the chalk mark passes a fixed reference point.',
        commonMistakes:
          'Guessing revolution counts without watching the reference line.',
        beforeStarting:
          'Make sure the chalk mark is clearly visible from your standing position.',
      },
      {
        id: 'fw-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Measures the fall time (t) from release until the hanging weight hits the floor.',
        howToUse:
          'In this lab, clicking Start begins the timer and automatically locks the fall time t the instant the weight hits the floor.',
        commonMistakes:
          'Keeping the stopwatch running until the flywheel stops (t is only the fall time).',
        beforeStarting:
          'Check that the stopwatch is reset to 0.00 s and READY before releasing.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the flywheel and wall bracket',
        instruction:
          'Check that the flywheel is mounted rigidly on the wall bracket. Spin it gently by hand to verify smooth motion without unusual bearing friction.',
        highlightPartKey: 'wheel',
      },
      {
        stepNumber: 2,
        title: 'Measure axle radius r and fall height h',
        instruction:
          'Use Vernier calipers at three points along the horizontal axle to find mean radius r (in metres). Measure the fall height h (e.g., 1.00 m) from the bottom of the weight to the floor.',
        highlightPartKey: 'axle',
      },
      {
        stepNumber: 3,
        title: 'Mark the flywheel rim',
        instruction:
          'Put a clear white chalk mark on the outer rim and note a fixed reference mark opposite it so you can count full turns accurately.',
        highlightPartKey: 'chalkMark',
      },
      {
        stepNumber: 4,
        title: 'Set string length and attach loop to peg',
        instruction:
          'Use a strong thin string slightly longer than h. Make a small loose loop at one end and slip it onto the axle peg so it slips off freely at the bottom.',
        highlightPartKey: 'thread',
      },
      {
        stepNumber: 5,
        title: 'Wind string in a single layer and hang mass',
        instruction:
          'Wind the string evenly in one layer on the axle without overlapping. Hang a known mass m (e.g., 0.5 kg or 1.0 kg) at height h and note the exact number of wound turns n₁.',
        simulationNote: 'Choose a preset or custom mass m below.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 6,
        title: 'Release weight and measure fall time t',
        instruction:
          'Hold the wheel still, release the mass smoothly without pushing, and start the stopwatch at the exact instant. Stop the timer as soon as the weight hits the floor and record t and n₁.',
        simulationNote: 'Run the simulation and observe fall time t and n₁.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Count free revolutions n₂',
        instruction:
          'After the string detaches, the wheel coasts freely. Count the exact number of revolutions n₂ (including fractions) from detachment until the flywheel comes to a full stop.',
        highlightPartKey: 'chalkMark',
      },
      {
        stepNumber: 8,
        title: 'Repeat for multiple masses',
        instruction:
          'Repeat at least twice per mass and take 5–6 sets of (m, t, n₁, n₂) across different masses (such as 0.5, 1.0, 1.5, 2.0, 2.5 kg).',
        simulationNote: 'Add each completed run to the data table below.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 9,
        title: 'Calculate Moment of Inertia I',
        instruction:
          'For each run, compute I = m·r² · [g·t²/(2h) − 1] · [n₂/(n₁ + n₂)] in kg·m², then take the mean of all trials.',
        simulationNote: 'Inspect the step-by-step calculation below.',
        highlightPartKey: 'axle',
      },
      {
        stepNumber: 10,
        title: 'Check error and safety precautions',
        instruction:
          'Compare your mean I with the standard value (0.045 kg·m²) to find percentage error. Never touch the spinning wheel, keep feet clear of the weight, and never tie the string tightly to the peg.',
        simulationNote: 'Review the Graph, Result, and Precautions below.',
        highlightPartKey: 'wheel',
      },
    ],
  },

  'meter-bridge': {
    instruments: [
      {
        id: 'mb-wire',
        partKey: 'wire',
        banglaName: '100 cm Resistance Wire & Scale',
        englishName: '100 cm Resistance Wire & Scale',
        whatItDoes:
          'Taut 100 cm uniform resistance wire (manganin or constantan) mounted above a 0–100 cm scale to locate the null point (ℓ).',
        howToUse:
          'Tap the jockey lightly along the wire to locate zero deflection and read ℓ directly on the scale.',
        commonMistakes:
          'Dragging the jockey firmly across the wire, which scratches it and destroys uniform cross-section.',
        beforeStarting:
          'Check that the wire is taut and aligned with the 0 cm and 100 cm scale ends.',
      },
      {
        id: 'mb-unknown',
        partKey: 'unknownX',
        banglaName: 'Unknown Resistance Coil',
        englishName: 'Unknown Resistance Coil',
        whatItDoes:
          'Connected in the left gap; its unknown resistance X is what this experiment determines.',
        howToUse:
          'Tighten both leads of the coil firmly under the brass binding screws in the left gap.',
        commonMistakes:
          'Leaving loose terminal screws, which adds extra contact resistance.',
        beforeStarting:
          'Confirm the unknown coil is in the left gap (putting it in the right gap inverts the ratio).',
      },
      {
        id: 'mb-resbox',
        partKey: 'resistanceBox',
        banglaName: 'Resistance Box (S)',
        englishName: 'Resistance Box (S)',
        whatItDoes:
          'Connected in the right gap to apply a known resistance S (1–50 Ω).',
        howToUse:
          'Pull out the required resistance plug and press all other plugs firmly into place. In the simulation, use the S slider or input.',
        commonMistakes:
          'Leaving unused plugs loose, which silently increases the actual resistance S.',
        beforeStarting:
          'Start with a moderate value (such as S = 10 Ω) so the null point falls near the middle.',
      },
      {
        id: 'mb-galvo',
        partKey: 'galvanometer',
        banglaName: 'Center-Zero Galvanometer',
        englishName: 'Center-Zero Galvanometer',
        whatItDoes:
          'Indicates when the bridge is balanced. When the needle rests at 0, no current flows through the bridge branch.',
        howToUse:
          'Tap the jockey near both ends first to verify opposite deflections, then narrow in to find exact 0.',
        commonMistakes:
          'Reading the needle from an angle (parallax) or recording ℓ before the needle reaches 0.',
        beforeStarting:
          'Verify that the needle rests at 0 when the plug key is open.',
      },
      {
        id: 'mb-battery',
        partKey: 'battery',
        banglaName: 'DC Battery Source',
        englishName: 'DC Battery Source',
        whatItDoes:
          'Supplies steady DC current to the Meter Bridge circuit.',
        howToUse:
          'Connect the positive (+) red lead to left terminal A and the negative (−) black lead through the key to right terminal B.',
        commonMistakes:
          'Leaving the battery connected continuously, which heats the wire and changes its resistance.',
        beforeStarting:
          'Check that battery terminals and leads are clean and tightened.',
      },
      {
        id: 'mb-key',
        partKey: 'plugKey',
        banglaName: 'One-Way Plug Key',
        englishName: 'One-Way Plug Key',
        whatItDoes:
          'Switches circuit current ON or OFF safely.',
        howToUse:
          'Close (ON) the key only while locating the null point; open (OFF) it immediately afterwards.',
        commonMistakes:
          'Searching for zero while the key is OFF — the galvanometer will read zero everywhere!',
        beforeStarting:
          'Turn the key ON briefly and confirm the galvanometer deflects.',
      },
      {
        id: 'mb-jockey',
        partKey: 'jockey',
        banglaName: 'Sliding Jockey',
        englishName: 'Sliding Jockey',
        whatItDoes:
          'Pointed contact probe connected to the galvanometer to tap along the 100 cm wire and locate ℓ.',
        howToUse:
          'Hold the insulated handle (drag in the simulation) and tap lightly until the galvanometer reads 0.',
        commonMistakes:
          'Touching the bare metal tip with fingers or scraping the jockey along the wire.',
        beforeStarting:
          'Check that the jockey lead is tightly connected to the galvanometer terminal.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Wire up the Meter Bridge circuit',
        instruction:
          'Connect battery (+) to left end A and battery (−) through the plug key to right end B. Connect the middle brass strip to galvanometer (+), and the jockey to galvanometer (−).',
        highlightPartKey: 'battery',
      },
      {
        stepNumber: 2,
        title: 'Mount unknown X and resistance box S',
        instruction:
          'Connect the unknown coil X firmly in the left gap and the known resistance box S in the right gap using thick, clean connecting leads.',
        highlightPartKey: 'unknownX',
      },
      {
        stepNumber: 3,
        title: 'Test for opposite deflections',
        instruction:
          'Close the plug key (ON) and tap the jockey near 0 cm and near 100 cm. The galvanometer needle must deflect in opposite directions to confirm proper connections.',
        simulationNote: 'Turn the key ON and move the jockey near both ends to verify opposite deflections.',
        highlightPartKey: 'galvanometer',
      },
      {
        stepNumber: 4,
        title: 'Select known resistance S',
        instruction:
          'Choose a moderate value of S (such as 10 or 12 Ω) so the null point falls near the middle (40–60 cm) where end error is minimized. Keep all other box plugs pressed tight.',
        simulationNote: 'Set known resistance S using the control below.',
        highlightPartKey: 'resistanceBox',
      },
      {
        stepNumber: 5,
        title: 'Locate the null point (ℓ)',
        instruction:
          'Hold the insulated jockey handle and lift-and-tap lightly along the wire without sliding. The position where the galvanometer shows exact zero is the null point ℓ.',
        simulationNote: 'Slide the jockey left and right until the galvanometer reads 0.',
        highlightPartKey: 'jockey',
      },
      {
        stepNumber: 6,
        title: 'Read ℓ without parallax and switch OFF',
        instruction:
          'Look straight down at the metre scale and record ℓ (from end A) and (100 − ℓ) (from end B). Open the plug key (OFF) right away so the wire does not heat up.',
        highlightPartKey: 'wire',
      },
      {
        stepNumber: 7,
        title: 'Take multiple readings with different S',
        instruction:
          'Repeat for at least 5–6 values of S (such as 9, 10, 12, 15, 18 Ω so ℓ stays within 40–60 cm) and record each (S, ℓ, 100 − ℓ) row. Interchanging X and S further cancels end error.',
        simulationNote: 'Add a reading to the table below for each distinct S.',
        highlightPartKey: 'resistanceBox',
      },
      {
        stepNumber: 8,
        title: 'Calculate unknown resistance X',
        instruction:
          'For each reading, apply the Wheatstone bridge formula X = S · [ℓ / (100 − ℓ)] in ohms (Ω). Average all values and verify against the S vs ℓ graph.',
        simulationNote: 'Check the Graph and Calculation sections below.',
        highlightPartKey: 'unknownX',
      },
      {
        stepNumber: 9,
        title: 'Review result, error, and precautions',
        instruction:
          'Compare mean X with the standard value to compute percentage error. Never scrape the jockey on the wire, tighten all terminals, and keep the key OFF between readings.',
        simulationNote: 'Check the Result and Precautions sections below.',
        highlightPartKey: 'plugKey',
      },
    ],
  },

  sonometer: {
    instruments: [
      {
        id: 'sn-box',
        partKey: 'soundBox',
        banglaName: 'Hollow Wooden Sound Box',
        englishName: 'Hollow Wooden Sound Box',
        whatItDoes:
          'Hollow wooden resonator that amplifies the tiny transverse vibrations of the wire into a clear audible sound.',
        howToUse:
          'Set the box firmly on a flat table and press the stem of the vibrating tuning fork gently on its top.',
        commonMistakes:
          'Blocking the sound holes with a notebook or hand, which muffles resonance.',
        beforeStarting:
          'Check that the box sits level and the mounted metre scale is clearly readable.',
      },
      {
        id: 'sn-wire',
        partKey: 'wire',
        banglaName: 'Sonometer Wire',
        englishName: 'Sonometer Wire',
        whatItDoes:
          'Stretched metal wire between two bridges that forms a transverse standing wave at resonance.',
        howToUse:
          'Keep the wire taut with hanging weights and avoid kinking or twisting it by hand.',
        commonMistakes:
          'Using a kinked or rusted wire whose linear mass density (μ) is uneven.',
        beforeStarting:
          'Check that the wire is smooth, straight, and uniform in diameter.',
      },
      {
        id: 'sn-bridge',
        partKey: 'bridge',
        banglaName: 'Movable Bridges',
        englishName: 'Movable Bridges',
        whatItDoes:
          'Two sharp triangular wooden wedges that define the vibrating length (ℓ) of the wire.',
        howToUse:
          'Slide the movable bridge slowly left or right to tune the wire until resonance occurs.',
        commonMistakes:
          'Tilting a bridge sideways or misreading the distance between the two knife edges.',
        beforeStarting:
          'Verify both bridges slide smoothly and make crisp contact underneath the wire.',
      },
      {
        id: 'sn-pulley',
        partKey: 'pulley',
        banglaName: 'Pulley',
        englishName: 'Pulley',
        whatItDoes:
          'Converts the vertical weight (M·g) smoothly into horizontal tension (T) along the wire.',
        howToUse:
          'Make sure the wire sits cleanly inside the central groove of the pulley.',
        commonMistakes:
          'Using a stiff or jammed pulley, which makes actual wire tension lower than M·g.',
        beforeStarting:
          'Spin the pulley lightly to verify it turns freely.',
      },
      {
        id: 'sn-weight',
        partKey: 'weight',
        banglaName: 'Hanging Weights (M)',
        englishName: 'Hanging Weights (M)',
        whatItDoes:
          'Applies known tension T = M·g (with 1–5 kg masses) to the sonometer wire.',
        howToUse:
          'Add or remove slotted masses carefully and wait for the wire to steady before tuning.',
        commonMistakes:
          'Letting the hanger rub against the table edge.',
        beforeStarting:
          'Ensure the total hanging load stays safely within the wire’s elastic limit.',
      },
      {
        id: 'sn-fork',
        partKey: 'tuningFork',
        banglaName: 'Tuning Fork (n)',
        englishName: 'Tuning Fork (n)',
        whatItDoes:
          'Produces a pure reference frequency (such as 256, 320, 384, or 512 Hz) to excite resonance in the wire.',
        howToUse:
          'Strike one prong gently on a rubber pad and press the fork stem against the wooden sound box.',
        commonMistakes:
          'Hitting the fork against a hard table or metal edge, which can alter its frequency.',
        beforeStarting:
          'Read the stamped frequency (Hz) on the tuning fork carefully.',
      },
      {
        id: 'sn-rider',
        partKey: 'paperRider',
        banglaName: 'Paper Rider',
        englishName: 'Paper Rider',
        whatItDoes:
          'Tiny folded V-shaped paper rider placed midway between the bridges. It gets thrown off cleanly at exact resonance.',
        howToUse:
          'Fold a lightweight slip of paper and rest it gently at the exact midpoint (ℓ/2) of the vibrating segment.',
        commonMistakes:
          'Making the rider too heavy or placing it off-centre away from the antinode.',
        beforeStarting:
          'Switch off room fans so air drafts do not blow the rider off early.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Set up the sonometer and wire',
        instruction:
          'Place the hollow wooden sound box on a flat table. Pass the wire over both bridges and cleanly through the pulley groove, verifying the pulley spins smoothly.',
        highlightPartKey: 'soundBox',
      },
      {
        stepNumber: 2,
        title: 'Apply tension (T) to the wire',
        instruction:
          'Place a known mass M (e.g., 2.0 kg) gently on the hanging pan. Calculate and note the tension T = M·g in newtons.',
        simulationNote: 'Set hanging mass M below and note tension T.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 3,
        title: 'Place the paper rider at the midpoint',
        instruction:
          'Turn off ceiling fans so drafts do not disturb the wire. Rest a tiny V-shaped paper rider gently at the exact midpoint (ℓ/2) between the two bridges.',
        highlightPartKey: 'paperRider',
      },
      {
        stepNumber: 4,
        title: 'Strike the tuning fork',
        instruction:
          'Select a tuning fork (e.g., 256 Hz), strike it gently on a rubber pad (never on a hard bench), and press its stem onto the sound box.',
        simulationNote: 'Choose the tuning fork frequency below.',
        highlightPartKey: 'tuningFork',
      },
      {
        stepNumber: 5,
        title: 'Slide the second bridge to locate resonance (ℓ)',
        instruction:
          'Keep the left bridge fixed (e.g., at 10 cm) and slowly move the right bridge while repeatedly sounding the fork. At exact resonance, wire amplitude peaks and the paper rider flips off.',
        simulationNote: 'Adjust the length slider or drag the bridge until the paper rider jumps off.',
        highlightPartKey: 'bridge',
      },
      {
        stepNumber: 6,
        title: 'Read resonating length ℓ on the scale',
        instruction:
          'Look perpendicularly at the metre scale and subtract the two bridge positions to get ℓ (cm). Take two trials (increasing and decreasing length) and record the mean ℓ.',
        highlightPartKey: 'wire',
      },
      {
        stepNumber: 7,
        title: 'Repeat for multiple tuning forks',
        instruction:
          'Keeping tension T constant, repeat with 3–4 other forks (e.g., 320, 384, 512 Hz) and tabulate (n, ℓ, 1/ℓ, n×ℓ).',
        simulationNote: 'Add a reading to the table for each tuning fork frequency.',
        highlightPartKey: 'tuningFork',
      },
      {
        stepNumber: 8,
        title: 'Verify n·ℓ = constant and plot n vs 1/ℓ',
        instruction:
          'Compute n × ℓ and 1/ℓ for every row. Plot 1/ℓ on the x-axis and frequency n on the y-axis to verify a straight line through the origin (n ∝ 1/ℓ).',
        simulationNote: 'Inspect the Graph and Calculation sections below.',
        highlightPartKey: 'pulley',
      },
      {
        stepNumber: 9,
        title: 'Compute μ, error, and follow precautions',
        instruction:
          'Calculate linear mass density μ = T / (4n²ℓ²) from mean n·ℓ or the graph slope and find percentage error. Always use a rubber pad, keep the pulley friction-free, and centre the rider.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'paperRider',
      },
    ],
  },

  'lees-disc': {
    instruments: [
      {
        id: 'ld-chamber',
        partKey: 'steamChamber',
        banglaName: 'Steam Chamber',
        englishName: 'Steam Chamber',
        whatItDoes:
          'Receives continuous steam to maintain a steady upper temperature (T₁) above the specimen.',
        howToUse:
          'Wait for steady state to record T₁. During the cooling phase, remove the chamber and specimen so the brass disc cools freely.',
        commonMistakes:
          'Touching the hot steam chamber with bare hands or leaving an air gap above the specimen.',
        beforeStarting:
          'Check that the steam inlet and outlet tubes are unobstructed.',
      },
      {
        id: 'ld-sample',
        partKey: 'specimenDisc',
        banglaName: 'Bad Conductor Specimen (d)',
        englishName: 'Bad Conductor Specimen (d)',
        whatItDoes:
          'Thin ebonite or cardboard disc whose thermal conductivity (K) is determined. It sits sandwiched between the steam chamber and brass disc.',
        howToUse:
          'Measure its thickness d and diameter accurately, then seat it flat with no air pockets.',
        commonMistakes:
          'Using a warped or uneven disc, which traps insulating air layers.',
        beforeStarting:
          'Ensure the specimen is clean, dry, and uniform in thickness (d = 3.0 mm).',
      },
      {
        id: 'ld-disc',
        partKey: 'disc',
        banglaName: "Lee's Brass Disc",
        englishName: "Lee's Brass Disc",
        whatItDoes:
          'Heavy lower brass disc that absorbs heat conducted through the specimen. Its cooling rate (dT/dt) gives the heat loss rate at T₂.',
        howToUse:
          'During the cooling stage, let this brass disc cool in still air and log temperature T versus time t.',
        commonMistakes:
          'Running a fan during cooling, which artificially inflates dT/dt.',
        beforeStarting:
          'Confirm the disc mass (m) and area (A) and ensure it hangs horizontally.',
      },
      {
        id: 'ld-thermometer',
        partKey: 'thermometer',
        banglaName: 'Thermometers (T₁ & T₂)',
        englishName: 'Thermometers (T₁ & T₂)',
        whatItDoes:
          'Thermometer 1 reads the steam chamber temperature (T₁) and Thermometer 2 reads the lower brass disc temperature (T₂).',
        howToUse:
          'Wait for the mercury column to steady and read at eye level.',
        commonMistakes:
          'Recording T₁ and T₂ before steady state is reached or leaving the bulb loose in its hole.',
        beforeStarting:
          'Check both thermometers are intact and easy to read.',
      },
      {
        id: 'ld-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Times the cooling phase so temperature can be logged at regular time intervals.',
        howToUse:
          'Start the stopwatch as cooling begins and add (t, T) readings around T₂ to the table.',
        commonMistakes:
          'Stopping the timer before the disc cools past T₂.',
        beforeStarting:
          'Ensure the stopwatch is reset to 0 s.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure specimen and brass disc dimensions',
        instruction:
          'Use a screw gauge at 5 spots to find mean specimen thickness d. Use Vernier calipers to find brass disc diameter D (area A = π(D/2)²) and weigh the brass disc mass m.',
        highlightPartKey: 'specimenDisc',
      },
      {
        stepNumber: 2,
        title: 'Assemble and suspend the apparatus',
        instruction:
          'Hang the brass disc horizontally on the stand. Place the specimen disc on top and seat the steam chamber squarely over it with no air gaps.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 3,
        title: 'Insert thermometers and steam tubes',
        instruction:
          'Insert Thermometer 1 (T₁) into the steam chamber and Thermometer 2 (T₂) into the brass disc. Connect the steam generator to the inlet and route the outlet safely.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 4,
        title: 'Pass steam and wait for steady state',
        instruction:
          'Pass continuous steam through the chamber and check T₁ and T₂ every 2–3 minutes. When both remain constant for 5–10 minutes, record steady temperatures T₁ and T₂.',
        simulationNote: 'Start heating below and wait until T₁ and T₂ reach steady state.',
        highlightPartKey: 'steamChamber',
      },
      {
        stepNumber: 5,
        title: 'Prepare for the cooling experiment',
        instruction:
          'Remove the specimen and heat the brass disc directly with the steam chamber to about T₂ + 10°C, then remove the chamber carefully using heat-safe tongs or cloth.',
        simulationNote: 'Switch to the Cooling stage to observe the brass disc cooling down.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 6,
        title: 'Record temperature vs time during cooling',
        instruction:
          'Keep room fans OFF so the disc cools in still air. Start the stopwatch near T₂ + 5°C and record (t, T) every 30 s or 60 s down to T₂ − 5°C.',
        simulationNote: 'Add readings at regular intervals to the table below.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Plot the cooling curve',
        instruction:
          'Plot time t (s) on the x-axis and temperature T (°C) on the y-axis and draw a smooth cooling curve through your recorded points.',
        simulationNote: 'Inspect the T vs t cooling curve built from your readings below.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 8,
        title: 'Find the tangent slope (dT/dt) at T₂',
        instruction:
          'Draw a clear tangent to the cooling curve at temperature T = T₂ and pick two well-separated points on the tangent to compute dT/dt = ΔT / Δt.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 9,
        title: 'Calculate thermal conductivity K',
        instruction:
          'Substitute all values in SI units (m in kg, d in m, A in m², specific heat s in J/(kg·K)) into K = [m·s·(dT/dt)·d] / [A·(T₁ − T₂)].',
        simulationNote: 'Check the step-by-step calculation below.',
        highlightPartKey: 'specimenDisc',
      },
      {
        stepNumber: 10,
        title: 'Verify error and safety precautions',
        instruction:
          'Compare K with the standard value (≈ 0.16 W/(m·K) for ebonite) to find percentage error. Handle hot metal with cloth/tongs, keep fans OFF, and read thermometers at eye level.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'steamChamber',
      },
    ],
  },
  'compound-pendulum': {
    instruments: [
      {
        id: 'cp-bar',
        partKey: 'bar',
        banglaName: 'Bar with Holes',
        englishName: 'Bar with Holes',
        whatItDoes:
          'Uniform 100 cm metal bar drilled with evenly spaced holes along its length so period T can be measured at different distances from the CG.',
        howToUse:
          'Support the bar with both hands when shifting holes and make sure the knife-edge seats squarely in the hole.',
        commonMistakes:
          'Taking readings on only one side of the CG or pushing the bar sideways when releasing.',
        beforeStarting:
          'Check that the bar is straight and mark its centre of gravity (CG) clearly with chalk or pencil.',
      },
      {
        id: 'cp-knife-edge',
        partKey: 'knifeEdge',
        banglaName: 'Knife Edge',
        englishName: 'Knife Edge',
        whatItDoes:
          'Sharp triangular pivot pin inserted through a hole and rested on the wall bracket for low-friction oscillation.',
        howToUse:
          'Insert the knife-edge straight through the selected hole and seat it gently on the flat support plane.',
        commonMistakes:
          'Inserting the knife-edge crooked or loose, causing friction and sideways wobble.',
        beforeStarting:
          'Confirm the knife-edge is sharp, clean, and free of rust.',
      },
      {
        id: 'cp-bracket',
        partKey: 'wallBracket',
        banglaName: 'Wall Bracket',
        englishName: 'Wall Bracket',
        whatItDoes:
          'Rigid support fixed to the wall that holds the knife-edge so the bar can swing freely.',
        howToUse:
          'Seat the knife-edge at the centre of the support groove and verify the bar clears the wall while swinging.',
        commonMistakes:
          'Starting without checking whether the bracket is level or tightly fixed.',
        beforeStarting:
          'Use a spirit level to verify the top face is horizontal and all mounting screws are tight.',
      },
      {
        id: 'cp-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Accurately times a set of complete oscillations (such as 20) to determine the period T.',
        howToUse:
          'Start the stopwatch as the bar crosses the centre mark in one direction and stop after 20 full swings.',
        commonMistakes:
          'Counting 1 at release instead of 0, or timing only 1–2 oscillations.',
        beforeStarting:
          'Reset the stopwatch to 0.00 s and note its least count (0.01 s or 0.1 s).',
      },
      {
        id: 'cp-scale',
        partKey: 'meterScale',
        banglaName: 'Metre Scale',
        englishName: 'Metre Scale',
        whatItDoes:
          'Measures the distance l (in cm) from the centre of gravity (CG) to each suspension hole.',
        howToUse:
          'Lay the bar flat, align 0 cm with the CG mark, and read each hole edge directly from above.',
        commonMistakes:
          'Measuring l from the end of the bar instead of the CG, or reading at an angle (parallax).',
        beforeStarting:
          'Check that scale markings are clear (if the zero end is worn, start at 1 cm and subtract 1 cm).',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Locate the Centre of Gravity (CG)',
        instruction:
          'Balance the metal bar horizontally on a sharp edge or pencil. The balance point is the CG (at 50 cm for a uniform 100 cm bar). Mark it clearly.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 2,
        title: 'Level the bracket and mount the knife-edge',
        instruction:
          'Verify the wall bracket is horizontal with a spirit level. Insert the knife-edge into the first hole on one side of the CG and hang the bar carefully.',
        simulationNote: 'Choose Above CG or Below CG and position the knife-edge.',
        highlightPartKey: 'wallBracket',
      },
      {
        stepNumber: 3,
        title: 'Measure distance l from the CG',
        instruction:
          'Measure the distance l (cm) from the CG mark to the inner edge of the selected hole where the knife-edge rests, avoiding parallax error.',
        simulationNote: 'Adjust l between 10 cm and 45 cm to inspect different suspension holes.',
        highlightPartKey: 'meterScale',
      },
      {
        stepNumber: 4,
        title: 'Release at a small angle (< 5°)',
        instruction:
          'Turn off room fans. Displace the lower end slightly (< 5°) and release gently without any sideways push so it swings in a single vertical plane. Let 2–3 swings settle.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 5,
        title: 'Time 20 complete oscillations',
        instruction:
          'Watch a fixed vertical reference line behind the bar. Count "zero" and start the stopwatch as it passes the centre; stop at 20 complete oscillations to get t₂₀ and T = t₂₀ / 20.',
        simulationNote: 'Run the stopwatch for 20 oscillations and add the reading to the table.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 6,
        title: 'Repeat on both sides of the CG',
        instruction:
          'Measure T for holes above the CG (e.g., ℓ = 15, 20, 25, 30, 35, 40 cm). Then invert the bar and repeat for holes below the CG.',
        simulationNote: 'Record readings from both Above CG and Below CG across ℓ = 15 to 40 cm.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 7,
        title: 'Plot the T versus ℓ graph',
        instruction:
          'Plot distance ℓ from CG on the x-axis (+ℓ on one side, −ℓ on the other) and period T (s) on the y-axis. Draw two symmetric U-shaped curves and identify the minimum T_min.',
        simulationNote: 'Inspect your plotted points and minimum period on the T vs ℓ graph below.',
        highlightPartKey: 'meterScale',
      },
      {
        stepNumber: 8,
        title: 'Find L and k from conjugate points',
        instruction:
          'Draw a horizontal line slightly above T_min cutting each U-curve at two points (ℓ₁ and ℓ₂). For that same period T, compute equivalent length L = ℓ₁ + ℓ₂ and radius of gyration k = √(ℓ₁ × ℓ₂).',
        simulationNote: 'Use the conjugate line slider on the graph to read ℓ₁, ℓ₂, L, and k.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 9,
        title: 'Calculate g, percentage error, and result',
        instruction:
          'Convert L to metres (L/100) and compute g = 4π²L / T². Compare g with 9.81 m/s² and k with L_bar/√12 ≈ 28.9 cm to calculate percentage error.',
        simulationNote: 'Verify your calculations in the Calculation and Result sections below.',
        highlightPartKey: 'stopwatch',
      },
    ],
  },
  'youngs-modulus-bending': {
    instruments: [
      {
        id: 'ymb-beam',
        partKey: 'beam',
        banglaName: 'Rectangular Beam',
        englishName: 'Rectangular Beam',
        whatItDoes:
          'Uniform rectangular bar (steel, brass, or wood) whose Young’s modulus Y is determined from its downward bending under a central load.',
        howToUse:
          'Rest the beam flat and symmetrically across both knife edges so equal overhang extends beyond each support.',
        commonMistakes:
          'Using a warped bar or confusing breadth b (horizontal width) with thickness d (vertical depth).',
        beforeStarting:
          'Check that the beam is straight, clean, and uniform in cross-section along its length.',
      },
      {
        id: 'ymb-knife-edges',
        partKey: 'knifeEdges',
        banglaName: 'Knife-Edge Supports (L)',
        englishName: 'Knife-Edge Supports (L)',
        whatItDoes:
          'Two sharp, rigid triangular supports placed distance L apart that define the simply supported bending span of the beam.',
        howToUse:
          'Set both supports parallel on a solid bench and measure the exact distance L between their top edges with a metre scale.',
        commonMistakes:
          'Placing the knife edges unevenly or letting them shift slightly while loading weights.',
        beforeStarting:
          'Ensure both supports are at the exact same height and rest solidly without wobbling.',
      },
      {
        id: 'ymb-hanger',
        partKey: 'hanger',
        banglaName: 'Central Hanger Stirrup',
        englishName: 'Central Hanger Stirrup',
        whatItDoes:
          'Narrow knife-edge loop hooked around the exact midpoint (L/2) of the beam to apply a concentrated vertical load.',
        howToUse:
          'Mark the midpoint of the span with a pencil and seat the hanger loop squarely on that mark.',
        commonMistakes:
          'Hanging the stirrup off-centre, which reduces the measured depression and makes the formula inaccurate.',
        beforeStarting:
          'Confirm the empty hanger hangs vertically and freely without rubbing the bench.',
      },
      {
        id: 'ymb-weights',
        partKey: 'weights',
        banglaName: 'Slotted Weights (M)',
        englishName: 'Slotted Weights (M)',
        whatItDoes:
          'Calibrated brass/iron masses placed on the hanger to apply known central forces W = M·g in equal steps.',
        howToUse:
          'Add masses gently one step at a time during loading, then remove them in reverse order during unloading.',
        commonMistakes:
          'Dropping weights onto the pan or loading past the elastic limit, which permanently bends the beam.',
        beforeStarting:
          'Verify the stamped mass of every slotted weight before placing it on the hanger.',
      },
      {
        id: 'ymb-instrument',
        partKey: 'measuringInstrument',
        banglaName: 'Travelling Microscope / Spherometer',
        englishName: 'Travelling Microscope / Spherometer',
        whatItDoes:
          'Precision vertical measuring instrument (least count 0.01 mm) that measures the tiny central depression δ of the beam.',
        howToUse:
          'Align the microscope horizontal cross-wire on the midpoint pin (or bring the spherometer screw just into contact) and read main + vernier/circular scale.',
        commonMistakes:
          'Reversing the micrometer screw back and forth (backlash error) or misreading the vernier division.',
        beforeStarting:
          'Check the least count, focus the eyepiece clearly, and note the zero-load reference reading.',
      },
      {
        id: 'ymb-calipers',
        partKey: 'calipersScale',
        banglaName: 'Screw Gauge, Calipers & Scale',
        englishName: 'Screw Gauge, Calipers & Scale',
        whatItDoes:
          'Measures the beam span L (metre scale), breadth b (slide calipers), and vertical thickness d (screw gauge) needed for I = b·d³/12.',
        howToUse:
          'Take at least 5 measurements of b and d along the beam, apply zero-error correction, and average them.',
        commonMistakes:
          'Skipping zero-error correction on the screw gauge; because d is cubed, small errors in d cause large errors in Y.',
        beforeStarting:
          'Check zero errors on both the slide calipers and screw gauge before measuring the beam.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure beam breadth b and thickness d',
        instruction:
          'Use slide calipers at five spots along the bar to find mean breadth b, and a screw gauge at five spots to find mean vertical thickness d. Apply zero-error correction and compute I = b·d³ / 12.',
        highlightPartKey: 'calipersScale',
      },
      {
        stepNumber: 2,
        title: 'Set the two knife edges at span L',
        instruction:
          'Place the two heavy knife-edge supports parallel on a rigid horizontal table at a known span L (such as 80 cm) measured carefully with a metre scale.',
        highlightPartKey: 'knifeEdges',
      },
      {
        stepNumber: 3,
        title: 'Rest the beam symmetrically and mark the midpoint',
        instruction:
          'Lay the rectangular beam squarely on the knife edges with equal overhang on both ends. Locate and mark the exact midpoint (L/2) between the two supports.',
        highlightPartKey: 'beam',
      },
      {
        stepNumber: 4,
        title: 'Attach the central hanger and reference pin',
        instruction:
          'Hook the narrow hanger stirrup at the exact midpoint mark and fix a fine vertical pin directly above it so the vertical displacement can be tracked cleanly.',
        highlightPartKey: 'hanger',
      },
      {
        stepNumber: 5,
        title: 'Record the zero-load reference reading',
        instruction:
          'Focus the travelling microscope horizontal cross-wire on the pin tip (or bring the spherometer central leg into light contact) with only the empty hanger on the beam. Record this zero-load reading.',
        highlightPartKey: 'measuringInstrument',
      },
      {
        stepNumber: 6,
        title: 'Load the beam in equal steps and measure depression δ',
        instruction:
          'Place slotted masses gently in equal steps (for example, 0.5 kg steps for steel or 0.25 kg for wood). After vibrations stop, refocus the instrument and subtract the zero-load reading to get depression δ.',
        simulationNote: 'Increase the hanging load in steps and record each loading reading in the table.',
        highlightPartKey: 'weights',
      },
      {
        stepNumber: 7,
        title: 'Stay within the elastic limit and take unloading readings',
        instruction:
          'Stop loading well before the beam approaches its elastic limit. Then remove the masses step by step, recording unloading depressions at the same loads to average out hysteresis and backlash.',
        simulationNote: 'Switch to Unloading and record matching depressions as you remove weights.',
        highlightPartKey: 'weights',
      },
      {
        stepNumber: 8,
        title: 'Plot depression δ versus load W and find the slope',
        instruction:
          'Plot central load W = M·g (N) on the horizontal axis and mean depression δ (mm) on the vertical axis. Draw the best-fit straight line through your points and calculate its slope m = dδ/dW.',
        simulationNote: 'Inspect your auto-scaled δ vs W graph and best-fit slope below.',
        highlightPartKey: 'measuringInstrument',
      },
      {
        stepNumber: 9,
        title: "Compute Young's modulus Y and percentage error",
        instruction:
          'Convert the slope m to m/N and compute Y = L³ / (48·I·m). Compare your result against the standard value for the beam material to find the percentage error and review precautions.',
        simulationNote: 'Check the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'beam',
      },
    ],
  },
  'surface-tension-water-capillary': {
    instruments: [
      {
        id: 'st-capillary-tube',
        partKey: 'capillaryTube',
        banglaName: 'Glass Capillary Tube (r)',
        englishName: 'Glass Capillary Tube (r)',
        whatItDoes:
          'Fine, uniform-bore glass tube (inner radius 0.20–0.65 mm) in which adhesive forces draw pure water upward to equilibrium height h.',
        howToUse:
          'Clamp the tube strictly vertically so its open bottom dips cleanly below the water surface without touching the beaker floor.',
        commonMistakes:
          'Using a greasy or dirty bore, which raises the contact angle θ above 0° and lowers the capillary rise height.',
        beforeStarting:
          'Rinse the inner bore with clean distilled water and check that no air bubbles are trapped inside.',
      },
      {
        id: 'st-beaker-water',
        partKey: 'beakerWater',
        banglaName: 'Beaker with Pure Water',
        englishName: 'Beaker with Pure Water',
        whatItDoes:
          'Holds clean distilled water at a known temperature so the capillary tube can draw liquid from a wide, flat free surface.',
        howToUse:
          'Fill the beaker nearly to the brim on a sturdy stand so the water surface is clearly visible to the travelling microscope.',
        commonMistakes:
          'Using tap water with soap, dust, or dissolved impurities that lower surface tension.',
        beforeStarting:
          'Wash the beaker well and fill it with clean distilled water at a steady room temperature.',
      },
      {
        id: 'st-pointer-pin',
        partKey: 'pointerPin',
        banglaName: 'Bent Pointer Needle (R₀)',
        englishName: 'Bent Pointer Needle (R₀)',
        whatItDoes:
          'Sharp bent brass pin attached beside the capillary tube whose tip marks the exact free water surface level for reference reading R₀.',
        howToUse:
          'Adjust the stand height until the pointed tip just kisses its own reflection on the water surface without plunging under.',
        commonMistakes:
          'Dipping the pointer tip deep below the surface or shifting the pointer before recording R₀.',
        beforeStarting:
          'Ensure the pointer tip is clean, straight, and positioned cleanly beside the capillary tube.',
      },
      {
        id: 'st-microscope',
        partKey: 'travellingMicroscope',
        banglaName: 'Travelling Microscope',
        englishName: 'Travelling Microscope',
        whatItDoes:
          'Precision optical microscope mounted on a vertical vernier scale (least count 0.001 cm = 0.01 mm) that measures meniscus reading R₁ and pointer reading R₀.',
        howToUse:
          'Bring the horizontal cross-wire tangent to the lowest point of the concave meniscus to read R₁, then focus on the pointer tip to read R₀.',
        commonMistakes:
          'Focusing on the upper rim of the meniscus instead of its lowest curved vertex, or introducing screw backlash.',
        beforeStarting:
          'Level the microscope base, check the vernier least count (0.01 mm), and focus the eyepiece cross-wires sharply.',
      },
      {
        id: 'st-clamp-stand',
        partKey: 'clampStand',
        banglaName: 'Vertical Clamp Stand',
        englishName: 'Vertical Clamp Stand',
        whatItDoes:
          'Holds both the capillary tube and bent pointer needle rigidly vertical above the water beaker with zero wobble.',
        howToUse:
          'Tighten the rubber-lined jaw gently around the glass tube so it hangs plumb without cracking the glass.',
        commonMistakes:
          'Clamping the tube at a slant or letting the clamp slip while swapping tubes.',
        beforeStarting:
          'Verify the stand sits firmly on a vibration-free table and the clamp screws move smoothly.',
      },
      {
        id: 'st-thermometer',
        partKey: 'thermometer',
        banglaName: 'Thermometer (Temp °C)',
        englishName: 'Thermometer (Temp °C)',
        whatItDoes:
          'Measures the water temperature in °C because both water surface tension T and density ρ change noticeably with temperature.',
        howToUse:
          'Dip the bulb gently into the beaker water for half a minute and read the mercury column at eye level before taking readings.',
        commonMistakes:
          'Ignoring room temperature changes or mixing readings taken at different water temperatures in the same graph.',
        beforeStarting:
          'Check the thermometer scale (0°C–50°C) and keep water temperature constant throughout one set of observations.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Clean the glass capillary tubes and beaker',
        instruction:
          'Wash the glass capillary tubes and beaker with dilute soap solution and rinse thoroughly with distilled water so no grease remains inside the bore.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 2,
        title: 'Fill the beaker and record water temperature',
        instruction:
          'Pour clean distilled water into the beaker, place it on the bench stand, and measure the water temperature with a thermometer to note density ρ.',
        simulationNote: 'Set the water temperature below before beginning your run.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 3,
        title: 'Clamp the capillary tube vertically in water',
        instruction:
          'Fix the first capillary tube of known inner radius r strictly vertically in the clamp stand so its lower end dips cleanly below the water surface without touching the bottom.',
        simulationNote: 'Select a capillary tube radius r below to mount it vertically.',
        highlightPartKey: 'clampStand',
      },
      {
        stepNumber: 4,
        title: 'Adjust the bent pointer needle to the water surface',
        instruction:
          'Move the bent brass pointer needle beside the tube until its sharp tip just touches its own reflection on the free water surface in the beaker.',
        highlightPartKey: 'pointerPin',
      },
      {
        stepNumber: 5,
        title: 'Focus the travelling microscope on the concave meniscus (R₁)',
        instruction:
          'Level the travelling microscope, focus horizontally onto the water column inside the tube, and align the horizontal cross-wire tangent to the lowest point of the concave meniscus. Record vertical scale reading R₁.',
        simulationNote: 'Adjust the microscope vertical height to focus the cross-wire on the meniscus vertex.',
        highlightPartKey: 'travellingMicroscope',
      },
      {
        stepNumber: 6,
        title: 'Record the pointer tip reading (R₀) and find height h',
        instruction:
          'Lower the beaker carefully without shifting the pointer, focus the microscope on the pointer tip to note reading R₀, and subtract to obtain capillary rise h = R₁ − R₀.',
        simulationNote: 'Record the observation in the data table once the cross-wire is aligned.',
        highlightPartKey: 'pointerPin',
      },
      {
        stepNumber: 7,
        title: 'Repeat with at least three different tube radii',
        instruction:
          'Keeping the water temperature unchanged, replace the capillary tube with other bores of different known radii r (for example 0.20, 0.30, 0.45, and 0.60 mm) and measure h for each tube.',
        simulationNote: 'Take at least 3 readings using different tube radii at the same temperature.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 8,
        title: 'Plot h versus 1/r and determine the graph slope',
        instruction:
          'Compute reciprocal radius 1/r (mm⁻¹) for each row, plot h (cm) on the vertical axis against 1/r on the horizontal axis, and measure the slope m = dh / d(1/r) of the best-fit straight line.',
        simulationNote: 'Inspect your auto-scaled h vs 1/r graph and best-fit slope below.',
        highlightPartKey: 'beakerWater',
      },
      {
        stepNumber: 9,
        title: 'Calculate surface tension T and percentage error',
        instruction:
          'Convert slope m to SI units (m²) and compute T = (m · ρ · g) / (2 · cos θ) with cos θ ≈ 1. Compare your measured T with the standard value of water at that temperature (≈ 0.0728 N/m at 20°C).',
        simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'travellingMicroscope',
      },
    ],
  },
  'surface-tension-mercury-quincke': {
    instruments: [
      {
        id: 'qm-mercury-drop',
        partKey: 'mercuryDrop',
        banglaName: 'Large Mercury Drop (D, h)',
        englishName: 'Large Mercury Drop (D, h)',
        whatItDoes:
          'Large sessile drop of pure mercury (density 13,595 kg/m³) resting on clean glass. Its flat-top height h balances gravity against surface tension at contact angle θ ≈ 140°.',
        howToUse:
          'Dispense enough clean mercury with a glass pipette to form a wide drop (diameter ≥ 2 cm) with a clearly flat top.',
        commonMistakes:
          'Using a tiny spherical drop whose top is still curved, or touching mercury with bare hands.',
        beforeStarting:
          'Safety first: mercury vapour is toxic — wear nitrile gloves, never use bare hands, and work inside a spill tray.',
      },
      {
        id: 'qm-glass-plate',
        partKey: 'glassPlate',
        banglaName: 'Clean Horizontal Glass Plate',
        englishName: 'Clean Horizontal Glass Plate',
        whatItDoes:
          'Smooth, optically flat glass plate supporting the sessile mercury drop cleanly without wetting.',
        howToUse:
          'Clean thoroughly with alcohol or soap, rinse and dry completely, then set flat on the levelling table.',
        commonMistakes:
          'Leaving oil, moisture, or fingerprints on the glass, which alters the contact angle θ and lowers surface tension.',
        beforeStarting:
          'Inspect the surface under light to make sure it is spotless, dry, and free of scratches.',
      },
      {
        id: 'qm-levelling-table',
        partKey: 'levellingTable',
        banglaName: 'Levelling Table & Spirit Level',
        englishName: 'Levelling Table & Spirit Level',
        whatItDoes:
          'Adjustable three-screw platform paired with a spirit level to keep the glass plate strictly horizontal.',
        howToUse:
          'Place the spirit level along two perpendicular directions on the glass plate and adjust the levelling screws until the bubble centres.',
        commonMistakes:
          'Skipping levelling, causing the heavy mercury drop to roll off or become wedge-shaped.',
        beforeStarting:
          'Verify the bench is vibration-free and the table sits inside a rimmed mercury containment tray.',
      },
      {
        id: 'qm-microscope',
        partKey: 'travellingMicroscope',
        banglaName: 'Travelling Microscope',
        englishName: 'Travelling Microscope',
        whatItDoes:
          'Precision vertical measuring microscope (least count 0.01 mm) used to read the glass plate level R₀ and the flat mercury drop top R₁.',
        howToUse:
          'Focus horizontally on the reference speck on the glass plate for R₀, then raise vertically until the horizontal cross-wire touches the flat top of the drop for R₁.',
        commonMistakes:
          'Focusing on the reflection below the top edge or reversing the fine screw (backlash error).',
        beforeStarting:
          'Confirm the vernier least count (0.01 mm), level the microscope stand, and sharpen the eyepiece cross-wires.',
      },
      {
        id: 'qm-lamp-scale',
        partKey: 'lampScale',
        banglaName: 'Side Lamp & Diameter Scale',
        englishName: 'Side Lamp & Diameter Scale',
        whatItDoes:
          'Illuminates the shiny metallic mercury profile cleanly against a dark backdrop and measures the drop diameter D (cm).',
        howToUse:
          'Angle the lamp softly from behind/beside the drop so the flat upper boundary appears crisp in the eyepiece without glare.',
        commonMistakes:
          'Pointing harsh light directly at the lens, washing out the top boundary of the drop.',
        beforeStarting:
          'Verify the drop diameter D is at least 1.5–2.0 cm so the upper surface is genuinely flat.',
      },
      {
        id: 'qm-safety-tray',
        partKey: 'safetyTray',
        banglaName: 'Mercury Spill Tray & Gloves',
        englishName: 'Mercury Spill Tray & Gloves',
        whatItDoes:
          'Contains any stray mercury droplets safely and prevents skin contact and toxic mercury vapour exposure.',
        howToUse:
          'Keep the glass plate and levelling table inside the rimmed tray at all times and handle mercury only with nitrile gloves and a clean pipette.',
        commonMistakes:
          'Working on an open bench without a containment tray or touching mercury with bare hands.',
        beforeStarting:
          'Ensure good lab ventilation, put on protective gloves, and keep the stoppered mercury bottle within reach.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Follow mercury safety rules and prepare the spill tray',
        instruction:
          'Mercury vapour is toxic. Work in a well-ventilated lab, put on nitrile gloves (never handle mercury with bare hands), and place a rimmed containment tray on a sturdy bench.',
        highlightPartKey: 'safetyTray',
      },
      {
        stepNumber: 2,
        title: 'Clean, dry, and level the glass plate',
        instruction:
          'Wash and dry the optically flat glass plate thoroughly so zero grease remains. Place it on the levelling table inside the tray and use a spirit level to make it strictly horizontal.',
        highlightPartKey: 'levellingTable',
      },
      {
        stepNumber: 3,
        title: 'Form a large flat-topped mercury drop',
        instruction:
          'Using a clean glass pipette, gently place pure mercury onto the centre of the glass plate until the drop diameter D is at least 2.0 cm and its top is clearly flat.',
        simulationNote: 'Select a large drop diameter D (at least 1.5–2.0 cm) below.',
        highlightPartKey: 'mercuryDrop',
      },
      {
        stepNumber: 4,
        title: 'Measure drop diameter D and adjust lighting',
        instruction:
          'Measure the horizontal drop diameter D with a millimetre scale and position the side lamp so the flat top edge of the mercury drop stands out sharply.',
        highlightPartKey: 'lampScale',
      },
      {
        stepNumber: 5,
        title: 'Record the glass plate base reading (R₀)',
        instruction:
          'Focus the travelling microscope horizontally onto a tiny chalk speck on the clean glass surface beside the drop and record the lower vertical scale reading R₀.',
        highlightPartKey: 'glassPlate',
      },
      {
        stepNumber: 6,
        title: 'Focus on the flat drop top (R₁) and find height h',
        instruction:
          'Raise the travelling microscope vertically in one smooth direction until the horizontal cross-wire sits tangent to the flat upper surface of the drop. Record R₁ and compute h = R₁ − R₀.',
        simulationNote: 'Align the travelling microscope cross-wire onto the flat drop top and record the reading.',
        highlightPartKey: 'travellingMicroscope',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least three different large drop sizes',
        instruction:
          'Add small portions of pure mercury to increase the drop diameter (for example 2.0, 3.5, 4.5, and 6.0 cm) and record h and h² for each flat-topped drop.',
        simulationNote: 'Record at least 3 readings at different large drop diameters below.',
        highlightPartKey: 'mercuryDrop',
      },
      {
        stepNumber: 8,
        title: 'Plot h² versus drop size D to verify the flat-top plateau',
        instruction:
          'Plot drop diameter D (cm) on the horizontal axis and h² (mm²) on the vertical axis. Confirm that h² levels off to a constant plateau for large flat drops.',
        simulationNote: 'Inspect your auto-scaled h² vs drop diameter graph below.',
        highlightPartKey: 'lampScale',
      },
      {
        stepNumber: 9,
        title: 'Calculate surface tension T with Quincke angle correction',
        instruction:
          'Compute T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)] using ρ = 13,595 kg/m³ and θ = 140°, compare against 0.465 N/m, and safely seal all mercury afterward.',
        simulationNote: 'Review the Calculation, Result, and Safety Precautions sections below.',
        highlightPartKey: 'safetyTray',
      },
    ],
  },
  'coefficient-of-viscosity-capillary': {
    instruments: [
      {
        id: 'pv-constant-head-tank',
        partKey: 'constantHeadTank',
        banglaName: 'Constant-Head Water Tank',
        englishName: 'Constant-Head Water Tank',
        whatItDoes:
          'Supplies water at a strictly steady pressure head P = ρgh using a continuous inlet and side overflow spout that locks the free surface height.',
        howToUse:
          'Keep a gentle stream entering the tank so excess water trickles continuously out of the overflow tube throughout every timing run.',
        commonMistakes:
          'Turning off the inlet tap during collection, which lets the water level drop and reduces pressure head h.',
        beforeStarting:
          'Check that the overflow tube drains freely into a sink and the tank stands securely on the vertical clamp.',
      },
      {
        id: 'pv-capillary-tube',
        partKey: 'capillaryTube',
        banglaName: 'Horizontal Glass Capillary Tube (r, ℓ)',
        englishName: 'Horizontal Glass Capillary Tube (r, ℓ)',
        whatItDoes:
          'Narrow, uniform-bore glass tube of inner radius r and length ℓ that restricts water to slow, steady laminar flow governed by Poiseuille’s law.',
        howToUse:
          'Connect horizontally to the tank outlet with clean rubber tubing and flush out any trapped air bubbles before timing.',
        commonMistakes:
          'Leaving the tube tilted or using an unverified radius r (since r appears to the fourth power, tiny errors in r cause large errors in η).',
        beforeStarting:
          'Rinse the bore with distilled water, verify its radius r and length ℓ, and level it horizontally.',
      },
      {
        id: 'pv-measuring-cylinder',
        partKey: 'measuringCylinder',
        banglaName: 'Graduated Measuring Cylinder (V)',
        englishName: 'Graduated Measuring Cylinder (V)',
        whatItDoes:
          'Collects the water leaving the capillary tip during a timed interval and measures its exact volume V in millilitres (mL = cm³).',
        howToUse:
          'Hold the cylinder cleanly under the dripping tip for the full timing interval, then read the bottom of the concave water meniscus at eye level.',
        commonMistakes:
          'Reading the top edge of the meniscus or viewing the scale from above/below (parallax error).',
        beforeStarting:
          'Empty and drain the cylinder cleanly so every run starts from 0.0 mL.',
      },
      {
        id: 'pv-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Laboratory Stopwatch (t)',
        englishName: 'Laboratory Stopwatch (t)',
        whatItDoes:
          'Measures the exact collection duration t (in seconds) needed to calculate volumetric flow rate Q = V/t.',
        howToUse:
          'Start the stopwatch the instant the cylinder moves beneath the capillary stream and stop it the instant you withdraw the cylinder.',
        commonMistakes:
          'Collecting for only 2–3 seconds, where human reaction time creates a large percentage error in t.',
        beforeStarting:
          'Reset the stopwatch to 0.0 s and plan to collect water for at least 15–30 seconds per head height.',
      },
      {
        id: 'pv-thermometer',
        partKey: 'thermometer',
        banglaName: 'Laboratory Thermometer (°C)',
        englishName: 'Laboratory Thermometer (°C)',
        whatItDoes:
          'Measures the water temperature in the constant-head tank so you know the exact water density ρ and temperature reference for η.',
        howToUse:
          'Suspend the thermometer bulb inside the tank water away from the glass walls and read the steady temperature before and after the run.',
        commonMistakes:
          'Forgetting to record temperature; water viscosity drops sharply as water warms up.',
        beforeStarting:
          'Let the water temperature settle for a minute and record it before starting measurements.',
      },
      {
        id: 'pv-clamp-scale',
        partKey: 'clampScale',
        banglaName: 'Vertical Scale & Stand (Head h)',
        englishName: 'Vertical Scale & Stand (Head h)',
        whatItDoes:
          'Holds the constant-head tank at selectable heights and measures the exact vertical pressure head h from the capillary axis to the tank water surface.',
        howToUse:
          'Raise or lower the tank clamp to vary h in clean steps and read the vertical distance h directly at eye level.',
        commonMistakes:
          'Measuring h from the table surface instead of from the centreline of the horizontal capillary tube.',
        beforeStarting:
          'Verify that the vertical scale is plumb and aligned with the capillary axis.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Clean and verify the capillary tube dimensions (r and ℓ)',
        instruction:
          'Rinse the glass capillary tube with clean distilled water to remove dust or grease. Measure its length ℓ with a metre scale and confirm its uniform inner radius r.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 2,
        title: 'Mount the capillary tube strictly horizontal',
        instruction:
          'Connect the capillary tube to the lower outlet of the constant-head tank and use a spirit level to ensure the tube is perfectly horizontal.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 3,
        title: 'Establish steady constant-head overflow',
        instruction:
          'Open the water supply tap gently until a small steady trickle flows out of the overflow spout, locking the free water level in the tank.',
        highlightPartKey: 'constantHeadTank',
      },
      {
        stepNumber: 4,
        title: 'Flush air bubbles and measure water temperature',
        instruction:
          'Let water run through the capillary tube until all trapped air bubbles escape. Dip the thermometer into the tank and note the steady water temperature and density ρ.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 5,
        title: 'Set a laminar pressure head h and measure it vertically',
        instruction:
          'Adjust the tank height to a moderate head h so water flows smoothly in the laminar regime (Reynolds number Re < 2000). Measure h vertically from the capillary axis to the overflow surface.',
        simulationNote: 'Choose capillary radius r, length ℓ, water temperature, and a laminar head height h below.',
        highlightPartKey: 'clampScale',
      },
      {
        stepNumber: 6,
        title: 'Collect water and time the flow carefully',
        instruction:
          'Place the empty measuring cylinder beneath the capillary tip while simultaneously starting the stopwatch. Collect water steadily for at least 15–30 seconds before stopping the watch.',
        simulationNote: 'Run the stopwatch to collect water in the cylinder, then stop flow before recording.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Read volume V at eye level and record V/t',
        instruction:
          'Read the lower meniscus of the collected water volume V (mL) at eye level and compute the volumetric flow rate Q = V/t (mL/s).',
        simulationNote: 'Add the reading to the observation table once flow is stopped.',
        highlightPartKey: 'measuringCylinder',
      },
      {
        stepNumber: 8,
        title: 'Repeat for at least three different pressure heads h',
        instruction:
          'Change the tank elevation to at least three different laminar head heights h (such as 10, 20, 30, and 40 cm) while keeping r, ℓ, and temperature unchanged, and record V and t for each.',
        simulationNote: 'Record at least 3 readings at different head heights h below.',
        highlightPartKey: 'clampScale',
      },
      {
        stepNumber: 9,
        title: 'Plot V/t versus h and calculate viscosity η',
        instruction:
          'Plot flow rate V/t (mL/s) against pressure head h (cm), find the best-fit straight-line slope m = d(V/t)/dh, convert to SI units, and compute η = (π·r⁴·ρ·g) / (8·ℓ·m) with percentage error.',
        simulationNote: 'Inspect your V/t vs h graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'constantHeadTank',
      },
    ],
  },
  'thermal-conductivity-copper-searle': {
    instruments: [
      {
        id: 'sc-steam-chamber',
        partKey: 'steamChamber',
        banglaName: 'Steam Boiler & Chamber (100°C)',
        englishName: 'Steam Boiler & Chamber (100°C)',
        whatItDoes:
          'Supplies continuous steam at 100°C to one end of the copper bar so a steady high-temperature heat source drives axial conduction.',
        howToUse:
          'Boil water steadily and circulate steam gently through the jacket around the hot end of the bar until steady state is achieved.',
        commonMistakes:
          'Letting the boiler run low or allowing condensed water to flood the steam jacket, dropping the hot-end temperature.',
        beforeStarting:
          'Check that steam inlet and exhaust drain tubes are clear and securely connected.',
      },
      {
        id: 'sc-copper-bar',
        partKey: 'copperBar',
        banglaName: 'Uniform Copper Bar (d, L)',
        englishName: 'Uniform Copper Bar (d, L)',
        whatItDoes:
          'Cylindrical copper specimen of diameter d (area A = πd²/4) with two drilled wells distance L = 10 cm apart through which axial heat conducts.',
        howToUse:
          'Measure diameter d at multiple positions with slide calipers and confirm well spacing L before enclosing the bar.',
        commonMistakes:
          'Using radius instead of diameter or forgetting to convert cm² to m² when computing cross-sectional area A.',
        beforeStarting:
          'Inspect the drilled thermometer wells to make sure they are clean and free of debris.',
      },
      {
        id: 'sc-lagging-box',
        partKey: 'laggingBox',
        banglaName: 'Insulating Lagging & Wooden Box',
        englishName: 'Insulating Lagging & Wooden Box',
        whatItDoes:
          'Thick felt or wool thermal insulation packed inside a wooden box around the copper bar to minimize radial heat loss to the room air.',
        howToUse:
          'Pack the wool or felt lagging snugly around the full length of the bar between the steam chamber and cooling coil before heating.',
        commonMistakes:
          'Leaving air gaps or unlagged sections of copper exposed, which causes side heat loss and lowers the measured K.',
        beforeStarting:
          'Confirm the wooden enclosure lid fits tightly around the thermometer stems with dry insulating packing inside.',
      },
      {
        id: 'sc-bar-thermometers',
        partKey: 'barThermometers',
        banglaName: 'Bar Thermometers (T₁ & T₂)',
        englishName: 'Bar Thermometers (T₁ & T₂)',
        whatItDoes:
          'Two precision thermometers placed in wells distance L apart to measure the steady axial temperature difference (T₁ − T₂) along the copper bar.',
        howToUse:
          'Add a drop of glycerin or mercury into each well for thermal contact, insert T₁ (hot side) and T₂ (cold side), and wait until readings stop rising.',
        commonMistakes:
          'Reading T₁ and T₂ before thermal steady state or leaving dry air gaps around the thermometer bulbs.',
        beforeStarting:
          'Check that both thermometers agree at room temperature and note their least count (0.1°C).',
      },
      {
        id: 'sc-cooling-coil',
        partKey: 'coolingCoil',
        banglaName: 'Cooling Water Coil & Thermometers (θ₁, θ₂)',
        englishName: 'Cooling Water Coil & Thermometers (θ₁, θ₂)',
        whatItDoes:
          'Helical copper tube wound around the cold end carrying steady water from a constant-head supply, with thermometers reading inlet θ₁ and outlet θ₂.',
        howToUse:
          'Adjust the pinch cock for a smooth steady water stream so the rise (θ₂ − θ₁) is clear (~5–20°C) and steady.',
        commonMistakes:
          'Setting the flow too fast (making θ₂ − θ₁ tiny and error-prone) or letting tap pressure fluctuate during collection.',
        beforeStarting:
          'Flush air bubbles from the spiral coil and confirm inlet temperature θ₁ is steady.',
      },
      {
        id: 'sc-collection-beaker',
        partKey: 'collectionBeaker',
        banglaName: 'Collection Beaker, Balance & Stopwatch',
        englishName: 'Collection Beaker, Balance & Stopwatch',
        whatItDoes:
          'Collects outlet cooling water over an accurately timed interval t (s) so the water mass m (g) and flow rate m/t can be measured.',
        howToUse:
          'Place the pre-weighed empty beaker under the outlet spout as you start the stopwatch, collect for 30–60 s, stop the watch, and weigh the water.',
        commonMistakes:
          'Forgetting to subtract the empty beaker mass or collecting for too few seconds.',
        beforeStarting:
          'Weigh and dry the beaker, tare the balance to 0.0 g, and reset the stopwatch to 0.0 s.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure bar diameter d and thermometer spacing L',
        instruction:
          'Use slide calipers at several points along the copper bar to measure its mean diameter d and compute cross-sectional area A = πd²/4. Confirm distance L between wells T₁ and T₂.',
        highlightPartKey: 'copperBar',
      },
      {
        stepNumber: 2,
        title: 'Pack insulating lagging around the copper bar',
        instruction:
          'Surround the copper bar snugly with dry felt or wool lagging inside its wooden enclosure to prevent radial heat loss from the bar sides.',
        highlightPartKey: 'laggingBox',
      },
      {
        stepNumber: 3,
        title: 'Mount all four precision thermometers',
        instruction:
          'Place a small drop of glycerin or mercury into wells T₁ and T₂ for good thermal contact, insert the bar thermometers, and place matched thermometers at the cooling water inlet (θ₁) and outlet (θ₂).',
        highlightPartKey: 'barThermometers',
      },
      {
        stepNumber: 4,
        title: 'Start steady cooling water through the coil',
        instruction:
          'Open the constant-head cold water supply through the spiral cooling coil and set a steady flow rate so water runs smoothly without air bubbles.',
        simulationNote: 'Choose the copper bar diameter d and an initial cooling water flow rate below.',
        highlightPartKey: 'coolingCoil',
      },
      {
        stepNumber: 5,
        title: 'Heat with steam until thermal steady state',
        instruction:
          'Pass continuous steam at 100°C into the steam chamber and watch T₁, T₂, θ₁, and θ₂ rise. Wait patiently until all four thermometer readings stay strictly constant.',
        simulationNote: 'Run steam heating until steady state is reached before collecting water.',
        highlightPartKey: 'steamChamber',
      },
      {
        stepNumber: 6,
        title: 'Record steady temperatures T₁, T₂, θ₁, and θ₂',
        instruction:
          'Once steady state is confirmed, carefully note T₁ and T₂ along the copper bar together with inlet water temperature θ₁ and outlet temperature θ₂.',
        highlightPartKey: 'barThermometers',
      },
      {
        stepNumber: 7,
        title: 'Collect cooling water and measure mass m in time t',
        instruction:
          'Place the tared beaker beneath the cooling water outlet while starting the stopwatch. Collect water steadily for at least 30–60 seconds, stop the watch, and weigh the collected mass m.',
        simulationNote: 'Collect water for at least 20 s at steady state, stop collection, and add the reading.',
        highlightPartKey: 'collectionBeaker',
      },
      {
        stepNumber: 8,
        title: 'Repeat for at least three different water flow rates',
        instruction:
          'Change the cooling water flow rate, wait for the temperatures to stabilize at the new steady state, and record T₁, T₂, θ₁, θ₂, m, and t for at least three distinct flow rates.',
        simulationNote: 'Record at least 3 steady-state readings at different flow rates below.',
        highlightPartKey: 'coolingCoil',
      },
      {
        stepNumber: 9,
        title: 'Plot Δθ vs flow rate and calculate K of copper',
        instruction:
          'Plot water temperature rise (θ₂ − θ₁) against flow rate (m/t), compute K = [m·s·(θ₂ − θ₁)·L] / [A·(T₁ − T₂)·t] for each reading, average K, and compare against ~400 W/(m·K).',
        simulationNote: 'Review your Δθ vs flow rate graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'copperBar',
      },
    ],
  },
  'platinum-resistance-thermometer': {
    instruments: [
      {
        id: 'prt-platinum-coil',
        partKey: 'platinumTube',
        banglaName: 'Platinum Resistance Thermometer Tube',
        englishName: 'Platinum Resistance Thermometer Tube',
        whatItDoes:
          'Contains a fine pure platinum wire wound non-inductively on a mica cross inside a protective glass or porcelain tube. Its resistance rises linearly with temperature.',
        howToUse:
          'Immerse the lower end deep enough into the bath so the entire platinum coil is surrounded evenly, and wait until the resistance stops drifting.',
        commonMistakes:
          'Taking a balance reading before the coil reaches thermal equilibrium with the bath, or bumping the fragile stem.',
        beforeStarting:
          'Verify all four terminals (two platinum leads P, P and two compensating leads C, C) are clean and clearly labelled.',
      },
      {
        id: 'prt-bath',
        partKey: 'tempBath',
        banglaName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
        englishName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
        whatItDoes:
          'Holds the thermometer at fixed reference temperatures — crushed ice (0°C), steady steam (100°C), intermediate calibration baths, or an unknown bath.',
        howToUse:
          'Stir water baths gently for uniform temperature, pack moist pure crushed ice snugly around the stem for 0°C, and keep steady steam flow for 100°C.',
        commonMistakes:
          'Using dirty ice or letting the thermometer bulb touch the hot bottom wall of a heated vessel.',
        beforeStarting:
          'Prepare clean crushed ice, check the steam hypsometer vent, and ensure the thermometer sits vertically at the centre of the bath.',
      },
      {
        id: 'prt-ratio-supply',
        partKey: 'ratioArms',
        banglaName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
        englishName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
        whatItDoes:
          'Two matched standard coils (P = Q = 10 Ω) and a low-current DC cell (~5 mA) with tapping key that power the bridge without self-heating the platinum wire.',
        howToUse:
          'Close the tapping key only briefly while checking galvanometer deflection so current stays minimal and coil self-heating is avoided.',
        commonMistakes:
          'Using a high voltage supply or keeping the key closed continuously, which warms the platinum coil by Joule heating (I²R).',
        beforeStarting:
          'Verify the series current-limiting resistor is connected so bridge current remains small (~5 mA).',
      },
      {
        id: 'prt-resistance-box',
        partKey: 'resistanceBox',
        banglaName: 'Resistance Box (R_box) & Dummy Leads',
        englishName: 'Resistance Box (R_box) & Dummy Leads',
        whatItDoes:
          'Provides known standard resistance R_box in series with the thermometer’s compensating dummy leads, cancelling copper lead resistance automatically.',
        howToUse:
          'Select an integer resistance value R_box close to the platinum coil resistance so the null balance point falls near the middle of the slide wire.',
        commonMistakes:
          'Forgetting to include the compensating dummy leads in series with R_box, or leaving plugs loose in the resistance box.',
        beforeStarting:
          'Firmly twist all unused brass plugs tight and check that the compensating terminals (C, C) are wired in series with R_box.',
      },
      {
        id: 'prt-slide-wire',
        partKey: 'slideWire',
        banglaName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
        englishName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
        whatItDoes:
          'Uniform 100 cm calibrated resistance wire (ρ = 0.02 Ω/cm) with a sliding jockey J that balances fractional resistance changes via Rₜ = R_box + 2ρ(l − 50).',
        howToUse:
          'Tap the jockey lightly along the wire near the centre until the galvanometer shows zero deflection, then read position l cleanly at eye level.',
        commonMistakes:
          'Scraping the jockey hard across the wire, which wears flat spots and ruins wire uniformity.',
        beforeStarting:
          'Confirm the 50 cm midpoint mark is clearly visible and the wire is clean and taut.',
      },
      {
        id: 'prt-galvanometer',
        partKey: 'galvanometer',
        banglaName: 'Centre-Zero Galvanometer (G)',
        englishName: 'Centre-Zero Galvanometer (G)',
        whatItDoes:
          'Detects tiny bridge imbalance currents between the P–Q junction and the sliding jockey, showing deflection left or right until exact null (0.0 div) is reached.',
        howToUse:
          'Watch the needle swing left or right as you test jockey positions; the true balance point lies exactly where the needle stays motionless at zero.',
        commonMistakes:
          'Recording a reading while the needle still deflects slightly off zero instead of fine-tuning to exact null.',
        beforeStarting:
          'Check that the mechanical zero of the galvanometer rests cleanly at 0 when no key is pressed.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Wire the Callendar–Griffiths bridge with dummy leads',
        instruction:
          'Connect the platinum coil leads (P, P) in the right bridge arm and the compensating dummy leads (C, C) in series with the resistance box R_box in the left arm, with equal ratio coils P = Q.',
        highlightPartKey: 'resistanceBox',
      },
      {
        stepNumber: 2,
        title: 'Set a very small bridge current to avoid self-heating',
        instruction:
          'Connect the low-voltage DC cell through a current-limiting resistor (~5 mA) and tapping key. Never pass large currents through the platinum wire, as Joule heating (I²R) raises its temperature.',
        highlightPartKey: 'ratioArms',
      },
      {
        stepNumber: 3,
        title: 'Immerse the thermometer in the Ice Point bath (0°C)',
        instruction:
          'Pack clean, moist crushed ice around the lower end of the platinum thermometer tube and wait until the coil reaches thermal equilibrium at 0°C.',
        simulationNote: 'Choose Ice Point (0°C) below to measure R₀.',
        highlightPartKey: 'tempBath',
      },
      {
        stepNumber: 4,
        title: 'Balance the bridge at 0°C to measure R₀',
        instruction:
          'Set R_box close to the coil resistance (e.g., 10 Ω) and tap the jockey along the 100 cm wire until the centre-zero galvanometer shows exact zero deflection. Record l and R₀ = R_box + 2ρ(l − 50).',
        simulationNote: 'Adjust Resistance Box R and slide the jockey until the galvanometer reads zero, then record the reading.',
        highlightPartKey: 'galvanometer',
      },
      {
        stepNumber: 5,
        title: 'Measure resistance at intermediate known baths',
        instruction:
          'Transfer the thermometer to constant-temperature water baths (such as 25°C, 50°C, or 75°C), allow thermal equilibrium, re-balance the bridge to null, and record each resistance.',
        simulationNote: 'Measure additional known bath temperatures to strengthen your R vs t straight line.',
        highlightPartKey: 'platinumTube',
      },
      {
        stepNumber: 6,
        title: 'Measure steam-point resistance R₁₀₀ at 100°C',
        instruction:
          'Suspend the platinum tube inside a steady steam hypsometer at 100°C (above boiling water). Increase R_box so null stays near the wire centre, balance the galvanometer to zero, and record R₁₀₀.',
        simulationNote: 'Select Steam Point (100°C), balance the bridge, and add R₁₀₀ to the table.',
        highlightPartKey: 'slideWire',
      },
      {
        stepNumber: 7,
        title: 'Measure resistance Rₜ in the Unknown Bath',
        instruction:
          'Place the thermometer into the unknown-temperature bath, wait for steady equilibrium, balance the Callendar–Griffiths bridge carefully to null, and record the measured resistance Rₜ.',
        simulationNote: 'Select Unknown Bath (?°C), find the exact null point, and add Rₜ to the table.',
        highlightPartKey: 'tempBath',
      },
      {
        stepNumber: 8,
        title: 'Plot R versus t and determine the slope and α',
        instruction:
          'Plot measured resistance R (Ω) on the vertical axis against known temperature t (°C) on the horizontal axis. Draw the best-fit straight line, measure its slope m = dR/dt, and compute α = slope / R₀.',
        simulationNote: 'Inspect your auto-scaled R vs t straight-line graph and slope below.',
        highlightPartKey: 'slideWire',
      },
      {
        stepNumber: 9,
        title: 'Compute unknown temperature t and percentage error',
        instruction:
          'Calculate the unknown bath temperature using t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀). Compare your measured α against the standard value of pure platinum (0.00385 °C⁻¹) to find percentage error.',
        simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'galvanometer',
      },
    ],
  },
  'thermo-emf-thermocouple': {
    instruments: [
      {
        id: 'te-copper-constantan',
        partKey: 'copperConstantan',
        banglaName: 'Copper–Constantan Thermocouple Wires',
        englishName: 'Copper–Constantan Thermocouple Wires',
        whatItDoes:
          'Two dissimilar metal wires (pure Copper and Constantan alloy) joined at a hot junction and a cold junction to generate a temperature-dependent Seebeck emf E = a·t + b·t².',
        howToUse:
          'Keep the two insulated wires cleanly separated except at the twisted/soldered hot and cold junctions, and connect the free Copper ends to the measuring terminals.',
        commonMistakes:
          'Letting bare Copper and Constantan strands touch partway along their length, which creates a false extra junction.',
        beforeStarting:
          'Inspect both junctions for clean, tight electrical contact and verify the glass insulating sleeves are intact.',
      },
      {
        id: 'te-cold-ice-bath',
        partKey: 'coldIceBath',
        banglaName: 'Cold Junction Ice Bath (0°C)',
        englishName: 'Cold Junction Ice Bath (0°C)',
        whatItDoes:
          'Holds the reference cold junction firmly at 0.0°C using pure melting crushed ice and distilled water so thermo-emf is measured against a fixed zero point.',
        howToUse:
          'Pack finely crushed ice snugly around the glass test tube holding the cold junction and replenish ice as it melts.',
        commonMistakes:
          'Leaving the cold junction exposed to room air (~25°C) or letting the ice melt away, which lowers every E reading by ~1 mV.',
        beforeStarting:
          'Prepare fresh crushed ice from clean water and check that the cold junction rests deep inside the slush at 0°C.',
      },
      {
        id: 'te-hot-bath',
        partKey: 'hotBath',
        banglaName: 'Heated Oil / Sand Bath (0–300°C)',
        englishName: 'Heated Oil / Sand Bath (0–300°C)',
        whatItDoes:
          'Provides uniform, controllable heating for the hot junction from room temperature up to 300°C without open-flame fluctuations.',
        howToUse:
          'Heat gradually with the electric mantle or burner and stir gently so the hot junction and thermometer reach uniform temperature at each step.',
        commonMistakes:
          'Heating too fast so the thermometer lags behind the metal junction, or resting the junction directly on the hot vessel floor.',
        beforeStarting:
          'Ensure the bath sits safely on a heatproof stand and never exceed the safe temperature rating of the oil or sand bath.',
      },
      {
        id: 'te-hot-thermometer',
        partKey: 'hotThermometer',
        banglaName: 'High-Range Thermometer (0–360°C)',
        englishName: 'High-Range Thermometer (0–360°C)',
        whatItDoes:
          'Measures the hot junction temperature t (°C) accurately across the full 0–300°C experimental range.',
        howToUse:
          'Suspend the thermometer bulb right beside the hot junction at the same immersion depth and read the mercury column at eye level.',
        commonMistakes:
          'Using a standard 0–110°C thermometer above 100°C, which can burst the glass stem, or reading from an angle (parallax error).',
        beforeStarting:
          'Confirm the thermometer range covers at least 300°C and that the mercury thread is unbroken.',
      },
      {
        id: 'te-measuring-meter',
        partKey: 'measuringMeter',
        banglaName: 'Millivoltmeter / Galvanometer',
        englishName: 'Millivoltmeter / Galvanometer',
        whatItDoes:
          'Either reads thermo-emf E directly in millivolts (high-impedance millivoltmeter) or detects exact zero current (centre-zero galvanometer) when balancing a potentiometer.',
        howToUse:
          'Check the zero reading with both junctions at 0°C, observe the live deflection cleanly, and match polarity (+ Copper lead to + terminal).',
        commonMistakes:
          'Reversing the Copper leads (giving negative deflection) or recording a potentiometer reading while the galvanometer is still off zero.',
        beforeStarting:
          'Verify mechanical zero on the meter dial and tighten the binding screws cleanly.',
      },
      {
        id: 'te-potentiometer-wire',
        partKey: 'potentiometerWire',
        banglaName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
        englishName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
        whatItDoes:
          'Calibrated 100 cm low-range resistance wire with uniform potential gradient k = 0.16 mV/cm (0–16 mV full scale) for zero-current null measurement of E = k·l.',
        howToUse:
          'Tap the sliding jockey lightly along the calibrated wire until the galvanometer shows zero deflection, then read balance length l (cm).',
        commonMistakes:
          'Dragging the jockey hard along the wire or forgetting to confirm the wire gradient k before taking readings.',
        beforeStarting:
          'Confirm the auxiliary driver cell and series resistance keep the potential gradient steady at 0.16 mV/cm.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect and connect the Copper–Constantan thermocouple',
        instruction:
          'Check that the Copper and Constantan wires are cleanly joined at both ends and insulated along their lengths. Connect the two free Copper leads to the millivoltmeter or potentiometer terminals.',
        highlightPartKey: 'copperConstantan',
      },
      {
        stepNumber: 2,
        title: 'Place the cold junction in melting crushed ice (0°C)',
        instruction:
          'Pack a beaker or Dewar flask with finely crushed clean ice and a little distilled water, and immerse the cold junction deeply so its temperature stays locked at 0°C.',
        highlightPartKey: 'coldIceBath',
      },
      {
        stepNumber: 3,
        title: 'Mount the hot junction and 0–360°C thermometer together',
        instruction:
          'Lower the hot junction and the bulb of the high-range thermometer side by side into the centre of the oil or sand bath without touching the vessel bottom.',
        highlightPartKey: 'hotThermometer',
      },
      {
        stepNumber: 4,
        title: 'Check the zero reference reading at 0°C',
        instruction:
          'Confirm that when both junctions are at 0°C, there is no temperature difference and the thermo-emf reads 0.00 mV with zero offset error.',
        highlightPartKey: 'measuringMeter',
      },
      {
        stepNumber: 5,
        title: 'Choose direct millivoltmeter or null potentiometer mode',
        instruction:
          'Use a high-impedance digital millivoltmeter for direct E (mV) readings, or switch to a calibrated low-range slide-wire potentiometer (k = 0.16 mV/cm) for zero-current null measurements.',
        simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
        highlightPartKey: 'potentiometerWire',
      },
      {
        stepNumber: 6,
        title: 'Heat the hot junction in steady steps from 50°C to 300°C',
        instruction:
          'Warm the oil or sand bath gently to a target temperature (such as 50°C, 100°C, 150°C, 200°C, 250°C, and 300°C), stir smoothly, and let the thermometer stabilize before reading.',
        simulationNote: 'Set the hot junction temperature between 50°C and 300°C while keeping the cold junction in ice.',
        highlightPartKey: 'hotBath',
      },
      {
        stepNumber: 7,
        title: 'Measure thermo-emf E (and balance null if using potentiometer)',
        instruction:
          'Read E directly in millivolts on the millivoltmeter—or slide the potentiometer jockey until the centre-zero galvanometer reads zero deflection and compute E = k·l.',
        simulationNote: 'In Potentiometer mode, balance the galvanometer to null, then add the reading to the table.',
        highlightPartKey: 'measuringMeter',
      },
      {
        stepNumber: 8,
        title: 'Verify the cold junction ice bath and collect at least 4–6 points',
        instruction:
          'Check between readings that melting ice still surrounds the cold junction at 0°C, and gather readings across the 50°C–300°C range so the slight quadratic bend is clearly visible.',
        simulationNote: 'Record at least 3 readings at distinct hot junction temperatures (up to 300°C).',
        highlightPartKey: 'coldIceBath',
      },
      {
        stepNumber: 9,
        title: 'Plot E vs t, fit E = a·t + b·t², and find Seebeck slope S',
        instruction:
          'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabolic curve E = a·t + b·t², calculate the Seebeck coefficient S = dE/dt = a + 2bt at 100°C, and find the percentage error.',
        simulationNote: 'Inspect your auto-scaled E vs t curve, fitted coefficients, and final result below.',
        highlightPartKey: 'copperConstantan',
      },
    ],
  },
  'calibration-thermocouple-neutral-temp': {
    instruments: [
      {
        id: 'cnt-thermocouple-pair',
        partKey: 'thermocouplePair',
        banglaName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
        englishName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
        whatItDoes:
          'Dissimilar Copper and Iron wires joined at hot and cold junctions whose thermo-emf rises to a peak at neutral temperature tₙ (≈ 270°C) and then falls according to E = a·t − b·t².',
        howToUse:
          'Insulate the hot-end wires inside ceramic or glass beads for high-temperature safety and connect the clean free Copper leads to the meter or potentiometer.',
        commonMistakes:
          'Allowing bare wires to touch outside the welded junctions, which short-circuits the emf.',
        beforeStarting:
          'Check both junctions for solid contact and make sure the high-temperature insulation near the hot end is undamaged.',
      },
      {
        id: 'cnt-ice-bath',
        partKey: 'iceBath',
        banglaName: 'Cold Junction Ice Bath (0°C)',
        englishName: 'Cold Junction Ice Bath (0°C)',
        whatItDoes:
          'Locks the cold reference junction at exactly 0.0°C using melting crushed ice and water so E = a·t − b·t² and tᵢ = 2tₙ hold cleanly.',
        howToUse:
          'Pack finely crushed ice firmly around the closed glass tube holding the cold junction and top up ice whenever water accumulates.',
        commonMistakes:
          'Letting the ice melt away or leaving the cold junction in room air (~25°C), which shifts every E reading downward.',
        beforeStarting:
          'Fill the beaker or thermos with fresh crushed pure ice and confirm the cold junction sits deep inside the slush.',
      },
      {
        id: 'cnt-sand-furnace',
        partKey: 'sandFurnace',
        banglaName: 'High-Temp Sand Bath / Furnace (0–400°C)',
        englishName: 'High-Temp Sand Bath / Furnace (0–400°C)',
        whatItDoes:
          'Heats the hot junction evenly up to 400°C—well past the neutral temperature peak—so both rising and falling branches of the calibration parabola can be measured.',
        howToUse:
          'Raise the heater power slowly in clean steps (e.g., every 50°C) and wait for steady temperature before reading.',
        commonMistakes:
          'Stopping heating near 200°C before reaching the maximum, or heating too rapidly so the thermometer lags behind.',
        beforeStarting:
          'Place the furnace on a heat-resistant mat and handle hot ceramic sleeves with tongs.',
      },
      {
        id: 'cnt-high-thermometer',
        partKey: 'highRangeThermometer',
        banglaName: 'High-Range Thermometer (0–450°C)',
        englishName: 'High-Range Thermometer (0–450°C)',
        whatItDoes:
          'Measures the hot junction temperature t accurately across the full 0°C–400°C calibration range.',
        howToUse:
          'Mount its bulb right next to the hot junction bead at the same depth in the sand bath and read at eye level.',
        commonMistakes:
          'Using a low-range 110°C lab thermometer or reading the scale at an angle.',
        beforeStarting:
          'Verify the scale extends cleanly above 400°C and that the liquid column has no air breaks.',
      },
      {
        id: 'cnt-emf-meter',
        partKey: 'emfMeter',
        banglaName: 'Millivoltmeter / Centre-Zero Galvanometer',
        englishName: 'Millivoltmeter / Centre-Zero Galvanometer',
        whatItDoes:
          'Reads thermo-emf E directly in millivolts (0–2.5 mV scale) or indicates exact null balance (0.00 div) when paired with the slide-wire potentiometer.',
        howToUse:
          'Verify 0.000 mV when both junctions are at 0°C, watch E climb to a maximum and then fall as heating continues beyond tₙ.',
        commonMistakes:
          'Recording a potentiometer value before the galvanometer needle settles strictly at zero.',
        beforeStarting:
          'Check mechanical zero and confirm matching lead polarity at the meter terminals.',
      },
      {
        id: 'cnt-pot-wire',
        partKey: 'potWire',
        banglaName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
        englishName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
        whatItDoes:
          'Calibrated 100 cm resistance wire (0–2.5 mV full scale) enabling zero-current null measurements of E = k·l with zero lead-resistance drop.',
        howToUse:
          'Tap the sliding jockey gently along the calibrated wire until the galvanometer reads zero, then note balance length l (cm).',
        commonMistakes:
          'Scraping the jockey across the wire or ignoring the wire potential gradient k.',
        beforeStarting:
          'Confirm the auxiliary driver battery is steady so gradient k remains fixed at 0.025 mV/cm.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect and connect the Copper–Iron (Cu–Fe) thermocouple',
        instruction:
          'Check that the Copper and Iron wires are cleanly joined at both ends with heat-resistant insulation near the hot junction. Connect the free Copper leads to the millivoltmeter or potentiometer.',
        highlightPartKey: 'thermocouplePair',
      },
      {
        stepNumber: 2,
        title: 'Immerse the cold junction in melting crushed ice (0°C)',
        instruction:
          'Pack clean crushed ice and a little distilled water into the reference flask and place the cold junction deeply inside so its temperature remains strictly 0°C throughout the entire experiment.',
        highlightPartKey: 'iceBath',
      },
      {
        stepNumber: 3,
        title: 'Mount the hot junction and 0–450°C thermometer in the furnace',
        instruction:
          'Position the hot junction bead and the high-range thermometer bulb side by side at the centre of the sand bath or electric furnace without touching the heated walls.',
        highlightPartKey: 'highRangeThermometer',
      },
      {
        stepNumber: 4,
        title: 'Verify the zero-emf check at 0°C',
        instruction:
          'Confirm that with both junctions at 0°C there is zero temperature difference and the meter reads 0.000 mV.',
        highlightPartKey: 'emfMeter',
      },
      {
        stepNumber: 5,
        title: 'Choose direct millivoltmeter or zero-current potentiometer mode',
        instruction:
          'Measure E directly using the high-impedance millivoltmeter, or use the calibrated low-range slide-wire potentiometer (k = 0.025 mV/cm) for zero-current null measurements.',
        simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
        highlightPartKey: 'potWire',
      },
      {
        stepNumber: 6,
        title: 'Record rising-branch readings from 50°C up toward the peak',
        instruction:
          'Heat the sand bath gradually in clean steps (such as 50°C, 100°C, 150°C, 200°C, and 250°C). At each steady temperature, read E (or balance the potentiometer to null) and notice E rising more slowly as it nears the maximum.',
        simulationNote: 'Record readings across the rising branch while keeping the cold junction in melting ice.',
        highlightPartKey: 'sandFurnace',
      },
      {
        stepNumber: 7,
        title: 'Continue heating beyond the maximum up to 400°C',
        instruction:
          'Keep heating past the peak into 300°C, 350°C, and 400°C and observe thermo-emf E clearly starting to fall. Record at least 5 total readings including points on the falling side beyond the maximum.',
        simulationNote: 'Include readings past the maximum (e.g., 300°C, 350°C, 400°C) before unlocking the result.',
        highlightPartKey: 'sandFurnace',
      },
      {
        stepNumber: 8,
        title: 'Check the cold junction ice bath throughout the run',
        instruction:
          'Periodically verify that melting crushed ice still surrounds the cold junction at 0°C so the zero reference does not drift upward during high-temperature heating.',
        highlightPartKey: 'iceBath',
      },
      {
        stepNumber: 9,
        title: 'Plot the E vs t parabola and find tₙ and tᵢ',
        instruction:
          'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabola E = a·t − b·t², locate the maximum to find neutral temperature tₙ = a / (2b), compute inversion temperature tᵢ = 2tₙ, and calculate percentage error.',
        simulationNote: 'Inspect your parabolic E vs t graph, maximum marker, and final result below.',
        highlightPartKey: 'thermocouplePair',
      },
    ],
  },
  'coefficient-of-linear-expansion': {
    instruments: [
      {
        id: 'le-metal-rod',
        partKey: 'metalRod',
        banglaName: 'Metal Test Rod (L₀)',
        englishName: 'Metal Test Rod (L₀)',
        whatItDoes:
          'Uniform cylindrical rod (Copper, Brass, Iron, or Aluminium) of known initial length L₀ whose tiny thermal elongation ΔL is measured to find α.',
        howToUse:
          'Measure L₀ carefully at room temperature with a metre scale, then seat one end firmly against the fixed stop inside the steam jacket.',
        commonMistakes:
          'Touching the hot rod with bare fingers after heating or failing to keep one end anchored solidly against the fixed stop.',
        beforeStarting:
          'Verify the rod ends are clean, flat, and dry, and measure its initial length L₀ at room temperature.',
      },
      {
        id: 'le-steam-jacket',
        partKey: 'steamJacket',
        banglaName: 'Insulated Steam Jacket',
        englishName: 'Insulated Steam Jacket',
        whatItDoes:
          'Cylindrical metallic sleeve surrounding the test rod that circulates hot water or steam evenly along the full length L₀.',
        howToUse:
          'Keep the steam inlet open and the lower condensate drain free so hot vapour bathes the rod uniformly from end to end.',
        commonMistakes:
          'Recording expansion before the jacket reaches steady temperature, or letting condensed water pool inside the jacket.',
        beforeStarting:
          'Inspect rubber bungs and tubing connections so steam cannot leak toward your hands or face.',
      },
      {
        id: 'le-steam-boiler',
        partKey: 'steamBoiler',
        banglaName: 'Steam Generator / Heater',
        englishName: 'Steam Generator / Heater',
        whatItDoes:
          'Supplies steady heated vapour or hot water into the jacket to raise the rod from room temperature T₁ up to steady temperatures T₂ (up to 100°C).',
        howToUse:
          'Maintain a gentle, continuous steam flow and route the exhaust hose safely into a sink or condensate beaker.',
        commonMistakes:
          'Letting the boiler boil dry or pointing the steam exhaust toward the bench.',
        beforeStarting:
          'Fill the boiler safely with water and verify all rubber inlet and outlet hoses are secure.',
      },
      {
        id: 'le-thermometer',
        partKey: 'thermometer',
        banglaName: 'Jacket Thermometer (0–110°C)',
        englishName: 'Jacket Thermometer (0–110°C)',
        whatItDoes:
          'Reads the initial room temperature T₁ and the steady elevated temperature T₂ inside the steam jacket so you can compute ΔT = T₂ − T₁.',
        howToUse:
          'Insert the thermometer bulb through the rubber stopper near the centre of the jacket and read the mercury level at eye level once it stops rising.',
        commonMistakes:
          'Reading the thermometer while the column is still moving upward or viewing it at an oblique angle (parallax).',
        beforeStarting:
          'Check the 0–110°C scale divisions and record the initial steady room temperature T₁.',
      },
      {
        id: 'le-micrometer-head',
        partKey: 'micrometerHead',
        banglaName: 'Micrometer Screw / Spherometer (LC = 0.01 mm)',
        englishName: 'Micrometer Screw / Spherometer (LC = 0.01 mm)',
        whatItDoes:
          'Precision fine-thread screw head (least count 0.01 mm) mounted at the free end of the rod to measure expansion ΔL (typically 0.1–1.8 mm) accurately.',
        howToUse:
          'Back off the screw before heating, wait for steady temperature, then advance smoothly in one direction until gentle contact is made.',
        commonMistakes:
          'Leaving the screw pressed against the rod during heating (which jams or bends the rod) or twisting back and forth (backlash error).',
        beforeStarting:
          'Confirm the pitch (0.5 mm or 1.0 mm) and least count (0.01 mm), and verify smooth thread movement.',
      },
      {
        id: 'le-contact-circuit',
        partKey: 'contactCircuit',
        banglaName: 'Electrical Contact Lamp / Buzzer',
        englishName: 'Electrical Contact Lamp / Buzzer',
        whatItDoes:
          'Low-voltage indicator circuit wired across the metal rod and screw tip that lights up at the exact instant of gentle metallic touch.',
        howToUse:
          'Stop advancing the micrometer or spherometer screw the moment the green contact lamp illuminates so zero mechanical force compresses the rod.',
        commonMistakes:
          'Continuing to tighten the screw after the lamp lights, which compresses the frame and gives a false smaller ΔL.',
        beforeStarting:
          'Test the indicator lamp by touching the screw gently to the cold rod at room temperature T₁.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure initial rod length L₀ at room temperature',
        instruction:
          'Lay the dry metal rod (Copper, Brass, Iron, or Aluminium) along a metre scale at room temperature and measure its initial length L₀ three times to get an accurate mean.',
        highlightPartKey: 'metalRod',
      },
      {
        stepNumber: 2,
        title: 'Mount the rod inside the steam jacket',
        instruction:
          'Slide the metal rod through the rubber stoppers of the steam jacket so one end rests squarely against the fixed anchor stop and the free end faces the micrometer or spherometer screw.',
        highlightPartKey: 'steamJacket',
      },
      {
        stepNumber: 3,
        title: 'Record initial temperature T₁ and cold reference contact',
        instruction:
          'Insert the 0–110°C thermometer into the jacket port and record steady room temperature T₁. Bring the micrometer or spherometer tip gently into electrical contact with the cold rod to establish the zero reference.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 4,
        title: 'Back off the screw before heating',
        instruction:
          'Turn the micrometer or spherometer screw outward by at least 2 mm so the metal rod has clear space to expand freely without jamming against the screw tip.',
        highlightPartKey: 'micrometerHead',
      },
      {
        stepNumber: 5,
        title: 'Heat the jacket and wait for a steady temperature T₂',
        instruction:
          'Pass hot water or steam steadily through the jacket. Do not rush—wait until the jacket thermometer stops rising and stays completely steady at T₂ for at least 2–3 minutes. Never touch the hot rod or steam jacket.',
        simulationNote: 'Set your temperature rise ΔT below and confirm the jacket is at Steady Temperature.',
        highlightPartKey: 'steamBoiler',
      },
      {
        stepNumber: 6,
        title: 'Bring the screw into light contact and read expansion ΔL',
        instruction:
          'Turn the micrometer or spherometer screw smoothly in one direction (to avoid backlash) until the contact lamp just lights up. Stop immediately without over-tightening and read expansion ΔL (mm).',
        simulationNote: 'Adjust the micrometer/spherometer screw to exact contact and record the reading.',
        highlightPartKey: 'contactCircuit',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least three steady temperature rises',
        instruction:
          'Keep the same metal rod and initial length L₀ unchanged, back off the screw, raise the jacket to at least 3–5 steady temperatures (such as ΔT = 15, 30, 45, 60, and 75°C), and measure ΔL at each step.',
        simulationNote: 'Record at least 3 different steady ΔT readings to unlock the graph slope and α.',
        highlightPartKey: 'metalRod',
      },
      {
        stepNumber: 8,
        title: 'Plot ΔL versus ΔT and measure the best-fit slope',
        instruction:
          'Plot temperature rise ΔT (°C) on the horizontal axis and linear expansion ΔL (mm) on the vertical axis. Draw the best-fit straight line and calculate its slope m = d(ΔL)/d(ΔT) in mm/°C.',
        simulationNote: 'Inspect your auto-scaled ΔL vs ΔT graph and best-fit slope below.',
        highlightPartKey: 'micrometerHead',
      },
      {
        stepNumber: 9,
        title: 'Calculate α from slope and check percentage error',
        instruction:
          'Divide the slope m (mm/°C) by the original length L₀ (mm) to obtain α = m / L₀ in °C⁻¹, compare against the standard value for your chosen metal, and compute the percentage error.',
        simulationNote: 'Review your Calculation, Result, and Safety Precautions sections below.',
        highlightPartKey: 'steamJacket',
      },
    ],
  },
  'specific-heat-calorimeter': {
    instruments: [
      {
        id: 'sh-calorimeter',
        partKey: 'calorimeterVessel',
        banglaName: 'Copper Calorimeter & Water Equivalent (W)',
        englishName: 'Copper Calorimeter & Water Equivalent (W)',
        whatItDoes:
          'Thin, polished cylindrical copper vessel holding mass m_w of cool water. Its own heat capacity is expressed as water equivalent W = m_c·s_c / s_w.',
        howToUse:
          'Weigh empty with its stirrer to find W, fill two-thirds with cool distilled water, and re-weigh to find exact water mass m_w.',
        commonMistakes:
          'Forgetting to add the water equivalent W to m_w, or overfilling the vessel so water splashes out when the metal drops in.',
        beforeStarting:
          'Polish the outside of the copper vessel dry so radiative heat loss stays as small as possible.',
      },
      {
        id: 'sh-enclosure',
        partKey: 'woodenEnclosure',
        banglaName: 'Insulated Wooden Jacket & Lid',
        englishName: 'Insulated Wooden Jacket & Lid',
        whatItDoes:
          'Cotton-lined wooden outer box and slotted cover that shield the copper calorimeter from room drafts, conduction, and radiation.',
        howToUse:
          'Place the calorimeter cleanly on the cork pads inside the wooden box and close the lid immediately after dropping the hot solid.',
        commonMistakes:
          'Leaving the calorimeter exposed on a cold bench or leaving the lid open while the mixture warms up.',
        beforeStarting:
          'Check that the cotton wool or felt lining inside the jacket is completely dry.',
      },
      {
        id: 'sh-steam-heater',
        partKey: 'steamHeater',
        banglaName: 'Regnault Steam Heater (θ₂)',
        englishName: 'Regnault Steam Heater (θ₂)',
        whatItDoes:
          'Double-walled vertical heater where steam circulates through the outer jacket to warm the metal pieces inside a dry central tube to steady temperature θ₂.',
        howToUse:
          'Heat the metal pieces until the upper thermometer remains completely steady at θ₂, then slide the bottom trap open over the calorimeter for a quick drop.',
        commonMistakes:
          'Removing the metal before its temperature steadies or allowing steam water droplets to wet the solid.',
        beforeStarting:
          'Confirm the inner specimen tube is dry and the steam boiler has enough water for steady heating.',
      },
      {
        id: 'sh-metal-pieces',
        partKey: 'metalPieces',
        banglaName: 'Dry Metal Pieces (m_m)',
        englishName: 'Dry Metal Pieces (m_m)',
        whatItDoes:
          'Weighed solid pieces of Copper, Brass, Iron, or Aluminium heated to θ₂ and dropped into cool water so heat lost equals heat gained.',
        howToUse:
          'Weigh cleanly on a balance, heat uniformly inside the dry steam chamber, and transfer swiftly into the calorimeter without splashing.',
        commonMistakes:
          'Transferring slowly through room air (losing heat before entering water) or touching hot metal pieces with bare fingers.',
        beforeStarting:
          'Dry the pieces thoroughly with clean cloth before weighing mass m_m.',
      },
      {
        id: 'sh-thermometer',
        partKey: 'calorimeterThermometer',
        banglaName: 'Precision Thermometer (0.1°C)',
        englishName: 'Precision Thermometer (0.1°C)',
        whatItDoes:
          'Reads the initial water temperature θ₁ and the steady final equilibrium temperature θ of the water-metal mixture accurately.',
        howToUse:
          'Suspend the bulb in the middle of the water away from the hot metal pieces and walls, and read the mercury column at eye level.',
        commonMistakes:
          'Letting the bulb rest directly on the hot metal at the bottom or using the thermometer itself to stir the water.',
        beforeStarting:
          'Check the 0.1°C scale markings and verify θ₁ is completely steady before dropping the solid.',
      },
      {
        id: 'sh-stirrer',
        partKey: 'stirrerBalance',
        banglaName: 'Copper Stirrer & Digital Balance',
        englishName: 'Copper Stirrer & Digital Balance',
        whatItDoes:
          'The balance measures masses m_m and m_w cleanly, while the loop stirrer mixes the water gently after the hot solid drops in.',
        howToUse:
          'Move the stirrer up and down gently and steadily after transfer until the thermometer stops rising at equilibrium temperature θ.',
        commonMistakes:
          'Stirring violently (splashing water out) or forgetting to stir (leaving warm water layered near the top).',
        beforeStarting:
          'Weigh the stirrer together with the empty calorimeter so its heat capacity is included in W.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Weigh the dry calorimeter and find water equivalent W',
        instruction:
          'Weigh the clean, dry copper calorimeter along with its copper stirrer on a balance to get m_c and compute its water equivalent W = m_c · s_c / s_w.',
        highlightPartKey: 'calorimeterVessel',
      },
      {
        stepNumber: 2,
        title: 'Add cool distilled water and weigh water mass m_w',
        instruction:
          'Pour cool distilled water until the calorimeter is roughly two-thirds full, weigh again to find water mass m_w, and seat the vessel inside its wooden insulating jacket.',
        highlightPartKey: 'woodenEnclosure',
      },
      {
        stepNumber: 3,
        title: 'Weigh the dry metal pieces (m_m) and load the steam heater',
        instruction:
          'Weigh a known mass m_m of dry Copper, Brass, Iron, or Aluminium pieces and place them inside the dry central tube of the steam heater.',
        simulationNote: 'Choose the metal material, rod/piece mass m_m, and water mass m_w below.',
        highlightPartKey: 'metalPieces',
      },
      {
        stepNumber: 4,
        title: 'Heat the solid to a steady hot temperature θ₂',
        instruction:
          'Pass steam steadily through the heater jacket and wait until the heater thermometer holds a steady temperature θ₂ (up to 100°C) for 3–5 minutes.',
        highlightPartKey: 'steamHeater',
      },
      {
        stepNumber: 5,
        title: 'Record steady initial water temperature θ₁',
        instruction:
          'Stir the cool calorimeter water gently, let the 0.1°C thermometer settle, and read the initial temperature θ₁ at eye level.',
        highlightPartKey: 'calorimeterThermometer',
      },
      {
        stepNumber: 6,
        title: 'Transfer the hot metal quickly into the calorimeter',
        instruction:
          'Slide the calorimeter cleanly beneath the heater chute and drop the hot metal pieces swiftly into the water without splashing, then close the lid immediately.',
        simulationNote: 'Click Drop Hot Metal & Stir below to transfer the heated pieces into the water.',
        highlightPartKey: 'metalPieces',
      },
      {
        stepNumber: 7,
        title: 'Stir gently and read final equilibrium temperature θ',
        instruction:
          'Move the copper stirrer up and down gently and continuously while watching the thermometer. Record the highest steady temperature θ once the column stops rising.',
        simulationNote: 'Confirm the mixture is gently stirred and add the reading to the table.',
        highlightPartKey: 'stirrerBalance',
      },
      {
        stepNumber: 8,
        title: 'Repeat with at least three different metal masses m_m',
        instruction:
          'Using fresh cool water at θ₁ for the same metal, repeat the transfer and mixing procedure for at least 3–5 different masses m_m (such as 40 g, 80 g, 120 g, and 160 g).',
        simulationNote: 'Record at least 3 different metal masses m_m to unlock the mean specific heat s.',
        highlightPartKey: 'calorimeterVessel',
      },
      {
        stepNumber: 9,
        title: 'Plot θ versus m_m and calculate specific heat s',
        instruction:
          'Plot final equilibrium temperature θ (°C) against metal mass m_m (g), compute s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)] for each trial, average s, and find percentage error.',
        simulationNote: 'Inspect your θ vs m_m graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'calorimeterThermometer',
      },
    ],
  },
  'ohms-law': {
    instruments: [
      {
        id: 'ohm-battery',
        partKey: 'dcBattery',
        banglaName: 'DC Battery Eliminator (6 V Supply)',
        englishName: 'DC Battery Eliminator (6 V Supply)',
        whatItDoes:
          'Supplies a steady direct current (DC) electromotive force (6.0 V) that drives current I around the series circuit.',
        howToUse:
          'Connect the positive (+) red terminal toward the ammeter positive terminal and the negative (−) black terminal through the plug key and rheostat.',
        commonMistakes:
          'Reversing the battery polarity, which drives analog ammeter and voltmeter pointers backward below zero.',
        beforeStarting:
          'Check that the battery voltage is steady and keep the plug key open while wiring the circuit.',
      },
      {
        id: 'ohm-key',
        partKey: 'plugKey',
        banglaName: 'One-Way Plug Key (Switch K)',
        englishName: 'One-Way Plug Key (Switch K)',
        whatItDoes:
          'Safely opens and closes the DC circuit so current flows only while taking measurements.',
        howToUse:
          'Insert the brass plug firmly to close the circuit during a reading, and remove it immediately afterward to keep the resistor coil cool.',
        commonMistakes:
          'Leaving the key closed for long intervals at high current, which heats the resistor wire and causes resistance R to drift upward.',
        beforeStarting:
          'Keep the plug key removed while connecting wires or changing the resistor coil.',
      },
      {
        id: 'ohm-rheostat',
        partKey: 'rheostat',
        banglaName: 'Sliding Wire Rheostat (R_h)',
        englishName: 'Sliding Wire Rheostat (R_h)',
        whatItDoes:
          'Acts as a variable series resistor so sliding the top contact smoothly changes the total circuit resistance, current I, and voltage V across the test resistor.',
        howToUse:
          'Connect one lower fixed terminal and the upper sliding rod terminal into the main loop, then slide the wiper smoothly to obtain several well-spaced (I, V) pairs.',
        commonMistakes:
          'Connecting both lower terminals of the rheostat (which gives a fixed resistance instead of a variable one) or starting at zero rheostat resistance where current surges.',
        beforeStarting:
          'Place the sliding wiper near the high-resistance end before closing the plug key for the first time.',
      },
      {
        id: 'ohm-ammeter',
        partKey: 'ammeter',
        banglaName: 'DC Ammeter (Connected in Series)',
        englishName: 'DC Ammeter (Connected in Series)',
        whatItDoes:
          'A low-resistance meter placed directly in series with the test resistor to measure the electric current I (in amperes, A) flowing through it.',
        howToUse:
          'Wire the ammeter in series with its positive (+) terminal facing the battery positive side, and read the pointer squarely at eye level to avoid parallax error.',
        commonMistakes:
          'Connecting the ammeter in parallel across the resistor or battery, which short-circuits the branch and can burn out the meter coil.',
        beforeStarting:
          'Confirm the pointer rests cleanly at 0.00 A when the plug key is open, and note the least count.',
      },
      {
        id: 'ohm-resistor',
        partKey: 'testResistor',
        banglaName: 'Test Resistor Coil (R)',
        englishName: 'Test Resistor Coil (R)',
        whatItDoes:
          'An ohmic resistance wire coil (manganin, constantan, or nichrome) whose unknown resistance R is verified using V = I · R.',
        howToUse:
          'Clamp the resistor terminals tightly into the circuit binding posts and keep current moderate so its temperature stays nearly constant.',
        commonMistakes:
          'Leaving loose binding-post contacts (which adds unwanted contact resistance) or letting excessive current overheat the wire.',
        beforeStarting:
          'Clean the wire ends and tighten the binding screws firmly before closing the key.',
      },
      {
        id: 'ohm-voltmeter',
        partKey: 'voltmeter',
        banglaName: 'DC Voltmeter (Connected in Parallel)',
        englishName: 'DC Voltmeter (Connected in Parallel)',
        whatItDoes:
          'A high-resistance meter connected directly in parallel across the two ends of the test resistor to measure the potential difference V (in volts, V).',
        howToUse:
          'Connect the voltmeter positive (+) lead to the higher-potential end of the resistor (the side where current enters) and the negative (−) lead to the other end.',
        commonMistakes:
          'Connecting the voltmeter in series with the circuit, which blocks almost all current because of its very high internal resistance.',
        beforeStarting:
          'Check for zero error when the plug key is open and read the scale perpendicular to the dial.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the meters and check zero error',
        instruction:
          'Before connecting power, inspect both the DC ammeter and DC voltmeter dials. Note their ranges and least counts, and check that both needles rest exactly on zero.',
        highlightPartKey: 'ammeter',
      },
      {
        stepNumber: 2,
        title: 'Build the series loop with the key open',
        instruction:
          'With the plug key removed, connect the DC battery, plug key, sliding rheostat, DC ammeter, and test resistor coil in one clean series loop, keeping positive (+) meter terminals facing the positive battery side.',
        highlightPartKey: 'dcBattery',
      },
      {
        stepNumber: 3,
        title: 'Connect the voltmeter in parallel across the resistor',
        instruction:
          'Attach the high-resistance DC voltmeter directly across the two terminals of the test resistor coil so it measures only the potential difference V across R.',
        highlightPartKey: 'voltmeter',
      },
      {
        stepNumber: 4,
        title: 'Start with the rheostat at high resistance',
        instruction:
          'Slide the rheostat wiper near the maximum-resistance end so the starting current is small and safe, protecting the ammeter and preventing resistor heating.',
        highlightPartKey: 'rheostat',
      },
      {
        stepNumber: 5,
        title: 'Close the plug key and check deflections',
        instruction:
          'Insert the plug into the one-way key firmly. Verify that both the ammeter and voltmeter pointers deflect smoothly forward without exceeding full scale.',
        highlightPartKey: 'plugKey',
      },
      {
        stepNumber: 6,
        title: 'Read current I and voltage V steadily',
        instruction:
          'Once the pointers settle, read the ammeter current I (in A) and the voltmeter potential difference V (in V) straight on at eye level, and record both in the observation table.',
        highlightPartKey: 'testResistor',
      },
      {
        stepNumber: 7,
        title: 'Vary the rheostat and collect at least 3–6 distinct pairs',
        instruction:
          'Move the rheostat wiper contact in steps to change the voltage across the resistor and record at least 3 to 6 well-spaced (I, V) readings. Open the plug key briefly between readings if the current is high so the wire stays cool.',
        highlightPartKey: 'rheostat',
      },
      {
        stepNumber: 8,
        title: 'Compute R = V / I and plot the V versus I graph',
        instruction:
          'Calculate R = V / I for each reading to confirm it remains constant, plot potential difference V (y-axis) against current I (x-axis), draw the straight line through the origin (0, 0), and verify that its slope ΔV / ΔI equals the mean resistance R.',
        highlightPartKey: 'voltmeter',
      },
    ],
  },
  'kirchhoffs-laws': {
    instruments: [
      {
        id: 'kl-battery-1',
        partKey: 'batteryE1',
        banglaName: 'Primary DC Battery Supply (E₁)',
        englishName: 'Primary DC Battery Supply (E₁)',
        whatItDoes:
          'Supplies the main DC electromotive force E₁ (8 V, 10 V, or 12 V) in the left branch of Loop 1, driving branch current I₁ into Junction B.',
        howToUse:
          'Connect its positive (+) terminal upward toward Ammeter A₁ and Resistor R₁, and its negative (−) terminal to the common bottom rail at Junction E.',
        commonMistakes:
          'Reversing the polarity of E₁, which reverses deflection on Ammeter A₁ and changes the assumed loop equation sign.',
        beforeStarting:
          'Confirm E₁ is steady with a voltmeter and keep the main switch open while wiring the network.',
      },
      {
        id: 'kl-battery-2',
        partKey: 'batteryE2',
        banglaName: 'Secondary DC Battery Supply (E₂)',
        englishName: 'Secondary DC Battery Supply (E₂)',
        whatItDoes:
          'Provides the second DC electromotive force E₂ (1.5 V, 2.0 V, or 3.0 V) in the right branch of Loop 2 so both loops share the center resistor R₂.',
        howToUse:
          'Wire its positive (+) terminal toward Resistor R₃ and its negative (−) terminal to the bottom return node E, keeping E₂ < E₁.',
        commonMistakes:
          'Forgetting to include E₂ in the algebraic voltage sum of Loop 2 (+V₂ − V₃ − E₂ = 0) or accidentally shorting the cell terminals.',
        beforeStarting:
          'Check the EMF of E₂ before connecting it into Loop 2 and verify clean terminal contacts.',
      },
      {
        id: 'kl-resistors',
        partKey: 'resistorNetwork',
        banglaName: 'Three Selectable Resistors (R₁, R₂, R₃)',
        englishName: 'Three Selectable Resistors (R₁, R₂, R₃)',
        whatItDoes:
          'Three ohmic wire-wound resistors forming the left (R₁), shared center (R₂), and right (R₃) branches across which voltage drops V₁, V₂, and V₃ develop.',
        howToUse:
          'Insert tight brass plugs or clamp selected resistors firmly into the three branch positions, noting the exact values of R₁, R₂, and R₃ for each trial.',
        commonMistakes:
          'Loose plug contacts that add stray contact resistance and make the measured branch voltages deviate from I·R.',
        beforeStarting:
          'Check each resistor rating so current stays safe and wire temperature remains constant.',
      },
      {
        id: 'kl-ammeters',
        partKey: 'branchAmmeters',
        banglaName: 'Three Series DC Ammeters (A₁, A₂, A₃)',
        englishName: 'Three Series DC Ammeters (A₁, A₂, A₃)',
        whatItDoes:
          'Low-resistance DC ammeters placed in series in each of the three branches meeting at Junction B to measure I₁ (entering), I₂ (down center), and I₃ (right branch) simultaneously.',
        howToUse:
          'Connect every ammeter in series with its positive (+) terminal facing the direction of current entry, and read all three dials squarely at eye level.',
        commonMistakes:
          'Wiring an ammeter in parallel across a resistor or misreading which branch current enters versus leaves Junction B.',
        beforeStarting:
          'Check zero error on all three ammeters while the circuit key is open.',
      },
      {
        id: 'kl-voltmeter',
        partKey: 'branchVoltmeter',
        banglaName: 'High-Resistance DC Voltmeter (V₁, V₂, V₃)',
        englishName: 'High-Resistance DC Voltmeter (V₁, V₂, V₃)',
        whatItDoes:
          'Measures the potential difference across each individual resistor (V₁ across R₁, V₂ across R₂, and V₃ across R₃) to test Kirchhoff’s Voltage Law around Loop 1 and Loop 2.',
        howToUse:
          'Touch the voltmeter leads in parallel across each resistor in turn—positive (+) probe on the higher-potential side where current enters—and record V₁, V₂, and V₃.',
        commonMistakes:
          'Measuring across a resistor and ammeter together or reversing the voltmeter probes and recording the wrong sign in the loop sum.',
        beforeStarting:
          'Verify the voltmeter rests at 0.00 V when disconnected and has a range comfortably above E₁.',
      },
      {
        id: 'kl-key',
        partKey: 'circuitKey',
        banglaName: 'Main Circuit Plug Key & Junction Nodes (B, E)',
        englishName: 'Main Circuit Plug Key & Junction Nodes (B, E)',
        whatItDoes:
          'Connects or breaks the DC supply cleanly while the upper node B and lower node E form the junctions where the three branches meet.',
        howToUse:
          'Keep the key open whenever swapping resistor values or batteries, then close it firmly to record steady currents and voltages.',
        commonMistakes:
          'Changing resistor connections while the key is closed or leaving the circuit energized unnecessarily so the resistors warm up.',
        beforeStarting:
          'Ensure all junction binding screws at nodes B and E are clean and firmly tightened.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect all meters and check zero readings',
        instruction:
          'With power disconnected, check the zero marks and least counts of the three DC ammeters (A₁, A₂, A₃) and the DC voltmeter so no zero error biases your readings.',
        highlightPartKey: 'branchAmmeters',
      },
      {
        stepNumber: 2,
        title: 'Assemble Loop 1 with E₁, A₁, R₁, A₂, and R₂',
        instruction:
          'With the plug key open, wire Battery E₁ (+ upward), Ammeter A₁, and Resistor R₁ from bottom Node E to upper Junction B, then connect Ammeter A₂ and shared Resistor R₂ from Junction B down to Node E.',
        highlightPartKey: 'batteryE1',
      },
      {
        stepNumber: 3,
        title: 'Complete Loop 2 with A₃, R₃, and E₂',
        instruction:
          'From Junction B, wire Ammeter A₃, Resistor R₃, and Battery E₂ (+ upward toward R₃) down to Node E so both loops share the center branch (R₂) cleanly.',
        highlightPartKey: 'batteryE2',
      },
      {
        stepNumber: 4,
        title: 'Select initial battery voltages and resistor values',
        instruction:
          'Choose clear initial values for E₁, E₂, R₁, R₂, and R₃ (keeping E₁ noticeably larger than E₂), tighten every binding post, and note the exact circuit parameters.',
        highlightPartKey: 'resistorNetwork',
      },
      {
        stepNumber: 5,
        title: 'Close the main switch and measure I₁, I₂, and I₃',
        instruction:
          'Insert the plug key firmly and verify all three ammeters deflect forward. Read branch currents I₁, I₂, and I₃ at eye level and record them in the observation table.',
        highlightPartKey: 'circuitKey',
      },
      {
        stepNumber: 6,
        title: 'Measure potential drops V₁, V₂, and V₃ across the resistors',
        instruction:
          'Connect the DC voltmeter in parallel across R₁, then R₂, and then R₃ to measure V₁, V₂, and V₃, and record each value alongside the branch currents.',
        highlightPartKey: 'branchVoltmeter',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least 3 to 5 distinct circuit settings',
        instruction:
          'Open the plug key briefly, change one or more resistor values (R₁, R₂, R₃) or battery voltages (E₁, E₂), close the key, and record at least 3 distinct sets of (I₁, I₂, I₃) and (V₁, V₂, V₃).',
        highlightPartKey: 'resistorNetwork',
      },
      {
        stepNumber: 8,
        title: 'Verify KCL, KVL, and plot I₁ versus I₂ + I₃',
        instruction:
          'For each setting, compare I₁ against I₂ + I₃ at Junction B, check that +E₁ − V₁ − V₂ ≈ 0 in Loop 1 and +V₂ − V₃ − E₂ ≈ 0 in Loop 2, plot I₁ against I₂ + I₃ on the y = x line, and compute percentage differences.',
        highlightPartKey: 'branchAmmeters',
      },
    ],
  },
  'specific-resistance-wire': {
    instruments: [
      {
        id: 'sr-screw-gauge',
        partKey: 'screwGauge',
        banglaName: 'Micrometer Screw Gauge (LC = 0.01 mm)',
        englishName: 'Micrometer Screw Gauge (LC = 0.01 mm)',
        whatItDoes:
          'Measures the tiny diameter d of the test wire to 0.01 mm precision (pitch 0.5 mm, 50 circular divisions) so cross-sectional area A = πd²/4 can be calculated accurately.',
        howToUse:
          'Check for zero error first, gently grip the test wire using only the ratchet knob until it clicks, read the pitch scale (PSR) and circular scale (CSR), and repeat at three perpendicular positions along the wire.',
        commonMistakes:
          'Tightening the main thimble directly (which flattens soft copper wire) or forgetting to divide d by 2 or convert mm to meters when computing A = πd²/4.',
        beforeStarting:
          'Wipe the anvil and spindle faces clean, close them gently with the ratchet, and note any zero error.',
      },
      {
        id: 'sr-test-wire',
        partKey: 'testWire',
        banglaName: 'Test Resistance Wire (Copper / Constantan / Nichrome)',
        englishName: 'Test Resistance Wire (Copper / Constantan / Nichrome)',
        whatItDoes:
          'Uniform metallic wire of measured length L clamped across the left gap of the meter bridge whose electrical resistance R increases linearly with L.',
        howToUse:
          'Measure the exact active length L between the two binding screws with a metre scale, keep the wire free of kinks, and tighten both ends firmly into the left gap terminals.',
        commonMistakes:
          'Measuring total wire length instead of the effective length clamped between the binding posts, or letting bare loops touch each other and short-circuit.',
        beforeStarting:
          'Sandpaper the wire ends lightly so oxide layers do not add extra contact resistance at the brass clamps.',
      },
      {
        id: 'sr-resistance-box',
        partKey: 'resistanceBox',
        banglaName: 'Known Resistance Box (S)',
        englishName: 'Known Resistance Box (S)',
        whatItDoes:
          'Provides a known standard resistance S in the right gap of the meter bridge so unknown wire resistance follows R = S · ℓ / (100 − ℓ).',
        howToUse:
          'Remove calibrated brass plugs to select a known resistance S close to the wire resistance so the null balance length ℓ falls near the middle of the 100 cm wire (30–70 cm).',
        commonMistakes:
          'Leaving unused brass plugs loose in their tapered sockets, which inserts unwanted hidden resistance into S.',
        beforeStarting:
          'Twist every remaining brass plug firmly clockwise into its seat before closing the battery key.',
      },
      {
        id: 'sr-bridge-wire',
        partKey: 'bridgeWire',
        banglaName: '100 cm Meter Bridge Wire & Jockey (ℓ)',
        englishName: '100 cm Meter Bridge Wire & Jockey (ℓ)',
        whatItDoes:
          'Uniform 100 cm constantan or manganin slide wire mounted beside a metre scale; tapping the jockey divides it into balanced ratio lengths ℓ and (100 − ℓ).',
        howToUse:
          'Touch the jockey lightly at right angles to the bridge wire and step along it until the galvanometer reads zero, then read ℓ straight on at eye level.',
        commonMistakes:
          'Dragging the jockey across the wire while pressed down, which scratches flat spots and destroys uniform resistance per unit length.',
        beforeStarting:
          'Confirm the 0 cm end faces the left (test wire) gap and the 100 cm end faces the right (resistance box) gap.',
      },
      {
        id: 'sr-galvanometer',
        partKey: 'galvanometer',
        banglaName: 'Centre-Zero Galvanometer (G)',
        englishName: 'Centre-Zero Galvanometer (G)',
        whatItDoes:
          'Detects any current flowing between the central bridge junction and the jockey, showing zero deflection (0.0 div) only at exact Wheatstone balance.',
        howToUse:
          'Tap the jockey near 10 cm and 90 cm first to confirm opposite-side deflections, then narrow down smoothly until the pointer stands motionless at zero.',
        commonMistakes:
          'Recording a balance position while the pointer is still slightly off zero, or failing to check opposite deflections near the two ends.',
        beforeStarting:
          'Verify the pointer sits exactly at the center 0 mark when the battery key is open.',
      },
      {
        id: 'sr-battery-key',
        partKey: 'batteryKey',
        banglaName: 'DC Cell & One-Way Plug Key (K)',
        englishName: 'DC Cell & One-Way Plug Key (K)',
        whatItDoes:
          'Supplies a steady low DC voltage across the 0 cm and 100 cm ends of the meter bridge through a plug key that keeps current off between readings.',
        howToUse:
          'Close the plug key only while finding the null point and open it immediately afterward so neither the test wire nor the bridge wire heats up.',
        commonMistakes:
          'Leaving the key closed for long periods, which warms the wire and increases its resistance slightly.',
        beforeStarting:
          'Check battery voltage and tighten the connecting leads to the thick copper end strips.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure wire diameter d with the micrometer screw gauge',
        instruction:
          'Check the screw gauge least count (0.01 mm) and zero error. Using the ratchet knob gently, measure the diameter of the chosen wire (Copper, Constantan, or Nichrome) at three different spots in perpendicular directions, average them to get d, and compute cross-sectional area A = πd²/4.',
        highlightPartKey: 'screwGauge',
      },
      {
        stepNumber: 2,
        title: 'Measure and clamp an initial wire length L in the left gap',
        instruction:
          'Straighten the test wire without stretching it, measure a clean effective length L (such as 40 cm) with a metre scale, and clamp its clean ends tightly across the left gap terminals of the meter bridge.',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 3,
        title: 'Connect the resistance box, cell, key, and galvanometer',
        instruction:
          'Connect the known resistance box S across the right gap, wire the DC cell and open plug key across the 0 cm and 100 cm ends, and connect the centre-zero galvanometer between the central terminal and the jockey.',
        highlightPartKey: 'resistanceBox',
      },
      {
        stepNumber: 4,
        title: 'Select known resistance S and close the plug key',
        instruction:
          'Pick a known resistance S close to the expected resistance of your wire (for example 0.5 Ω for Copper, 2 Ω for Constantan, or 5 Ω for Nichrome) so the null point stays near the central region (20–80 cm), then insert the plug key.',
        highlightPartKey: 'batteryKey',
      },
      {
        stepNumber: 5,
        title: 'Locate the exact null balance point ℓ on the bridge wire',
        instruction:
          'Touch the jockey lightly near the 0 cm and 100 cm ends to verify opposite galvanometer deflections, then move it gently step by step until the galvanometer needle settles at exact zero (0.0 div). Record balance length ℓ (cm).',
        highlightPartKey: 'galvanometer',
      },
      {
        stepNumber: 6,
        title: 'Calculate wire resistance R for this length',
        instruction:
          'Open the plug key briefly to avoid wire heating and calculate the wire resistance using R = S · ℓ / (100 − ℓ).',
        highlightPartKey: 'bridgeWire',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least three distinct wire lengths L',
        instruction:
          'Keep the same wire material and diameter d, change the clamped active length L (for example 40 cm, 60 cm, 80 cm, 100 cm, and 120 cm), re-balance the meter bridge to exact null at each length, and record each pair (L, R).',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 8,
        title: 'Plot R vs L, use the slope to find ρ, and compute % error',
        instruction:
          'Plot measured resistance R (Ω) on the vertical axis against wire length L (m) on the horizontal axis, draw the straight line through the origin, find its slope m = ΔR / ΔL, compute specific resistance ρ = m · A, and compare against the standard resistivity.',
        highlightPartKey: 'bridgeWire',
      },
    ],
  },
  'post-office-box': {
    instruments: [
      {
        id: 'pob-ratio-arms',
        partKey: 'ratioArms',
        banglaName: 'Ratio Arms P & Q (10, 100, 1000 Ω)',
        englishName: 'Ratio Arms P & Q (10, 100, 1000 Ω)',
        whatItDoes:
          'Top row of calibrated resistance coils forming arms AB (P) and BC (Q) of the Wheatstone bridge, allowing precision ratio factors Q/P from 1:1 down to 1:100.',
        howToUse:
          'Pull out one plug completely from arm P (10, 100, or 1000 Ω) and one plug completely from arm Q (10, 100, or 1000 Ω) while keeping all other plugs seated tightly.',
        commonMistakes:
          'Leaving a plug half-pulled or leaving unused ratio plugs loose, which introduces extra unknown resistance into P or Q.',
        beforeStarting:
          'Twist all six ratio-arm plugs firmly clockwise into their brass sockets before pulling out the chosen P and Q plugs.',
      },
      {
        id: 'pob-rheostat-arm',
        partKey: 'rheostatArm',
        banglaName: 'Third Arm / Rheostat R (1–11,110 Ω)',
        englishName: 'Third Arm / Rheostat R (1–11,110 Ω)',
        whatItDoes:
          'Series rows of calibrated non-inductive resistance coils (1, 2, 2, 5, 10, …, 5000 Ω) forming arm AD (R); removing plugs inserts their exact sum R into the bridge.',
        howToUse:
          'Pull out plugs completely one by one to bracket the null point between two consecutive 1 Ω values, then check that all remaining plugs are twisted firmly tight.',
        commonMistakes:
          'Forgetting to add all removed plug values properly or leaving a removed plug resting across brass blocks.',
        beforeStarting:
          'Verify all plugs in the third arm fit cleanly and that the infinity plug (∞) is tightly inserted.',
      },
      {
        id: 'pob-unknown-coil',
        partKey: 'unknownCoil',
        banglaName: 'Unknown Resistance Coil (X)',
        englishName: 'Unknown Resistance Coil (X)',
        whatItDoes:
          'The unknown metallic resistance coil connected across external terminals C and D to complete the fourth arm of the Wheatstone bridge.',
        howToUse:
          'Connect the clean ends of the unknown coil tightly to binding posts C and D using short thick copper leads so lead resistance is negligible.',
        commonMistakes:
          'Using long thin or oxidized connecting wires that add stray resistance to the measured value of X.',
        beforeStarting:
          'Tighten the brass binding nuts at C and D firmly after checking that the coil leads are clean.',
      },
      {
        id: 'pob-galvanometer',
        partKey: 'galvanometer',
        banglaName: 'Centre-Zero Galvanometer (G)',
        englishName: 'Centre-Zero Galvanometer (G)',
        whatItDoes:
          'Sensitive null detector connected across bridge terminals B and D that deflects left or right whenever P/Q ≠ R/X and rests at 0.0 div at exact balance.',
        howToUse:
          'Observe the direction of deflection when tapping key K₂; opposite deflections for two nearby values of R confirm the exact balance resistance lies between them.',
        commonMistakes:
          'Forgetting to tap the key momentarily when far from balance, which sends a strong surge through the delicate coil.',
        beforeStarting:
          'Confirm the pointer rests cleanly at zero when both tapping keys are released.',
      },
      {
        id: 'pob-tapping-keys',
        partKey: 'tappingKeys',
        banglaName: 'Built-in Tapping Keys (K₁ Battery, K₂ Galvanometer)',
        englishName: 'Built-in Tapping Keys (K₁ Battery, K₂ Galvanometer)',
        whatItDoes:
          'Two spring-loaded brass tapping keys mounted on the front of the box: K₁ energizes the battery circuit and K₂ connects the galvanometer.',
        howToUse:
          'Always press Battery Key K₁ FIRST and Galvanometer Key K₂ SECOND to test balance, and release K₂ BEFORE K₁.',
        commonMistakes:
          'Pressing K₂ before K₁, which causes an inductive transient kick in the galvanometer needle even when the bridge is balanced.',
        beforeStarting:
          'Check that both spring keys snap back cleanly to the open position when released.',
      },
      {
        id: 'pob-dc-battery',
        partKey: 'dcBattery',
        banglaName: 'External DC Cell (2.0 V)',
        englishName: 'External DC Cell (2.0 V)',
        whatItDoes:
          'Provides a steady low-voltage DC current across terminals A and C via tapping key K₁ without overheating the precision resistance coils.',
        howToUse:
          'Connect the cell across the battery terminals (A and K₁) and keep K₁ open between readings so coil temperatures stay constant.',
        commonMistakes:
          'Using an excessively high voltage supply that heats the fine resistance coils inside the Post Office Box.',
        beforeStarting:
          'Check battery leads and ensure key K₁ is open before making final connections.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the Post Office Box and tighten all brass plugs',
        instruction:
          'Ensure every brass plug in arms P, Q, and R (including the infinity plug) is seated cleanly and twisted tightly clockwise so no loose plug adds contact resistance.',
        highlightPartKey: 'rheostatArm',
      },
      {
        stepNumber: 2,
        title: 'Connect the unknown coil X, galvanometer G, and DC cell',
        instruction:
          'Wire the unknown resistance coil X tightly across terminals C and D, the centre-zero galvanometer across terminals B and K₂, and the 2 V DC cell across terminals A and K₁.',
        highlightPartKey: 'unknownCoil',
      },
      {
        stepNumber: 3,
        title: 'Set the first equal ratio P = 10 Ω, Q = 10 Ω (1:1)',
        instruction:
          'Remove the 10 Ω plug completely from ratio arm P and the 10 Ω plug completely from ratio arm Q, placing removed plugs cleanly on a dry tray.',
        highlightPartKey: 'ratioArms',
      },
      {
        stepNumber: 4,
        title: 'Check opposite galvanometer deflections at R = 0 and R = ∞',
        instruction:
          'With all rheostat plugs in (R = 0), press K₁ first then K₂ briefly and note the deflection side. Pull out a very large plug (or infinity plug) and confirm the needle kicks to the opposite side, verifying all circuit connections.',
        highlightPartKey: 'tappingKeys',
      },
      {
        stepNumber: 5,
        title: 'Adjust rheostat arm R to find the null balance point',
        instruction:
          'Pull out brass plugs completely from the third arm R (starting from larger values and narrowing down to 1 Ω steps) while pressing K₁ first and K₂ second until the galvanometer shows zero deflection (0.0 div). Record P, Q, R and compute X = R · Q / P.',
        highlightPartKey: 'galvanometer',
      },
      {
        stepNumber: 6,
        title: 'Refine to 0.1 Ω resolution using P = 100 Ω, Q = 10 Ω (10:1)',
        instruction:
          'Re-insert the 10 Ω plug in P firmly, remove the 100 Ω plug in P completely (keeping Q = 10 Ω), re-balance the rheostat arm R around ten times your previous R value until G = 0.0 div, and record the second reading.',
        highlightPartKey: 'ratioArms',
      },
      {
        stepNumber: 7,
        title: 'Refine to 0.01 Ω resolution using P = 1000 Ω, Q = 10 Ω (100:1)',
        instruction:
          'Set P = 1000 Ω and Q = 10 Ω by removing plugs completely, adjust rheostat arm R to exact galvanometer null (0.0 div), and record at least three distinct ratio settings in total.',
        highlightPartKey: 'rheostatArm',
      },
      {
        stepNumber: 8,
        title: 'Plot X per ratio setting, compute mean X, and find % error',
        instruction:
          'Plot the measured X values for each ratio setting with the mean X line, compute the mean unknown resistance from all distinct ratio settings, and calculate the percentage error against the standard coil value.',
        highlightPartKey: 'unknownCoil',
      },
    ],
  },
  'millikans-oil-drop': {
    instruments: [
      {
        id: 'mod-atomizer',
        partKey: 'atomizer',
        banglaName: 'Oil Atomizer & Spray Nozzle',
        englishName: 'Oil Atomizer & Spray Nozzle',
        whatItDoes:
          'Sprays non-volatile mineral or clock oil into a fine mist of microscopic spherical droplets (about 0.6–1.2 μm radius) into the upper chamber, charging many droplets by friction as they pass the nozzle.',
        howToUse:
          'Squeeze the rubber bulb gently once or twice so a sparse, clear mist drifts through the tiny pinhole into the gap between the parallel plates.',
        commonMistakes:
          'Spraying too much oil at once, which floods the field of view with a dense fog and clogs the pinhole.',
        beforeStarting:
          'Confirm the atomizer contains clean, low-vapour-pressure mineral oil and the nozzle is unobstructed.',
      },
      {
        id: 'mod-plates',
        partKey: 'parallelPlates',
        banglaName: 'Parallel Brass Condenser Plates (d = 5.0 mm)',
        englishName: 'Parallel Brass Condenser Plates (d = 5.0 mm)',
        whatItDoes:
          'Two optically flat horizontal brass plates separated by an insulating ebonite spacer of exact thickness d = 5.0 mm, creating a uniform vertical electric field E = V / d.',
        howToUse:
          'Level the chamber carefully with a spirit level so the electric field acts strictly vertically opposite to gravity.',
        commonMistakes:
          'Leaving the plates tilted, which makes droplets drift sideways out of focus during timing.',
        beforeStarting:
          'Check that the plate surfaces are clean and dry and confirm the exact plate separation d = 5.0 mm.',
      },
      {
        id: 'mod-hv-supply',
        partKey: 'hvSupply',
        banglaName: 'Variable High-Voltage DC Supply & Reversing Switch',
        englishName: 'Variable High-Voltage DC Supply & Reversing Switch',
        whatItDoes:
          'Provides a smooth, regulated DC potential difference V (0–650 V) across the parallel plates with a field ON/OFF switch so drops can be timed in free fall and then balanced motionless.',
        howToUse:
          'Keep the field switch OFF while timing terminal fall under gravity, then turn the field ON and vary voltage V smoothly until the chosen drop hangs stationary.',
        commonMistakes:
          'Touching the high-voltage plate terminals while energized or leaving the voltage slightly too high so the drop slowly creeps upward.',
        beforeStarting:
          'Start with the voltage knob at zero and verify the digital voltmeter reads 0.0 V with the field OFF.',
      },
      {
        id: 'mod-microscope',
        partKey: 'microscope',
        banglaName: 'Viewing Microscope with Calibrated Eyepiece Reticule & Stopwatch',
        englishName: 'Viewing Microscope with Calibrated Eyepiece Reticule & Stopwatch',
        whatItDoes:
          'Magnifies the bright star-like oil droplets against a dark backdrop and projects calibrated horizontal crosshairs (span s = 0.50 mm) used with a 0.01 s stopwatch to measure fall time t_f.',
        howToUse:
          'Focus sharply on a single crisp droplet near the centre of the gap, start the stopwatch as it crosses the upper reticle line, and stop it precisely at the lower line.',
        commonMistakes:
          'Timing a blurry out-of-focus droplet or measuring a very rapid heavy drop where reaction time causes large percentage error.',
        beforeStarting:
          'Focus the eyepiece on the calibration pin so the 0.50 mm reticle lines are razor sharp.',
      },
      {
        id: 'mod-light',
        partKey: 'lightSource',
        banglaName: 'Side Illuminator & Heat-Absorbing Filter',
        englishName: 'Side Illuminator & Heat-Absorbing Filter',
        whatItDoes:
          'Shines a cool, focused side beam through a glass window so microscopic oil droplets scatter light like tiny glowing stars without creating convection air currents.',
        howToUse:
          'Align the light beam through the centre of the plate gap and keep the heat-absorbing water/infrared filter in place at all times.',
        commonMistakes:
          'Removing the heat filter, which warms the trapped air and causes swirling convection currents that ruin Stokes-law fall measurements.',
        beforeStarting:
          'Verify the lamp beam illuminates the centre of the gap evenly while the chamber stays at steady room temperature.',
      },
      {
        id: 'mod-ionizer',
        partKey: 'ionizer',
        banglaName: 'Weak Ionizing Source & Draft Shield',
        englishName: 'Weak Ionizing Source & Draft Shield',
        whatItDoes:
          'Encloses the plates against room air drafts and optionally ionizes air molecules gently so oil drops can capture or lose discrete elementary charges (n·e).',
        howToUse:
          'Keep the chamber shield closed tightly throughout every measurement so room drafts never disturb the micro-droplets.',
        commonMistakes:
          'Leaving the chamber window unsealed or bumping the bench during fall-time measurements.',
        beforeStarting:
          'Ensure the draft cover sits flush and the optical viewing window is clean.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Level the parallel plates and verify chamber constants',
        instruction:
          'Place the Millikan chamber on a vibration-free bench, level the horizontal parallel plates with a spirit level, and confirm plate separation d = 5.0 mm, reticule fall distance s = 0.50 mm, oil density ρ_oil = 886 kg/m³, and air viscosity η = 1.81 × 10⁻⁵ Pa·s.',
        highlightPartKey: 'parallelPlates',
      },
      {
        stepNumber: 2,
        title: 'Focus the microscope and turn on the cool side illuminator',
        instruction:
          'Switch on the side lamp through the heat-absorbing filter and focus the viewing microscope cleanly on the centre of the gap so the 0.50 mm eyepiece reticule lines appear sharp.',
        highlightPartKey: 'lightSource',
      },
      {
        stepNumber: 3,
        title: 'Spray a fine mist of oil droplets with the atomizer',
        instruction:
          'With the electric field switched OFF, gently squeeze the atomizer bulb once or twice so microscopic oil droplets drift through the top pinhole into the viewing region.',
        highlightPartKey: 'atomizer',
      },
      {
        stepNumber: 4,
        title: 'Select a clear drop and measure terminal fall time t_f (Field OFF)',
        instruction:
          'Pick a single sharp, slowly falling droplet near the centre of the field of view. Keeping the electric field OFF, time its steady fall across the s = 0.50 mm reticule span using the stopwatch to record t_f and terminal velocity v_f = s / t_f.',
        highlightPartKey: 'microscope',
      },
      {
        stepNumber: 5,
        title: 'Compute drop radius r and effective mass m from Stokes’ law',
        instruction:
          'Apply Stokes’ law r = √[9 η v_f / (2 (ρ_oil − ρ_air) g)] to determine the drop radius r, and calculate its buoyancy-corrected mass m = (4/3) π r³ (ρ_oil − ρ_air).',
        highlightPartKey: 'parallelPlates',
      },
      {
        stepNumber: 6,
        title: 'Switch Electric Field ON and adjust plate voltage V to balance the drop',
        instruction:
          'Turn the electric field ON and carefully vary the high-voltage DC supply V until the upward electric force qV/d exactly cancels downward weight mg, holding the oil drop completely stationary (v = 0) on a crosshair.',
        highlightPartKey: 'hvSupply',
      },
      {
        stepNumber: 7,
        title: 'Calculate drop charge q = m g d / V and repeat for at least 5 distinct drops',
        instruction:
          'Record the balancing voltage V and compute the charge q = m g d / V for the balanced drop. Switch the field OFF, select a fresh oil drop, and repeat steps 4–6 for at least five distinct drops.',
        highlightPartKey: 'ionizer',
      },
      {
        stepNumber: 8,
        title: 'Plot charge q vs drop number, identify quantization steps, and find e',
        instruction:
          'Plot measured charge q (×10⁻¹⁹ C) against drop number to observe discrete horizontal quantization steps. Find the elementary charge e from the smallest step Δq_min between adjacent charge levels and compare with the standard accepted value of e.',
        highlightPartKey: 'microscope',
      },
    ],
  },
  'electronics-instrumentation': {
    instruments: [
      {
        id: 'ei-multimeter',
        partKey: 'multimeter',
        banglaName: 'Digital Multimeter (DMM)',
        englishName: 'Digital Multimeter (DMM)',
        whatItDoes:
          'Measures DC voltage, AC RMS voltage, resistance (Ω), continuity, and DC/AC current (mA/A) with a single rotary selector switch and red/black test probes.',
        howToUse:
          'Always select the correct quantity and highest range first, then step down for sharper digits. Connect probes in parallel to measure voltage, across an unpowered component for resistance, and strictly in series to measure current.',
        commonMistakes:
          'Connecting an ammeter in parallel across a power supply (which creates a dead short circuit and blows the fuse) or measuring resistance on a live powered circuit.',
        beforeStarting:
          'Check that the black lead sits in COM, the red lead is in the V/Ω jack (not the 10 A jack), and the selector dial matches your test quantity.',
      },
      {
        id: 'ei-dc-supply',
        partKey: 'dcSupply',
        banglaName: 'Regulated DC Power Supply',
        englishName: 'Regulated DC Power Supply',
        whatItDoes:
          'Provides a steady, adjustable direct-current voltage (0–15 V or 0–30 V) with built-in current limiting to power electronics circuits safely from zero.',
        howToUse:
          'Turn the voltage knob fully down to 0 V before powering on, set a safe current limit, switch the output ON, and raise the voltage slowly while checking with a voltmeter.',
        commonMistakes:
          'Touching the red (+) and black (−) alligator clips together while output is ON, or energizing a circuit before double-checking polarity.',
        beforeStarting:
          'Confirm Output is OFF, voltage reads 0.0 V, and red (+) and black (−) leads are cleanly separated.',
      },
      {
        id: 'ei-func-gen',
        partKey: 'functionGenerator',
        banglaName: 'Function Generator',
        englishName: 'Function Generator',
        whatItDoes:
          'Generates clean periodic AC test signals — Sine, Square, and Triangle waves — with selectable frequency f_set (Hz/kHz) and adjustable peak amplitude V_p (V).',
        howToUse:
          'Select the desired waveform shape, dial in the set frequency f_set and peak amplitude V_p, connect the BNC output cable to the oscilloscope, and switch Output ON.',
        commonMistakes:
          'Confusing peak voltage V_p, peak-to-peak voltage V_pp (2 V_p), and RMS voltage V_rms, or leaving the output switched OFF while hunting for a trace.',
        beforeStarting:
          'Start with a moderate frequency (such as 500 Hz) and moderate amplitude (such as 2–4 V peak) with DC offset at zero.',
      },
      {
        id: 'ei-oscilloscope',
        partKey: 'oscilloscope',
        banglaName: 'Oscilloscope (CRO / DSO — 10 × 8 Graticule)',
        englishName: 'Oscilloscope (CRO / DSO — 10 × 8 Graticule)',
        whatItDoes:
          'Displays voltage (vertical axis) versus time (horizontal axis) on a calibrated 10 × 8 division grid so you can measure period T = N_h × (Time/div), frequency f = 1/T, and peak voltage V_p = N_v × (Volts/div).',
        howToUse:
          'Adjust Time/div until 1 to 3 full cycles fill the horizontal grid clearly, adjust Volts/div so the peaks fit comfortably inside ±4 vertical divisions without clipping, and stabilize with the Trigger control.',
        commonMistakes:
          'Reading a vertically clipped waveform, counting half a cycle instead of one full period, or forgetting to multiply grid divisions by the Time/div and Volts/div scale factors.',
        beforeStarting:
          'Verify the horizontal trace sits cleanly on the center zero-volt line (GND check) and confirm the probe scale factor matches 1×.',
      },
      {
        id: 'ei-bnc-probe',
        partKey: 'bncProbe',
        banglaName: 'BNC Coaxial Cable & Scope Probe (1× / 10×)',
        englishName: 'BNC Coaxial Cable & Scope Probe (1× / 10×)',
        whatItDoes:
          'Carries high-frequency signals from the function generator to the oscilloscope inside a grounded braided shield that blocks 50 Hz mains noise.',
        howToUse:
          'Push and twist the BNC bayonet connector until it clicks locked, connect signal-to-signal and ground-to-ground, and check whether the probe switch is set to 1× or 10×.',
        commonMistakes:
          'Leaving a probe on 10× while reading the oscilloscope at 1× (making every measured voltage ten times too small) or reversing ground and signal clips.',
        beforeStarting:
          'Inspect the BNC lock ring and alligator clip sleeves for firm contact and confirm 1× direct coupling.',
      },
      {
        id: 'ei-safety',
        partKey: 'safetyFuses',
        banglaName: 'Range Selection & Fuse Protection Rules',
        englishName: 'Range Selection & Fuse Protection Rules',
        whatItDoes:
          'Protects both the student and delicate bench instruments from blown fuses, meter overload, and short circuits during electrical measurements.',
        howToUse:
          'Follow three golden bench habits: always pick the highest range first, switch power OFF before measuring resistance, and wire an ammeter strictly in series — never in parallel.',
        commonMistakes:
          'Moving the multimeter probes from V to mA without breaking the circuit, which immediately shorts the power supply through the internal fuse.',
        beforeStarting:
          'Double-check every lead connection and range dial before switching any bench power supply or generator output ON.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect all four bench instruments with power switched OFF',
        instruction:
          'Identify the Regulated DC Power Supply, Digital Multimeter (DMM), Function Generator, and Oscilloscope on the bench. Verify all power switches are OFF, voltage knobs are at zero, and leads and BNC cables are undamaged.',
        highlightPartKey: 'safetyFuses',
      },
      {
        stepNumber: 2,
        title: 'Verify DC Power Supply voltage safely with the Digital Multimeter',
        instruction:
          'Select DC Voltage (highest range first, e.g. 20 V DC) on the DMM with the red probe in the V/Ω socket and black probe in COM. Switch the DC Supply ON, set a low test voltage (such as 5.0 V), and connect the DMM probes in parallel across the (+) and (−) terminals to confirm the reading.',
        highlightPartKey: 'dcSupply',
      },
      {
        stepNumber: 3,
        title: 'Follow multimeter safety rules for resistance and current',
        instruction:
          'To measure a resistor, switch the DC Supply OFF first so the circuit is unpowered before selecting Ω. To measure current, break the circuit and insert the DMM strictly in series with the load resistor — never connect an ammeter in parallel across a voltage source.',
        highlightPartKey: 'multimeter',
      },
      {
        stepNumber: 4,
        title: 'Prepare the oscilloscope baseline and connect the Function Generator',
        instruction:
          'Power on the oscilloscope, check that the zero-volt baseline rests on the middle horizontal line of the 10 × 8 grid, and confirm 1× probe coupling. Connect the Function Generator output to Channel 1 using a shielded BNC cable (matching grounds).',
        highlightPartKey: 'bncProbe',
      },
      {
        stepNumber: 5,
        title: 'Select a waveform, set frequency f_set, and set peak voltage V_p',
        instruction:
          'Choose a clean test waveform (Sine, Square, or Triangle) on the Function Generator, dial in a set frequency f_set (for example 250 Hz) and peak amplitude V_p (for example 4.0 V), and switch the generator output ON.',
        highlightPartKey: 'functionGenerator',
      },
      {
        stepNumber: 6,
        title: 'Adjust Time/div and Volts/div for a clean, unclipped trace',
        instruction:
          'Turn the Time/div knob until 1 to 3 complete cycles span the 10 horizontal divisions clearly. Turn the Volts/div knob so the positive and negative peaks sit comfortably inside ±4 vertical divisions without clipping off screen.',
        highlightPartKey: 'oscilloscope',
      },
      {
        stepNumber: 7,
        title: 'Read horizontal divisions N_h and vertical divisions N_v to compute T, f, and V_p',
        instruction:
          'Count horizontal divisions N_h for one complete cycle (crest to crest or rising zero-crossing to rising zero-crossing) and vertical divisions N_v from the centerline to the peak. Calculate period T = N_h × (Time/div), measured frequency f = 1 / T, peak voltage V_p = N_v × (Volts/div), and V_pp = 2 V_p.',
        highlightPartKey: 'oscilloscope',
      },
      {
        stepNumber: 8,
        title: 'Repeat for at least 3 distinct frequencies and plot measured f versus set f',
        instruction:
          'Change the Function Generator to at least three distinct frequencies (re-adjusting Time/div each time so 1–3 cycles stay clear) and record each reading. Plot measured frequency f_meas (Hz) against set frequency f_set (Hz) to verify linear calibration and compute the mean percentage error.',
        highlightPartKey: 'functionGenerator',
      },
    ],
  },
  'iv-si-diode': {
    instruments: [
      {
        id: 'sd-dc-supply',
        partKey: 'dcSupply',
        banglaName: 'Variable DC Power Supply & Power Key (K)',
        englishName: 'Variable DC Power Supply & Power Key (K)',
        whatItDoes:
          'Provides steady DC EMF across the rheostat potential divider to bias the silicon p-n junction diode in either forward or reverse polarity.',
        howToUse:
          'Keep the power key OFF while wiring or reversing leads. Double-check positive (+) and negative (−) terminal polarity before closing the key.',
        commonMistakes:
          'Closing the power key with reversed voltmeter or milliammeter leads, or applying a high voltage directly across the diode without a rheostat and protection resistor.',
        beforeStarting:
          'Verify the power key is OFF and confirm the rheostat wiper is positioned at zero output (0.00 V).',
      },
      {
        id: 'sd-rheostat',
        partKey: 'rheostat',
        banglaName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
        englishName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
        whatItDoes:
          'Smoothly varies the applied voltage V_tap from 0 V upward in tiny steps so you can map both the flat cut-in region and the steep conducting region accurately.',
        howToUse:
          'Connect the DC supply across the two fixed end terminals of the rheostat, and tap the variable voltage between the sliding wiper and the lower fixed end.',
        commonMistakes:
          'Wiring the rheostat as a simple two-terminal variable resistor instead of a three-terminal potential divider, which prevents starting smoothly from 0.00 V.',
        beforeStarting:
          'Move the sliding wiper fully to the zero-volt end so initial voltage and diode current are zero when power is switched ON.',
      },
      {
        id: 'sd-resistor',
        partKey: 'protectionResistor',
        banglaName: 'Series Current-Limiting Protection Resistor (R_s = 100 Ω)',
        englishName: 'Series Current-Limiting Protection Resistor (R_s = 100 Ω)',
        whatItDoes:
          'Limits the surge of forward current once the silicon diode crosses its knee voltage, protecting both the p-n junction and the milliammeter from thermal burnout.',
        howToUse:
          'Always keep R_s wired directly in series with the diode and milliammeter branch — never bypass it during forward-bias measurements.',
        commonMistakes:
          'Omitting the series resistor: above the knee voltage, diode resistance drops very low and even a small extra voltage can send destructive current through the junction.',
        beforeStarting:
          'Check that the 100 Ω protection resistor is firmly seated in series between the rheostat wiper and the meter/diode branch.',
      },
      {
        id: 'sd-diode',
        partKey: 'siliconDiode',
        banglaName: 'Silicon p-n Junction Diode (Anode P & Cathode N)',
        englishName: 'Silicon p-n Junction Diode (Anode P & Cathode N)',
        whatItDoes:
          'Conducts current strongly in one direction (forward bias, once voltage exceeds the knee barrier) and blocks current in the opposite direction (reverse bias, leaving only tiny microampere saturation leakage).',
        howToUse:
          'Identify the silver/white band on the diode body marking the Cathode (N-side). For forward bias connect Anode (P) to (+) and Cathode (N) to (−); for reverse bias reverse the diode polarity.',
        commonMistakes:
          'Misreading the cathode band and wiring the diode backwards during forward bias, or letting forward current exceed the safe 50 mA rating.',
        beforeStarting:
          'Inspect the silver cathode stripe carefully to verify whether the diode is oriented for forward bias or reverse bias.',
      },
      {
        id: 'sd-milliammeter',
        partKey: 'milliammeter',
        banglaName: 'Milliammeter (mA) / Microammeter (μA) in Series',
        englishName: 'Milliammeter (mA) / Microammeter (μA) in Series',
        whatItDoes:
          'Measures forward diode current I_f in milliamperes (0–50 mA) and reverse saturation current I_r in microamperes (0–20 μA).',
        howToUse:
          'Wire strictly in series with the diode and protection resistor, matching (+) terminal to the higher-potential side. Switch to the μA range when measuring tiny reverse current.',
        commonMistakes:
          'Leaving the meter on the mA range in reverse bias (so microampere current reads 0.00) or keeping the μA range connected in forward bias (which instantly pegs or damages the meter).',
        beforeStarting:
          'Check zero reading and verify the correct scale (mA for forward bias, μA for reverse bias) and terminal polarity.',
      },
      {
        id: 'sd-voltmeter',
        partKey: 'voltmeter',
        banglaName: 'DC Voltmeter (V) Connected Across the Diode',
        englishName: 'DC Voltmeter (V) Connected Across the Diode',
        whatItDoes:
          'Measures the true potential difference V_f (or V_r) directly across the diode terminals alone, excluding the voltage drop across the series protection resistor R_s.',
        howToUse:
          'Connect strictly in parallel across the anode and cathode leads of the silicon diode, matching red (+) and black (−) polarity to the active bias direction.',
        commonMistakes:
          'Connecting the voltmeter across the power supply or across both the resistor and diode together, which adds the I·R_s drop and skews the knee voltage much too high.',
        beforeStarting:
          'Verify the voltmeter leads clip directly across the diode terminals on a suitable DC range (0–2 V for forward bias, 0–20 V for reverse bias).',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the silicon diode polarity and wire the forward-bias circuit',
        instruction:
          'Identify the silver cathode band (N-side) and anode (P-side) of the silicon diode. With the DC power key OFF, wire the DC supply across the two fixed ends of the rheostat (potential divider), then connect the wiper through the 100 Ω series protection resistor and milliammeter (mA) to the diode anode, returning the cathode to the negative terminal.',
        highlightPartKey: 'siliconDiode',
      },
      {
        stepNumber: 2,
        title: 'Connect the voltmeter strictly in parallel across the diode',
        instruction:
          'Attach the voltmeter (+) lead to the anode and (−) lead to the cathode directly across the diode terminals so you measure pure diode voltage V_f without the voltage drop of the protection resistor.',
        highlightPartKey: 'voltmeter',
      },
      {
        stepNumber: 3,
        title: 'Set the rheostat wiper to zero and verify polarity before powering ON',
        instruction:
          'Move the rheostat wiper all the way to the 0.00 V end. Double-check battery, milliammeter, voltmeter, and diode polarities, then close the DC power key.',
        highlightPartKey: 'rheostat',
      },
      {
        stepNumber: 4,
        title: 'Record low-voltage forward readings below the knee region',
        instruction:
          'Slowly advance the rheostat wiper in small steps across the cut-in region (for example 0.2 V to 0.55 V). Observe on the milliammeter that forward current I_f remains nearly zero while the depletion barrier opposes charge flow, and record each (V_f, I_f) pair.',
        highlightPartKey: 'milliammeter',
      },
      {
        stepNumber: 5,
        title: 'Take closely spaced readings through the knee and linear conducting region',
        instruction:
          'Continue advancing the rheostat wiper smoothly as current begins to climb sharply around the knee bend, taking at least 5 distinct forward readings overall with multiple points in the linear conducting region (above 5 mA). Always keep forward current safely below the 50 mA maximum rating.',
        highlightPartKey: 'protectionResistor',
      },
      {
        stepNumber: 6,
        title: 'Return rheostat wiper to zero, switch OFF, and rewire for reverse bias',
        instruction:
          'Move the rheostat wiper back to 0 V and open the power key. Reverse the diode (or battery and meter polarities) so the cathode (N-side) faces positive potential, and replace the milliammeter with the microammeter (μA) to detect tiny reverse current.',
        highlightPartKey: 'dcSupply',
      },
      {
        stepNumber: 7,
        title: 'Record reverse saturation current I_r across reverse voltages V_r',
        instruction:
          'Close the power key and step the reverse bias voltage V_r upward (for example 2 V to 14 V, well below breakdown). Note how the reverse saturation current I_r stays very small (a few microamperes) and changes very slowly with voltage.',
        highlightPartKey: 'milliammeter',
      },
      {
        stepNumber: 8,
        title: 'Plot I vs V to find knee voltage V_knee and dynamic resistance r_d',
        instruction:
          'Plot forward current I_f (mA) against diode voltage V_f (V) and reverse current I_r (μA) against V_r (V). Draw the straight tangent line along the linear conducting portion of the forward curve: its voltage intercept gives the knee voltage V_knee, and its inverse slope r_d = ΔV / ΔI gives the dynamic forward resistance.',
        highlightPartKey: 'siliconDiode',
      },
    ],
  },
  'iv-zener-diode': {
    instruments: [
      {
        id: 'zd-dc-supply',
        partKey: 'dcSupply',
        banglaName: 'Regulated DC Power Supply & Power Key (K)',
        englishName: 'Regulated DC Power Supply & Power Key (K)',
        whatItDoes:
          'Supplies steady DC voltage (up to ~14 V in reverse bias and ~6 V in forward bias) across the rheostat potential divider so the Zener diode can be swept smoothly through breakdown.',
        howToUse:
          'Keep the power key OFF whenever wiring or changing bias polarity. Confirm positive (+) and negative (−) terminals before energizing the circuit.',
        commonMistakes:
          'Applying a high reverse supply voltage directly across the Zener diode without the series protection resistor, which exceeds the diode power rating almost instantly.',
        beforeStarting:
          'Confirm the power key is OFF and the rheostat wiper rests at the zero-volt end.',
      },
      {
        id: 'zd-rheostat',
        partKey: 'rheostat',
        banglaName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
        englishName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
        whatItDoes:
          'Adjusts the tapped voltage V_tap smoothly from 0 V upward so you can observe flat blocking before breakdown and fine current steps inside the steep Zener breakdown region.',
        howToUse:
          'Connect the DC supply across both fixed ends of the rheostat and take the variable output between the movable wiper and the zero-volt end.',
        commonMistakes:
          'Advancing the rheostat wiper too quickly past the breakdown voltage, causing Zener current and power dissipation P = V·I to jump above the maximum power rating.',
        beforeStarting:
          'Move the rheostat wiper completely back to 0.00 V before closing the power key.',
      },
      {
        id: 'zd-resistor',
        partKey: 'protectionResistor',
        banglaName: 'Series Current-Limiting Resistor (R_s = 100 Ω)',
        englishName: 'Series Current-Limiting Resistor (R_s = 100 Ω)',
        whatItDoes:
          'Absorbs the excess supply voltage (V_tap − V_Z) once the Zener diode enters breakdown, limiting reverse current I_r so diode power stays safely within its wattage rating.',
        howToUse:
          'Always wire R_s strictly in series between the rheostat wiper and the milliammeter/Zener branch in both reverse and forward bias.',
        commonMistakes:
          'Bypassing the series resistor: in Zener breakdown, dynamic resistance drops to only ~10 Ω, so an unprotected Zener diode overheats and burns out immediately.',
        beforeStarting:
          'Verify the 100 Ω protection resistor is tightly connected in series with the diode branch.',
      },
      {
        id: 'zd-diode',
        partKey: 'zenerDiode',
        banglaName: 'Silicon Zener Diode (Bent Cathode Bar)',
        englishName: 'Silicon Zener Diode (Bent Cathode Bar)',
        whatItDoes:
          'Heavily doped silicon p-n junction designed to operate safely in reverse breakdown at a steady Zener voltage V_Z (providing voltage regulation), while behaving like a normal silicon diode in forward bias.',
        howToUse:
          'For reverse breakdown (normal Zener operation), connect the banded Cathode (N) to positive (+) and Anode (P) to negative (−). For forward bias, connect Anode (P) to (+) and Cathode (N) to (−).',
        commonMistakes:
          'Confusing Zener reverse operation with ordinary diode forward wiring, or allowing P = V_r × I_r to exceed the safe maximum power rating (400 mW).',
        beforeStarting:
          'Check the cathode stripe orientation and note the maximum safe power dissipation rating (400 mW).',
      },
      {
        id: 'zd-milliammeter',
        partKey: 'milliammeter',
        banglaName: 'DC Milliammeter (mA) in Series',
        englishName: 'DC Milliammeter (mA) in Series',
        whatItDoes:
          'Measures the Zener breakdown current I_r in reverse bias and forward current I_f in forward bias (both in milliamperes) so you can plot I vs V and monitor power P = V · I.',
        howToUse:
          'Wire strictly in series with R_s and the Zener diode, matching (+) terminal polarity to the direction of current flow.',
        commonMistakes:
          'Connecting the milliammeter in parallel across the Zener diode (shorting the branch) or ignoring high current readings that push power above the diode rating.',
        beforeStarting:
          'Verify zero pointer reading and correct series polarity on the 0–100 mA range.',
      },
      {
        id: 'zd-voltmeter',
        partKey: 'voltmeter',
        banglaName: 'DC Voltmeter (V) Connected Across the Zener Diode',
        englishName: 'DC Voltmeter (V) Connected Across the Zener Diode',
        whatItDoes:
          'Measures the exact potential difference V_r (or V_f) directly across the Zener diode terminals, demonstrating how voltage stays nearly constant once breakdown begins.',
        howToUse:
          'Connect strictly in parallel across the Zener diode terminals alone — never across the series resistor R_s — matching voltmeter (+) to the positive diode lead.',
        commonMistakes:
          'Placing the voltmeter across the rheostat tap instead of across the diode, which includes the I·R_s voltage drop and hides the flat voltage-regulation cliff.',
        beforeStarting:
          'Confirm parallel leads clip directly onto the Zener cathode and anode on a suitable DC voltage range.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the Zener diode polarity and wire the reverse-bias circuit',
        instruction:
          'Identify the cathode band (N-side) and anode (P-side) of the Zener diode. With the DC power key OFF, connect the DC supply across the two fixed terminals of the rheostat potential divider, then wire the wiper through the 100 Ω series protection resistor and milliammeter (mA) to the Zener cathode (N), returning the anode (P) to negative.',
        highlightPartKey: 'zenerDiode',
      },
      {
        stepNumber: 2,
        title: 'Connect the DC voltmeter strictly in parallel across the Zener diode',
        instruction:
          'Attach the voltmeter (+) lead to the cathode and (−) lead to the anode directly across the Zener diode so you measure pure diode voltage V_r without the drop across the 100 Ω resistor.',
        highlightPartKey: 'voltmeter',
      },
      {
        stepNumber: 3,
        title: 'Set the rheostat wiper to zero and verify polarity before closing the key',
        instruction:
          'Move the rheostat wiper completely to 0.00 V, verify battery, meter, and diode polarities carefully, and close the DC power key.',
        highlightPartKey: 'rheostat',
      },
      {
        stepNumber: 4,
        title: 'Record reverse readings below the breakdown region',
        instruction:
          'Advance the rheostat wiper smoothly across low reverse voltages (such as 2.0 V and 4.0 V). Observe that reverse current stays practically zero on the milliammeter while the diode blocks current, and record each (V_r, I_r) observation.',
        highlightPartKey: 'milliammeter',
      },
      {
        stepNumber: 5,
        title: 'Step carefully into Zener breakdown while monitoring power rating',
        instruction:
          'Continue raising the rheostat tap voltage gently until reverse current surges sharply while diode voltage V_r stays tightly regulated. Record at least 5 distinct reverse readings overall (including multiple breakdown points above 5 mA), checking P = V_r × I_r so you never exceed the 400 mW safe power rating.',
        highlightPartKey: 'protectionResistor',
      },
      {
        stepNumber: 6,
        title: 'Return rheostat wiper to zero, switch OFF, and rewire for forward bias',
        instruction:
          'Move the rheostat wiper back to 0.00 V and open the power key. Reverse the Zener diode (or supply and meter polarities) so the anode (P) connects to positive (+) and the cathode (N) connects to negative (−).',
        highlightPartKey: 'dcSupply',
      },
      {
        stepNumber: 7,
        title: 'Record forward-bias readings across the forward knee region',
        instruction:
          'Close the power key and advance the rheostat slowly in forward bias from 0 V upward to record forward voltages V_f and currents I_f (confirming normal silicon diode forward conduction while staying within safe current and power limits).',
        highlightPartKey: 'zenerDiode',
      },
      {
        stepNumber: 8,
        title: 'Plot bipolar I vs V to find Zener voltage V_Z and dynamic resistance r_z',
        instruction:
          'Plot forward points (+V_f, +I_f) in Quadrant I and reverse points (−V_r, −I_r) in Quadrant III. Draw the straight tangent along the steep reverse breakdown portion: its voltage intercept gives Zener breakdown voltage V_Z, and its inverse slope r_z = ΔV / ΔI gives the dynamic breakdown resistance.',
        highlightPartKey: 'zenerDiode',
      },
    ],
  },
  'half-wave-rectifier': {
    instruments: [
      {
        id: 'hw-ac-source',
        partKey: 'acSource',
        banglaName: 'Step-Down AC Transformer Supply (50 Hz)',
        englishName: 'Step-Down AC Transformer Supply (50 Hz)',
        whatItDoes:
          'Steps down mains AC voltage to safe low-voltage sinusoidal AC (3–15 V RMS at 50 Hz) and electrically isolates the rectifier bench circuit from mains.',
        howToUse:
          'Select the desired secondary RMS output voltage with the mains switch OFF, and verify the AC secondary voltage with a multimeter or oscilloscope Channel 1.',
        commonMistakes:
          'Confusing RMS input voltage V_in with peak voltage V_m = √2 V_in, or exceeding the diode peak inverse voltage (PIV) rating.',
        beforeStarting:
          'Keep the mains power switch OFF while wiring all transformer secondary leads and check tight banana-plug contacts.',
      },
      {
        id: 'hw-power-switch',
        partKey: 'powerSwitch',
        banglaName: 'AC Mains Power Switch (S1)',
        englishName: 'AC Mains Power Switch (S1)',
        whatItDoes:
          'Safely energizes or de-energizes the rectifier circuit so you can wire, inspect polarity, and discharge the filter capacitor with zero voltage present.',
        howToUse:
          'Keep S1 open (OFF) during setup and whenever connecting or disconnecting the capacitor filter; close S1 only when ready to observe waveforms and record data.',
        commonMistakes:
          'Leaving AC power ON while rewiring the diode or connecting an electrolytic capacitor, risking short circuits or reverse-polarity damage.',
        beforeStarting:
          'Verify S1 starts in the OFF position and all meter readouts sit at 0.00 V.',
      },
      {
        id: 'hw-diode',
        partKey: 'diode',
        banglaName: 'Silicon Rectifier Diode (D1, 1N4007)',
        englishName: 'Silicon Rectifier Diode (D1, 1N4007)',
        whatItDoes:
          'Acts as a one-way electronic valve that conducts during positive AC half-cycles (above its ~0.7 V silicon barrier) and blocks current during negative half-cycles.',
        howToUse:
          'Connect the anode (P-side) toward the transformer live secondary terminal and the silver-banded cathode (N-side) toward the positive end of load resistor R_L.',
        commonMistakes:
          'Reversing the diode polarity (which flips DC output negative) or forgetting its ~0.7 V forward voltage drop when analysing low AC input voltages.',
        beforeStarting:
          'Confirm the silver cathode band faces the load resistor R_L and the diode is rated well above the peak inverse voltage V_m.',
      },
      {
        id: 'hw-filter-cap',
        partKey: 'filterCapacitor',
        banglaName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
        englishName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
        whatItDoes:
          'Charges rapidly toward peak voltage during each positive pulse and discharges slowly through R_L between pulses, filling the empty negative half-cycles and sharply reducing ripple.',
        howToUse:
          'Connect strictly in parallel across load resistor R_L with its positive (+) lead tied to the diode cathode node and its negative (−) lead tied to the common return rail.',
        commonMistakes:
          'Connecting a polarized electrolytic capacitor backwards, which causes overheating, leakage, or capacitor failure.',
        beforeStarting:
          'Start with the filter switch OPEN (OFF) to study unfiltered half-wave rectification first, and verify capacitor polarity (+ to cathode) before switching it in.',
      },
      {
        id: 'hw-load-resistor',
        partKey: 'loadResistor',
        banglaName: 'Load Resistor (R_L = 1.0 kΩ)',
        englishName: 'Load Resistor (R_L = 1.0 kΩ)',
        whatItDoes:
          'Provides a known resistive load across which the pulsating or filtered DC output voltage develops and determines the filter discharge time constant τ = R_L C.',
        howToUse:
          'Wire R_L between the diode cathode output node and the transformer return terminal, and measure both DC output voltage and AC ripple directly across it.',
        commonMistakes:
          'Leaving the load open-circuited when measuring filtered ripple, which hides capacitor discharge and gives an unrealistic zero-ripple reading.',
        beforeStarting:
          'Confirm R_L = 1.0 kΩ is firmly seated across the output terminals.',
      },
      {
        id: 'hw-scope',
        partKey: 'oscilloscope',
        banglaName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
        englishName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
        whatItDoes:
          'Displays both the sinusoidal AC input (Channel 1) and the rectified load voltage (Channel 2) simultaneously while measuring DC average voltage V_dc and AC ripple voltage V_r(rms).',
        howToUse:
          'Connect Channel 1 across the transformer secondary, Channel 2 across R_L (sharing the same common ground rail), and read V_dc on DC volts and V_r(rms) on AC volts.',
        commonMistakes:
          'Connecting the two oscilloscope ground clips to different nodes, which shorts out the rectifier diode or transformer winding.',
        beforeStarting:
          'Verify both probe ground clips share the exact same bottom return node before switching AC power ON.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect components with AC power OFF and wire the half-wave circuit',
        instruction:
          'Keep the AC mains power switch OFF. Connect the step-down transformer secondary in series with silicon diode D1 (cathode band facing the output) and the 1.0 kΩ load resistor R_L back to the common return rail.',
        highlightPartKey: 'diode',
      },
      {
        stepNumber: 2,
        title: 'Connect the oscilloscope and multimeter across the input and load',
        instruction:
          'Attach oscilloscope Channel 1 across the AC transformer secondary and Channel 2 plus the multimeter directly across R_L, ensuring all ground leads share the exact same common return rail.',
        highlightPartKey: 'oscilloscope',
      },
      {
        stepNumber: 3,
        title: 'Verify capacitor filter is disconnected before energizing power',
        instruction:
          'Confirm the 100 μF electrolytic filter capacitor switch is OPEN (OFF) and check its polarity (+ lead toward the diode cathode). Select an initial low AC secondary voltage such as 4.0 V RMS.',
        highlightPartKey: 'filterCapacitor',
      },
      {
        stepNumber: 4,
        title: 'Switch AC power ON and observe unfiltered half-wave pulses',
        instruction:
          'Close the AC power switch S1. Observe on the dual-trace oscilloscope that positive half-cycles pass through D1 to R_L while negative half-cycles are clipped completely flat to 0 V at the 50 Hz ripple frequency.',
        highlightPartKey: 'powerSwitch',
      },
      {
        stepNumber: 5,
        title: 'Record V_dc, AC ripple voltage, ripple factor, and efficiency',
        instruction:
          'Measure average DC output voltage V_dc, AC ripple voltage V_r(rms), ripple factor γ = V_r(rms) / V_dc, and rectification efficiency η at the chosen AC input voltage and record the observation.',
        highlightPartKey: 'loadResistor',
      },
      {
        stepNumber: 6,
        title: 'Repeat across at least three distinct AC input voltages',
        instruction:
          'Adjust the transformer secondary voltage knob to at least three distinct RMS values (for example 4.0 V, 8.0 V, and 12.0 V RMS) and record V_dc, V_r(rms), γ, and η at each setting without duplicating voltages.',
        highlightPartKey: 'acSource',
      },
      {
        stepNumber: 7,
        title: 'Switch the 100 μF capacitor filter ON and observe ripple reduction',
        instruction:
          'Connect the 100 μF shunt capacitor across R_L. Watch the oscilloscope waveform flatten into a high DC level with small sawtooth charging/discharging ripple, and record filtered readings to compare γ and V_dc against the unfiltered case.',
        highlightPartKey: 'filterCapacitor',
      },
      {
        stepNumber: 8,
        title: 'Plot V_dc versus AC input voltage and verify experimental results',
        instruction:
          'Plot V_dc (V) against AC input voltage V_in (V RMS) to verify linear scaling, compute mean ripple factor γ, rectification efficiency η, and percentage error, then switch AC power OFF at the end of the session.',
        highlightPartKey: 'oscilloscope',
      },
    ],
  },
  'full-wave-rectifier': {
    instruments: [
      {
        id: 'fw-ac-source',
        partKey: 'acSource',
        banglaName: 'Step-Down AC Transformer Supply (Centre-Tap / Standard 50 Hz)',
        englishName: 'Step-Down AC Transformer Supply (Centre-Tap / Standard 50 Hz)',
        whatItDoes:
          'Delivers safe low-voltage 50 Hz sinusoidal AC (3–15 V RMS) to the rectifier stage; uses a centre-tapped secondary for the 2-diode circuit or a standard two-wire secondary for the 4-diode bridge.',
        howToUse:
          'Confirm the transformer secondary voltage with power OFF first, and connect either both outer leads plus the centre tap (2-diode mode) or the two secondary leads across the AC bridge vertices.',
        commonMistakes:
          'Confusing half-secondary voltage with end-to-end secondary voltage on a centre-tapped transformer, or shorting the centre tap directly to one outer winding.',
        beforeStarting:
          'Verify AC mains power switch S1 is OFF before making any transformer connections.',
      },
      {
        id: 'fw-power-switch',
        partKey: 'powerSwitch',
        banglaName: 'AC Mains Power Switch (S1)',
        englishName: 'AC Mains Power Switch (S1)',
        whatItDoes:
          'Isolates AC power completely while you assemble the 2-diode centre-tapped or 4-diode bridge network and inspect diode and capacitor polarities.',
        howToUse:
          'Keep S1 OFF during wiring and whenever switching between centre-tapped and bridge configurations; switch S1 ON only to observe waveforms and take measurements.',
        commonMistakes:
          'Rewiring diodes or changing capacitor polarity while AC power is still ON.',
        beforeStarting:
          'Confirm S1 starts in the OFF position and output voltage reads 0.00 V.',
      },
      {
        id: 'fw-diodes',
        partKey: 'rectifierDiodes',
        banglaName: 'Rectifier Diode Stage (2-Diode Centre-Tap or 4-Diode Bridge)',
        englishName: 'Rectifier Diode Stage (2-Diode Centre-Tap or 4-Diode Bridge)',
        whatItDoes:
          'Steers both positive and negative AC half-cycles in the same direction through the load resistor R_L, producing continuous unidirectional pulses at twice the AC frequency (100 Hz).',
        howToUse:
          'In Centre-Tapped mode, one diode conducts per half-cycle (1 × 0.7 V drop). In Bridge mode, two diagonally opposite diodes conduct in series per half-cycle (2 × 0.7 V drop) without needing a centre-tapped transformer.',
        commonMistakes:
          'Reversing a single diode inside the 4-diode bridge, which creates a direct short across the transformer secondary on one half-cycle.',
        beforeStarting:
          'Trace all diode cathode bands carefully: in a bridge, two cathodes meet at the (+) DC output and two anodes meet at the (−) DC return.',
      },
      {
        id: 'fw-filter-cap',
        partKey: 'filterCapacitor',
        banglaName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
        englishName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
        whatItDoes:
          'Smooths the 100 Hz full-wave pulses into nearly steady DC; because discharge time between pulses is halved (10 ms vs 20 ms), ripple is roughly half that of a filtered half-wave rectifier.',
        howToUse:
          'Connect strictly in parallel across R_L with the positive (+) terminal tied to the positive DC rail and the negative (−) terminal tied to the DC return rail.',
        commonMistakes:
          'Reversing electrolytic capacitor polarity or neglecting to discharge the capacitor before changing circuit connections.',
        beforeStarting:
          'Keep the filter switch OPEN (OFF) first to measure unfiltered full-wave ripple factor and efficiency.',
      },
      {
        id: 'fw-load-resistor',
        partKey: 'loadResistor',
        banglaName: 'Load Resistor (R_L = 1.0 kΩ)',
        englishName: 'Load Resistor (R_L = 1.0 kΩ)',
        whatItDoes:
          'Carries unidirectional load current during both half-cycles and sets the discharge time constant τ = R_L C when the capacitor filter is connected.',
        howToUse:
          'Connect directly across the positive (+) and negative (−) DC output nodes and measure V_dc and AC ripple V_r(rms) across its terminals.',
        commonMistakes:
          'Connecting the load to the AC bridge input vertices instead of the DC (+) and (−) bridge output vertices.',
        beforeStarting:
          'Check that R_L = 1.0 kΩ is wired securely across the DC output terminals.',
      },
      {
        id: 'fw-scope',
        partKey: 'oscilloscope',
        banglaName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
        englishName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
        whatItDoes:
          'Displays the 50 Hz AC input sine wave alongside the 100 Hz full-wave rectified output waveform while measuring DC output V_dc and AC ripple voltage V_r(rms).',
        howToUse:
          'Compare input and output traces to confirm both half-cycles appear positive across R_L, and use DC/AC voltmeter readings to compute ripple factor γ and efficiency η.',
        commonMistakes:
          'Connecting two grounded oscilloscope probe clips across different bridge nodes, which can short-circuit one bridge diode unless using differential/isolated reference.',
        beforeStarting:
          'Confirm clean probe connections across the load resistor before energizing power.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Keep AC power OFF and choose Centre-Tapped or Bridge circuit',
        instruction:
          'Verify the AC mains switch S1 is OFF. Assemble either the 2-diode Centre-Tapped rectifier (using both halves of the centre-tapped secondary) or the 4-diode Bridge rectifier (using a standard secondary), double-checking every diode cathode band.',
        highlightPartKey: 'rectifierDiodes',
      },
      {
        stepNumber: 2,
        title: 'Wire the 1.0 kΩ load resistor and oscilloscope probes across DC output',
        instruction:
          'Connect load resistor R_L = 1.0 kΩ across the (+) and (−) DC output rails and attach the oscilloscope and multimeter across R_L with the 100 μF capacitor filter switch OPEN (OFF).',
        highlightPartKey: 'loadResistor',
      },
      {
        stepNumber: 3,
        title: 'Select an initial low AC input voltage and close power switch S1',
        instruction:
          'Set the transformer secondary knob to an initial low voltage (such as 4.0 V RMS), verify polarity, and close AC power switch S1.',
        highlightPartKey: 'powerSwitch',
      },
      {
        stepNumber: 4,
        title: 'Observe double-frequency (100 Hz) full-wave pulses on the oscilloscope',
        instruction:
          'Inspect the dual-trace oscilloscope waveform. Confirm that both positive and negative AC half-cycles appear as positive pulses across R_L with no flat zero gaps and double the ripple frequency (100 Hz).',
        highlightPartKey: 'oscilloscope',
      },
      {
        stepNumber: 5,
        title: 'Measure V_dc, AC ripple voltage, ripple factor γ, and efficiency η',
        instruction:
          'Record DC output voltage V_dc, AC ripple V_r(rms), ripple factor γ = V_r(rms) / V_dc, and efficiency η across R_L at the chosen AC input voltage.',
        highlightPartKey: 'loadResistor',
      },
      {
        stepNumber: 6,
        title: 'Repeat across at least three distinct AC input voltages',
        instruction:
          'Step the transformer secondary voltage knob through at least three distinct RMS voltages (for example 4.0 V, 8.0 V, and 12.0 V RMS) and record each observation without duplicating input voltages.',
        highlightPartKey: 'acSource',
      },
      {
        stepNumber: 7,
        title: 'Switch the 100 μF capacitor filter ON and compare Centre-Tap vs Bridge',
        instruction:
          'Close the 100 μF filter capacitor switch across R_L to observe ultra-low 100 Hz ripple and elevated V_dc. You may also switch between Centre-Tapped (1 diode drop) and Bridge (2 diode drops) with power OFF to compare peak output drop.',
        highlightPartKey: 'filterCapacitor',
      },
      {
        stepNumber: 8,
        title: 'Plot V_dc vs AC input voltage and compare with a Half-Wave Rectifier',
        instruction:
          'Plot V_dc (V) against V_in (V RMS), calculate mean ripple factor γ, efficiency η, and percentage error, and compare the doubled DC output, halved ripple, and doubled efficiency against a half-wave rectifier before switching power OFF.',
        highlightPartKey: 'oscilloscope',
      },
    ],
  },
  'transistor-characteristics': {
    instruments: [
      {
        id: 'ce-npn-transistor',
        partKey: 'npnTransistor',
        banglaName: 'Silicon NPN Transistor (BC547 / 2N2222)',
        englishName: 'Silicon NPN Transistor (BC547 / 2N2222)',
        whatItDoes:
          'A three-terminal bipolar junction transistor (Emitter E, Base B, Collector C) wired in Common-Emitter configuration so a small base current I_B controls a much larger collector current I_C ≈ β·I_B.',
        howToUse:
          'Connect the emitter directly to the shared ground rail, forward-bias the base-emitter junction with V_BB, and reverse-bias the collector-base junction with V_CC.',
        commonMistakes:
          'Swapping the collector and emitter pins or driving V_CE above 12 V or I_C above 15 mA, which overheats and damages the silicon junctions.',
        beforeStarting:
          'Identify the E, B, and C leads from the flat face or pinout diagram while power is OFF.',
      },
      {
        id: 'ce-power-switch',
        partKey: 'powerSwitch',
        banglaName: 'Dual DC Power Switch (Key S1)',
        englishName: 'Dual DC Power Switch (Key S1)',
        whatItDoes:
          'Isolates both the base DC supply V_BB and collector DC supply V_CC until every wire, polarity, and meter range is verified.',
        howToUse:
          'Keep Key S1 OPEN (OFF) while wiring or inspecting the circuit, set both supply knobs to zero, and close Key S1 only when ready to measure.',
        commonMistakes:
          'Leaving Key S1 closed while swapping meter leads or rewiring transistor pins, risking sudden current surges.',
        beforeStarting:
          'Confirm Key S1 is OFF and all meter readings are at zero.',
      },
      {
        id: 'ce-base-supply',
        partKey: 'baseSupply',
        banglaName: 'Base DC Supply (V_BB) & Fine Rheostat',
        englishName: 'Base DC Supply (V_BB) & Fine Rheostat',
        whatItDoes:
          'Provides finely adjustable forward bias across the base-emitter junction (0.00–0.80 V) through a protective base resistor to control base current I_B smoothly in microamperes.',
        howToUse:
          'Adjust the base supply slowly to hold constant I_B (such as 20, 40, or 60 μA) during output measurements, or step V_BE smoothly from 0 V to 0.76 V during input measurements.',
        commonMistakes:
          'Increasing V_BE rapidly past 0.7 V without watching the microammeter, causing base current to spike unexpectedly.',
        beforeStarting:
          'Return the base supply knob to 0 V before closing Key S1.',
      },
      {
        id: 'ce-base-meter',
        partKey: 'baseMeter',
        banglaName: 'Base Microammeter (μA) & V_BE Voltmeter',
        englishName: 'Base Microammeter (μA) & V_BE Voltmeter',
        whatItDoes:
          'Measures the tiny base current I_B in microamperes (0–150 μA) in series with the base lead and the base-emitter voltage V_BE (0–1 V) in parallel across B and E.',
        howToUse:
          'Read I_B and V_BE directly to plot the silicon input diode characteristic curve I_B versus V_BE and hold I_B steady while sweeping V_CE.',
        commonMistakes:
          'Using a milliammeter in the base lead (where microampere readings appear near zero) or wiring the voltmeter in series.',
        beforeStarting:
          'Verify positive (+) terminal faces V_BB and negative (−) faces the transistor base.',
      },
      {
        id: 'ce-collector-meter',
        partKey: 'collectorMeter',
        banglaName: 'Collector Milliammeter (mA) & V_CE Voltmeter',
        englishName: 'Collector Milliammeter (mA) & V_CE Voltmeter',
        whatItDoes:
          'Measures collector current I_C in milliamperes (0–15 mA) in series with the collector lead and collector-emitter voltage V_CE (0–12 V) in parallel across C and E.',
        howToUse:
          'Watch both meters continuously while raising V_CC so that neither I_C nor V_CE ever exceeds the safe maximum ratings of the transistor.',
        commonMistakes:
          'Confusing microamperes (I_B) with milliamperes (I_C) when computing β = I_C / I_B, causing a 1000× calculation error.',
        beforeStarting:
          'Check that the milliammeter is strictly in series with the collector and the voltmeter is in parallel across C and E.',
      },
      {
        id: 'ce-collector-supply',
        partKey: 'collectorSupply',
        banglaName: 'Collector DC Supply (V_CC, 0–12 V)',
        englishName: 'Collector DC Supply (V_CC, 0–12 V)',
        whatItDoes:
          'Applies adjustable positive collector-emitter voltage V_CE to sweep the NPN transistor from saturation (V_CE < 0.5 V) across the linear active region up to 12 V.',
        howToUse:
          'Hold V_CE constant (e.g., 5 V) while taking input characteristics, then vary V_CE from 0.2 V to 10 V at each fixed I_B to trace the family of output curves.',
        commonMistakes:
          'Raising V_CC above 12 V or combining high V_CE with high I_C so collector power dissipation P_C = V_CE × I_C exceeds 150 mW.',
        beforeStarting:
          'Start with V_CC at 0 V before energizing power.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Keep DC power OFF and wire the Common-Emitter NPN circuit',
        instruction:
          'Ensure DC power switch Key S1 is OFF. Connect the silicon NPN transistor with its emitter grounded to the common negative rail, the base connected through the microammeter (μA) to base supply V_BB, and the collector connected through the milliammeter (mA) to collector supply V_CC.',
        highlightPartKey: 'npnTransistor',
      },
      {
        stepNumber: 2,
        title: 'Attach V_BE and V_CE voltmeters in parallel and verify polarity',
        instruction:
          'Wire the V_BE voltmeter in parallel across Base and Emitter and the V_CE voltmeter in parallel across Collector and Emitter. Confirm positive terminals face the (+) supplies and set both supply knobs to zero.',
        highlightPartKey: 'baseMeter',
      },
      {
        stepNumber: 3,
        title: 'Close Key S1 and measure Input Characteristics (I_B vs V_BE)',
        instruction:
          'Close power switch S1. Fix V_CE at a constant value (such as 5.0 V), gradually increase V_BE from 0.00 V to 0.76 V, and record base current I_B (μA) to observe the silicon cut-in knee around 0.60–0.70 V.',
        highlightPartKey: 'baseSupply',
      },
      {
        stepNumber: 4,
        title: 'Set the first constant base current I_B (e.g., 20 μA) for Output Characteristics',
        instruction:
          'Adjust base supply V_BB until the microammeter reads a steady first base current I_B = 20 μA. Keep this base current constant as you prepare to sweep V_CE.',
        highlightPartKey: 'baseMeter',
      },
      {
        stepNumber: 5,
        title: 'Sweep V_CE through saturation and active regions while recording I_C',
        instruction:
          'Increase V_CE smoothly from 0.2 V through 1.0 V, 2.0 V, 6.0 V, and 10.0 V while keeping I_B constant. Observe collector current I_C (mA) rising steeply across the saturation knee and leveling off with a slight upward slope in the active region.',
        highlightPartKey: 'collectorMeter',
      },
      {
        stepNumber: 6,
        title: 'Repeat output sweeps for at least three distinct base currents I_B',
        instruction:
          'Raise I_B to at least two more distinct values (such as 40 μA and 60 μA, or 80 μA) and measure I_C across V_CE at each level without repeating settings, building a full family of output characteristic curves.',
        highlightPartKey: 'collectorSupply',
      },
      {
        stepNumber: 7,
        title: 'Monitor safe maximum ratings (V_CE ≤ 12 V, I_C ≤ 15 mA)',
        instruction:
          'Never exceed the maximum safe ratings V_CE = 12 V, I_C = 15 mA, or collector power P_C = V_CE × I_C = 150 mW while stepping supplies.',
        highlightPartKey: 'collectorSupply',
      },
      {
        stepNumber: 8,
        title: 'Plot output family curves, compute current gain β, and switch power OFF',
        instruction:
          'Plot I_C (mA) versus V_CE (V) for each constant I_B and I_B (μA) versus V_BE (V). Calculate DC current gain β_dc = I_C / I_B and AC gain β_ac = ΔI_C / ΔI_B in the active region (converting μA to mA), then return both supplies to zero and open Key S1.',
        highlightPartKey: 'powerSwitch',
      },
    ],
  },
  'transistor-amplifier': {
    instruments: [
      {
        id: 'amp-signal-gen',
        partKey: 'signalGen',
        banglaName: 'Audio Signal Generator (V_in)',
        englishName: 'Audio Signal Generator (V_in)',
        whatItDoes:
          'Supplies a small, clean AC input signal (10–40 mV peak, Sine or Triangle wave) across a wide frequency range from 20 Hz to 500 kHz to test amplifier gain and frequency response.',
        howToUse:
          'Keep the input signal amplitude small (such as 20 mV) so the transistor stays in its linear active region without clipping, then step the frequency from low audio to high ultrasonic frequencies.',
        commonMistakes:
          'Setting the input voltage too high (above 50 mV), which drives the output waveform into top and bottom clipping and makes the gain measurement inaccurate.',
        beforeStarting:
          'Set the output amplitude to 20 mV and verify the frequency starts around 1 kHz before applying DC power.',
      },
      {
        id: 'amp-coupling-caps',
        partKey: 'couplingCaps',
        banglaName: 'Coupling & Bypass Capacitors (C_in, C_out, C_E)',
        englishName: 'Coupling & Bypass Capacitors (C_in, C_out, C_E)',
        whatItDoes:
          'C_in and C_out block DC bias voltage while letting AC signals pass freely into and out of the amplifier. Emitter bypass capacitor C_E shorts AC signals around R_E to preserve high mid-band voltage gain.',
        howToUse:
          'Check polarity carefully for electrolytic capacitors so each positive (+) lead faces the higher DC potential node (base, collector, or emitter).',
        commonMistakes:
          'Omitting C_E or reversing electrolytic polarity, which drastically lowers mid-band gain or shifts the lower cutoff frequency f_L.',
        beforeStarting:
          'Inspect capacitor values and polarity markings while DC power is OFF.',
      },
      {
        id: 'amp-dc-supply',
        partKey: 'dcSupply',
        banglaName: 'Regulated +12 V DC Supply & Switch S1',
        englishName: 'Regulated +12 V DC Supply & Switch S1',
        whatItDoes:
          'Powers the common-emitter stage with a steady +12 V DC rail through Key S1 to establish the quiescent Q-point in the centre of the active region.',
        howToUse:
          'Keep Switch S1 OFF while wiring components and checking probe grounds. Close S1 only after verifying the voltage-divider bias resistors and transistor pinout.',
        commonMistakes:
          'Leaving DC power ON while swapping capacitors or leads, or reversing the +12 V and ground rails.',
        beforeStarting:
          'Confirm Switch S1 is OFF and the supply is set to +12 V.',
      },
      {
        id: 'amp-bias-network',
        partKey: 'biasNetwork',
        banglaName: 'Voltage-Divider Bias & Load Resistors (R1, R2, R_C, R_E)',
        englishName: 'Voltage-Divider Bias & Load Resistors (R1, R2, R_C, R_E)',
        whatItDoes:
          'R1 and R2 fix a stable DC base voltage, R_E provides thermal stability against temperature drift, and collector resistor R_C converts collector current variations into an amplified output voltage.',
        howToUse:
          'Verify all resistor colour codes or measured resistance values before powering the circuit so the collector voltage sits near half of V_CC (~6 V) for maximum unclipped swing.',
        commonMistakes:
          'Swapping R1 and R2, which pushes the transistor into cutoff or saturation so no clean AC amplification occurs.',
        beforeStarting:
          'Check every resistor connection against the common-emitter schematic.',
      },
      {
        id: 'amp-transistor',
        partKey: 'transistor',
        banglaName: 'Silicon NPN Transistor (BC547)',
        englishName: 'Silicon NPN Transistor (BC547)',
        whatItDoes:
          'Acts as the active amplifying element in Common-Emitter mode, amplifying small base-emitter AC voltage changes into a large, 180°-inverted collector-emitter AC output voltage.',
        howToUse:
          'Identify Emitter (E), Base (B), and Collector (C) pins correctly before inserting the transistor into the board, and verify small-signal linear operation at 1 kHz.',
        commonMistakes:
          'Reversing Emitter and Collector pins, which sharply lowers current gain and distorts the output signal.',
        beforeStarting:
          'Confirm the flat face of the BC547 package matches the C-B-E pinout order.',
      },
      {
        id: 'amp-oscilloscope',
        partKey: 'oscilloscope',
        banglaName: 'Dual-Trace Cathode Ray Oscilloscope (CRO)',
        englishName: 'Dual-Trace Cathode Ray Oscilloscope (CRO)',
        whatItDoes:
          'Displays input waveform V_in on Channel 1 and amplified output waveform V_out on Channel 2 simultaneously so you can measure peak amplitudes and observe the 180° phase inversion.',
        howToUse:
          'Attach both probe ground clips to the common circuit ground rail. Read peak (or peak-to-peak) amplitudes of V_in and V_out at each test frequency and verify that V_out shows no flat-topped clipping.',
        commonMistakes:
          'Forgetting to convert mV to V (or vice versa) before computing voltage gain A_v = V_out / V_in, or letting Channel 2 saturate off-scale.',
        beforeStarting:
          'Set both oscilloscope channels to AC coupling and verify the zero-volt baseline.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Keep DC power OFF and assemble the CE amplifier circuit',
        instruction:
          'Verify that DC power switch S1 is OFF. Connect the silicon NPN transistor (BC547) with voltage-divider bias resistors R1 and R2, collector load R_C, emitter resistor R_E, bypass capacitor C_E, and input/output coupling capacitors C_in and C_out.',
        highlightPartKey: 'biasNetwork',
      },
      {
        stepNumber: 2,
        title: 'Connect the signal generator and dual-trace oscilloscope',
        instruction:
          'Connect the audio signal generator across the input capacitor C_in and ground. Attach oscilloscope Channel 1 across the input signal V_in and Channel 2 across the amplified output V_out after C_out, sharing a common ground clip.',
        highlightPartKey: 'oscilloscope',
      },
      {
        stepNumber: 3,
        title: 'Set a small unclipped input signal and switch DC power ON',
        instruction:
          'Set the signal generator to a small sine wave (such as 20 mV peak) at a mid-band frequency of 1 kHz. Close DC power switch S1 to supply +12 V to the amplifier stage.',
        highlightPartKey: 'dcSupply',
      },
      {
        stepNumber: 4,
        title: 'Observe mid-band amplification and 180° phase inversion',
        instruction:
          'Inspect both traces on the oscilloscope at 1 kHz. Confirm that output V_out is a large, smooth, undistorted copy of V_in that reaches its trough when V_in reaches its peak, demonstrating 180° phase inversion.',
        highlightPartKey: 'transistor',
      },
      {
        stepNumber: 5,
        title: 'Measure low-frequency roll-off below 500 Hz',
        instruction:
          'Lower the generator frequency step by step through the low-frequency band (for example 200 Hz, 120 Hz, and 50 Hz) while keeping V_in constant. Record V_in, V_out, and voltage gain A_v = V_out / V_in as coupling and bypass capacitor reactance reduces gain.',
        highlightPartKey: 'couplingCaps',
      },
      {
        stepNumber: 6,
        title: 'Sweep mid-band frequencies to verify the flat gain plateau',
        instruction:
          'Raise the frequency across the mid-band range (such as 1 kHz and 10 kHz) and verify that voltage gain remains flat at its maximum mid-band level A_mid.',
        highlightPartKey: 'signalGen',
      },
      {
        stepNumber: 7,
        title: 'Measure high-frequency roll-off above 50 kHz',
        instruction:
          'Continue increasing frequency into the high-frequency band (such as 80 kHz, 120 kHz, and 250 kHz) while keeping V_in constant. Record the drop in output voltage caused by internal transistor junction and stray capacitances.',
        highlightPartKey: 'transistor',
      },
      {
        stepNumber: 8,
        title: 'Plot Gain vs Frequency, find −3 dB bandwidth, and switch power OFF',
        instruction:
          'Plot voltage gain A_v against frequency on a logarithmic horizontal scale using at least five distinct frequencies. Mark the 0.707 × A_mid (−3 dB) level to read lower cutoff f_L, upper cutoff f_H, and bandwidth BW = f_H − f_L, then switch DC power S1 OFF.',
        highlightPartKey: 'dcSupply',
      },
    ],
  },
  'spectrometer-setup': {
    instruments: [
      {
        id: 'spec-lamp-slit',
        partKey: 'collimator',
        banglaName: 'Monochromatic Lamp & Adjustable Slit',
        englishName: 'Monochromatic Lamp & Adjustable Slit',
        whatItDoes:
          'Illuminates the narrow vertical entrance slit at the front of the collimator so the spectrometer forms a crisp, bright vertical spectral line for accurate cross-wire alignment.',
        howToUse:
          'Switch the lamp ON once the optical parts are ready, and keep the slit narrow enough to give a razor-sharp vertical line without losing brightness.',
        commonMistakes:
          'Making the slit too wide, which turns the fine vertical line into a broad band and reduces angular reading accuracy.',
        beforeStarting:
          'Ensure the lamp switch is OFF while inspecting the slit jaws and optical alignment.',
      },
      {
        id: 'spec-collimator-tube',
        partKey: 'collimator',
        banglaName: 'Collimator Tube & Achromatic Lens',
        englishName: 'Collimator Tube & Achromatic Lens',
        whatItDoes:
          'Holds the entrance slit at the exact focal plane of an achromatic convex lens so diverging light from the slit emerges as a clean parallel beam toward the prism table.',
        howToUse:
          'After focusing the telescope for parallel rays, point the telescope straight into the collimator and slide the collimator draw-tube until the slit image appears sharpest with zero parallax.',
        commonMistakes:
          'Adjusting the collimator before the telescope is focused for infinity, leaving both tubes out of parallel-ray alignment.',
        beforeStarting:
          'Check that the collimator tube is locked firmly on the spectrometer base.',
      },
      {
        id: 'spec-prism-table',
        partKey: 'prismTable',
        banglaName: 'Circular Prism Table & Three Levelling Screws',
        englishName: 'Circular Prism Table & Three Levelling Screws',
        whatItDoes:
          'Supports the glass prism or diffraction grating at the exact rotational centre of the spectrometer and can be tilted finely with three thumbscrews underneath.',
        howToUse:
          'Turn the three levelling screws gently in small steps until the prism table top lies strictly horizontal and perpendicular to the vertical rotation axis.',
        commonMistakes:
          'Turning all three levelling screws unevenly or forcing a tight screw, which jams the threads or tilts the table excessively.',
        beforeStarting:
          'Wipe dust off the brass table top so the spirit level rests flat.',
      },
      {
        id: 'spec-spirit-level',
        partKey: 'prismTable',
        banglaName: 'Bubble Spirit Level',
        englishName: 'Bubble Spirit Level',
        whatItDoes:
          'Detects tiny tilts along two perpendicular directions on the prism table so you can bring the optical plane accurately level.',
        howToUse:
          'Place the spirit level first along the line joining two levelling screws and centre the bubble; then rotate it 90° toward the third screw and centre the bubble again.',
        commonMistakes:
          'Levelling along only one axis and forgetting to check the perpendicular direction.',
        beforeStarting:
          'Place the spirit level gently near the centre of the prism table.',
      },
      {
        id: 'spec-telescope',
        partKey: 'telescope',
        banglaName: 'Astronomical Telescope, Eyepiece & Cross-Wires',
        englishName: 'Astronomical Telescope, Eyepiece & Cross-Wires',
        whatItDoes:
          'Rotates around the central axis to receive parallel rays from the collimator or prism and focus them sharply onto fine cross-wires inside the Ramsden eyepiece.',
        howToUse:
          'First slide the eyepiece alone until the cross-wires are razor-sharp against a bright background. Next point the telescope at a distant object and adjust the objective focus knob until the distant image is sharp with no parallax.',
        commonMistakes:
          'Forgetting to focus the eyepiece on the cross-wires first, which makes every subsequent slit alignment blurry and strains the eye.',
        beforeStarting:
          'Loosen the telescope clamping screw gently before rotating the arm.',
      },
      {
        id: 'spec-vernier-scale',
        partKey: 'vernierScale',
        banglaName: 'Circular Main Scale & Vernier Window (VC = 1′)',
        englishName: 'Circular Main Scale & Vernier Window (VC = 1′)',
        whatItDoes:
          'Measures the telescope angular position around the full 360° circle to 1 arcminute precision. Each main-scale division equals 30′ (0.5°), and 30 vernier divisions span 29 main-scale divisions.',
        howToUse:
          'Read the last main-scale mark just to the left of the vernier 0 mark (MSR), then find the single vernier division (0–29) that aligns best with any main-scale line (VSR). Total angle = MSR + VSR × 1′.',
        commonMistakes:
          'Forgetting to add 30′ when the vernier zero sits past a half-degree mark, or reading the vernier line next to the zero instead of the best coinciding line.',
        beforeStarting:
          'Check the main scale graduation spacing (30′ per division) and verify VC = 30′ / 30 = 1′.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the spectrometer with the lamp OFF and check scale markings',
        instruction:
          'Keep the monochromatic lamp OFF while examining the collimator, prism table, telescope, and circular brass scale. Verify that each main-scale division equals 30 arcminutes (0.5°) and that 30 vernier divisions coincide with 29 main-scale divisions, giving Vernier Constant VC = 1′.',
        highlightPartKey: 'vernierScale',
      },
      {
        stepNumber: 2,
        title: 'Focus the Ramsden eyepiece on the cross-wires first',
        instruction:
          'Point the telescope toward a softly lit plain surface and slide the eyepiece tube in or out until the cross-wires appear completely black and razor-sharp without straining your eye.',
        highlightPartKey: 'telescope',
      },
      {
        stepNumber: 3,
        title: 'Focus the telescope for parallel rays (distant object method)',
        instruction:
          'Aim the telescope at a distant object outside the laboratory window and turn the rack-and-pinion objective focus knob until the distant image is crisp on the cross-wires with zero parallax when you move your eye slightly.',
        highlightPartKey: 'telescope',
      },
      {
        stepNumber: 4,
        title: 'Switch the lamp ON and align the collimator for parallel rays',
        instruction:
          'Switch the monochromatic lamp ON in front of the narrow vertical slit. Bring the telescope in line with the collimator and adjust only the collimator draw-tube until the vertical slit image becomes razor-sharp on the cross-wires.',
        highlightPartKey: 'collimator',
      },
      {
        stepNumber: 5,
        title: 'Level the prism table in two perpendicular directions',
        instruction:
          'Place the spirit level across two levelling screws on the prism table and adjust them to centre the bubble. Turn the spirit level 90° toward the third levelling screw and adjust it until the bubble stays centred in all orientations.',
        highlightPartKey: 'prismTable',
      },
      {
        stepNumber: 6,
        title: 'Determine Main Scale Reading (MSR) at the vernier zero mark',
        instruction:
          'Rotate the telescope to a chosen angle and inspect the vernier window. Note the main-scale degree and half-degree (30′) mark lying immediately before the vernier 0 line to obtain MSR.',
        highlightPartKey: 'vernierScale',
      },
      {
        stepNumber: 7,
        title: 'Find Vernier Scale Coincidence (VSR) and calculate total angle',
        instruction:
          'Scan along the 30 vernier divisions to locate the single division that forms a straight continuous line with a main-scale division. Multiply that division number by VC = 1′ and add it to MSR to obtain the total angle.',
        highlightPartKey: 'vernierScale',
      },
      {
        stepNumber: 8,
        title: 'Repeat across at least three distinct angular positions and switch lamp OFF',
        instruction:
          'Take vernier readings at three or more distinct telescope positions around the circular scale, check reading accuracy against the true positions, plot observed versus true angles, and switch the lamp OFF.',
        highlightPartKey: 'collimator',
      },
    ],
  },
  'refractive-index-prism': {
    instruments: [
      {
        id: 'prism-light-source',
        partKey: 'lightSource',
        banglaName: 'Monochromatic Light Source (Sodium / Mercury Lamp)',
        englishName: 'Monochromatic Light Source (Sodium / Mercury Lamp)',
        whatItDoes:
          'Provides bright single-wavelength light (such as Sodium Yellow 589.3 nm or Mercury Green 546.1 nm) so the prism produces a single sharp, un-dispersed spectral line for accurate minimum deviation measurement.',
        howToUse:
          'Switch the lamp ON after the prism and spectrometer are in place, and select a single wavelength before measuring minimum deviation.',
        commonMistakes:
          'Measuring with unfiltered broad white light when a single sharp spectral line is required for exact refractive index determination.',
        beforeStarting:
          'Keep the lamp switched OFF while placing and positioning the glass prism.',
      },
      {
        id: 'prism-collimator',
        partKey: 'collimator',
        banglaName: 'Collimator with Narrow Vertical Slit',
        englishName: 'Collimator with Narrow Vertical Slit',
        whatItDoes:
          'Directs a clean parallel beam of monochromatic light onto the refracting faces of the glass prism.',
        howToUse:
          'Keep the slit narrow and strictly vertical so both reflected slit images (in Step 1) and the refracted slit image (in Step 2) align cleanly with the telescope cross-wire.',
        commonMistakes:
          'Bumping the collimator draw-tube out of focus after optical alignment, blurring the slit image.',
        beforeStarting:
          'Verify the spectrometer collimator and telescope are pre-focused for parallel rays.',
      },
      {
        id: 'prism-table',
        partKey: 'prismTable',
        banglaName: 'Levelled Rotating Prism Table',
        englishName: 'Levelled Rotating Prism Table',
        whatItDoes:
          'Holds the triangular glass prism upright and rotates smoothly to vary the angle of incidence i while searching for the turning point of minimum deviation D_m.',
        howToUse:
          'Keep the prism table clamped firmly during Step 1 (measuring prism angle A by reflection), then rotate it slowly during Step 2 until the refracted slit image reverses direction.',
        commonMistakes:
          'Accidentally rotating the prism table between the left and right reflection readings in Step 1, which spoils the 2A = |T₂ − T₁| angle measurement.',
        beforeStarting:
          'Confirm the prism table is levelled horizontally with a spirit level.',
      },
      {
        id: 'prism-glass-prism',
        partKey: 'glassPrism',
        banglaName: 'Dense Flint Glass Triangular Prism',
        englishName: 'Dense Flint Glass Triangular Prism',
        whatItDoes:
          'Has two optically polished refracting faces meeting at an unknown refracting angle A and one frosted ground-glass base. It reflects parallel rays in Step 1 and refracts them by deviation δ in Step 2.',
        howToUse:
          'In Step 1, point the apex A directly toward the collimator so the beam splits equally across both polished faces. In Step 2, orient one polished face toward the collimator so light enters, refracts inside, and exits the opposite polished face.',
        commonMistakes:
          'Touching the polished optical faces with bare fingers (leaving smudges) or accidentally directing light through the frosted base.',
        beforeStarting:
          'Handle the prism strictly by its top and bottom triangular ends.',
      },
      {
        id: 'prism-telescope',
        partKey: 'telescope',
        banglaName: 'Rotating Astronomical Telescope with Cross-Wires',
        englishName: 'Rotating Astronomical Telescope with Cross-Wires',
        whatItDoes:
          'Tracks the reflected slit images from both prism faces (T₁ and T₂) in Step 1 and tracks the deviated slit image across incidence angles in Step 2.',
        howToUse:
          'Centre the sharp vertical slit image symmetrically on the vertical cross-wire before reading the circular scale at each position.',
        commonMistakes:
          'Stopping the telescope before the refracted image reaches its true turn-around point, overestimating D_m.',
        beforeStarting:
          'Record the straight-through direct-ray reading T₀ with the prism removed so deviation δ = |T − T₀| is referenced accurately.',
      },
      {
        id: 'prism-vernier',
        partKey: 'vernierScale',
        banglaName: 'Circular Main Scale & Vernier (Least Count 1′)',
        englishName: 'Circular Main Scale & Vernier (Least Count 1′)',
        whatItDoes:
          'Reads angular positions of the telescope in degrees and arcminutes so both prism angle A = |T₂ − T₁| / 2 and minimum deviation D_m are determined to high accuracy.',
        howToUse:
          'Read MSR + VSR × 1′ cleanly at every reflection and refraction setting, taking care across the 360° / 0° boundary if crossed.',
        commonMistakes:
          'Forgetting to divide |T₂ − T₁| by 2 when computing prism angle A, or confusing angle of incidence i with deviation δ.',
        beforeStarting:
          'Verify the vernier zero and 1′ least count before starting Step 1.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Keep the lamp OFF, level the prism table, and record direct reading T₀',
        instruction:
          'Ensure the monochromatic lamp is OFF while verifying the prism table is level and the telescope and collimator are focused for parallel rays. Switch the lamp ON with no prism on the table, align the telescope straight on the slit, and note the direct-ray angle T₀.',
        highlightPartKey: 'lightSource',
      },
      {
        stepNumber: 2,
        title: 'Step 1 (Prism Angle A): Point prism apex toward the collimator',
        instruction:
          'Place the flint glass prism at the centre of the table with its refracting apex A pointing straight at the collimator and its frosted base facing away, splitting the parallel beam evenly across both polished faces. Clamp the prism table fixed.',
        highlightPartKey: 'glassPrism',
      },
      {
        stepNumber: 3,
        title: 'Measure left and right reflected slit angles T₁ and T₂',
        instruction:
          'Rotate the telescope to the left to catch the slit image reflected from the left face and record vernier angle T₁. Then rotate the telescope to the right to catch the reflection from the right face and record T₂ without moving the prism.',
        highlightPartKey: 'telescope',
      },
      {
        stepNumber: 4,
        title: 'Calculate prism angle A = |T₂ − T₁| / 2',
        instruction:
          'Compute the angular separation 2A = |T₂ − T₁| between the two reflected beams and divide by 2 to obtain the measured prism angle A (near 60.0°).',
        highlightPartKey: 'vernierScale',
      },
      {
        stepNumber: 5,
        title: 'Step 2 (Minimum Deviation D_m): Turn one polished face toward the beam',
        instruction:
          'Unclamp the prism table and orient one polished refracting face toward the collimator so the parallel beam enters the prism, bends toward the base, and emerges from the second polished face.',
        highlightPartKey: 'prismTable',
      },
      {
        stepNumber: 6,
        title: 'Rotate the prism table to find the minimum deviation turning point',
        instruction:
          'Follow the refracted slit image with the telescope as you slowly rotate the prism table. Notice that deviation δ decreases to a lowest turning point (where the image pauses and reverses direction even though the prism keeps turning): that turning point is minimum deviation D_m.',
        highlightPartKey: 'prismTable',
      },
      {
        stepNumber: 7,
        title: 'Record deviation δ across at least three distinct incidence angles',
        instruction:
          'Take readings at three or more distinct angles of incidence i spanning below, near, and above the minimum deviation position so you can trace the symmetric U-shaped δ versus i curve and locate D_m accurately.',
        highlightPartKey: 'telescope',
      },
      {
        stepNumber: 8,
        title: 'Compute refractive index μ and switch the lamp OFF',
        instruction:
          'Plot deviation δ against incidence angle i, mark minimum deviation D_m, and calculate refractive index μ = sin((A + D_m) / 2) / sin(A / 2). Compare with the standard glass value and switch the lamp OFF.',
        highlightPartKey: 'lightSource',
      },
    ],
  },
  'dispersive-power-prism': {
    instruments: [
      {
        id: 'disp-spectral-lamp',
        partKey: 'spectralLamp',
        banglaName: 'Polychromatic Spectral Discharge Lamp (Hg / H)',
        englishName: 'Polychromatic Spectral Discharge Lamp (Hg / H)',
        whatItDoes:
          'Emits bright discrete spectral lines spanning the visible spectrum—Red (656.3 nm), Yellow (589.3 nm), Green (546.1 nm), Blue (486.1 nm), and Violet (435.8 nm)—allowing exact minimum-deviation measurement for each colour.',
        howToUse:
          'Keep the discharge lamp OFF while positioning the prism, then switch it ON to illuminate the collimator slit and isolate each spectral colour cleanly.',
        commonMistakes:
          'Confusing adjacent spectral lines (such as Blue and Violet) when reading the telescope angle.',
        beforeStarting:
          'Ensure the lamp switch is OFF until optical alignment is verified.',
      },
      {
        id: 'disp-collimator',
        partKey: 'collimator',
        banglaName: 'Collimator Tube & Narrow Slit',
        englishName: 'Collimator Tube & Narrow Slit',
        whatItDoes:
          'Produces a parallel composite beam of all spectral wavelengths emerging from a fine vertical slit so every colour enters the prism at the exact same angle of incidence.',
        howToUse:
          'Keep the slit as narrow as practical while staying bright so closely spaced spectral lines separate sharply without overlapping.',
        commonMistakes:
          'Widening the slit too far, which blurs neighbouring colours together and shifts the measured line centre.',
        beforeStarting:
          'Confirm both collimator and telescope are pre-adjusted for parallel light.',
      },
      {
        id: 'disp-flint-prism',
        partKey: 'flintPrism',
        banglaName: '60° Dense Flint Glass Prism (Same Prism)',
        englishName: '60° Dense Flint Glass Prism (Same Prism)',
        whatItDoes:
          'Refracts shorter wavelengths (Violet) more strongly than longer wavelengths (Red) because glass refractive index obeys Cauchy dispersion μ(λ) = A + B/λ², spreading the beam into a crisp spectrum.',
        howToUse:
          'Place the same 60° Dense Flint Glass prism centrally on the levelled prism table and fine-tune its rotation separately for each chosen spectral colour to hit exact minimum deviation.',
        commonMistakes:
          'Leaving the prism fixed at Yellow minimum deviation while measuring Red and Violet instead of re-tuning minimum deviation slightly for each colour.',
        beforeStarting:
          'Hold the prism only by its frosted top and bottom faces and verify prism angle A = 60.0°.',
      },
      {
        id: 'disp-spectrum-fan',
        partKey: 'spectrumFan',
        banglaName: 'Dispersed Visible Spectrum Fan (Red → Violet)',
        englishName: 'Dispersed Visible Spectrum Fan (Red → Violet)',
        whatItDoes:
          'Displays the angular separation between Red (least deviated, ~50.6°) and Violet (most deviated, ~54.5°), with Yellow (~51.4°) acting as the mean reference ray.',
        howToUse:
          'Identify Red at the least-deviated end, Yellow in the middle, and Violet at the most-deviated end before taking each vernier measurement.',
        commonMistakes:
          'Reversing Red and Violet values in the formula ω = (μ_v − μ_r) / (μ_y − 1), which produces a negative dispersive power.',
        beforeStarting:
          'Record the direct undeflected beam reading T₀ before inserting the prism.',
      },
      {
        id: 'disp-telescope',
        partKey: 'telescope',
        banglaName: 'Astronomical Telescope & Cross-Wire',
        englishName: 'Astronomical Telescope & Cross-Wire',
        whatItDoes:
          'Swings smoothly across the dispersed spectrum fan so you can align the vertical cross-wire precisely onto each spectral colour at its individual minimum deviation turning point.',
        howToUse:
          'For each colour, rotate the prism table slowly to find the exact minimum deviation turning point of that coloured line, align the cross-wire on its centre, and read the vernier scale.',
        commonMistakes:
          'Reading a spectral line while the prism is far from minimum deviation, which makes μ artificially too high.',
        beforeStarting:
          'Verify the cross-wire is sharply focused through the eyepiece.',
      },
      {
        id: 'disp-vernier',
        partKey: 'vernierScale',
        banglaName: 'Circular Main Scale & Vernier (1′ Precision)',
        englishName: 'Circular Main Scale & Vernier (1′ Precision)',
        whatItDoes:
          'Measures the minimum deviation angle D_m(λ) of each colour to 1 arcminute precision so small refractive index differences (μ_v − μ_r ≈ 0.038) can be calculated accurately.',
        howToUse:
          'Compute μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2) to four decimal places for Red, Yellow, and Violet (and optional Green and Blue) before computing ω.',
        commonMistakes:
          'Rounding refractive indices too coarsely (e.g., to 2 decimal places), which destroys accuracy in the small difference μ_v − μ_r.',
        beforeStarting:
          'Check that the vernier scale reads consistently around the 50°–55° deviation band.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Keep the spectral lamp OFF and verify spectrometer alignment',
        instruction:
          'Confirm the discharge lamp is OFF while verifying the prism table is horizontal and the collimator and telescope are focused for parallel light using the same 60° Dense Flint Glass prism (A = 60.0°).',
        highlightPartKey: 'flintPrism',
      },
      {
        stepNumber: 2,
        title: 'Switch the spectral lamp ON and locate the dispersed spectrum',
        instruction:
          'Switch the polychromatic spectral lamp ON in front of the narrow collimator slit. With the prism oriented for refraction, swing the telescope to view the crisp bright spectrum fan from Red to Violet.',
        highlightPartKey: 'spectralLamp',
      },
      {
        stepNumber: 3,
        title: 'Tune minimum deviation for the Red spectral line (656.3 nm)',
        instruction:
          'Place the cross-wire on the Red line (least deviated), slowly rotate the prism table to locate its exact minimum deviation turning point, and record D_m(Red) to calculate μ_r.',
        highlightPartKey: 'spectrumFan',
      },
      {
        stepNumber: 4,
        title: 'Tune minimum deviation for the Yellow mean line (589.3 nm)',
        instruction:
          'Move the telescope onto the bright Yellow line, re-tune the prism table slightly until the Yellow line reaches its own minimum deviation turning point, and record D_m(Yellow) to calculate mean refractive index μ_y.',
        highlightPartKey: 'flintPrism',
      },
      {
        stepNumber: 5,
        title: 'Tune minimum deviation for the Violet spectral line (435.8 nm)',
        instruction:
          'Swing the telescope to the Violet line (most deviated), fine-tune the prism table to its minimum deviation turning point, and record D_m(Violet) to calculate μ_v.',
        highlightPartKey: 'telescope',
      },
      {
        stepNumber: 6,
        title: 'Measure Green (546.1 nm) and Blue (486.1 nm) lines for a smooth dispersion curve',
        instruction:
          'Optionally tune minimum deviation for the Green and Blue lines as well to trace how refractive index μ increases steeply as wavelength λ decreases across the visible spectrum.',
        highlightPartKey: 'vernierScale',
      },
      {
        stepNumber: 7,
        title: 'Plot refractive index μ against wavelength λ',
        instruction:
          'Plot the measured refractive index μ on the vertical axis against wavelength λ (nm) on the horizontal axis, observing the characteristic Cauchy dispersion curve sloping downward from Violet to Red.',
        highlightPartKey: 'spectrumFan',
      },
      {
        stepNumber: 8,
        title: 'Calculate dispersive power ω and switch the spectral lamp OFF',
        instruction:
          'Compute dispersive power ω = (μ_v − μ_r) / (μ_y − 1) keeping four decimal places for every μ value, compare with the theoretical dense flint glass value (≈ 0.058), and switch the spectral lamp OFF.',
        highlightPartKey: 'spectralLamp',
      },
    ],
  },
  'wavelength-biprism': wavelengthBiprismGuide,
  'newtons-rings-radius': newtonsRingsRadiusGuide,
  'newtons-rings-wavelength': newtonsRingsWavelengthGuide,
  'specific-rotation-polarimeter': specificRotationPolarimeterGuide,
  'spring-constant-effective-mass': springConstantEffectiveMassGuide,
  'meldes-experiment': meldesExperimentGuide,
  'standing-waves-harmonics': standingWavesHarmonicsGuide,
  'lissajous-figure': lissajousFigureGuide,
  'doppler-effect-ultrasonic': dopplerEffectUltrasonicGuide,
  'youngs-double-slit': youngsDoubleSlitGuide,
  'resolving-power-grating': resolvingPowerGratingGuide,
  'single-slit-diffraction': singleSlitDiffractionGuide,
  'michelson-interferometer': michelsonInterferometerGuide,
  'transistor-ce-hybrid-params': transistorHybridParamsGuide,
  'af-amplifier': afAmplifierGuide,
  'phase-shift-oscillator': phaseShiftOscillatorGuide,
  'hartley-colpitts-oscillator': hartleyColpittsGuide,
  'transistor-radio-receiver': radioReceiverGuide,
  'transistor-radio-transmitter': radioTransmitterGuide,
  'fet-mosfet-characteristics': fetMosfetGuide,
  'ujt-characteristics': ujtCharacteristicsGuide,
  'gm-counter-plateau': gmCounterPlateauGuide,
  'inverse-square-law-gamma': inverseSquareGammaGuide,
  'gamma-absorption-coefficient': gammaAbsorptionGuide,
  'photoelectric-effect': photoelectricEffectGuide,
  'band-gap-semiconductor': bandGapSemiconductorGuide,
  'hall-effect': hallEffectGuide,
  'franck-hertz-experiment': franckHertzGuide,
  'e-by-m-electron': thomsonEmGuide,
  'stefan-boltzmann-law': stefanBoltzmannGuide,
  'counter-and-shift-register': counterShiftRegisterGuide,
  'multiplexer-and-demultiplexer': multiplexerDemultiplexerGuide,
  'adc-and-dac': adcDacGuide,
  'op-amp-inverting-non-inverting': opAmpAmplifierGuide,
  'op-amp-integrator-differentiator': opAmpIntDiffGuide,
  'numerical-differentiation-interpolation': numDiffInterpGuide,
  'gauss-elimination-linear-equations': gaussEliminationGuide,
  'ode-runge-kutta': odeRungeKuttaGuide,
  'curve-fitting-least-squares': curveFittingGuide,
  'x-ray-diffraction-bragg-law': xrayBraggGuide,
  'four-probe-resistivity': fourProbeGuide,
  'bh-curve-hysteresis': bhHysteresisGuide,
  'dielectric-constant-capacitor': dielectricCapacitorGuide,
  'solar-cell-characteristics': solarCellGuide,
  'thermistor-temperature-coefficient': thermistorGuide,
  'beer-lambert-law-spectrophotometer': beerLambertGuide,
  'atomic-spectra-hydrogen-balmer': hydrogenBalmerGuide,
  'crystal-structure-cubic-lattice': cubicLatticeGuide,
  'laser-wavelength-diffraction-grating': laserGratingGuide,
  'ultrasonic-velocity-liquid': ultrasonicLiquidGuide,
  'magnetic-field-solenoid-hall-probe': solenoidHallGuide,
  'gm-efficiency-beta': gmEfficiencyBetaGuide,
  'beta-max-energy-foil': betaMaxEnergyFoilGuide,
  'programming-environment': programmingEnvironmentGuide,
  'io-library-functions': ioLibraryFunctionsGuide,
  'selection-logic-functions': selectionLogicGuide,
  'loops-array-string-pointer': loopsArrayStringPointerGuide,
  'c-structure': cStructureGuide,
  'text-file-handling': textFileHandlingGuide,
  'rc-wave-shaping-op-amp': rcWaveShapingGuide,
  'pulse-generators-astable-monostable': pulseGenerators555Guide,
  'boolean-minimization-kmap': booleanMinimizationKmapGuide,
  'combinational-logic-circuits': combinationalLogicGuide,
  'ic-555-timer': ic555TimerGuide,
  'digital-logic-families': digitalLogicFamiliesGuide,
  'matlab-equations-graphs': matlabEquationsGraphsGuide,
  'heat-and-wave-equation': heatAndWaveEquationGuide,
  'sequential-logic-flip-flops': sequentialLogicFlipFlopsGuide,
  'digital-counters': digitalCountersGuide,
  'shift-registers': shiftRegistersGuide,
  'four-probe-germanium': fourProbeGermaniumGuide,
  'ferromagnetic-curie-temp': ferromagneticCurieGuide,
  'magnetoresistance': magnetoresistanceGuide,
  'dielectric-constant-ferroelectric': ferroelectricDielectricGuide,
  'xrd-indexing-cubic-crystal': xrdIndexingCubicGuide,
  'particle-size-scherrer': particleSizeScherrerGuide,
  'raman-spectra-force-constant': ramanSpectraGuide,
  'band-gap-tauc-plot': bandGapTaucPlotGuide,
  'strain-williamson-hall': strainWilliamsonHallGuide,
  'heat-flow-phase-transitions': heatFlowPhaseTransitionsGuide,
  'ftir-force-constant': ftirForceConstantGuide,
  'thin-film-thickness-uv-vis': thinFilmInterferenceGuide,
};

export function getLearningGuide(experimentId: string): ExperimentLearningGuide | undefined {
  return EXPERIMENT_LEARNING_GUIDES[experimentId];
}
