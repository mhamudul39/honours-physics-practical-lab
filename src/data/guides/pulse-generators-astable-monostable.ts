import type { ExperimentLearningGuide } from '../learningGuides';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'p555-ic',
      partKey: 'ic555',
      banglaName: 'IC 555 Timer (8-Pin DIP)',
      englishName: 'IC 555 Timer (8-Pin DIP)',
      whatItDoes:
        'Core timing IC containing two comparators (thresholds at 1/3 V_CC and 2/3 V_CC), an SR flip-flop, an output buffer (Pin 3), and an open-collector discharge transistor (Pin 7).',
      howToUse:
        'Seat the IC cleanly across the breadboard centre channel, connect Pin 8 & Pin 4 to +5 V, Pin 1 to GND, and wire Pins 2, 6, and 7 for Astable or Monostable operation.',
      commonMistakes:
        'Leaving Pin 4 (Reset) floating or counting pins clockwise instead of counter-clockwise from Pin 1.',
      beforeStarting:
        'Identify the Pin 1 dot/notch and confirm +5 V power is OFF before wiring.',
    },
    {
      id: 'p555-rc',
      partKey: 'rcTiming',
      banglaName: 'Timing Resistors (R_A, R_B) & Capacitor (C)',
      englishName: 'Timing Resistors (R_A, R_B) & Capacitor (C)',
      whatItDoes:
        'Controls the exponential charging and discharging rates of the timing capacitor C, directly setting astable frequency f = 1.44 / ((R_A + 2R_B)C) or monostable pulse width T_W = 1.1 R_A C.',
      howToUse:
        'Select resistors R_A ≥ 1 kΩ, R_B (for astable), and non-polarized timing capacitor C (µF), and note their exact values before powering ON.',
      commonMistakes:
        'Using R_A < 1 kΩ (risking excessive discharge current on Pin 7) or misreading µF vs nF units when computing f and T_W.',
      beforeStarting:
        'Verify component markings and ensure capacitor leads are fully discharged before inserting.',
    },
    {
      id: 'p555-trig',
      partKey: 'triggerUnit',
      banglaName: 'Negative-Edge Trigger Switch (Pin 2)',
      englishName: 'Negative-Edge Trigger Switch (Pin 2)',
      whatItDoes:
        'In Monostable mode, applies a brief negative-going pulse below (1/3)V_CC to Pin 2 to initiate a single calibrated output pulse of width T_W = 1.1 RC. In Astable mode, Pin 2 is tied to Pin 6 for continuous self-triggering.',
      howToUse:
        'Switch power ON in Monostable mode, then press and release the trigger switch cleanly once to launch a single pulse on Pin 3.',
      commonMistakes:
        'Holding the trigger button pressed longer than T_W, which artificially extends the output HIGH state.',
      beforeStarting:
        'Confirm the Pin 2 pull-up resistor holds Pin 2 idle at +5 V before triggering.',
    },
    {
      id: 'p555-cro',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Trace Timing Oscilloscope (CH1 & CH2)',
      englishName: 'Dual-Trace Timing Oscilloscope (CH1 & CH2)',
      whatItDoes:
        'Simultaneously plots Pin 3 rectangular output V_out(t) on CH1 and Pin 6 capacitor ramp V_C(t) on CH2 so period T, high time t_HIGH, duty cycle D, and pulse width T_W can be measured accurately.',
      howToUse:
        'Use DC coupling on both channels, align 0 V baseline near the bottom graticule line, and measure T, t_HIGH, and T_W directly using timebase divisions or cursors.',
      commonMistakes:
        'Reading peak-to-peak voltage instead of time duration, or forgetting to multiply graticule divisions by the Time/div setting.',
      beforeStarting:
        'Verify both CH1 and CH2 probe grounds are connected to Pin 1 (GND).',
    },
    {
      id: 'p555-power',
      partKey: 'powerSwitch',
      banglaName: 'Regulated +5 V DC Supply & Power Switch',
      englishName: 'Regulated +5 V DC Supply & Power Switch',
      whatItDoes:
        'Energizes the IC 555 at a stable +5.0 V rail so internal thresholds remain accurately fixed at 1.67 V (1/3 V_CC) and 3.33 V (2/3 V_CC).',
      howToUse:
        'Keep the supply OFF while wiring or changing modes, then switch ON to observe astable oscillation or arm the monostable trigger.',
      commonMistakes:
        'Attempting to measure pulses with the supply OFF or exceeding the maximum 16 V supply rating of the NE555.',
      beforeStarting:
        'Set the DC supply output to +5.0 V with power switch OFF before connecting to the breadboard.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify +5 V power is OFF and inspect IC 555 pins',
      instruction:
        'Ensure the regulated +5 V DC power supply is switched OFF. Place the IC 555 on the breadboard and verify Pin 8 (+5 V), Pin 4 (Reset to +5 V), and Pin 1 (GND).',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 2,
      title: 'Wire the Astable or Monostable RC timing network',
      instruction:
        'For Astable mode, connect R_A between +5 V and Pin 7, R_B between Pin 7 and Pin 6/2 (tied together), and capacitor C from Pin 6/2 to GND. For Monostable mode, connect R_A from +5 V to Pin 7/6 (tied together), C to GND, and wire the negative-edge trigger switch to Pin 2.',
      simulationNote: 'Choose Astable or Monostable mode and enter R_A, R_B, and C below.',
      highlightPartKey: 'rcTiming',
    },
    {
      stepNumber: 3,
      title: 'Connect the dual-trace oscilloscope probes',
      instruction:
        'Connect CH1 to Pin 3 (Output V_out) and CH2 to Pin 6 (Capacitor V_C), set both channels to DC coupling, and tie probe grounds to Pin 1.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 4,
      title: 'Switch +5 V power ON (and trigger in Monostable mode)',
      instruction:
        'Switch the +5 V power supply ON. In Astable mode, self-oscillation begins immediately; in Monostable mode, confirm Pin 3 rests at 0 V, then apply a brief negative trigger pulse on Pin 2 to fire the one-shot output.',
      simulationNote: 'Switch Power ON, and click Fire Trigger Pulse when in Monostable mode.',
      highlightPartKey: 'triggerUnit',
    },
    {
      stepNumber: 5,
      title: 'Measure output timing on the oscilloscope',
      instruction:
        'On CH1, measure the full period T and HIGH duration t_HIGH (to compute frequency f = 1/T and duty cycle D = t_HIGH / T × 100%) in Astable mode, or the single-shot pulse width T_W in Monostable mode. Confirm CH2 ramps between 1.67 V and 3.33 V (Astable) or 0 V to 3.33 V (Monostable).',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 6,
      title: 'Compute theoretical frequency or pulse width',
      instruction:
        'Use f = 1.44 / ((R_A + 2R_B)C) and D = (R_A + R_B)/(R_A + 2R_B) × 100% for Astable mode, or T_W = 1.1 R_A C for Monostable mode, paying careful attention to units (kΩ × µF = ms).',
      highlightPartKey: 'ic555',
    },
    {
      stepNumber: 7,
      title: 'Repeat for at least 3 distinct RC combinations',
      instruction:
        'Switch power OFF before swapping breadboard components (or adjust R_A, R_B, C in the simulation), take at least 3–4 distinct readings under the same multivibrator mode, and tabulate every trial.',
      simulationNote: 'Use presets or custom R_A, R_B, C inputs and add at least 3 readings to the table.',
      highlightPartKey: 'rcTiming',
    },
    {
      stepNumber: 8,
      title: 'Verify measured vs calculated error and timing waveforms',
      instruction:
        'Compare measured and calculated frequencies or pulse widths, determine the mean percentage error, and inspect the output and capacitor timing diagram.',
      simulationNote: 'Inspect the Live Timing Graph, Step-by-Step Calculation, and Result below.',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default guide;
