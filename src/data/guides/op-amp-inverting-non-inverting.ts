import { ExperimentLearningGuide } from '../guideShared';

export const OPAMP_AMPLIFIER_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'oa-ic',
      partKey: 'opAmpCore',
      banglaName: '',
      englishName: 'IC 741 Operational Amplifier & Feedback Network (R₁, R_f)',
      whatItDoes:
        'High-gain differential amplifier wired with input resistor R₁ and negative feedback resistor R_f to establish precise closed-loop gain −R_f/R₁ (inverting) or 1 + R_f/R₁ (non-inverting).',
      howToUse:
        'Verify whether the input drives the inverting (−) pin through R₁ or the non-inverting (+) pin directly, and keep R₁ constant while sweeping R_f.',
      commonMistakes:
        'Connecting feedback to the (+) terminal instead of the (−) terminal, which produces positive feedback and immediate saturation.',
      beforeStarting: 'Confirm the ±15 V dual power supply is OFF while inspecting resistor connections.',
    },
    {
      id: 'oa-gen',
      partKey: 'signalGen',
      banglaName: '',
      englishName: 'Sinusoidal Input Signal Generator (V_in)',
      whatItDoes:
        'Applies a stable 1 kHz AC sine wave of adjustable peak amplitude V_in (0.20 V–2.00 V) to the amplifier input terminal.',
      howToUse:
        'Keep V_in small enough that |V_out| stays safely inside ±13.5 V linear headroom when testing high R_f / R₁ ratios.',
      commonMistakes:
        'Setting V_in too large at high R_f, causing clipped flat-top sine waves at the ±13.5 V supply rail.',
      beforeStarting: 'Start with a moderate sinusoidal amplitude such as V_in = 1.00 V peak.',
    },
    {
      id: 'oa-scope',
      partKey: 'oscilloscope',
      banglaName: '',
      englishName: 'Dual-Trace Oscilloscope & AC Voltmeter (CH1: V_in, CH2: V_out)',
      whatItDoes:
        'Simultaneously displays input waveform V_in (cyan) and amplified output V_out (amber) to measure peak voltages and visually verify 180° phase inversion or 0° in-phase alignment.',
      howToUse:
        'Compare peak heights to compute A_v = V_out / V_in and check whether the output peaks align opposite (180°) or in step (0°) with the input peaks.',
      commonMistakes:
        'Recording the magnitude of V_out in Inverting mode without noting the negative sign (180° phase inversion).',
      beforeStarting: 'Confirm both channels read 0.000 V when the dual power supply is OFF.',
    },
    {
      id: 'oa-res',
      partKey: 'feedbackResistors',
      banglaName: '',
      englishName: 'Precision Input (R₁) and Feedback (R_f) Resistors',
      whatItDoes:
        'Sets the external resistance ratio R_f / R₁ that directly governs closed-loop voltage gain independent of transistor parameters.',
      howToUse:
        'Keep R₁ fixed (1.0 kΩ or 2.0 kΩ) and test at least 3–5 distinct R_f values spanning 1 kΩ to 10 kΩ.',
      commonMistakes:
        'Changing R₁ midway through a run, which shifts the ratio scale across recorded rows.',
      beforeStarting: 'Note the exact nominal value of R₁ before taking your first gain reading.',
    },
    {
      id: 'oa-psu',
      partKey: 'dualSupply',
      banglaName: '',
      englishName: 'Regulated ±15 V Dual DC Power Supply',
      whatItDoes:
        'Energizes pin 7 (+15 V) and pin 4 (−15 V) of the IC 741 relative to common 0 V ground for symmetric AC output swing.',
      howToUse:
        'Switch ON only after confirming circuit wiring, and switch OFF before changing breadboard hardware.',
      commonMistakes:
        'Attempting to measure amplifier gain while the ±15 V dual supply is switched OFF.',
      beforeStarting: 'Verify the dual DC supply starts OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Circuit & Dual Supply Polarity with Power OFF',
      instruction:
        'Verify the IC 741 pin connections, R₁, feedback resistor R_f, common ground, and ±15 V supply wiring while power is OFF.',
      highlightPartKey: 'dualSupply',
    },
    {
      stepNumber: 2,
      title: 'Configure Inverting Mode & Switch ±15 V Supply ON',
      instruction:
        'Select Inverting Amplifier mode with fixed R₁ (e.g., 1.0 kΩ) and switch the ±15 V dual DC supply ON.',
      highlightPartKey: 'opAmpCore',
    },
    {
      stepNumber: 3,
      title: 'Apply 1 kHz Sinusoidal Input & Check Linear Headroom',
      instruction:
        'Set the signal generator to a clean sine wave (e.g., V_in = 1.00 V peak) and verify on the dual-trace oscilloscope that V_out is unclipped (< ±13.5 V).',
      highlightPartKey: 'signalGen',
    },
    {
      stepNumber: 4,
      title: 'Verify 180° Phase Inversion & Record Initial Gain',
      instruction:
        'Observe that CH2 (V_out) peaks downward whenever CH1 (V_in) peaks upward (180° phase inversion), and record V_in, V_out, and A_v = V_out / V_in.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 5,
      title: 'Sweep Feedback Resistor R_f Across Multiple Values',
      instruction:
        'Keeping R₁ fixed, vary R_f across at least 3–5 values (such as 1.0, 2.0, 3.3, 4.7, 6.8 kΩ), reducing V_in if needed to avoid saturation, and record each gain reading.',
      highlightPartKey: 'feedbackResistors',
    },
    {
      stepNumber: 6,
      title: 'Test Non-Inverting Configuration (0° In-Phase)',
      instruction:
        'Switch to Non-Inverting mode keeping the same R₁, confirm CH2 (V_out) is strictly in-phase (0°) with CH1 (V_in), and record gain across several R_f values.',
      highlightPartKey: 'opAmpCore',
    },
    {
      stepNumber: 7,
      title: 'Inspect the Live Measured Gain vs R_f / R₁ Plot',
      instruction:
        'Verify on the live graph that |A_v| increases linearly with R_f / R₁ with slope ≈ 1.00, passing through (0, 0) for Inverting and (0, 1) for Non-Inverting.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 8,
      title: 'Evaluate Percentage Gain Error & Switch Supply OFF',
      instruction:
        'Review the step-by-step calculation and mean percentage error against −R_f / R₁ and 1 + R_f / R₁ in the Result section, then switch the ±15 V dual supply OFF.',
      highlightPartKey: 'dualSupply',
    },
  ],
};

export default OPAMP_AMPLIFIER_LEARNING_GUIDE;
