import { ExperimentLearningGuide } from '../guideShared';

export const COUNTER_SHIFT_REGISTER_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'csr-ff',
      partKey: 'flipFlops',
      banglaName: '',
      englishName: 'Four Cascaded JK Flip-Flops (FF3–FF0, IC 7473 / 7476)',
      whatItDoes:
        'Four bistable sequential memory elements storing the 4-bit binary word Q₃Q₂Q₁Q₀; wired as toggle stages (J=K=1) for modulo-16 counting or chained D stages for right/left shifting.',
      howToUse:
        'Read Q₃ as the MSB (weight 8) down to Q₀ as the LSB (weight 1), and trace the mode wiring arrows between adjacent stages.',
      commonMistakes:
        'Mixing up Q₃ (MSB) and Q₀ (LSB) order when converting the 4-bit binary word to decimal.',
      beforeStarting: 'Confirm the +5 V power supply is OFF and clear all flip-flops to 0000₂ once energized.',
    },
    {
      id: 'csr-leds',
      partKey: 'outputLamps',
      banglaName: '',
      englishName: 'Logic Output LED Indicators (Q₃, Q₂, Q₁, Q₀)',
      whatItDoes:
        'Displays the live binary logic level of each flip-flop output — lit green for logic HIGH (1) and dark for logic LOW (0).',
      howToUse:
        'Read the four LEDs from left to right (Q₃ Q₂ Q₁ Q₀) immediately after each debounced clock pulse.',
      commonMistakes:
        'Reading LEDs before switching +5 V power ON or failing to record the initial 0000₂ cleared state.',
      beforeStarting: 'Verify all four LEDs show 0 when power is OFF or after pulsing Master CLEAR.',
    },
    {
      id: 'csr-clk',
      partKey: 'clockGen',
      banglaName: '',
      englishName: 'Debounced Single-Step Clock Generator (CLK)',
      whatItDoes:
        'Produces a clean, bounce-free square clock edge so the counter advances by exactly one binary step or shifts data by one bit per press.',
      howToUse:
        'Apply one pulse at a time, observe the updated LED state Q₃Q₂Q₁Q₀, and record it before triggering the next clock edge.',
      commonMistakes:
        'Using an undebounced mechanical switch in hardware, which causes erratic multiple counts on a single press.',
      beforeStarting: 'Confirm the clock counter starts at Pulse #0 after Master CLEAR.',
    },
    {
      id: 'csr-din',
      partKey: 'serialInput',
      banglaName: '',
      englishName: 'Serial Data Input Switch (D_in)',
      whatItDoes:
        'Sets the incoming serial bit (0 or 1) loaded into Q₃ during Shift-Right mode or into Q₀ during Shift-Left mode on the next clock edge.',
      howToUse:
        'Choose D_in = 1 or 0 before pulsing the clock in shift-register mode so the desired binary pattern shifts cleanly through Q₃–Q₀.',
      commonMistakes:
        'Changing D_in after pulsing the clock instead of setting it before the active clock edge.',
      beforeStarting: 'Remember that in Counter mode J = K = 1 is tied HIGH internally, so D_in is inactive.',
    },
    {
      id: 'csr-psu',
      partKey: 'powerSupply',
      banglaName: '',
      englishName: 'Regulated +5 V DC Logic Power Supply',
      whatItDoes:
        'Supplies stable +5.00 V Vcc and ground reference to the TTL JK flip-flop ICs and output indicator drivers.',
      howToUse:
        'Keep the supply OFF while selecting or inspecting circuit wiring, then switch ON before pulsing the clock.',
      commonMistakes:
        'Attempting to clock or preset flip-flops while the +5 V power supply is still OFF.',
      beforeStarting: 'Verify the supply starts in the OFF state.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Flip-Flop Wiring with Power OFF',
      instruction:
        'Verify the four JK flip-flop stages (FF3–FF0), +5 V Vcc, ground, and output LED connections while the logic power supply is OFF.',
      highlightPartKey: 'powerSupply',
    },
    {
      stepNumber: 2,
      title: 'Select Circuit Mode & Switch +5 V Power ON',
      instruction:
        'Choose 4-Bit Modulo-16 Binary Counter (or Shift Right / Shift Left Register) and switch the regulated +5 V DC supply ON.',
      highlightPartKey: 'flipFlops',
    },
    {
      stepNumber: 3,
      title: 'Pulse Master CLEAR to Initialize 0000₂',
      instruction:
        'Activate Master CLEAR so all four outputs Q₃Q₂Q₁Q₀ reset cleanly to 0000₂ (CLK = 0) and record this initial state.',
      highlightPartKey: 'outputLamps',
    },
    {
      stepNumber: 4,
      title: 'Apply Single-Step Clock Pulses & Record States',
      instruction:
        'Trigger the debounced Clock button step by step (CLK #1, #2, #3, and beyond), observing the LED binary sequence after each pulse and recording each state.',
      highlightPartKey: 'clockGen',
    },
    {
      stepNumber: 5,
      title: 'Verify Binary-to-Decimal Progression (Counter Mode)',
      instruction:
        'Confirm that Q₀ toggles every clock pulse, Q₁ every 2 pulses, Q₂ every 4 pulses, and Q₃ every 8 pulses, rolling over from 1111₂ (15) to 0000₂ (0) on pulse 16.',
      highlightPartKey: 'outputLamps',
    },
    {
      stepNumber: 6,
      title: 'Test Serial Bit Shifting (Shift Register Modes)',
      instruction:
        'In Shift-Right or Shift-Left mode, set D_in = 1 or 0 prior to each clock edge and verify that every bit shifts one stage per pulse across Q₃–Q₀.',
      highlightPartKey: 'serialInput',
    },
    {
      stepNumber: 7,
      title: 'Inspect the Live 4-Lane Digital Timing Diagram',
      instruction:
        'Examine the Q₀, Q₁, Q₂, Q₃ waveforms plotted against Clock Pulse to verify frequency division (f_clk/2, f_clk/4, f_clk/8, f_clk/16) or serial shift delay.',
      highlightPartKey: 'flipFlops',
    },
    {
      stepNumber: 8,
      title: 'Verify Transition Accuracy & Switch Power OFF',
      instruction:
        'Review the clock-by-clock transition verification and bit error in the Result section, then switch the +5 V logic supply OFF.',
      highlightPartKey: 'powerSupply',
    },
  ],
};

export default COUNTER_SHIFT_REGISTER_LEARNING_GUIDE;
