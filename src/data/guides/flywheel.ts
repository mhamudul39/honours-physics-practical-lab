import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fw-wheel',
      partKey: 'wheel',
      banglaName: 'Flywheel Disc',
      englishName: 'Flywheel Disc',
      whatItDoes:
        'Heavy metal wheel whose moment of inertia (I) is measured. Its mass is concentrated near the rim to store rotational energy.',
      howToUse:
        'Give it a gentle test spin before starting to ensure smooth bearings. Never stop the spinning wheel with your hand.',
      commonMistakes:
        'Pushing the wheel at release or touching the rim while it is rotating.',
      beforeStarting:
        'Ensure the wall bracket is firm and the wheel rotates cleanly without wobbling.',
    },
    {
      id: 'fw-axle',
      partKey: 'axle',
      banglaName: 'Horizontal Axle & Peg',
      englishName: 'Horizontal Axle & Peg',
      whatItDoes:
        'Horizontal shaft (radius r = 1.5 cm) carrying the wheel, with a small peg to hold the string loop.',
      howToUse:
        'Slip the string loop loosely onto the peg so it detaches cleanly the moment the weight reaches the floor.',
      commonMistakes:
        'Tying the string tightly to the peg so it does not release at the bottom.',
      beforeStarting:
        'Confirm axle radius r and check that the bearings have low, steady friction.',
    },
    {
      id: 'fw-thread',
      partKey: 'thread',
      banglaName: 'Thread',
      englishName: 'Thread',
      whatItDoes:
        'Wound around the axle to suspend the falling weight and apply torque to the flywheel.',
      howToUse:
        'Wind the string evenly in a single layer side by side without overlapping coils.',
      commonMistakes:
        'Piling turns on top of one another, which alters the effective axle radius r.',
      beforeStarting:
        'Check that the string is strong, unfrayed, and free of knots.',
    },
    {
      id: 'fw-weight',
      partKey: 'weight',
      banglaName: 'Hanging Weight',
      englishName: 'Hanging Weight',
      whatItDoes:
        'Falling mass (m) whose gravitational potential energy converts into kinetic energy of the flywheel and axle friction.',
      howToUse:
        'Choose a known mass m and release it from rest at height h = 100 cm without pushing.',
      commonMistakes:
        'Giving the weight an initial downward push or recording the wrong mass.',
      beforeStarting:
        'Clear the floor beneath the weight and confirm the fall height h = 100 cm.',
    },
    {
      id: 'fw-chalk',
      partKey: 'chalkMark',
      banglaName: 'Chalk Mark on Rim',
      englishName: 'Chalk Mark on Rim',
      whatItDoes:
        'Visible white mark on the wheel rim used to count complete revolutions (n₁ and n₂) accurately.',
      howToUse:
        'Count one complete revolution each time the chalk mark passes a fixed reference point.',
      commonMistakes:
        'Guessing revolution counts without watching the reference line.',
      beforeStarting:
        'Make sure the chalk mark is clearly visible from your standing position.',
    },
    {
      id: 'fw-stopwatch',
      partKey: 'stopwatch',
      banglaName: 'Stopwatch',
      englishName: 'Stopwatch',
      whatItDoes:
        'Measures the fall time (t) from release until the hanging weight hits the floor.',
      howToUse:
        'In this lab, clicking Start begins the timer and automatically locks the fall time t the instant the weight hits the floor.',
      commonMistakes:
        'Keeping the stopwatch running until the flywheel stops (t is only the fall time).',
      beforeStarting:
        'Check that the stopwatch is reset to 0.00 s and READY before releasing.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the flywheel and wall bracket',
      instruction:
        'Check that the flywheel is mounted rigidly on the wall bracket. Spin it gently by hand to verify smooth motion without unusual bearing friction.',
      highlightPartKey: 'wheel',
    },
    {
      stepNumber: 2,
      title: 'Measure axle radius r and fall height h',
      instruction:
        'Use Vernier calipers at three points along the horizontal axle to find mean radius r (in metres). Measure the fall height h (e.g., 1.00 m) from the bottom of the weight to the floor.',
      highlightPartKey: 'axle',
    },
    {
      stepNumber: 3,
      title: 'Mark the flywheel rim',
      instruction:
        'Put a clear white chalk mark on the outer rim and note a fixed reference mark opposite it so you can count full turns accurately.',
      highlightPartKey: 'chalkMark',
    },
    {
      stepNumber: 4,
      title: 'Set string length and attach loop to peg',
      instruction:
        'Use a strong thin string slightly longer than h. Make a small loose loop at one end and slip it onto the axle peg so it slips off freely at the bottom.',
      highlightPartKey: 'thread',
    },
    {
      stepNumber: 5,
      title: 'Wind string in a single layer and hang mass',
      instruction:
        'Wind the string evenly in one layer on the axle without overlapping. Hang a known mass m (e.g., 0.5 kg or 1.0 kg) at height h and note the exact number of wound turns n₁.',
      simulationNote: 'Choose a preset or custom mass m below.',
      highlightPartKey: 'weight',
    },
    {
      stepNumber: 6,
      title: 'Release weight and measure fall time t',
      instruction:
        'Hold the wheel still, release the mass smoothly without pushing, and start the stopwatch at the exact instant. Stop the timer as soon as the weight hits the floor and record t and n₁.',
      simulationNote: 'Run the simulation and observe fall time t and n₁.',
      highlightPartKey: 'stopwatch',
    },
    {
      stepNumber: 7,
      title: 'Count free revolutions n₂',
      instruction:
        'After the string detaches, the wheel coasts freely. Count the exact number of revolutions n₂ (including fractions) from detachment until the flywheel comes to a full stop.',
      highlightPartKey: 'chalkMark',
    },
    {
      stepNumber: 8,
      title: 'Repeat for multiple masses',
      instruction:
        'Repeat at least twice per mass and take 5–6 sets of (m, t, n₁, n₂) across different masses (such as 0.5, 1.0, 1.5, 2.0, 2.5 kg).',
      simulationNote: 'Add each completed run to the data table below.',
      highlightPartKey: 'weight',
    },
    {
      stepNumber: 9,
      title: 'Calculate Moment of Inertia I',
      instruction:
        'For each run, compute I = m·r² · [g·t²/(2h) − 1] · [n₂/(n₁ + n₂)] in kg·m², then take the mean of all trials.',
      simulationNote: 'Inspect the step-by-step calculation below.',
      highlightPartKey: 'axle',
    },
    {
      stepNumber: 10,
      title: 'Check error and safety precautions',
      instruction:
        'Compare your mean I with the standard value (0.045 kg·m²) to find percentage error. Never touch the spinning wheel, keep feet clear of the weight, and never tie the string tightly to the peg.',
      simulationNote: 'Review the Graph, Result, and Precautions below.',
      highlightPartKey: 'wheel',
    },
  ],
};

export default guide;
