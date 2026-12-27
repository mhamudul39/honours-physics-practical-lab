import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pso-amp',
      partKey: 'amplifierStage',
      banglaName: 'Inverting Amplifier Stage (|A_v| ≥ 29)',
      englishName: 'Inverting Amplifier Stage (|A_v| ≥ 29)',
      whatItDoes:
        'Provides 180° signal phase inversion and voltage gain of at least 29 to compensate for the 1/29 attenuation of the three-section RC feedback ladder.',
      howToUse:
        'Verify clean, self-starting sinusoidal oscillation at the output node once DC bias power is switched ON.',
      commonMistakes:
        'Setting gain below 29 stops oscillations completely, while setting gain far above 29 clips the sine wave into a distorted square wave.',
      beforeStarting:
        'Confirm feedback resistor ratio R_f / R_in is set slightly above 29 with DC power switched OFF.',
    },
    {
      id: 'pso-rc-ladder',
      partKey: 'rcNetwork',
      banglaName: 'Three-Section RC Phase-Shift Ladder',
      englishName: 'Three-Section RC Phase-Shift Ladder',
      whatItDoes:
        'Three identical cascaded RC sections feeding the output back to the inverting input, producing 180° total phase shift (60° per stage) at f = 1 / (2π R C √6).',
      howToUse:
        'Use matched resistance R (kΩ) and capacitance C (nF) values across all three sections and record both values accurately before measuring period T.',
      commonMistakes:
        'Using unequal R or C values across the three stages invalidates the √6 factor in the theoretical formula.',
      beforeStarting:
        'Verify all three resistors match R and all three capacitors match C before turning on power.',
    },
    {
      id: 'pso-scope',
      partKey: 'oscilloscope',
      banglaName: 'Oscilloscope Output Display (Period T)',
      englishName: 'Oscilloscope Output Display (Period T)',
      whatItDoes:
        'Displays the generated sinusoidal waveform and measures one complete cycle period T in milliseconds (ms).',
      howToUse:
        'Measure full-cycle period T across adjacent identical peaks or zero crossings, then compute measured frequency f = 1 / T.',
      commonMistakes:
        'Measuring half a cycle instead of one complete period doubles the calculated frequency.',
      beforeStarting:
        'Trigger the oscilloscope smoothly on the rising zero crossing and adjust timebase so 2–3 full cycles span the screen.',
    },
    {
      id: 'pso-dc-supply',
      partKey: 'dcSupply',
      banglaName: 'Regulated DC Power Supply',
      englishName: 'Regulated DC Power Supply',
      whatItDoes:
        'Supplies ±12 V (op-amp stage) or +12 V (transistor stage) DC power to sustain sinusoidal oscillation with no external AC input generator.',
      howToUse:
        'Switch OFF DC power before swapping R or C values in the physical lab, then switch ON to measure period T.',
      commonMistakes:
        'Connecting an external function generator—a phase-shift oscillator generates its own sine wave purely from DC power.',
      beforeStarting:
        'Verify supply voltage polarity and common ground connection before switching power ON.',
    },
    {
      id: 'pso-feedback-gain',
      partKey: 'amplifierStage',
      banglaName: 'Feedback Gain Resistor Network (R_f, R_in)',
      englishName: 'Feedback Gain Resistor Network (R_f, R_in)',
      whatItDoes:
        'Sets the inverting voltage gain |A_v| = R_f / R_in slightly above 29 so the Barkhausen loop gain satisfies |Aβ| ≥ 1 for stable, low-distortion sine waves.',
      howToUse:
        'Keep R_f / R_in just above 29 (e.g. 29.5–33) so oscillations start reliably without pushing the amplifier output into square-wave saturation.',
      commonMistakes:
        'Using an R_f / R_in ratio below 29 prevents oscillation buildup, whereas an excessively large ratio causes flat-topped waveform clipping.',
      beforeStarting:
        'Verify the feedback resistor value with an ohmmeter before applying DC supply power.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the inverting amplifier and RC feedback wiring with power OFF',
      instruction:
        'With DC power OFF, confirm that the inverting amplifier output feeds three identical cascaded RC sections whose final node returns to the inverting input.',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 2,
      title: 'Verify feedback gain ratio satisfies Barkhausen start-up (|A_v| ≥ 29)',
      instruction:
        'Check that the inverting stage gain exceeds 29 so the loop gain |Aβ| ≥ 1 compensates for the 1/29 attenuation of the three-section RC phase-shift network.',
      highlightPartKey: 'amplifierStage',
    },
    {
      stepNumber: 3,
      title: 'Install matched R and C components in all three ladder sections',
      instruction:
        'Choose known matched resistance R (e.g. 10.0 kΩ) and capacitance C (e.g. 10.0 nF) values across all three cascaded RC stages and note their product R·C.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 4,
      title: 'Switch ON DC power and confirm clean sinusoidal oscillation',
      instruction:
        'Energize the regulated DC supply (with no external signal generator) and verify a stable, undistorted sine wave appears on the oscilloscope output channel.',
      highlightPartKey: 'amplifierStage',
    },
    {
      stepNumber: 5,
      title: 'Adjust oscilloscope timebase and measure one complete period T',
      instruction:
        'Trigger stably on the rising zero crossing, adjust the ms/div timebase to show 2–3 full cycles, and measure one complete period T (ms) between identical peaks.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 6,
      title: 'Calculate measured frequency f = 1 / T and inverse time constant 1/(RC)',
      instruction:
        'Convert the measured period T (ms) into frequency f = 1000 / T (Hz) and record R, C, 1/(RC), T, and f in the observation table.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 7,
      title: 'Repeat across at least 3–5 distinct matched R–C combinations',
      instruction:
        'Switch power OFF before swapping matched resistor/capacitor sets (e.g. 4.7 kΩ, 10 kΩ, 15 kΩ, 22 kΩ), then re-energize and measure period T for each setting.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 8,
      title: 'Plot f vs 1/(RC), find experimental slope, and switch OFF supply',
      instruction:
        'Fit a straight line to measured f versus 1/(RC), compare its slope against 1/(2π√6) = 0.06497, compute the mean percentage error, and switch OFF the DC power supply.',
      highlightPartKey: 'dcSupply',
    },
  ],
};

export default guide;
