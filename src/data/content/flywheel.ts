import type { LabReportContent, VivaItem } from '../sharedTexts';

export const FLYWHEEL_TEXTS = {
  title: 'Flywheel',
  subtitle: 'Determine the moment of inertia I of a flywheel about its axis',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    wheel: 'Flywheel',
    axle: 'Axle',
    thread: 'Thread',
    weight: 'Weight',
    stopwatch: 'Stopwatch',
    chalkMark: 'Chalk Mark',
    revolutions: 'Revolutions',
    time: 'Time',
    startButton: 'Start',
    stopButton: 'Stop',
  },
} as const;

// === VIVA QUESTIONS (8 per experiment, clear honours practical English) ===

export const FLYWHEEL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What quantity is determined in the Flywheel experiment?',
    answer:
      'It determines the moment of inertia (I) of a heavy flywheel about its horizontal axis of rotation.',
  },
  {
    id: 2,
    question: 'What is the SI unit of moment of inertia I?',
    answer: 'The SI unit of moment of inertia is kg·m².',
  },
  {
    id: 3,
    question: 'Why is most of the mass of a flywheel concentrated at the rim?',
    answer:
      'Placing mass far from the rotation axis increases the radius of gyration k, giving a large moment of inertia I = Mk².',
  },
  {
    id: 4,
    question: 'Why is a chalk mark placed on the rim of the flywheel?',
    answer:
      'The chalk mark helps count exact full revolutions (n1 and n2) while the wheel is spinning.',
  },
  {
    id: 5,
    question: 'Why is there a small peg on the axle?',
    answer:
      'The thread loop hooks loosely onto the peg so the weight detaches automatically as soon as the thread unwinds.',
  },
  {
    id: 6,
    question: 'Why does the flywheel keep rotating after the weight detaches?',
    answer:
      'Because of rotational inertia, the wheel continues to spin until bearing friction brings it to rest.',
  },
  {
    id: 7,
    question: 'What do n1 and n2 represent in the flywheel formula?',
    answer:
      'n1 is the number of revolutions while the mass falls, and n2 is the number of revolutions after detachment until the wheel stops.',
  },
  {
    id: 8,
    question: 'How does increasing the hanging mass m affect the fall time t?',
    answer:
      'A larger mass produces greater torque and angular acceleration, so the fall time t for the same height h decreases.',
  },
];

export const FLYWHEEL_REPORT: LabReportContent = {
  objective:
    'To determine the moment of inertia I of a flywheel about its horizontal axis of rotation.',
  theory: [
    'A flywheel is a heavy uniform metal wheel mounted on a horizontal axle supported by low-friction bearings. A thread wound around the axle carries a hanging mass m at height h above the floor.',
    'When released from rest, the falling mass loses potential energy m·g·h which converts into translational kinetic energy (½mv²), rotational kinetic energy of the flywheel (½Iω²), and work done against bearing friction during n₁ revolutions. After the thread detaches, the wheel coasts for n₂ more revolutions until friction brings it to rest.',
  ],
  formula: 'I = m · r² · (g·t² / (2h) − 1) · [ n₂ / (n₁ + n₂) ]',
  apparatus: [
    'Flywheel mounted on a rigid wall bracket with horizontal axle (r = 1.5 cm) and peg',
    'Strong thin thread wound neatly on the axle',
    'Slotted hanging weights (0.5, 1.0, 1.5, 2.0, 2.5 kg)',
    'Chalk mark on the flywheel rim for counting revolutions',
    'Digital stopwatch',
    'Meter scale (h = 100 cm)',
  ],
  procedure: [
    'Wind the thread smoothly around the axle from the peg and measure the initial height h = 100 cm of the weight.',
    'Select a hanging mass m and note the chalk mark on the rim of the flywheel.',
    'Release the weight while starting the stopwatch simultaneously.',
    'Count the number of revolutions n₁ while the weight descends and note the fall time t when it detaches.',
    'Continue counting the remaining revolutions n₂ until the wheel comes completely to rest due to friction.',
    'Calculate I using the formula, repeat for different masses, plot I per reading, and determine average I and percentage error.',
  ],
  discussion: [
    'Small ±0.1–0.2 s stopwatch reaction error slightly shifts the calculated value of I on individual trials.',
    'Ensure the thread winds in a single layer without overlapping so the effective axle radius r stays constant.',
    'Bearing friction torque is assumed constant throughout both the accelerating fall and the decelerating coast phase.',
    'The calculated moment of inertia stays consistent around the true value I ≈ 0.045 kg·m² across all loads.',
  ],
  precautions: [
    'Wind the thread in a single even layer without overlapping so the effective axle radius r remains constant.',
    'Keep the thread loop loose on the peg so it detaches immediately when the mass reaches the bottom.',
    'Release the weight and start the stopwatch at the exact same instant.',
    'Stop the stopwatch as soon as the weight reaches the floor to measure fall time t accurately.',
    'Watch the chalk mark carefully to count both n₁ and n₂ accurately.',
    'Measure the axle diameter (2r) with slide calipers and the drop height h with a meter scale.',
  ],
};
