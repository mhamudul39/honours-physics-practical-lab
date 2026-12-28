import { LabReportContent, VivaItem } from '../sharedTexts';

export const MUX_TEXTS = {
  objective:
    'To verify the truth tables and data-routing operation of a 4-to-1 Multiplexer (MUX) and a 1-to-4 Demultiplexer (DEMUX) using two select lines (S₁, S₀) and logic switches.',
  formulaBanner:
    "4:1 MUX: Y = S₁'S₀'I₀ + S₁'S₀I₁ + S₁S₀'I₂ + S₁S₀I₃  ·  1:4 DEMUX: Y_k = m_k(S₁, S₀) · D_in",
};

export const MUX_PRECAUTIONS: string[] = [
  'Connect Vcc (+5 V DC) and GND properly to the TTL IC pins (e.g., pin 16 and pin 8 on 74153/74139) before switching power ON.',
  'Confirm the active-LOW strobe / enable input (G̅) is tied cleanly to logic 0 (GND) so the multiplexer or demultiplexer outputs are enabled.',
  'Never leave unused data or select input pins floating on CMOS or TTL breadboards; tie each input to a defined HIGH (+5 V) or LOW (0 V) switch.',
  'Test both logic 0 and logic 1 on a selected input channel to prove the output actively follows the chosen data line rather than staying stuck.',
  'Switch off the +5 V power supply before rewiring the trainer board between 4-to-1 MUX and 1-to-4 DEMUX configurations.',
];

export const MUX_REPORT: LabReportContent = {
  objective: MUX_TEXTS.objective,
  theory: [
    "A multiplexer (data selector) is a combinational circuit that selects binary information from one of 2ⁿ input lines and directs it to a single output line under the control of n select lines. For a 4-to-1 MUX (n = 2 select lines S₁, S₀), the Boolean output is Y = S₁'S₀'I₀ + S₁'S₀I₁ + S₁S₀'I₂ + S₁S₀I₃.",
    "A demultiplexer (data distributor) performs the inverse operation: it takes a single serial data input D_in and routes it to one of 2ⁿ output lines chosen by the binary select address S₁S₀. For a 1-to-4 DEMUX, Y₀ = S₁'S₀'D_in, Y₁ = S₁'S₀D_in, Y₂ = S₁S₀'D_in, and Y₃ = S₁S₀D_in, while all unselected outputs remain LOW (0).",
  ],
  formula: "4:1 MUX: Y = Σ m_k(S₁,S₀)·I_k   |   1:4 DEMUX: Y_k = m_k(S₁,S₀)·D_in  (k = 0,1,2,3)",
  apparatus: [
    'Digital Logic Trainer Board with +5 V regulated DC supply',
    '4-to-1 Multiplexer IC (74153) & 1-to-4 Demultiplexer / Decoder IC (74139 / 74155)',
    'Logic input toggle switches for Data lines (I₀–I₃ / D_in) and Select lines (S₁, S₀)',
    'LED logic output indicator lamps (Y for MUX; Y₀–Y₃ for DEMUX)',
    'Connecting patch cords and breadboard jumper wires',
  ],
  procedure: [
    'Mount the 4-to-1 MUX IC (or 1-to-4 DEMUX IC) on the trainer breadboard, connect +5 V Vcc and GND, and tie the strobe/enable pin to its active state.',
    'Connect logic toggle switches to select inputs S₁ and S₀, and to data inputs I₀–I₃ (in MUX mode) or D_in (in DEMUX mode).',
    'Connect the output pin Y (for MUX) or output pins Y₀–Y₃ (for DEMUX) to the LED logic monitor indicators.',
    'Switch on the +5 V power supply and set a non-uniform input pattern (such as I₀=1, I₁=0, I₂=1, I₃=0) so channel selection is immediately distinguishable.',
    'Step select inputs S₁S₀ systematically through 00, 01, 10, and 11, recording the observed output LED state(s) for each combination.',
    'Toggle the selected input bit (0 ↔ 1) to verify that only the addressed channel controls the output, then repeat in DEMUX mode.',
  ],
  discussion: [
    'All recorded truth-table rows agree with the Boolean minterm selection equations for both 4-to-1 multiplexing and 1-to-4 demultiplexing with 0.00% logic error.',
    'Using an alternating data input pattern prevents accidental false verification and confirms that unselected channels remain isolated from the output.',
  ],
  precautions: MUX_PRECAUTIONS,
};

export const MUX_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the fundamental difference between a multiplexer and a demultiplexer?',
    answer:
      'A multiplexer (MUX) has many data inputs and one output — it selects one input channel onto a shared line. A demultiplexer (DEMUX) has one data input and many outputs — it routes the single input onto one selected output channel.',
  },
  {
    id: 2,
    question: 'How many select lines are required for a 16-to-1 multiplexer?',
    answer:
      'Since 2ⁿ = 16, n = log₂(16) = 4 select lines (S₃, S₂, S₁, S₀) are needed.',
  },
  {
    id: 3,
    question: 'Write the Boolean expression for a 4-to-1 multiplexer.',
    answer:
      "Y = S₁'·S₀'·I₀ + S₁'·S₀·I₁ + S₁·S₀'·I₂ + S₁·S₀·I₃, where each minterm enables exactly one data input I_k.",
  },
  {
    id: 4,
    question: 'Why is a multiplexer often called a universal combinational logic module?',
    answer:
      'Any Boolean function of n variables can be implemented directly using a 2ⁿ-to-1 MUX (or even a 2ⁿ⁻¹-to-1 MUX) by connecting the variables to the select lines and tying the data inputs to the required truth-table minterm values (0, 1, or the remaining variable).',
  },
  {
    id: 5,
    question: 'What is the role of the Enable (Strobe) pin on standard MUX/DEMUX ICs like 74153 and 74139?',
    answer:
      'The Enable (strobe) input activates or disables the chip. When disabled, outputs are forced to a fixed inactive state, which also allows multiple smaller MUX or DEMUX chips to be cascaded into larger ones (such as two 4:1 MUXes forming an 8:1 MUX).',
  },
  {
    id: 6,
    question: 'How is a decoder related to a demultiplexer?',
    answer:
      'A 2-to-4 decoder with an Enable input operates identically to a 1-to-4 demultiplexer when the serial data signal D_in is fed into the Enable pin and the select lines S₁, S₀ drive the decoder address inputs.',
  },
  {
    id: 7,
    question: 'In a 1-to-4 active-HIGH DEMUX, what happens to the three unselected output lines when D_in = 1?',
    answer:
      'All three unselected outputs remain strictly at logic 0 (LOW); only the single output Y_k matching the binary address S₁S₀ goes HIGH.',
  },
  {
    id: 8,
    question: 'Give two practical applications of multiplexers and demultiplexers in digital systems.',
    answer:
      'They are used for time-division multiplexing (sharing a single communication bus or cable across multiple signals), parallel-to-serial / serial-to-parallel data conversion, and memory/I/O address routing inside microprocessors.',
  },
];
