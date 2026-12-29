import type { LabReportContent, VivaItem } from '../sharedTexts';

export const COMB_TEXTS = {
  title: 'Combinational Logic: Adders, Subtractors, Multiplexer, Encoder',
  objective:
    'To construct and verify the complete truth tables of four fundamental combinational logic circuits—Full Adder (S, C_out), Full Subtractor (D, B_out), 4-to-1 Multiplexer (Y), and 4-to-2 Priority Encoder (Y1, Y0, V)—using standard 74xx TTL logic ICs on a digital logic trainer.',
  formulaSummary:
    'Full Adder: S = A ⊕ B ⊕ C_in, C_out = AB + BC_in + AC_in  |  Full Subtractor: D = A ⊕ B ⊕ B_in, B_out = A\'B + BB_in + A\'B_in',
} as const;

export const COMB_PRECAUTIONS: string[] = [
  'Always keep the +5.0 V DC digital logic trainer power switch OFF while inserting or rewiring 74xx TTL ICs (7404, 7408, 7432, 7486, 74153, 74148).',
  'Verify the IC orientation notch before applying power: connect Pin 14 (or Pin 16 for 16-pin MSI chips) to +5.0 V VCC and Pin 7 (or Pin 8) to GND.',
  'Never leave unused TTL inputs floating; tie unused select, enable, or strobe pins to their proper active/inactive logic levels (+5 V or GND).',
  'Use current-limiting resistors (220 Ω – 330 Ω) in series with external output indicator LEDs if testing off the trainer board.',
  'Test each input switch combination systematically and verify all 8 canonical truth-table states to confirm complete circuit operation without missing edge cases.',
  'Do not mix readings from two different combinational circuits in the same observation table; clear the table before testing a different IC circuit.',
];

export const COMB_REPORT: LabReportContent = {
  objective: COMB_TEXTS.objective,
  theory: [
    'A combinational logic circuit produces outputs that depend exclusively on the present combination of binary inputs, with no memory or feedback path. Arithmetic and data-routing blocks in every digital processor are built from combinational gates.',
    'A Full Adder adds three binary bits (A, B, and carry-in C_in) to produce Sum S = A ⊕ B ⊕ C_in and majority Carry-out C_out = AB + BC_in + AC_in. A Full Subtractor computes A − B − B_in, giving Difference D = A ⊕ B ⊕ B_in and Borrow-out B_out = A\'B + BB_in + A\'B_in.',
    'A 4-to-1 Multiplexer routes one of four data inputs (D0..D3) to a single output Y according to two select lines S1S0 (Y = S1\'S0\'D0 + S1\'S0D1 + S1S0\'D2 + S1S0D3). A 4-to-2 Priority Encoder converts active input lines I3..I0 (with priority I3 > I2 > I1 > I0) into a 2-bit binary code Y1 = I3 + I2, Y0 = I3 + I2\'I1, and Valid flag V = I3 + I2 + I1 + I0.',
  ],
  formula:
    'FA: S = A⊕B⊕C_in, C_out = AB + BC_in + AC_in | FS: D = A⊕B⊕B_in, B_out = A\'B + BB_in + A\'B_in | MUX: Y = Σ m_k(S1,S0)·D_k | ENC: Y1 = I3+I2, Y0 = I3+I2\'I1',
  apparatus: [
    'Digital Logic Trainer Board with regulated +5.0 V DC supply, binary input toggle switches, and output logic LED indicators',
    'TTL Gate ICs: 7486 (Quad 2-Input XOR), 7408 (Quad 2-Input AND), 7432 (Quad 2-Input OR), 7404 (Hex Inverter)',
    'TTL MSI ICs: 74153 (Dual 4-to-1 Multiplexer) and 74148 / Priority Encoder gate array',
    'Breadboard, jumper wires, and digital logic probe',
  ],
  procedure: [
    'Confirm the +5.0 V digital logic trainer supply is switched OFF before mounting ICs or connecting jumper wires.',
    'Select the target combinational circuit (Full Adder, Full Subtractor, 4-to-1 Multiplexer, or 4-to-2 Priority Encoder) and wire VCC (+5 V) and GND to every IC first.',
    'Connect the binary input switches (A, B, C_in / B_in; or S1, S0, D0..D3; or I3..I0) to the circuit inputs and connect the outputs to the trainer LED bank.',
    'Switch the +5.0 V power supply ON and step through the binary input combinations systematically from the first row to the last row.',
    'For each input combination, observe the illuminated output LEDs (HIGH = 1, LOW = 0) and record the measured output alongside the Boolean equation value.',
    'Track completed truth-table rows on the verification progress chart until all combinations are tested and verified with 0.00% logical error, then switch +5.0 V power OFF.',
  ],
  discussion: [
    'Every recorded input combination across the combinational logic trainer matched its governing Boolean expression identically (0.00% logical error), verifying both the gate-level arithmetic identities (XOR sum/difference and majority carry/borrow) and MSI data-routing/encoding behavior.',
    'Comparing the Full Adder and Full Subtractor highlights that Sum S and Difference D share the exact same 3-input XOR function, while Borrow-out B_out simply complements input A relative to Carry-out C_out.',
  ],
  precautions: COMB_PRECAUTIONS,
};

export const COMB_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What defines a combinational logic circuit as opposed to a sequential logic circuit?',
    answer:
      'In a combinational logic circuit, outputs depend solely on the current binary input values with no clock or memory feedback. Sequential circuits include flip-flops or latches so their outputs depend on both current inputs and past states.',
  },
  {
    id: 2,
    question: 'Why is the Carry-out of a Full Adder called the majority function of A, B, and C_in?',
    answer:
      'Because C_out = AB + BC_in + AC_in evaluates to logic 1 if and only if at least two of the three binary inputs (a majority of the three inputs) are logic 1.',
  },
  {
    id: 3,
    question: 'How does a Full Subtractor circuit differ from a Full Adder circuit?',
    answer:
      'Both share the exact same XOR output (S = D = A ⊕ B ⊕ C_in/B_in), but the Full Subtractor inverts the minuend A before the AND gates producing Borrow-out: B_out = A\'B + BB_in + A\'B_in instead of C_out = AB + BC_in + AC_in.',
  },
  {
    id: 4,
    question: 'How can a Full Adder be constructed using two Half Adders and one OR gate?',
    answer:
      'The first Half Adder adds A and B to give partial sum S1 = A ⊕ B and carry C1 = AB. The second Half Adder adds S1 and C_in to give final Sum S = A ⊕ B ⊕ C_in and carry C2 = C_in(A ⊕ B). OR-ing C1 and C2 produces C_out = AB + C_in(A ⊕ B).',
  },
  {
    id: 5,
    question: 'How many select lines are required for an N-to-1 Multiplexer, and what is its main role?',
    answer:
      'An N-to-1 Multiplexer requires S = log2(N) select lines (e.g., 2 select lines for a 4-to-1 MUX, 3 for an 8-to-1 MUX). It acts as a digitally controlled rotary switch that routes one selected data input line to a single common output.',
  },
  {
    id: 6,
    question: 'Why is a Priority Encoder preferred over a simple binary encoder in practical digital hardware?',
    answer:
      'A simple encoder produces an invalid/garbled output if two or more input lines are active simultaneously. A Priority Encoder resolves conflicts deterministically by outputting the binary address of the highest-priority active input.',
  },
  {
    id: 7,
    question: 'What is the purpose of the Valid (V) output bit on a 4-to-2 Priority Encoder?',
    answer:
      'When all inputs I3..I0 are 0, the binary code outputs Y1Y0 = 00 look identical to the case when I0 = 1. The Valid flag V = I3 + I2 + I1 + I0 distinguishes an active I0 request (V = 1) from an idle no-input condition (V = 0).',
  },
  {
    id: 8,
    question: 'Can a 4-to-1 Multiplexer be used to implement any arbitrary 3-variable Boolean function?',
    answer:
      'Yes. Connect two variables (A, B) to the select lines S1, S0 and drive each data input D0..D3 with 0, 1, C, or C\' according to the truth table for that (A, B) pair.',
  },
];
