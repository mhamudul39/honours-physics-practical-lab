import { ExperimentLearningGuide } from '../guideShared';

export const MULTIPLEXER_DEMULTIPLEXER_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'mux-ic',
      partKey: 'muxBlock',
      banglaName: '',
      englishName: '4:1 MUX (IC 74153) / 1:4 DEMUX (IC 74139) Logic Block',
      whatItDoes:
        'Combinational logic IC containing internal AND-OR gating that connects exactly one input channel I_k to output Y (MUX) or distributes D_in to one active output Y_k (DEMUX).',
      howToUse:
        'Trace the highlighted internal signal path from the selected channel to verify how the select address routes the bit.',
      commonMistakes:
        'Forgetting to tie the active-LOW Strobe/Enable pin (G̅) to GND on a physical breadboard, which disables all outputs.',
      beforeStarting: 'Confirm +5 V power is OFF while inspecting IC pin wiring and enable connections.',
    },
    {
      id: 'mux-sel',
      partKey: 'selectLines',
      banglaName: '',
      englishName: 'Select Line Switches (S₁, S₀)',
      whatItDoes:
        'Two-bit binary address switches selecting channel 0 (00), channel 1 (01), channel 2 (10), or channel 3 (11).',
      howToUse:
        'Read S₁ as the MSB (weight 2) and S₀ as the LSB (weight 1) so k = 2S₁ + S₀ gives the addressed channel.',
      commonMistakes:
        'Swapping S₁ and S₀, which reverses channels 01 (I₁/Y₁) and 10 (I₂/Y₂).',
      beforeStarting: 'Start with S₁S₀ = 00 and step systematically through 01, 10, and 11.',
    },
    {
      id: 'mux-in',
      partKey: 'dataInputs',
      banglaName: '',
      englishName: 'Data Input Switches (I₀–I₃ / D_in)',
      whatItDoes:
        'Applies logic HIGH (1) or LOW (0) signals to the four MUX data inputs or to the single DEMUX serial data line D_in.',
      howToUse:
        'Set a mixed pattern across I₀–I₃ (such as 1010) and toggle the selected input to prove only that channel controls the output.',
      commonMistakes:
        'Setting all four MUX inputs to the same bit (0000 or 1111), which hides channel-selection errors.',
      beforeStarting: 'Ensure every data input is firmly set to logic 0 or 1 with no floating pins.',
    },
    {
      id: 'mux-out',
      partKey: 'outputLamps',
      banglaName: '',
      englishName: 'LED Logic Output Indicators (Y / Y₀–Y₃)',
      whatItDoes:
        'Shows the resulting combinational logic state of output Y (in MUX mode) or all four output lines Y₀–Y₃ (in DEMUX mode).',
      howToUse:
        'Check whether the lit green LED (logic 1) or dark LED (logic 0) matches the expected Boolean truth table.',
      commonMistakes:
        'In DEMUX mode, failing to verify that all three unselected outputs stay strictly at logic 0.',
      beforeStarting: 'Confirm all output LEDs remain dark while +5 V power is OFF.',
    },
    {
      id: 'mux-psu',
      partKey: 'powerSupply',
      banglaName: '',
      englishName: 'Regulated +5 V DC Logic Power Supply',
      whatItDoes:
        'Provides regulated +5.00 V Vcc and common ground to energize the combinational IC and indicator LEDs.',
      howToUse:
        'Switch ON before testing select combinations, and switch OFF before rewiring between MUX and DEMUX chips.',
      commonMistakes:
        'Recording truth-table rows while the +5 V power supply is still switched OFF.',
      beforeStarting: 'Verify the power supply starts OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect IC Connections with Power OFF',
      instruction:
        'Ensure the +5 V logic supply is OFF while checking the 4:1 MUX / 1:4 DEMUX IC, Vcc, GND, and active-LOW enable (G̅ = 0) connections.',
      highlightPartKey: 'powerSupply',
    },
    {
      stepNumber: 2,
      title: 'Select 4-to-1 MUX Mode & Switch Power ON',
      instruction:
        'Configure the trainer for 4-to-1 Multiplexer operation and switch the +5 V DC logic supply ON.',
      highlightPartKey: 'muxBlock',
    },
    {
      stepNumber: 3,
      title: 'Apply a Distinguishable Data Pattern (I₀–I₃)',
      instruction:
        'Set data input switches I₀–I₃ to an alternating pattern (such as I₀=1, I₁=0, I₂=1, I₃=0) so each channel is uniquely identifiable.',
      highlightPartKey: 'dataInputs',
    },
    {
      stepNumber: 4,
      title: 'Verify Select Address S₁S₀ = 00',
      instruction:
        'Set S₁ = 0 and S₀ = 0, verify that output LED Y equals I₀, and record the first truth-table observation.',
      highlightPartKey: 'selectLines',
    },
    {
      stepNumber: 5,
      title: 'Step Through S₁S₀ = 01, 10, and 11',
      instruction:
        'Set select switches sequentially to 01, 10, and 11, verifying that Y follows I₁, I₂, and I₃ respectively, and record each address.',
      highlightPartKey: 'outputLamps',
    },
    {
      stepNumber: 6,
      title: 'Verify Dynamic Bit Tracking on Selected Input',
      instruction:
        'Keep S₁S₀ fixed on one channel and toggle its corresponding data input between 0 and 1 to confirm Y responds immediately while unselected inputs do not affect Y.',
      highlightPartKey: 'dataInputs',
    },
    {
      stepNumber: 7,
      title: 'Verify 1-to-4 Demultiplexer Distribution',
      instruction:
        'Switch to 1-to-4 DEMUX mode with D_in = 1 and step S₁S₀ through 00, 01, 10, and 11 to confirm only the addressed output Y_k goes HIGH.',
      highlightPartKey: 'muxBlock',
    },
    {
      stepNumber: 8,
      title: 'Confirm Boolean Equation Match & Power OFF',
      instruction:
        'Review the live routing plot, Boolean calculation steps, and 0.00% logic error in the Result section, then switch +5 V power OFF.',
      highlightPartKey: 'powerSupply',
    },
  ],
};

export default MULTIPLEXER_DEMULTIPLEXER_LEARNING_GUIDE;
