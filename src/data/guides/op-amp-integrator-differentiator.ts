import { ExperimentLearningGuide } from '../guideShared';

export const OPAMP_INTDIFF_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'id-ic',
      partKey: 'opAmpCore',
      banglaName: '',
      englishName: 'IC 741 Operational Amplifier Core',
      whatItDoes:
        'Provides high open-loop gain and virtual-ground negative feedback so passive R and C elements perform precise mathematical integration or differentiation on AC signals.',
      howToUse:
        'Confirm whether R is on the input and C in feedback (Integrator) or C is on the input and R in feedback (Differentiator) before switching power ON.',
      commonMistakes:
        'Swapping R and C positions unintentionally, which turns an integrator into a differentiator.',
      beforeStarting: 'Ensure the ±15 V dual DC supply is OFF while inspecting circuit wiring.',
    },
    {
      id: 'id-rc',
      partKey: 'rcNetwork',
      banglaName: '',
      englishName: 'RC Time-Constant Network (R = 10/20 kΩ, C = 0.01 µF)',
      whatItDoes:
        'Sets the integration/differentiation scaling constant RC (0.10 ms or 0.20 ms) that governs output amplitude V_out at any frequency f.',
      howToUse:
        'Keep the RC preset constant for one complete measurement series while sweeping input frequency and waveform shape.',
      commonMistakes:
        'Changing the RC preset midway through a data table, which mixes two different time constants.',
      beforeStarting: 'Verify the nominal R and C values and compute RC = R × C in milliseconds.',
    },
    {
      id: 'id-gen',
      partKey: 'functionGen',
      banglaName: '',
      englishName: 'Multi-Waveform Function Generator (Square / Triangle / Sine)',
      whatItDoes:
        'Supplies adjustable-frequency (200–5000 Hz) and adjustable-amplitude (0.5–3.0 V peak) Square, Triangle, and Sine waveforms to the circuit input.',
      howToUse:
        'Use Square wave for the Integrator (expect Triangle output), Triangle wave for the Differentiator (expect Square output), and Sine wave to inspect ±90° phase shifts.',
      commonMistakes:
        'Setting frequency too low in Integrator mode, causing output amplitude V_in/(4fRC) to clip against the ±13.5 V rail.',
      beforeStarting: 'Start around f = 1000 Hz and V_in = 1.00 V peak for clean unclipped waveforms.',
    },
    {
      id: 'id-scope',
      partKey: 'oscilloscope',
      banglaName: '',
      englishName: 'Dual-Trace Oscilloscope (CH1: V_in, CH2: V_out)',
      whatItDoes:
        'Plots input waveform V_in (cyan) and output waveform V_out (amber) simultaneously on the same time base to verify waveform transformation, peak amplitude, and phase shift.',
      howToUse:
        'Check both the waveform shape conversion (Square → Triangle, Triangle → Square) and the peak output voltage V_out at each frequency.',
      commonMistakes:
        'Reading peak-to-peak voltage instead of peak amplitude when substituting into V_out = V_in/(4fRC) or 4fRC V_in.',
      beforeStarting: 'Confirm CH2 displays a flat 0 V trace when the ±15 V supply is OFF.',
    },
    {
      id: 'id-psu',
      partKey: 'dualSupply',
      banglaName: '',
      englishName: 'Regulated ±15 V Dual DC Power Supply',
      whatItDoes:
        'Powers pin 7 (+15 V) and pin 4 (−15 V) of IC 741 relative to common 0 V ground so symmetric AC waveforms swing cleanly up to ±13.5 V.',
      howToUse:
        'Switch ON only after checking R, C, and ground wiring, and turn OFF when finishing.',
      commonMistakes:
        'Trying to record waveform readings while the ±15 V dual DC supply is OFF.',
      beforeStarting: 'Verify the dual DC supply starts OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check RC Wiring & ±15 V Polarity with Power OFF',
      instruction:
        'With the ±15 V dual power supply OFF, confirm IC 741 pin connections, common 0 V ground, and passive R and C placement.',
      highlightPartKey: 'dualSupply',
    },
    {
      stepNumber: 2,
      title: 'Configure Op-Amp Integrator & Switch ±15 V Supply ON',
      instruction:
        'Select Integrator mode (R on input, C in feedback) with RC = 0.10 ms (10 kΩ, 0.01 µF) and switch the ±15 V dual supply ON.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 3,
      title: 'Apply Square Wave & Verify Square → Triangle Conversion',
      instruction:
        'Set the function generator to a 1000 Hz, 1.00 V peak Square wave and observe on the dual-trace oscilloscope that CH2 outputs an inverted Triangle wave.',
      highlightPartKey: 'functionGen',
    },
    {
      stepNumber: 4,
      title: 'Record Integrator Amplitude vs Frequency (1/f Decay)',
      instruction:
        'Sweep frequency across multiple values (e.g., 500, 1000, 2000, 4000 Hz) while avoiding ±13.5 V rail clipping and record f, V_in, V_out, and waveform shape.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 5,
      title: 'Switch to Op-Amp Differentiator (C on Input, R in Feedback)',
      instruction:
        'Configure the circuit as a Differentiator keeping the same RC time constant (10 kΩ, 0.01 µF) and verify wiring around the IC 741.',
      highlightPartKey: 'opAmpCore',
    },
    {
      stepNumber: 6,
      title: 'Apply Triangle Wave & Verify Triangle → Square Conversion',
      instruction:
        'Select Triangle wave input (1.00 V peak) and confirm CH2 produces an inverted Square wave whose amplitude rises linearly with frequency (V_out = 4 f RC V_in).',
      highlightPartKey: 'functionGen',
    },
    {
      stepNumber: 7,
      title: 'Observe Sine Wave ±90° Phase Shift & Inspect Graphs',
      instruction:
        'Test a Sine wave input to verify +90° (Integrator) or −90° (Differentiator) cosine output, and review both the waveform overlay and V_out vs f graph.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 8,
      title: 'Check RC Error in Result & Switch Supply OFF',
      instruction:
        'Inspect the step-by-step calculation, Square → Triangle and Triangle → Square verification badges, and mean percentage error, then switch the ±15 V supply OFF.',
      highlightPartKey: 'dualSupply',
    },
  ],
};

export default OPAMP_INTDIFF_LEARNING_GUIDE;
