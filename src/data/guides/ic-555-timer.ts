import type { ExperimentLearningGuide } from '../guideShared';

const ic555TimerGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ic555-pinout',
      partKey: 'ic555Pinout',
      banglaName: 'IC-555 Timer (8-Pin DIP)',
      englishName: 'IC-555 Timer (8-Pin DIP)',
      whatItDoes:
        'Monolithic timing IC housing a three-5 kΩ voltage divider, two voltage comparators (at 1/3 V_CC and 2/3 V_CC), an SR flip-flop, an output buffer (Pin 3), and an open-collector discharge transistor (Pin 7).',
      howToUse:
        'Locate the top notch to identify Pin 1 (top-left) through Pin 8 (top-right). Connect Pin 8 and Pin 4 (RESET) to +V_CC, Pin 1 to GND, and bypass Pin 5 (CTRL) to GND with a 0.01 µF capacitor.',
      commonMistakes:
        'Inserting the DIP chip upside down, leaving Pin 4 (RESET) floating, or confusing Pin 6 (Threshold) and Pin 7 (Discharge).',
      beforeStarting:
        'Verify pin numbering counterclockwise from the notch before seating the IC on the breadboard.',
    },
    {
      id: 'ic555-rc',
      partKey: 'rcNetwork',
      banglaName: 'Timing Network (R_A, R_B, C)',
      englishName: 'Timing Network (R_A, R_B, C)',
      whatItDoes:
        'Sets the RC charging and discharging time constants that govern astable HIGH time T_H, LOW time T_L, frequency f, duty cycle D, and monostable pulse width T_W.',
      howToUse:
        'Measure each resistor and capacitor value first. In astable mode, wire R_A (+V_CC to Pin 7), R_B (Pin 7 to Pin 6/2), and C (Pin 6/2 to GND). In monostable mode, wire R_A (+V_CC to Pin 6/7) and C to GND.',
      commonMistakes:
        'Using R_A = 0 Ω (which shorts Pin 7 to +V_CC during discharge) or mixing up kΩ and µF units when evaluating f = 1.44 / ((R_A + 2R_B)C).',
      beforeStarting:
        'Keep power OFF whenever inserting or swapping R_A, R_B, or C.',
    },
    {
      id: 'ic555-power',
      partKey: 'powerSupply',
      banglaName: 'Regulated DC Supply (+V_CC)',
      englishName: 'Regulated DC Supply (+V_CC)',
      whatItDoes:
        'Provides a stable DC rail between 4.5 V and 15.0 V (commonly 5 V, 9 V, or 12 V) to energise the IC-555 and establish the internal (1/3)V_CC and (2/3)V_CC comparator thresholds.',
      howToUse:
        'Select the target V_CC while the supply is OFF, verify wiring polarity (red to Pin 8/4, black to Pin 1), then switch Power ON to observe the oscilloscope waveform.',
      commonMistakes:
        'Exceeding the 16 V absolute maximum rating of the NE555 or attempting measurements while the supply is still in OFF standby.',
      beforeStarting:
        'Confirm the power toggle starts OFF before touching circuit connections.',
    },
    {
      id: 'ic555-mode',
      partKey: 'modeAndTrigger',
      banglaName: 'Mode Configuration & Pin 2 Trigger',
      englishName: 'Mode Configuration & Pin 2 Trigger',
      whatItDoes:
        'Switches the breadboard between self-triggering Astable operation (Pin 2 tied to Pin 6) and externally triggered Monostable one-shot operation (negative-going pulse on Pin 2).',
      howToUse:
        'In Astable mode, output runs continuously once power is ON. In Monostable mode, press the Pin 2 trigger switch momentarily to initiate one calibrated HIGH pulse of duration T_W = 1.1 R_A C.',
      commonMistakes:
        'Holding the Monostable trigger LOW longer than T_W, which keeps Pin 3 latched HIGH beyond the theoretical pulse width.',
      beforeStarting:
        'Record all trials for one mode consistently before switching to the other mode.',
    },
    {
      id: 'ic555-cro',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Trace Oscilloscope (CRO/DSO)',
      englishName: 'Dual-Trace Oscilloscope (CRO/DSO)',
      whatItDoes:
        'Displays the rectangular Pin 3 output voltage V_out(t) alongside the exponential capacitor voltage V_C(t) so T_H, T_L, period T, and V_OH can be read accurately against time-base graduations.',
      howToUse:
        'Clip CH1 probe to Pin 3, CH2 probe to Pin 6/2, and both ground clips to Pin 1 (GND). Use DC coupling, adjust ms/div for two complete cycles, and measure T_H and T_L between rising and falling edges.',
      commonMistakes:
        'Using AC coupling (which shifts the 0 V baseline) or misreading the time-base multiplier when converting divisions to milliseconds.',
      beforeStarting:
        'Zero both trace baselines on the graticule with DC coupling selected.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm DC power is OFF and inspect IC-555 pinout',
      instruction:
        'Verify that the regulated DC power supply is switched OFF. Seat the 8-pin IC-555 DIP on the breadboard and verify all eight pins counterclockwise from the notch: Pin 1 (GND) through Pin 8 (+V_CC).',
      highlightPartKey: 'ic555Pinout',
    },
    {
      stepNumber: 2,
      title: 'Wire supply rails, Reset (Pin 4), and Control bypass (Pin 5)',
      instruction:
        'Connect Pin 8 (+V_CC) and Pin 4 (RESET) to the positive rail, Pin 1 to ground (GND), and connect a 0.01 µF ceramic capacitor from Pin 5 (CTRL) to ground to filter supply noise.',
      highlightPartKey: 'ic555Pinout',
    },
    {
      stepNumber: 3,
      title: 'Assemble the Astable RC timing network (R_A, R_B, C)',
      instruction:
        'Connect resistor R_A between +V_CC and Pin 7 (DISCH), resistor R_B between Pin 7 and Pin 6 (THR), link Pin 6 directly to Pin 2 (TRIG), and connect timing capacitor C from Pin 2/6 to ground.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 4,
      title: 'Attach oscilloscope probes to Pin 3 and Pin 6/2',
      instruction:
        'Connect oscilloscope Channel 1 (DC coupled) to Pin 3 (Output) and Channel 2 to Pin 6/2 (Capacitor node), with probe ground leads clipped cleanly to Pin 1 (GND).',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 5,
      title: 'Select supply voltage V_CC and energise the timer',
      instruction:
        'Set the regulated DC supply to a safe rail (such as +9.0 V) and switch Power ON. Observe the continuous rectangular wave on Pin 3 and the exponential ramp between (1/3)V_CC and (2/3)V_CC on C.',
      highlightPartKey: 'powerSupply',
    },
    {
      stepNumber: 6,
      title: 'Measure T_H, T_L, and period T on the oscilloscope',
      instruction:
        'Read the HIGH pulse duration T_H and LOW duration T_L from the time-base grid. Record period T = T_H + T_L, measured frequency f = 1/T, and duty cycle D = (T_H / T) × 100%.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 7,
      title: 'Repeat for at least three distinct RC combinations',
      instruction:
        'Power OFF before changing components, enter new values of R_A, R_B, or C (and optionally verify supply invariance across V_CC), and log at least 3 distinct readings to compare measured vs calculated f and D.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 8,
      title: 'Verify Monostable one-shot pulse width T_W = 1.1 R_A C',
      instruction:
        'Reconfigure the breadboard for Monostable mode (R_A to Pins 6–7, C to GND, negative trigger switch on Pin 2). Apply power, fire a brief trigger pulse on Pin 2, and measure the single output pulse width T_W.',
      highlightPartKey: 'modeAndTrigger',
    },
  ],
};

export default ic555TimerGuide;
