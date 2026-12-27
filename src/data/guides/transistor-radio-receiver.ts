import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'rx-antenna-tank',
      partKey: 'tunedTank',
      banglaName: 'Ferrite-Rod Antenna & Variable LC Tank (L, C)',
      englishName: 'Ferrite-Rod Antenna & Variable LC Tank (L, C)',
      whatItDoes:
        'Captures incoming RF carrier energy and resonates selectively at f₀ = 1 / [2π √(L C)] to pass one tuned station while rejecting off-frequency signals.',
      howToUse:
        'Set the variable tuning capacitor C to a fixed dial value and hold it constant while sweeping the test generator frequency across resonance.',
      commonMistakes:
        'Changing the tuning capacitor mid-sweep shifts f₀ and distorts the measured selectivity curve.',
      beforeStarting:
        'Verify the coil inductance rating L and confirm the variable capacitor dial moves smoothly without plate shorting.',
    },
    {
      id: 'rx-detector',
      partKey: 'diodeDetector',
      banglaName: 'Diode Envelope Detector (D, R_d, C_d)',
      englishName: 'Diode Envelope Detector (D, R_d, C_d)',
      whatItDoes:
        'Rectifies the tuned AM radio-frequency carrier and filters out the RF component via R_d–C_d to recover the original audio modulation envelope.',
      howToUse:
        'Verify that the detector output is a clean 1 kHz audio sine wave whose amplitude peaks sharply at LC resonance.',
      commonMistakes:
        'Connecting the detector diode backward or omitting the RF bypass capacitor leaves unrectified RF noise at the audio amplifier input.',
      beforeStarting:
        'Check the cathode band orientation on the germanium detector diode before energizing the supply.',
    },
    {
      id: 'rx-af-amp',
      partKey: 'afStage',
      banglaName: 'Transistor Audio Amplifier Stage',
      englishName: 'Transistor Audio Amplifier Stage',
      whatItDoes:
        'Amplifies the weak demodulated audio voltage from the diode detector to a measurable level capable of driving a speaker or oscilloscope.',
      howToUse:
        'Confirm steady bias with the +9 V DC supply switched ON so output audio voltage varies linearly with tuned RF signal amplitude.',
      commonMistakes:
        'Overdriving the RF generator into AF clipping flattens the resonance peak and artificially widens the measured −3 dB bandwidth.',
      beforeStarting:
        'Check coupling capacitor polarity and transistor emitter-base-collector connections while power is OFF.',
    },
    {
      id: 'rx-rf-gen',
      partKey: 'rfGenerator',
      banglaName: 'Modulated AM RF Test Signal Generator',
      englishName: 'Modulated AM RF Test Signal Generator',
      whatItDoes:
        'Acts as a controlled local AM test station transmitting a constant-amplitude carrier modulated by an audio tone across 450–1650 kHz.',
      howToUse:
        'Sweep the test station frequency stepwise below, through, and above the tuned peak while keeping RF output level constant.',
      commonMistakes:
        'Changing generator RF amplitude during the selectivity sweep invalidates the peak and −3 dB ratio.',
      beforeStarting:
        'Set internal 1 kHz AM modulation ON and select a moderate non-clipping carrier level.',
    },
    {
      id: 'rx-output',
      partKey: 'speakerScope',
      banglaName: 'Audio Output Oscilloscope / Speaker & +9 V DC Supply',
      englishName: 'Audio Output Oscilloscope / Speaker & +9 V DC Supply',
      whatItDoes:
        'Measures the peak-to-peak or rms demodulated audio voltage V_out (mV) and powers the active transistor amplifier stage.',
      howToUse:
        'Read V_out (mV) accurately at each frequency step once the audio waveform stabilizes on the oscilloscope screen.',
      commonMistakes:
        'Attempting to measure audio output before switching ON the +9 V DC receiver supply.',
      beforeStarting:
        'Confirm the +9 V DC supply is OFF during circuit inspection and verify common ground reference.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the receiver stages with +9 V DC power OFF',
      instruction:
        'Verify the ferrite-rod tank coil L, variable tuning capacitor C, germanium diode detector (D, R_d, C_d), transistor audio amplifier, and speaker/oscilloscope connections.',
      highlightPartKey: 'tunedTank',
    },
    {
      stepNumber: 2,
      title: 'Fix the variable tuning capacitor C to a known dial setting',
      instruction:
        'Set the tuning dial capacitor to a fixed capacitance (e.g. C = 125 pF) and keep it unchanged for the entire selectivity measurement.',
      highlightPartKey: 'tunedTank',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the +9 V DC supply and enable the AM test generator',
      instruction:
        'Energize the +9 V DC receiver rail and inductively couple the 1 kHz-modulated AM test station signal to the ferrite-rod antenna.',
      highlightPartKey: 'rfGenerator',
    },
    {
      stepNumber: 4,
      title: 'Tune test station frequency to locate the audio resonance peak',
      instruction:
        'Sweep the RF signal generator smoothly until the demodulated audio sine wave on the oscilloscope reaches its maximum voltage V_max, and record this peak point.',
      highlightPartKey: 'speakerScope',
    },
    {
      stepNumber: 5,
      title: 'Measure points along the lower frequency skirt below −3 dB',
      instruction:
        'Step the test station frequency downward below peak until V_out falls clearly below 70.7% (−3 dB) of V_max, recording 2–3 well-spaced lower-skirt readings.',
      highlightPartKey: 'diodeDetector',
    },
    {
      stepNumber: 6,
      title: 'Measure points along the upper frequency skirt below −3 dB',
      instruction:
        'Step the test station frequency upward above peak until V_out again falls below 70.7% (−3 dB) of V_max, recording 2–3 well-spaced upper-skirt readings.',
      highlightPartKey: 'afStage',
    },
    {
      stepNumber: 7,
      title: 'Plot V_out vs frequency and find −3 dB cutoffs f₁ and f₂',
      instruction:
        'Draw the horizontal 0.707 V_max line across the selectivity curve to read f₁ and f₂, then compute bandwidth BW = f₂ − f₁ and quality factor Q = f₀ / BW.',
      highlightPartKey: 'speakerScope',
    },
    {
      stepNumber: 8,
      title: 'Verify f₀ against 1 / [2π √(L C)] and switch OFF power',
      instruction:
        'Compare your measured resonant frequency f₀ with the theoretical LC formula 1 / [2π √(L C)], compute the percentage error, and switch OFF the +9 V DC supply.',
      highlightPartKey: 'tunedTank',
    },
  ],
};

export default guide;
