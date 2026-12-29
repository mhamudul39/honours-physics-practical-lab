import type { ExperimentLearningGuide } from '../guideShared';

const booleanMinimizationKmapGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'kmap-power',
      partKey: 'powerSwitch',
      banglaName: '+5.0 V Digital Trainer Supply',
      englishName: '+5.0 V Digital Trainer Supply',
      whatItDoes:
        'Provides regulated +5.0 V TTL logic power (VCC and GND) to the input toggle switches, logic gate ICs, and output LED indicators.',
      howToUse:
        'Keep the supply OFF while setting up or rewiring TTL ICs, then switch ON to evaluate the truth table and verify the minimized gate circuit.',
      commonMistakes:
        'Leaving the supply OFF when probing outputs or switching ICs while +5 V is still energized.',
      beforeStarting:
        'Confirm the power switch starts OFF and the trainer voltage reads +5.0 V when energized.',
    },
    {
      id: 'kmap-vars',
      partKey: 'varSelector',
      banglaName: 'Variable Input Switches (A, B, C, D)',
      englishName: 'Variable Input Switches (A, B, C, D)',
      whatItDoes:
        'Selects between 3-variable F(A, B, C) (8 combinations) and 4-variable F(A, B, C, D) (16 combinations) logic inputs.',
      howToUse:
        'Set the variable count first and toggle the binary input switches through every row from 000(0) to 111(1) during verification.',
      commonMistakes:
        'Mixing 3-variable and 4-variable truth-table rows in the same minimization dataset.',
      beforeStarting:
        'Confirm the MSB-to-LSB bit order (A is MSB, C or D is LSB) matches your truth table.',
    },
    {
      id: 'kmap-tt',
      partKey: 'truthTable',
      banglaName: 'Truth Table & Minterm Selector',
      englishName: 'Truth Table & Minterm Selector',
      whatItDoes:
        'Defines the target Boolean function F = Σm(i) by assigning logic HIGH (1) or LOW (0) to each binary input row.',
      howToUse:
        'Enter every row where the desired circuit output is 1 (minterms) and check the total canonical literal count before minimization.',
      commonMistakes:
        'Confusing minterm index m2 (010) and m3 (011) when transferring rows onto the Gray-code map.',
      beforeStarting:
        'Verify at least one minterm is set to 1 so the function is non-trivial.',
    },
    {
      id: 'kmap-grid',
      partKey: 'kmapBoard',
      banglaName: 'Gray-Code Karnaugh Map Grid',
      englishName: 'Gray-Code Karnaugh Map Grid',
      whatItDoes:
        'Arranges all 8 or 16 minterms in Gray-code order (00, 01, 11, 10) so adjacent 1-cells can be grouped in powers of two to eliminate variables.',
      howToUse:
        'Plot every 1-minterm into its cell, encircle maximal power-of-two rectangles (including edge and corner wrap-arounds), and read each prime implicant term.',
      commonMistakes:
        'Forgetting Gray-code column swap (11 before 10), forming 3-cell or 6-cell groups, or missing wrap-around pairs and quads.',
      beforeStarting:
        'Double-check the Gray-code headers on both axes before plotting any 1-cells.',
    },
    {
      id: 'kmap-verifier',
      partKey: 'gateVerifier',
      banglaName: 'Minimized SOP Gate Verifier',
      englishName: 'Minimized SOP Gate Verifier',
      whatItDoes:
        'Implements the minimized AND-OR (Sum-of-Products) expression and checks its output against all 2^n truth-table rows.',
      howToUse:
        'Compare the verified output column against the target truth table across every row and note the literal reduction percentage.',
      commonMistakes:
        'Omitting an inverted literal (complement) on an AND gate input, causing truth-table mismatches.',
      beforeStarting:
        'Verify that every prime implicant term is wired cleanly into the final OR stage.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect trainer board with power OFF',
      instruction:
        'Confirm the +5.0 V digital logic trainer power switch is OFF before selecting variable inputs or connecting TTL gates (7404, 7408, 7432).',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 2,
      title: 'Select 3-variable or 4-variable mode',
      instruction:
        'Choose whether the Boolean function uses 3 variables F(A, B, C) (8 truth-table rows) or 4 variables F(A, B, C, D) (16 truth-table rows).',
      simulationNote: 'Use the Variable Selector below to choose 3-Variable or 4-Variable mode.',
      highlightPartKey: 'varSelector',
    },
    {
      stepNumber: 3,
      title: 'Enter target truth table minterms',
      instruction:
        'Write down the complete binary truth table and mark every row whose output Y = 1 to obtain the canonical minterm sum F = Σm(...).',
      simulationNote: 'Click rows in the interactive Truth Table (or pick a lab preset) to toggle Y between 0 and 1.',
      highlightPartKey: 'truthTable',
    },
    {
      stepNumber: 4,
      title: 'Switch +5.0 V supply ON and plot the Gray-code K-map',
      instruction:
        'Energize the trainer supply and place each 1-minterm into its exact Gray-code K-map cell, noting that columns follow 00, 01, 11, 10 (m3 appears before m2).',
      simulationNote: 'Turn +5.0 V Power ON to illuminate the K-map grid and live readouts.',
      highlightPartKey: 'kmapBoard',
    },
    {
      stepNumber: 5,
      title: 'Form maximal power-of-two prime implicant groups',
      instruction:
        'Encircle the largest possible rectangular groups of 16, 8, 4, 2, or 1 adjacent 1-cells, checking left-right, top-bottom, and 4-corner wrap-around adjacencies.',
      highlightPartKey: 'kmapBoard',
    },
    {
      stepNumber: 6,
      title: 'Select essential prime implicants and write minimized SOP',
      instruction:
        'Lock in every Essential Prime Implicant first, cover any remaining 1-cells with the fewest additional prime implicants, and read each product term by keeping only unchanged variables.',
      highlightPartKey: 'gateVerifier',
    },
    {
      stepNumber: 7,
      title: 'Verify minimized SOP against all 2^n truth-table rows',
      instruction:
        'Evaluate the minimized SOP expression across all 8 or 16 input combinations on the logic trainer and confirm 100% row-by-row agreement (0.00% logical error).',
      simulationNote: 'Record each verified minimization into the observation table below.',
      highlightPartKey: 'gateVerifier',
    },
    {
      stepNumber: 8,
      title: 'Repeat for at least 3 distinct Boolean functions',
      instruction:
        'Test at least 3 distinct minterm sets to compare canonical versus minimized literal counts, review the highlighted K-map graph and percentage reduction, then switch +5.0 V power OFF.',
      simulationNote: 'Switch presets or toggle truth-table rows to record 3 or more distinct functions.',
      highlightPartKey: 'powerSwitch',
    },
  ],
};

export default booleanMinimizationKmapGuide;
