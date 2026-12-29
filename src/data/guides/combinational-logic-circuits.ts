import type { ExperimentLearningGuide } from '../guideShared';

const combinationalLogicGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'comb-power',
      partKey: 'powerSwitch',
      banglaName: '+5.0 V Digital Trainer Supply',
      englishName: '+5.0 V Digital Trainer Supply',
      whatItDoes:
        'Provides regulated +5.0 V TTL power (VCC) and common reference ground (GND) to all mounted combinational logic ICs and indicator LEDs.',
      howToUse:
        'Keep the supply OFF while wiring or changing ICs, then switch ON to energize the circuit and observe output LED states.',
      commonMistakes:
        'Attempting to read outputs while +5.0 V power is OFF or reversing VCC and GND pins on TTL chips.',
      beforeStarting:
        'Verify the trainer supply switch starts OFF and check VCC/GND jumper continuity.',
    },
    {
      id: 'comb-selector',
      partKey: 'circuitSelector',
      banglaName: 'Combinational IC Module Selector',
      englishName: 'Combinational IC Module Selector',
      whatItDoes:
        'Selects which combinational logic sub-circuit is wired on the breadboard: Full Adder, Full Subtractor, 4-to-1 Multiplexer, or 4-to-2 Priority Encoder.',
      howToUse:
        'Select one circuit and complete its truth-table verification before switching to another module.',
      commonMistakes:
        'Mixing truth-table rows from two different circuits in the same observation table.',
      beforeStarting:
        'Confirm the installed IC part numbers match the selected circuit schematic.',
    },
    {
      id: 'comb-switches',
      partKey: 'inputSwitches',
      banglaName: 'Binary Input Toggle Switches',
      englishName: 'Binary Input Toggle Switches',
      whatItDoes:
        'Applies crisp TTL logic HIGH (+5 V, 1) or LOW (0 V, 0) signals to circuit inputs such as A, B, C_in / B_in, select lines S1S0, data lines D0..D3, or encoder lines I3..I0.',
      howToUse:
        'Step systematically through every binary combination in the truth table without skipping rows.',
      commonMistakes:
        'Leaving an input wire disconnected (floating TTL inputs often float HIGH and corrupt truth-table readings).',
      beforeStarting:
        'Check that each input switch toggles cleanly between 0 and 1.',
    },
    {
      id: 'comb-ic',
      partKey: 'icDiagram',
      banglaName: 'TTL Combinational IC Network',
      englishName: 'TTL Combinational IC Network',
      whatItDoes:
        'Performs the combinational Boolean operation using 7486 XOR, 7408 AND, 7432 OR, 7404 NOT, 74153 MUX, or 74148 Priority Encoder logic.',
      howToUse:
        'Trace signal paths from input pins through each gate stage to the output pins to understand how intermediate terms form.',
      commonMistakes:
        'Miscounting IC pin numbers clockwise instead of counter-clockwise from the notch.',
      beforeStarting:
        'Confirm Pin 14/16 is wired to +5 V and Pin 7/8 is wired to GND on every IC.',
    },
    {
      id: 'comb-leds',
      partKey: 'outputLeds',
      banglaName: 'Logic Output Indicator LEDs',
      englishName: 'Logic Output Indicator LEDs',
      whatItDoes:
        'Displays real-time binary output states (Sum S & Carry C_out; Diff D & Borrow B_out; MUX Y; Encoder Y1, Y0 & Valid V) as lit (1) or dark (0).',
      howToUse:
        'Read each illuminated LED once inputs settle and compare directly against the theoretical Boolean equation.',
      commonMistakes:
        'Swapping the Sum/Carry or Y1/Y0 output leads on the LED bank.',
      beforeStarting:
        'Verify all output LEDs remain dark while trainer power is OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect digital trainer with +5.0 V power OFF',
      instruction:
        'Ensure the +5.0 V regulated power switch is OFF before placing TTL ICs on the breadboard or connecting jumper leads.',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 2,
      title: 'Select and mount the combinational circuit ICs',
      instruction:
        'Choose the combinational module under test (Full Adder using 7486/7408/7432, Full Subtractor adding 7404, 4-to-1 MUX 74153, or 4-to-2 Priority Encoder) and wire VCC and GND to every chip.',
      simulationNote: 'Use the Circuit Selector below to pick one of the four combinational circuits.',
      highlightPartKey: 'circuitSelector',
    },
    {
      stepNumber: 3,
      title: 'Wire input toggle switches and output LEDs',
      instruction:
        'Connect the trainer logic switches to all circuit inputs (ensuring no TTL pin is left floating) and wire the output pins to the LED indicator bank.',
      highlightPartKey: 'icDiagram',
    },
    {
      stepNumber: 4,
      title: 'Switch +5.0 V supply ON',
      instruction:
        'Energize the +5.0 V trainer supply and confirm the power indicator illuminates without abnormal heating or short circuits.',
      simulationNote: 'Click the +5.0 V Power toggle below to energize the IC trainer.',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 5,
      title: 'Apply binary input combinations systematically',
      instruction:
        'Set the input switches to the first binary combination (e.g., A=0, B=0, C_in=0 for Full Adder) and step through distinct combinations across the truth table.',
      simulationNote: 'Toggle the input switches or click quick input rows below.',
      highlightPartKey: 'inputSwitches',
    },
    {
      stepNumber: 6,
      title: 'Read output LEDs and log each truth-table row',
      instruction:
        'Observe which output LEDs glow (logic 1) or stay dark (logic 0) and record the input-output pair in your observation table.',
      simulationNote: 'Click Record Truth-Table Row for each distinct input state.',
      highlightPartKey: 'outputLeds',
    },
    {
      stepNumber: 7,
      title: 'Verify outputs against Boolean formulas',
      instruction:
        'Check every recorded row against S = A ⊕ B ⊕ C_in and C_out = AB + BC_in + AC_in (or the corresponding subtractor, MUX, or priority encoder equations) to confirm 0.00% logical error.',
      highlightPartKey: 'icDiagram',
    },
    {
      stepNumber: 8,
      title: 'Track truth-table completion progress and power OFF',
      instruction:
        'Review the truth-table completion graph until all required rows (at least 3 distinct rows to unlock Result, ideally all 8 rows for 100% coverage) are verified, then switch +5.0 V power OFF.',
      highlightPartKey: 'powerSwitch',
    },
  ],
};

export default combinationalLogicGuide;
