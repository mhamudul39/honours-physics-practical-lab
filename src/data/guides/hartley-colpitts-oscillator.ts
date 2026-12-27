import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'hco-transistor',
      partKey: 'transistorStage',
      banglaName: 'Common-Emitter NPN Transistor & RF Choke',
      englishName: 'Common-Emitter NPN Transistor & RF Choke',
      whatItDoes:
        'Provides 180° phase inversion and active RF gain to overcome tank losses, while the RF choke isolates high-frequency AC oscillations from the +12 V DC rail.',
      howToUse:
        'Confirm clean self-starting sinusoidal RF oscillations once the +12 V DC supply is energized.',
      commonMistakes:
        'Omitting the RF choke shorts the oscillating collector voltage into the DC supply.',
      beforeStarting:
        'Inspect transistor bias connections and RF choke continuity with DC power switched OFF.',
    },
    {
      id: 'hco-tank',
      partKey: 'lcTank',
      banglaName: 'Switchable Hartley / Colpitts LC Tank Network',
      englishName: 'Switchable Hartley / Colpitts LC Tank Network',
      whatItDoes:
        'Resonant parallel LC network delivering 180° feedback phase shift via a grounded center tap: tapped inductors L₁, L₂ + C in Hartley mode, or inductor L + split capacitors C₁, C₂ in Colpitts mode.',
      howToUse:
        'In Hartley mode use L_eq = L₁ + L₂; in Colpitts mode compute series capacitance C_eq = C₁C₂ / (C₁ + C₂).',
      commonMistakes:
        'Adding C₁ + C₂ instead of using series combination C₁C₂/(C₁+C₂) in Colpitts mode, or forgetting L₂ in Hartley mode.',
      beforeStarting:
        'Keep tank connecting leads short and verify exact inductance (mH) and capacitance (nF) values.',
    },
    {
      id: 'hco-scope',
      partKey: 'oscilloscope',
      banglaName: 'High-Frequency Oscilloscope (Microsecond Timebase)',
      englishName: 'High-Frequency Oscilloscope (Microsecond Timebase)',
      whatItDoes:
        'Displays the high-frequency sinusoidal output waveform and measures one complete period T in microseconds (μs).',
      howToUse:
        'Read full-cycle period T (μs) on the microsecond timebase and compute frequency f (kHz) = 1000 / T(μs).',
      commonMistakes:
        'Confusing microseconds (μs) with milliseconds (ms), producing a 1000× frequency error.',
      beforeStarting:
        'Use a low-capacitance 10× probe in a physical lab so probe capacitance does not detune the LC tank.',
    },
    {
      id: 'hco-dc-supply',
      partKey: 'dcSupply',
      banglaName: '+12 V DC Power Supply',
      englishName: '+12 V DC Power Supply',
      whatItDoes:
        'Provides collector bias DC power to start and sustain LC tank oscillations.',
      howToUse:
        'Keep power OFF while modifying L or C tank components or switching between Hartley and Colpitts modes, then switch ON to measure T.',
      commonMistakes:
        'Attempting to measure oscillation period while the +12 V DC supply is still OFF.',
      beforeStarting:
        'Confirm +12 V polarity and solid ground return to the emitter and tank center tap.',
    },
    {
      id: 'hco-feedback-caps',
      partKey: 'transistorStage',
      banglaName: 'Coupling & Emitter Bypass Capacitors',
      englishName: 'Coupling & Emitter Bypass Capacitors',
      whatItDoes:
        'Blocks DC collector bias from shorting through the tank coil to ground while passing RF feedback cleanly back to the transistor base and stabilizing the emitter bias point.',
      howToUse:
        'Ensure blocking and bypass capacitors present negligible reactance at the tank oscillation frequency (tens to hundreds of kHz).',
      commonMistakes:
        'Omitting the DC blocking capacitor between collector and tank shorts the collector DC voltage directly through the tank inductor to ground.',
      beforeStarting:
        'Confirm blocking capacitor values (typically 0.1 μF ceramic) are securely wired before switching ON +12 V DC.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the NPN CE stage and RF choke with DC supply OFF',
      instruction:
        'With +12 V DC power OFF, verify the NPN transistor collector-emitter bias resistors, emitter bypass capacitor, and RF choke isolating the collector rail from the DC supply.',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 2,
      title: 'Wire the Hartley tapped-inductor tank circuit (L₁, L₂ and C)',
      instruction:
        'Connect tapped inductors L₁ and L₂ with their center tap grounded in parallel with capacitor C, noting their values so L_eq = L₁ + L₂.',
      highlightPartKey: 'lcTank',
    },
    {
      stepNumber: 3,
      title: 'Switch ON +12 V DC supply and measure Hartley period T (μs)',
      instruction:
        'Energize the +12 V supply, confirm clean RF sinusoidal oscillations on the microsecond oscilloscope timebase, measure period T (μs), and compute f = 1000 / T (kHz).',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 4,
      title: 'Record at least 3 distinct Hartley (L₁, L₂, C) combinations',
      instruction:
        'Vary L₁, L₂, or C across at least 3 well-spaced combinations, logging L_eq, C, 1/√(L_eq C), T, and measured frequency f for each setting.',
      highlightPartKey: 'lcTank',
    },
    {
      stepNumber: 5,
      title: 'Reconfigure the LC tank to Colpitts split-capacitor mode',
      instruction:
        'Switch the tank circuit to single inductor L with split series capacitors C₁ and C₂ whose center tap is grounded, noting C_eq = C₁C₂ / (C₁ + C₂).',
      highlightPartKey: 'lcTank',
    },
    {
      stepNumber: 6,
      title: 'Measure Colpitts period T (μs) and frequency f = 1 / T',
      instruction:
        'Verify clean Colpitts oscillation on the oscilloscope microsecond timebase, read full-cycle period T (μs), and record L, C₁, C₂, C_eq, T, and f.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 7,
      title: 'Record at least 3 distinct Colpitts (L, C₁, C₂) combinations',
      instruction:
        'Change L, C₁, or C₂ across at least 3 distinct combinations to cover a clear span of 1/√(L C_eq) values in Colpitts mode.',
      highlightPartKey: 'lcTank',
    },
    {
      stepNumber: 8,
      title: 'Plot f vs 1/√(L_eq C_eq) for both modes and switch OFF supply',
      instruction:
        'Compare the Hartley and Colpitts best-fit slopes against theoretical 1/(2π) = 0.15915, compute mean percentage errors, and switch OFF the +12 V DC power supply.',
      highlightPartKey: 'transistorStage',
    },
  ],
};

export default guide;
