import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'kp-rod',
      partKey: 'rod',
      banglaName: 'Metal Rod',
      englishName: 'Metal Rod',
      whatItDoes:
        'Main heavy metal bar of Kater’s pendulum that carries both knife-edges and the fixed and movable masses.',
      howToUse:
        'Hold the rod firmly with both hands when inverting it so it does not strike the wall or bend.',
      commonMistakes:
        'Pulling the rod to a large angle or pushing it sideways instead of releasing gently.',
      beforeStarting:
        'Check that the rod is straight and no screw or collar is loose.',
    },
    {
      id: 'kp-knife',
      partKey: 'knifeEdge',
      banglaName: 'Knife Edge',
      englishName: 'Knife Edge',
      whatItDoes:
        'Sharp triangular edge on which the pendulum swings on the wall bracket. The distance between the two knife-edges is L (100 cm).',
      howToUse:
        'Rest the knife-edge carefully on the flat support plane and release gently to verify smooth swinging.',
      commonMistakes:
        'Placing the knife-edge tilted or scraping it dull, which increases pivot friction.',
      beforeStarting:
        'Inspect both knife-edges to ensure they are sharp, clean, rust-free, and resting on a level bracket.',
    },
    {
      id: 'kp-mass',
      partKey: 'movableMass',
      banglaName: 'Movable Mass',
      englishName: 'Movable Mass',
      whatItDoes:
        'Sliding weight adjusted along the rod to bring the two periods T₁ and T₂ equal.',
      howToUse:
        'Loosen its side clamping screw, slide it to the desired mark x, and tighten the screw firmly.',
      commonMistakes:
        'Swinging the pendulum with a loose screw so the mass slips during oscillation.',
      beforeStarting:
        'Verify that the mass slides smoothly and its clamping screw tightens securely.',
    },
    {
      id: 'kp-fixed-mass',
      partKey: 'fixedMass',
      banglaName: 'Fixed Heavy Mass',
      englishName: 'Fixed Heavy Mass',
      whatItDoes:
        'Heavy disc fixed near one end so the centre of gravity is offset, giving distinct periods when inverted.',
      howToUse:
        'Do not loosen or move this mass. Keep its weight in mind and support it safely while flipping the rod.',
      commonMistakes:
        'Accidentally loosening the fixed mass and shifting its position.',
      beforeStarting:
        'Check that the fixed heavy mass is tightly locked on the rod.',
    },
    {
      id: 'kp-stopwatch',
      partKey: 'stopwatch',
      banglaName: 'Stopwatch',
      englishName: 'Stopwatch',
      whatItDoes:
        'Measures the total time for a fixed number of oscillations (such as 20 or 50) accurately.',
      howToUse:
        'Start the stopwatch as the pendulum passes the centre equilibrium mark and stop after completing the full count.',
      commonMistakes:
        'Timing only a single oscillation or starting before the pendulum settles.',
      beforeStarting:
        'Reset the stopwatch to 0.00 s and confirm the start/stop button responds cleanly.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level the wall bracket and inspect knife-edges',
      instruction:
        'Use a spirit level to make the wall support plane strictly horizontal. Clean the rod and verify both knife-edges are sharp, rust-free, and parallel.',
      highlightPartKey: 'rod',
    },
    {
      stepNumber: 2,
      title: 'Verify distance L and fixed mass',
      instruction:
        'Measure the distance L (100 cm) between the two sharp knife-edges with a metre scale and note it down. Confirm the fixed heavy mass is firmly tightened.',
      highlightPartKey: 'fixedMass',
    },
    {
      stepNumber: 3,
      title: 'Position the movable mass',
      instruction:
        'Loosen the clamping screw on the movable mass, place it at a known mark near one end (e.g., 10–15 cm), tighten firmly, and record x.',
      simulationNote: 'Use the x slider below to change the movable mass position.',
      highlightPartKey: 'movableMass',
    },
    {
      stepNumber: 4,
      title: 'Measure T₁ on Knife-Edge 1',
      instruction:
        'Hang the pendulum on Knife-Edge 1. Release it gently at a small angle (< 5°). Once steady, time 20 or 50 complete oscillations (t₁) as it crosses the centre mark and compute T₁ = t₁ / N.',
      simulationNote: 'Select Knife-Edge 1 in the simulation and time the oscillations for T₁.',
      highlightPartKey: 'knifeEdge',
    },
    {
      stepNumber: 5,
      title: 'Invert and measure T₂ on Knife-Edge 2',
      instruction:
        'Carefully invert the pendulum with both hands and hang it on Knife-Edge 2. Swing at a small angle, time the same number of oscillations (t₂) without parallax, and compute T₂.',
      simulationNote: 'Flip to Knife-Edge 2 in the simulation to measure T₂.',
      highlightPartKey: 'knifeEdge',
    },
    {
      stepNumber: 6,
      title: 'Take readings at multiple positions',
      instruction:
        'Shift the movable mass in steps of 5–10 cm and record at least 6–8 sets of (x, T₁, T₂). Repeat each timing twice and take the mean.',
      simulationNote: 'Add a reading to the table below at each different value of x.',
      highlightPartKey: 'movableMass',
    },
    {
      stepNumber: 7,
      title: 'Plot T₁ and T₂ versus x',
      instruction:
        'Plot movable mass position x on the x-axis and periods T₁ and T₂ on the y-axis. Draw two smooth curves and read the common period T = T₁ = T₂ at their intersection.',
      simulationNote: 'Inspect the intersection point of the two curves on the graph below.',
      highlightPartKey: 'rod',
    },
    {
      stepNumber: 8,
      title: 'Calculate g from the formula',
      instruction:
        'Substitute the intersection period T and distance L (in metres) into g = 4π²L / T². Check that all quantities are in SI units.',
      simulationNote: 'Review the step-by-step calculation below using your recorded readings.',
      highlightPartKey: 'stopwatch',
    },
    {
      stepNumber: 9,
      title: 'Evaluate error and follow precautions',
      instruction:
        'Compare your g with the standard value 9.81 m/s² to find percentage error. Keep fans off, avoid large swing angles, and protect the knife-edges from shock.',
      simulationNote: 'Check the Result and Precautions sections below.',
      highlightPartKey: 'rod',
    },
  ],
};

export default guide;
