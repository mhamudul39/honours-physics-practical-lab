import { ExperimentLearningGuide } from '../guideShared';

export const UJT_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ujt-device',
      partKey: 'ujtDevice',
      banglaName: '',
      englishName: 'Unijunction Transistor (2N2646)',
      whatItDoes:
        'A three-terminal single-junction semiconductor (Emitter E, Base 1 B₁, Base 2 B₂) exhibiting a sharp negative resistance region between its peak and valley points.',
      howToUse:
        'Verify pin identification (E, B₁, B₂) before inserting into the test socket; apply positive bias to B₂ relative to B₁.',
      commonMistakes:
        'Swapping B₁ and B₂ reverses the asymmetry of the bar and changes the stand-off ratio drastically.',
      beforeStarting:
        'Confirm the interbase supply V_BB is switched OFF before connecting or swapping the UJT.',
    },
    {
      id: 'interbase-supply',
      partKey: 'vbbSupply',
      banglaName: '',
      englishName: 'DC Interbase Power Supply (V_BB)',
      whatItDoes:
        'Provides the steady bias voltage across B₂ and B₁ that sets the internal voltage divider point η·V_BB and therefore determines V_P.',
      howToUse:
        'Select a fixed interbase voltage (e.g., 10 V) and keep it strictly constant across the entire emitter sweep and oscillator test.',
      commonMistakes:
        'Changing V_BB midway through an emitter sweep shifts V_P and mixes two different characteristic curves.',
      beforeStarting: 'Ensure the supply output switch is OFF until wiring is verified.',
    },
    {
      id: 'emitter-meters',
      partKey: 'emitterCircuit',
      banglaName: '',
      englishName: 'Emitter Source, Series Resistor & Meters (I_E, V_E)',
      whatItDoes:
        'Supplies controlled emitter current I_E through a current-limiting resistor while measuring I_E (mA) and emitter-to-base-1 voltage V_E (V).',
      howToUse:
        'Increase emitter current gradually from 0 mA past the peak point (≈0.2 mA), through the falling-voltage negative resistance region, to the valley point and saturation.',
      commonMistakes:
        'Stepping too coarsely past I_P misses the sharp voltage peak V_P, causing large errors in η.',
      beforeStarting: 'Start with emitter current at 0 mA before turning on power.',
    },
    {
      id: 'rc-timing',
      partKey: 'rcNetwork',
      banglaName: '',
      englishName: 'RC Timing Network (R and C)',
      whatItDoes:
        'Sets the charging rate of the relaxation oscillator; capacitor C charges through R from V_V up to V_P and discharges rapidly through B₁.',
      howToUse:
        'Select precision R (10–47 kΩ) and C (0.047–0.47 µF) combinations and test at least three distinct 1/(RC) values.',
      commonMistakes:
        'Forgetting unit conversion (kΩ × µF = ms, or Ω × F = s) leads to 1000× errors when computing 1/(RC).',
      beforeStarting: 'Verify R lies between R_min and R_max so continuous oscillation occurs.',
    },
    {
      id: 'oscilloscope',
      partKey: 'oscilloscope',
      banglaName: '',
      englishName: 'Oscilloscope (Sawtooth Waveform Monitor)',
      whatItDoes:
        'Displays the repetitive capacitor sawtooth waveform oscillating between V_V and V_P so you can measure period T accurately.',
      howToUse:
        'Stabilize triggering on the falling discharge edge, count horizontal divisions for one full cycle, and compute f = 1 / T.',
      commonMistakes:
        'Reading peak-to-peak amplitude instead of period T, or misreading ms vs µs on the time-base.',
      beforeStarting: 'Confirm DC coupling on the capacitor channel so V_V and V_P levels are visible.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the UJT Circuit with Power OFF',
      instruction:
        'Verify the emitter (E), base-1 (B₁), and base-2 (B₂) connections and confirm that the DC interbase supply V_BB is switched OFF.',
      highlightPartKey: 'ujtDevice',
    },
    {
      stepNumber: 2,
      title: 'Set Fixed Interbase Supply Voltage V_BB',
      instruction:
        'Choose a constant interbase supply voltage (such as 10 V) and switch the DC power supply ON. Keep V_BB unchanged throughout the run.',
      highlightPartKey: 'vbbSupply',
    },
    {
      stepNumber: 3,
      title: 'Locate the Emitter Peak Point (V_P, I_P)',
      instruction:
        'In Emitter Characteristics mode, increase emitter current gently from 0 mA to around 0.2 mA to observe the maximum emitter voltage V_P just before turn-on, and record the reading.',
      highlightPartKey: 'emitterCircuit',
    },
    {
      stepNumber: 4,
      title: 'Trace the Negative Resistance Region',
      instruction:
        'Increase emitter current through intermediate values (such as 0.8 mA, 2.0 mA, and 4.0 mA) and observe V_E dropping as I_E rises; record each point.',
      highlightPartKey: 'emitterCircuit',
    },
    {
      stepNumber: 5,
      title: 'Capture the Valley Point (V_V, I_V) and Saturation',
      instruction:
        'Continue increasing I_E until V_E reaches its minimum value (Valley Point, near 8–9 mA), record it, and take at least one higher-current reading in the saturation region.',
      highlightPartKey: 'emitterCircuit',
    },
    {
      stepNumber: 6,
      title: 'Switch to Relaxation Oscillator Configuration',
      instruction:
        'Connect the timing resistor R and capacitor C to the UJT emitter to form the relaxation oscillator circuit.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 7,
      title: 'Measure Oscillator Period T for Multiple R–C Pairs',
      instruction:
        'Observe the capacitor sawtooth wave on the oscilloscope and record the period T (ms) for at least three distinct combinations of R and C.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 8,
      title: 'Compute η and Verify Oscillator Frequency',
      instruction:
        'Calculate η = (V_P − 0.70) / V_BB from your peak voltage, inspect both live graphs (I_E vs V_E and f vs 1/(RC)), and compare measured frequencies with 1 / [R C ln(1/(1 − η))].',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default UJT_LEARNING_GUIDE;
