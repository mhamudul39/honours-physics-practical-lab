import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
