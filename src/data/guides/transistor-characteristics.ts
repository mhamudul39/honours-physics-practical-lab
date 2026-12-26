import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
