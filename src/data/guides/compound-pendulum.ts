import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cp-bar',
      partKey: 'bar',
      banglaName: 'Bar with Holes',
      englishName: 'Bar with Holes',
      whatItDoes:
        'Uniform 100 cm metal bar drilled with evenly spaced holes along its length so period T can be measured at different distances from the CG.',
      howToUse:
        'Support the bar with both hands when shifting holes and make sure the knife-edge seats squarely in the hole.',
      commonMistakes:
        'Taking readings on only one side of the CG or pushing the bar sideways when releasing.',
      beforeStarting:
        'Check that the bar is straight and mark its centre of gravity (CG) clearly with chalk or pencil.',
    },
    {
      id: 'cp-knife-edge',
      partKey: 'knifeEdge',
      banglaName: 'Knife Edge',
      englishName: 'Knife Edge',
      whatItDoes:
        'Sharp triangular pivot pin inserted through a hole and rested on the wall bracket for low-friction oscillation.',
      howToUse:
        'Insert the knife-edge straight through the selected hole and seat it gently on the flat support plane.',
      commonMistakes:
        'Inserting the knife-edge crooked or loose, causing friction and sideways wobble.',
      beforeStarting:
        'Confirm the knife-edge is sharp, clean, and free of rust.',
    },
    {
      id: 'cp-bracket',
      partKey: 'wallBracket',
      banglaName: 'Wall Bracket',
      englishName: 'Wall Bracket',
      whatItDoes:
        'Rigid support fixed to the wall that holds the knife-edge so the bar can swing freely.',
      howToUse:
        'Seat the knife-edge at the centre of the support groove and verify the bar clears the wall while swinging.',
      commonMistakes:
        'Starting without checking whether the bracket is level or tightly fixed.',
      beforeStarting:
        'Use a spirit level to verify the top face is horizontal and all mounting screws are tight.',
    },
    {
      id: 'cp-stopwatch',
      partKey: 'stopwatch',
      banglaName: 'Stopwatch',
      englishName: 'Stopwatch',
      whatItDoes:
        'Accurately times a set of complete oscillations (such as 20) to determine the period T.',
      howToUse:
        'Start the stopwatch as the bar crosses the centre mark in one direction and stop after 20 full swings.',
      commonMistakes:
        'Counting 1 at release instead of 0, or timing only 1–2 oscillations.',
      beforeStarting:
        'Reset the stopwatch to 0.00 s and note its least count (0.01 s or 0.1 s).',
    },
    {
      id: 'cp-scale',
      partKey: 'meterScale',
      banglaName: 'Metre Scale',
      englishName: 'Metre Scale',
      whatItDoes:
        'Measures the distance l (in cm) from the centre of gravity (CG) to each suspension hole.',
      howToUse:
        'Lay the bar flat, align 0 cm with the CG mark, and read each hole edge directly from above.',
      commonMistakes:
        'Measuring l from the end of the bar instead of the CG, or reading at an angle (parallax).',
      beforeStarting:
        'Check that scale markings are clear (if the zero end is worn, start at 1 cm and subtract 1 cm).',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Locate the Centre of Gravity (CG)',
      instruction:
        'Balance the metal bar horizontally on a sharp edge or pencil. The balance point is the CG (at 50 cm for a uniform 100 cm bar). Mark it clearly.',
      highlightPartKey: 'bar',
    },
    {
      stepNumber: 2,
      title: 'Level the bracket and mount the knife-edge',
      instruction:
        'Verify the wall bracket is horizontal with a spirit level. Insert the knife-edge into the first hole on one side of the CG and hang the bar carefully.',
      simulationNote: 'Choose Above CG or Below CG and position the knife-edge.',
      highlightPartKey: 'wallBracket',
    },
    {
      stepNumber: 3,
      title: 'Measure distance l from the CG',
      instruction:
        'Measure the distance l (cm) from the CG mark to the inner edge of the selected hole where the knife-edge rests, avoiding parallax error.',
      simulationNote: 'Adjust l between 10 cm and 45 cm to inspect different suspension holes.',
      highlightPartKey: 'meterScale',
    },
    {
      stepNumber: 4,
      title: 'Release at a small angle (< 5°)',
      instruction:
        'Turn off room fans. Displace the lower end slightly (< 5°) and release gently without any sideways push so it swings in a single vertical plane. Let 2–3 swings settle.',
      highlightPartKey: 'knifeEdge',
    },
    {
      stepNumber: 5,
      title: 'Time 20 complete oscillations',
      instruction:
        'Watch a fixed vertical reference line behind the bar. Count "zero" and start the stopwatch as it passes the centre; stop at 20 complete oscillations to get t₂₀ and T = t₂₀ / 20.',
      simulationNote: 'Run the stopwatch for 20 oscillations and add the reading to the table.',
      highlightPartKey: 'stopwatch',
    },
    {
      stepNumber: 6,
      title: 'Repeat on both sides of the CG',
      instruction:
        'Measure T for holes above the CG (e.g., ℓ = 15, 20, 25, 30, 35, 40 cm). Then invert the bar and repeat for holes below the CG.',
      simulationNote: 'Record readings from both Above CG and Below CG across ℓ = 15 to 40 cm.',
      highlightPartKey: 'bar',
    },
    {
      stepNumber: 7,
      title: 'Plot the T versus ℓ graph',
      instruction:
        'Plot distance ℓ from CG on the x-axis (+ℓ on one side, −ℓ on the other) and period T (s) on the y-axis. Draw two symmetric U-shaped curves and identify the minimum T_min.',
      simulationNote: 'Inspect your plotted points and minimum period on the T vs ℓ graph below.',
      highlightPartKey: 'meterScale',
    },
    {
      stepNumber: 8,
      title: 'Find L and k from conjugate points',
      instruction:
        'Draw a horizontal line slightly above T_min cutting each U-curve at two points (ℓ₁ and ℓ₂). For that same period T, compute equivalent length L = ℓ₁ + ℓ₂ and radius of gyration k = √(ℓ₁ × ℓ₂).',
      simulationNote: 'Use the conjugate line slider on the graph to read ℓ₁, ℓ₂, L, and k.',
      highlightPartKey: 'bar',
    },
    {
      stepNumber: 9,
      title: 'Calculate g, percentage error, and result',
      instruction:
        'Convert L to metres (L/100) and compute g = 4π²L / T². Compare g with 9.81 m/s² and k with L_bar/√12 ≈ 28.9 cm to calculate percentage error.',
      simulationNote: 'Verify your calculations in the Calculation and Result sections below.',
      highlightPartKey: 'stopwatch',
    },
  ],
};

export default guide;
