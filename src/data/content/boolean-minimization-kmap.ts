import type { LabReportContent, VivaItem } from '../sharedTexts';

export const KMAP_TEXTS = {
  pageTitle: 'Boolean Minimization and Karnaugh Map',
  objective:
    'To simplify 3-variable and 4-variable Boolean functions using a Gray-code Karnaugh map (K-map) by forming maximal power-of-two prime implicant groups (1, 2, 4, 8, or 16 cells), obtain the minimal Sum-of-Products (SOP) expression, and verify logical equivalence against every row of the truth table.',
  formulaSummary:
    'Canonical SOP: F = Σm(i)  |  K-Map Rule: Group 2^k adjacent 1-cells (k = 0..4) to eliminate k variables per prime implicant',
} as const;

export const KMAP_PRECAUTIONS: string[] = [
  'Always label K-map rows and columns strictly in Gray code (00, 01, 11, 10) so adjacent cells differ by only one binary variable.',
  'Form rectangular groups containing strictly powers of two (1, 2, 4, 8, or 16 cells); groups of 3, 5, 6, or 7 cells are algebraically invalid.',
  'Include edge and four-corner wrap-around adjacencies (column 10 wraps to 00, and row 10 wraps to 00) before settling on smaller groups.',
  'Always select every Essential Prime Implicant first, then add the minimum number of extra prime implicants needed to cover all remaining 1-cells.',
  'Never include a redundant group whose 1-cells are already completely covered by other selected prime implicants.',
  'After wiring the minimized AND-OR (or NAND-NAND) gate circuit on the digital trainer, verify all 2^n input combinations (8 or 16 rows) against the original truth table.',
];

export const KMAP_REPORT: LabReportContent = {
  objective: KMAP_TEXTS.objective,
  theory: [
    'A Karnaugh map (K-map) is a graphical representation of a truth table arranged in Gray-code order (00, 01, 11, 10) so that physically adjacent cells—including cells on opposite edges and corners—differ in exactly one binary variable.',
    'Combining 2^k adjacent 1-cells applies the Boolean adjacency identity XY + XY\' = X repeatedly to eliminate k variables, yielding a Prime Implicant with (n − k) literals (a pair eliminates 1 variable, a quad eliminates 2, and an octet eliminates 3).',
    'Selecting all Essential Prime Implicants first and adding a minimum cover for any remaining minterms yields a minimal Sum-of-Products (SOP) expression that uses far fewer literals and logic gate inputs while remaining 100% logically equivalent across all 2^n truth-table rows.',
  ],
  formula:
    'Canonical SOP: F = Σm_i  |  Adjacency: XY + XY\' = X  |  Group of 2^k cells eliminates k literals  |  Literal Reduction (%) = ((L_canon − L_min) / L_canon) × 100%',
  apparatus: [
    'Digital Logic Trainer Board with +5.0 V regulated DC supply, logic toggle switches (A, B, C, D), and LED output indicators',
    'TTL Logic Gate ICs: 7404 (Hex Inverter), 7408 (Quad 2-Input AND), 7411 (Triple 3-Input AND), 7432 (Quad 2-Input OR)',
    'Breadboard, connecting jumper wires, and logic probe',
    '3-Variable (2×4) and 4-Variable (4×4) Gray-code Karnaugh map worksheets',
  ],
  procedure: [
    'Inspect the +5.0 V digital logic trainer board and ensure power is switched OFF before configuring logic switches or wiring TTL gate ICs.',
    'Choose the number of Boolean variables (3 variables A, B, C with 8 rows, or 4 variables A, B, C, D with 16 rows) and record the target truth table minterms Σm(...).',
    'Switch the +5.0 V supply ON and plot each 1-minterm into its exact Gray-code cell on the K-map grid (00, 01, 11, 10).',
    'Encircle the largest valid power-of-two rectangular groups (16, 8, 4, 2, or 1), checking horizontal, vertical, and four-corner wrap-around adjacencies.',
    'Identify every Essential Prime Implicant (a group containing at least one 1-cell covered by no other prime implicant) and select the minimum cover for all 1-cells.',
    'Read the simplified product term for each selected group by retaining only variables that remain constant across the group, then OR the terms together for the minimized SOP expression.',
    'Verify the minimized SOP expression for every input combination (all 8 or 16 rows) on the trainer board to confirm 100% truth-table agreement (0.00% logical error).',
    'Repeat for at least 3 distinct Boolean functions, record the minterms, groups, minimized SOP, and literal reduction percentage, and switch power OFF after completion.',
  ],
  discussion: [
    'Each minimized SOP expression matched 100% of its target truth-table rows (0.00% logical mismatch) while significantly lowering the total literal and gate-input count compared with the unminimized canonical SOP form.',
    'Gray-code wrap-around adjacencies—such as edge quads and 4-corner quads—produced the highest literal reductions and demonstrated why binary-ordered maps fail to reveal all valid simplifications.',
  ],
  precautions: KMAP_PRECAUTIONS,
};

export const KMAP_VIVA: VivaItem[] = [
  {
    id: 1,
    question:
      'Why must K-map rows and columns be ordered in Gray code (00, 01, 11, 10) rather than standard binary (00, 01, 10, 11)?',
    answer:
      'In Gray code, consecutive labels differ in only one bit. That guarantees any two physically adjacent cells differ by a single variable, allowing the Boolean adjacency theorem XY + XY\' = X to eliminate that variable.',
  },
  {
    id: 2,
    question: 'Why can K-map groups only contain 1, 2, 4, 8, or 16 cells (powers of two)?',
    answer:
      'Eliminating k variables requires combining 2^k minterms that span every combination of those k variables while keeping the remaining (n − k) variables constant. Non-power-of-two sizes cannot be represented by a single product term.',
  },
  {
    id: 3,
    question:
      'What is the difference between a Prime Implicant and an Essential Prime Implicant?',
    answer:
      'A Prime Implicant is a maximal valid power-of-two group that cannot be absorbed into any larger valid group. An Essential Prime Implicant is a Prime Implicant that covers at least one 1-minterm not covered by any other Prime Implicant, so it must appear in every minimal SOP solution.',
  },
  {
    id: 4,
    question: 'How do wrap-around adjacencies work on a 4-variable K-map?',
    answer:
      'Because column 00 and column 10 differ by only one bit (C), the left and right edges are adjacent. Likewise, row 00 and row 10 differ by only one bit (A), so the top and bottom edges—and all four corner cells m0, m2, m8, m10—form valid adjacent groups.',
  },
  {
    id: 5,
    question:
      'How many variables are eliminated when you form a pair, a quad, and an octet on a 4-variable K-map?',
    answer:
      'A pair (2^1 = 2 cells) eliminates 1 variable leaving 3 literals; a quad (2^2 = 4 cells) eliminates 2 variables leaving 2 literals; an octet (2^3 = 8 cells) eliminates 3 variables leaving a single literal.',
  },
  {
    id: 6,
    question: 'Is it allowed for two K-map groups to overlap and share some 1-cells?',
    answer:
      'Yes. By the Boolean idempotent law (X + X = X), covering a minterm more than once does not change the logic function and often allows forming a larger group with fewer literals—as long as no entire group is redundant.',
  },
  {
    id: 7,
    question:
      'What is the practical hardware advantage of minimizing a Boolean expression before wiring TTL logic gates?',
    answer:
      'Fewer product terms and fewer literals directly reduce the number of AND/OR/NOT gate inputs, IC packages, breadboard wiring complexity, power dissipation, and propagation delay.',
  },
  {
    id: 8,
    question:
      'Why must the minimized SOP expression always be verified against the full 2^n truth table?',
    answer:
      'Checking every input combination—both 1-minterms and 0-maxterms—guarantees that no 1-cell was missed and no 0-cell was accidentally included in a group, proving 100% logical equivalence.',
  },
];
