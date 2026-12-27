import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'af-transistor',
      partKey: 'transistorStage',
      banglaName: 'Common-Emitter NPN Transistor Stage',
      englishName: 'Common-Emitter NPN Transistor Stage',
      whatItDoes:
        'Core active voltage-amplifying stage biased in the linear active region by voltage-divider resistors R_1, R_2, collector load R_C, and emitter resistor R_E.',
      howToUse:
        'Confirm that the collector output is an enlarged, clean, 180°-inverted sine wave with no flat-topped peak clipping.',
      commonMistakes:
        'Driving the base with an oversized input voltage V_in pushes the transistor into saturation or cutoff and depresses measured gain.',
      beforeStarting:
        'Inspect resistor values and transistor collector, base, and emitter pin connections with the DC supply OFF.',
    },
    {
      id: 'af-coupling',
      partKey: 'couplingCaps',
      banglaName: 'Coupling & Bypass Capacitors (C_1, C_2, C_E)',
      englishName: 'Coupling & Bypass Capacitors (C_1, C_2, C_E)',
      whatItDoes:
        'C_1 and C_2 block DC bias from the signal generator and load while passing AC signals; C_E bypasses R_E for AC signals to preserve high voltage gain.',
      howToUse:
        'Observe how rising capacitive reactance X_C = 1/(2πfC) at low audio frequencies (20–100 Hz) produces the lower −3 dB roll-off.',
      commonMistakes:
        'Omitting the emitter bypass capacitor C_E causes strong negative AC feedback and drastically lowers midband gain.',
      beforeStarting:
        'Check polarity markings on electrolytic coupling and bypass capacitors before energizing the +12 V rail.',
    },
    {
      id: 'af-generator',
      partKey: 'functionGenerator',
      banglaName: 'Audio Function Generator',
      englishName: 'Audio Function Generator',
      whatItDoes:
        'Supplies a low-amplitude sinusoidal test signal whose frequency f can be swept from 20 Hz to 200 kHz.',
      howToUse:
        'Set a small constant input amplitude V_in (e.g. 20 mV) and step frequency smoothly across low, midband, and high bands.',
      commonMistakes:
        'Failing to re-check V_in across frequency decades, causing gain errors if source amplitude drifts.',
      beforeStarting:
        'Select sine-wave output and start at a midband frequency such as 1 kHz with small amplitude.',
    },
    {
      id: 'af-oscilloscope',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Channel Oscilloscope / AC Voltmeter',
      englishName: 'Dual-Channel Oscilloscope / AC Voltmeter',
      whatItDoes:
        'Displays both input signal V_in (Channel 1) and amplified output V_out (Channel 2) simultaneously to measure voltage gain and check waveform distortion.',
      howToUse:
        'Read V_in and V_out in matching units (both in mV) and compute voltage gain A_v = V_out / V_in and Gain (dB) = 20 log₁₀(A_v).',
      commonMistakes:
        'Mixing peak-to-peak and rms readings between input and output, which introduces a 2√2 gain error.',
      beforeStarting:
        'Connect both probe ground clips strictly to the common emitter ground bus.',
    },
    {
      id: 'af-dc-supply',
      partKey: 'dcSupply',
      banglaName: '+12 V DC Power Supply',
      englishName: '+12 V DC Power Supply',
      whatItDoes:
        'Provides regulated collector DC bias power to place the NPN transistor at its linear active Q-point.',
      howToUse:
        'Keep power OFF while checking wiring, then switch ON before sweeping frequency and taking AC gain readings.',
      commonMistakes:
        'Attempting to measure AC output gain while the +12 V DC collector supply is still switched OFF.',
      beforeStarting:
        'Confirm supply voltage is regulated at +12 V and polarity matches the collector rail and ground bus.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect CE amplifier bias wiring with DC supply OFF',
      instruction:
        'Verify the voltage-divider resistors (R_1, R_2), collector load R_C, emitter resistor R_E with bypass capacitor C_E, and input/output coupling capacitors C_1 and C_2 on the breadboard.',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 2,
      title: 'Check DC operating point after switching ON +12 V supply',
      instruction:
        'Energize the +12 V DC rail with no AC input applied and confirm that the transistor collector sits near mid-rail so the Q-point is centered in the linear active region.',
      highlightPartKey: 'transistorStage',
    },
    {
      stepNumber: 3,
      title: 'Apply a small 1 kHz sinusoidal input signal V_in',
      instruction:
        'Connect the audio function generator through input coupling capacitor C_1 and set a small distortion-free sine wave (e.g. V_in = 20 mV at 1 kHz).',
      highlightPartKey: 'functionGenerator',
    },
    {
      stepNumber: 4,
      title: 'Verify clean 180°-inverted output waveform on oscilloscope',
      instruction:
        'Observe V_in on Channel 1 and V_out on Channel 2 simultaneously, confirming a clean, unclipped, 180°-inverted sine wave before logging the midband gain reading.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 5,
      title: 'Sweep low frequencies through the lower −3 dB knee',
      instruction:
        'Reduce frequency stepwise (e.g. 200 Hz, 80 Hz, 40 Hz, 20 Hz) while holding V_in constant, logging V_out as coupling and bypass capacitor reactances roll off low-frequency gain.',
      highlightPartKey: 'couplingCaps',
    },
    {
      stepNumber: 6,
      title: 'Measure midband plateau points for flat reference gain',
      instruction:
        'Record two or more points across the flat audio midband (e.g. 1 kHz and 5 kHz) to establish the maximum midband voltage gain A_v,mid and its decibel value.',
      highlightPartKey: 'functionGenerator',
    },
    {
      stepNumber: 7,
      title: 'Sweep high frequencies past the upper −3 dB knee',
      instruction:
        'Increase frequency stepwise (e.g. 20 kHz, 40 kHz, 80 kHz, 150 kHz), recording V_out as transistor junction and Miller capacitances attenuate high-frequency gain.',
      highlightPartKey: 'transistorStage',
    },
    {
      stepNumber: 8,
      title: 'Plot Gain (dB) vs log f and compute bandwidth BW = f_H − f_L',
      instruction:
        'Draw the −3 dB line below midband gain on the semi-log graph, read the lower and upper cutoff frequencies f_L and f_H, calculate BW = f_H − f_L, and switch OFF the +12 V supply.',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default guide;
