import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'kl-battery-1',
      partKey: 'batteryE1',
      banglaName: 'Primary DC Battery Supply (E₁)',
      englishName: 'Primary DC Battery Supply (E₁)',
      whatItDoes:
        'Supplies the main DC electromotive force E₁ (8 V, 10 V, or 12 V) in the left branch of Loop 1, driving branch current I₁ into Junction B.',
      howToUse:
        'Connect its positive (+) terminal upward toward Ammeter A₁ and Resistor R₁, and its negative (−) terminal to the common bottom rail at Junction E.',
      commonMistakes:
        'Reversing the polarity of E₁, which reverses deflection on Ammeter A₁ and changes the assumed loop equation sign.',
      beforeStarting:
        'Confirm E₁ is steady with a voltmeter and keep the main switch open while wiring the network.',
    },
    {
      id: 'kl-battery-2',
      partKey: 'batteryE2',
      banglaName: 'Secondary DC Battery Supply (E₂)',
      englishName: 'Secondary DC Battery Supply (E₂)',
      whatItDoes:
        'Provides the second DC electromotive force E₂ (1.5 V, 2.0 V, or 3.0 V) in the right branch of Loop 2 so both loops share the center resistor R₂.',
      howToUse:
        'Wire its positive (+) terminal toward Resistor R₃ and its negative (−) terminal to the bottom return node E, keeping E₂ < E₁.',
      commonMistakes:
        'Forgetting to include E₂ in the algebraic voltage sum of Loop 2 (+V₂ − V₃ − E₂ = 0) or accidentally shorting the cell terminals.',
      beforeStarting:
        'Check the EMF of E₂ before connecting it into Loop 2 and verify clean terminal contacts.',
    },
    {
      id: 'kl-resistors',
      partKey: 'resistorNetwork',
      banglaName: 'Three Selectable Resistors (R₁, R₂, R₃)',
      englishName: 'Three Selectable Resistors (R₁, R₂, R₃)',
      whatItDoes:
        'Three ohmic wire-wound resistors forming the left (R₁), shared center (R₂), and right (R₃) branches across which voltage drops V₁, V₂, and V₃ develop.',
      howToUse:
        'Insert tight brass plugs or clamp selected resistors firmly into the three branch positions, noting the exact values of R₁, R₂, and R₃ for each trial.',
      commonMistakes:
        'Loose plug contacts that add stray contact resistance and make the measured branch voltages deviate from I·R.',
      beforeStarting:
        'Check each resistor rating so current stays safe and wire temperature remains constant.',
    },
    {
      id: 'kl-ammeters',
      partKey: 'branchAmmeters',
      banglaName: 'Three Series DC Ammeters (A₁, A₂, A₃)',
      englishName: 'Three Series DC Ammeters (A₁, A₂, A₃)',
      whatItDoes:
        'Low-resistance DC ammeters placed in series in each of the three branches meeting at Junction B to measure I₁ (entering), I₂ (down center), and I₃ (right branch) simultaneously.',
      howToUse:
        'Connect every ammeter in series with its positive (+) terminal facing the direction of current entry, and read all three dials squarely at eye level.',
      commonMistakes:
        'Wiring an ammeter in parallel across a resistor or misreading which branch current enters versus leaves Junction B.',
      beforeStarting:
        'Check zero error on all three ammeters while the circuit key is open.',
    },
    {
      id: 'kl-voltmeter',
      partKey: 'branchVoltmeter',
      banglaName: 'High-Resistance DC Voltmeter (V₁, V₂, V₃)',
      englishName: 'High-Resistance DC Voltmeter (V₁, V₂, V₃)',
      whatItDoes:
        'Measures the potential difference across each individual resistor (V₁ across R₁, V₂ across R₂, and V₃ across R₃) to test Kirchhoff’s Voltage Law around Loop 1 and Loop 2.',
      howToUse:
        'Touch the voltmeter leads in parallel across each resistor in turn—positive (+) probe on the higher-potential side where current enters—and record V₁, V₂, and V₃.',
      commonMistakes:
        'Measuring across a resistor and ammeter together or reversing the voltmeter probes and recording the wrong sign in the loop sum.',
      beforeStarting:
        'Verify the voltmeter rests at 0.00 V when disconnected and has a range comfortably above E₁.',
    },
    {
      id: 'kl-key',
      partKey: 'circuitKey',
      banglaName: 'Main Circuit Plug Key & Junction Nodes (B, E)',
      englishName: 'Main Circuit Plug Key & Junction Nodes (B, E)',
      whatItDoes:
        'Connects or breaks the DC supply cleanly while the upper node B and lower node E form the junctions where the three branches meet.',
      howToUse:
        'Keep the key open whenever swapping resistor values or batteries, then close it firmly to record steady currents and voltages.',
      commonMistakes:
        'Changing resistor connections while the key is closed or leaving the circuit energized unnecessarily so the resistors warm up.',
      beforeStarting:
        'Ensure all junction binding screws at nodes B and E are clean and firmly tightened.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect all meters and check zero readings',
      instruction:
        'With power disconnected, check the zero marks and least counts of the three DC ammeters (A₁, A₂, A₃) and the DC voltmeter so no zero error biases your readings.',
      highlightPartKey: 'branchAmmeters',
    },
    {
      stepNumber: 2,
      title: 'Assemble Loop 1 with E₁, A₁, R₁, A₂, and R₂',
      instruction:
        'With the plug key open, wire Battery E₁ (+ upward), Ammeter A₁, and Resistor R₁ from bottom Node E to upper Junction B, then connect Ammeter A₂ and shared Resistor R₂ from Junction B down to Node E.',
      highlightPartKey: 'batteryE1',
    },
    {
      stepNumber: 3,
      title: 'Complete Loop 2 with A₃, R₃, and E₂',
      instruction:
        'From Junction B, wire Ammeter A₃, Resistor R₃, and Battery E₂ (+ upward toward R₃) down to Node E so both loops share the center branch (R₂) cleanly.',
      highlightPartKey: 'batteryE2',
    },
    {
      stepNumber: 4,
      title: 'Select initial battery voltages and resistor values',
      instruction:
        'Choose clear initial values for E₁, E₂, R₁, R₂, and R₃ (keeping E₁ noticeably larger than E₂), tighten every binding post, and note the exact circuit parameters.',
      highlightPartKey: 'resistorNetwork',
    },
    {
      stepNumber: 5,
      title: 'Close the main switch and measure I₁, I₂, and I₃',
      instruction:
        'Insert the plug key firmly and verify all three ammeters deflect forward. Read branch currents I₁, I₂, and I₃ at eye level and record them in the observation table.',
      highlightPartKey: 'circuitKey',
    },
    {
      stepNumber: 6,
      title: 'Measure potential drops V₁, V₂, and V₃ across the resistors',
      instruction:
        'Connect the DC voltmeter in parallel across R₁, then R₂, and then R₃ to measure V₁, V₂, and V₃, and record each value alongside the branch currents.',
      highlightPartKey: 'branchVoltmeter',
    },
    {
      stepNumber: 7,
      title: 'Repeat for at least 3 to 5 distinct circuit settings',
      instruction:
        'Open the plug key briefly, change one or more resistor values (R₁, R₂, R₃) or battery voltages (E₁, E₂), close the key, and record at least 3 distinct sets of (I₁, I₂, I₃) and (V₁, V₂, V₃).',
      highlightPartKey: 'resistorNetwork',
    },
    {
      stepNumber: 8,
      title: 'Verify KCL, KVL, and plot I₁ versus I₂ + I₃',
      instruction:
        'For each setting, compare I₁ against I₂ + I₃ at Junction B, check that +E₁ − V₁ − V₂ ≈ 0 in Loop 1 and +V₂ − V₃ − E₂ ≈ 0 in Loop 2, plot I₁ against I₂ + I₃ on the y = x line, and compute percentage differences.',
      highlightPartKey: 'branchAmmeters',
    },
  ],
};

export default guide;
