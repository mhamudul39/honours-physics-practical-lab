import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pob-ratio-arms',
      partKey: 'ratioArms',
      banglaName: 'Ratio Arms P & Q (10, 100, 1000 Ω)',
      englishName: 'Ratio Arms P & Q (10, 100, 1000 Ω)',
      whatItDoes:
        'Top row of calibrated resistance coils forming arms AB (P) and BC (Q) of the Wheatstone bridge, allowing precision ratio factors Q/P from 1:1 down to 1:100.',
      howToUse:
        'Pull out one plug completely from arm P (10, 100, or 1000 Ω) and one plug completely from arm Q (10, 100, or 1000 Ω) while keeping all other plugs seated tightly.',
      commonMistakes:
        'Leaving a plug half-pulled or leaving unused ratio plugs loose, which introduces extra unknown resistance into P or Q.',
      beforeStarting:
        'Twist all six ratio-arm plugs firmly clockwise into their brass sockets before pulling out the chosen P and Q plugs.',
    },
    {
      id: 'pob-rheostat-arm',
      partKey: 'rheostatArm',
      banglaName: 'Third Arm / Rheostat R (1–11,110 Ω)',
      englishName: 'Third Arm / Rheostat R (1–11,110 Ω)',
      whatItDoes:
        'Series rows of calibrated non-inductive resistance coils (1, 2, 2, 5, 10, …, 5000 Ω) forming arm AD (R); removing plugs inserts their exact sum R into the bridge.',
      howToUse:
        'Pull out plugs completely one by one to bracket the null point between two consecutive 1 Ω values, then check that all remaining plugs are twisted firmly tight.',
      commonMistakes:
        'Forgetting to add all removed plug values properly or leaving a removed plug resting across brass blocks.',
      beforeStarting:
        'Verify all plugs in the third arm fit cleanly and that the infinity plug (∞) is tightly inserted.',
    },
    {
      id: 'pob-unknown-coil',
      partKey: 'unknownCoil',
      banglaName: 'Unknown Resistance Coil (X)',
      englishName: 'Unknown Resistance Coil (X)',
      whatItDoes:
        'The unknown metallic resistance coil connected across external terminals C and D to complete the fourth arm of the Wheatstone bridge.',
      howToUse:
        'Connect the clean ends of the unknown coil tightly to binding posts C and D using short thick copper leads so lead resistance is negligible.',
      commonMistakes:
        'Using long thin or oxidized connecting wires that add stray resistance to the measured value of X.',
      beforeStarting:
        'Tighten the brass binding nuts at C and D firmly after checking that the coil leads are clean.',
    },
    {
      id: 'pob-galvanometer',
      partKey: 'galvanometer',
      banglaName: 'Centre-Zero Galvanometer (G)',
      englishName: 'Centre-Zero Galvanometer (G)',
      whatItDoes:
        'Sensitive null detector connected across bridge terminals B and D that deflects left or right whenever P/Q ≠ R/X and rests at 0.0 div at exact balance.',
      howToUse:
        'Observe the direction of deflection when tapping key K₂; opposite deflections for two nearby values of R confirm the exact balance resistance lies between them.',
      commonMistakes:
        'Forgetting to tap the key momentarily when far from balance, which sends a strong surge through the delicate coil.',
      beforeStarting:
        'Confirm the pointer rests cleanly at zero when both tapping keys are released.',
    },
    {
      id: 'pob-tapping-keys',
      partKey: 'tappingKeys',
      banglaName: 'Built-in Tapping Keys (K₁ Battery, K₂ Galvanometer)',
      englishName: 'Built-in Tapping Keys (K₁ Battery, K₂ Galvanometer)',
      whatItDoes:
        'Two spring-loaded brass tapping keys mounted on the front of the box: K₁ energizes the battery circuit and K₂ connects the galvanometer.',
      howToUse:
        'Always press Battery Key K₁ FIRST and Galvanometer Key K₂ SECOND to test balance, and release K₂ BEFORE K₁.',
      commonMistakes:
        'Pressing K₂ before K₁, which causes an inductive transient kick in the galvanometer needle even when the bridge is balanced.',
      beforeStarting:
        'Check that both spring keys snap back cleanly to the open position when released.',
    },
    {
      id: 'pob-dc-battery',
      partKey: 'dcBattery',
      banglaName: 'External DC Cell (2.0 V)',
      englishName: 'External DC Cell (2.0 V)',
      whatItDoes:
        'Provides a steady low-voltage DC current across terminals A and C via tapping key K₁ without overheating the precision resistance coils.',
      howToUse:
        'Connect the cell across the battery terminals (A and K₁) and keep K₁ open between readings so coil temperatures stay constant.',
      commonMistakes:
        'Using an excessively high voltage supply that heats the fine resistance coils inside the Post Office Box.',
      beforeStarting:
        'Check battery leads and ensure key K₁ is open before making final connections.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the Post Office Box and tighten all brass plugs',
      instruction:
        'Ensure every brass plug in arms P, Q, and R (including the infinity plug) is seated cleanly and twisted tightly clockwise so no loose plug adds contact resistance.',
      highlightPartKey: 'rheostatArm',
    },
    {
      stepNumber: 2,
      title: 'Connect the unknown coil X, galvanometer G, and DC cell',
      instruction:
        'Wire the unknown resistance coil X tightly across terminals C and D, the centre-zero galvanometer across terminals B and K₂, and the 2 V DC cell across terminals A and K₁.',
      highlightPartKey: 'unknownCoil',
    },
    {
      stepNumber: 3,
      title: 'Set the first equal ratio P = 10 Ω, Q = 10 Ω (1:1)',
      instruction:
        'Remove the 10 Ω plug completely from ratio arm P and the 10 Ω plug completely from ratio arm Q, placing removed plugs cleanly on a dry tray.',
      highlightPartKey: 'ratioArms',
    },
    {
      stepNumber: 4,
      title: 'Check opposite galvanometer deflections at R = 0 and R = ∞',
      instruction:
        'With all rheostat plugs in (R = 0), press K₁ first then K₂ briefly and note the deflection side. Pull out a very large plug (or infinity plug) and confirm the needle kicks to the opposite side, verifying all circuit connections.',
      highlightPartKey: 'tappingKeys',
    },
    {
      stepNumber: 5,
      title: 'Adjust rheostat arm R to find the null balance point',
      instruction:
        'Pull out brass plugs completely from the third arm R (starting from larger values and narrowing down to 1 Ω steps) while pressing K₁ first and K₂ second until the galvanometer shows zero deflection (0.0 div). Record P, Q, R and compute X = R · Q / P.',
      highlightPartKey: 'galvanometer',
    },
    {
      stepNumber: 6,
      title: 'Refine to 0.1 Ω resolution using P = 100 Ω, Q = 10 Ω (10:1)',
      instruction:
        'Re-insert the 10 Ω plug in P firmly, remove the 100 Ω plug in P completely (keeping Q = 10 Ω), re-balance the rheostat arm R around ten times your previous R value until G = 0.0 div, and record the second reading.',
      highlightPartKey: 'ratioArms',
    },
    {
      stepNumber: 7,
      title: 'Refine to 0.01 Ω resolution using P = 1000 Ω, Q = 10 Ω (100:1)',
      instruction:
        'Set P = 1000 Ω and Q = 10 Ω by removing plugs completely, adjust rheostat arm R to exact galvanometer null (0.0 div), and record at least three distinct ratio settings in total.',
      highlightPartKey: 'rheostatArm',
    },
    {
      stepNumber: 8,
      title: 'Plot X per ratio setting, compute mean X, and find % error',
      instruction:
        'Plot the measured X values for each ratio setting with the mean X line, compute the mean unknown resistance from all distinct ratio settings, and calculate the percentage error against the standard coil value.',
      highlightPartKey: 'unknownCoil',
    },
  ],
};

export default guide;
