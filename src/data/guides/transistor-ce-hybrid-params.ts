import type { ExperimentLearningGuide } from '../guideShared';

const transistorHybridParamsGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'hp-vbb',
      partKey: 'baseSupply',
      banglaName: 'Base DC Supply (V_BB) & Resistor R_B',
      englishName: 'Base DC Supply (V_BB) & Resistor R_B',
      whatItDoes:
        'Forward-biases the base-emitter junction safely through series resistor R_B so base current I_B can be set precisely in microamperes.',
      howToUse:
        'Keep V_BB at zero before powering ON, then increase smoothly to set a constant I_B (output curves) or sweep V_BE (input curves).',
      commonMistakes:
        'Omitting series resistor R_B, which can send excessive current through the forward-biased base-emitter diode.',
      beforeStarting:
        'Verify the power switch starts OFF and the base polarity matches the NPN base (+) and emitter (−).',
    },
    {
      id: 'hp-ua',
      partKey: 'microammeter',
      banglaName: 'Base Microammeter (I_B) & Voltmeter V_BE',
      englishName: 'Base Microammeter (I_B) & Voltmeter V_BE',
      whatItDoes:
        'The microammeter measures base current I_B (0–100 μA) in series, while voltmeter V_BE measures the base-emitter potential (0–1.0 V) in parallel.',
      howToUse:
        'Read both meters steadily once bias settles; in Output mode verify I_B stays fixed as V_CE is varied.',
      commonMistakes:
        'Forgetting to convert I_B from μA to mA or A when calculating h_fe and h_ie.',
      beforeStarting:
        'Confirm zero readings on both meters with power OFF.',
    },
    {
      id: 'hp-bjt',
      partKey: 'npnTransistor',
      banglaName: 'NPN Transistor (CE Configuration)',
      englishName: 'NPN Transistor (CE Configuration)',
      whatItDoes:
        'Three-terminal silicon NPN bipolar junction transistor with the emitter common (grounded) to both input and output loops.',
      howToUse:
        'Operate within the linear active region (V_CE ≥ 2 V, forward B–E bias) when extracting small-signal hybrid parameters.',
      commonMistakes:
        'Swapping collector and emitter leads or switching specimens partway through an observation table.',
      beforeStarting:
        'Identify the flat face/tab of the package to confirm E, B, and C leads.',
    },
    {
      id: 'hp-ma',
      partKey: 'milliammeter',
      banglaName: 'Collector Milliammeter (I_C) & Voltmeter V_CE',
      englishName: 'Collector Milliammeter (I_C) & Voltmeter V_CE',
      whatItDoes:
        'The milliammeter measures collector current I_C (0–15 mA) in series with the collector, and voltmeter V_CE measures collector-emitter voltage (0–10 V).',
      howToUse:
        'Record I_C carefully across active V_CE points (e.g., 2 V, 6 V, 10 V) to capture the slight Early slope needed for h_oe.',
      commonMistakes:
        'Measuring h_oe in the saturation region (V_CE < 1 V) where the curve bends steeply.',
      beforeStarting:
        'Ensure the milliammeter is wired in series and V_CE voltmeter is wired across C and E.',
    },
    {
      id: 'hp-vcc',
      partKey: 'collectorSupply',
      banglaName: 'Collector DC Supply (V_CC)',
      englishName: 'Collector DC Supply (V_CC)',
      whatItDoes:
        'Reverse-biases the collector-base junction in common-emitter operation and sweeps V_CE from 0 V to 10 V.',
      howToUse:
        'Vary V_CC smoothly while holding I_B constant for output curves, or lock V_CE at a chosen active voltage (e.g., 6.0 V) for input curves.',
      commonMistakes:
        'Leaving the collector supply ON after measurements are complete.',
      beforeStarting:
        'Confirm V_CC polarity (+ to collector branch, − to grounded emitter) and power OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Wire the common-emitter NPN test circuit',
      instruction:
        'Connect the NPN transistor with emitter grounded, V_BB and base resistor R_B in series with the microammeter (I_B), V_CC in series with the milliammeter (I_C), and voltmeters across B–E and C–E.',
      highlightPartKey: 'npnTransistor',
    },
    {
      stepNumber: 2,
      title: 'Verify power OFF and switch DC bias supplies ON',
      instruction:
        'Check all meter polarities while both DC supplies are OFF, then switch the power supplies ON to energize the base and collector loops.',
      simulationNote: 'Click the DC Power toggle below to switch the bias supplies ON.',
      highlightPartKey: 'baseSupply',
    },
    {
      stepNumber: 3,
      title: 'Trace active output curve at fixed I_B = 40 μA (for h_oe)',
      instruction:
        'In Output Characteristics mode, hold base current constant at I_B = 40 μA and record collector current I_C at multiple active V_CE values (such as 2.0 V, 6.0 V, and 10.0 V).',
      simulationNote: 'Select Output mode, keep I_B = 40 μA, and record points at V_CE = 2 V, 6 V, and 10 V.',
      highlightPartKey: 'collectorSupply',
    },
    {
      stepNumber: 4,
      title: 'Record additional fixed I_B curves at V_CE = 6.0 V (for h_fe)',
      instruction:
        'Hold V_CE constant at the Q-point (6.0 V) and record I_C for at least two other fixed base currents (such as I_B = 20 μA and 60 μA) to build the output curve family.',
      simulationNote: 'Record I_B = 20 μA and I_B = 60 μA at V_CE = 6.0 V.',
      highlightPartKey: 'milliammeter',
    },
    {
      stepNumber: 5,
      title: 'Switch to Input Characteristics at constant V_CE = 6.0 V (for h_ie)',
      instruction:
        'Keep V_CE fixed at 6.0 V, vary base-emitter voltage V_BE across the active conduction region above the turn-on knee, and record at least 2–3 distinct (V_BE, I_B) pairs.',
      simulationNote: 'Switch to Input Curves mode, keep V_CE = 6.0 V, and record V_BE = 0.656 V, 0.680 V, 0.704 V.',
      highlightPartKey: 'microammeter',
    },
    {
      stepNumber: 6,
      title: 'Plot Output (I_C vs V_CE) and Input (I_B vs V_BE) families',
      instruction:
        'Inspect both plotted characteristic families to confirm a steep saturation knee, nearly flat active curves with small Early slope, and an exponential-to-linear input conduction curve.',
      highlightPartKey: 'npnTransistor',
    },
    {
      stepNumber: 7,
      title: 'Compute h_fe, h_ie (Ω), and h_oe (S) at the Q-point',
      instruction:
        'Calculate h_fe = ΔI_C / ΔI_B at constant V_CE, h_ie = ΔV_BE / ΔI_B (in Ω) at constant V_CE, and h_oe = ΔI_C / ΔV_CE (in S) at constant I_B using consistent SI units.',
      highlightPartKey: 'milliammeter',
    },
    {
      stepNumber: 8,
      title: 'Switch OFF the DC supplies and verify precautions',
      instruction:
        'Compare your extracted h-parameters with the transistor datasheet values, review percentage errors, and switch OFF both DC supplies.',
      highlightPartKey: 'collectorSupply',
    },
  ],
};

export default transistorHybridParamsGuide;
