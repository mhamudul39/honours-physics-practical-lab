import type { LabReportContent, VivaItem } from '../sharedTexts';

export const KATERS_TEXTS = {
  title: "Kater's Pendulum",
  subtitle: 'Determine the acceleration due to gravity g using a reversible pendulum',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    knifeEdge: 'Knife Edge',
    movableMass: 'Adjustable Mass',
    rod: 'Pendulum Bar',
    stopwatch: 'Stopwatch',
  },
} as const;

export const KATERS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What type of pendulum is Kater's Pendulum?",
    answer:
      "Kater's pendulum is a reversible compound (physical) pendulum fitted with two fixed knife edges.",
  },
  {
    id: 2,
    question: "What physical quantity is measured with Kater's Pendulum?",
    answer:
      'It measures the local acceleration due to gravity (g) with high precision.',
  },
  {
    id: 3,
    question: 'What is the equivalent simple pendulum length L?',
    answer:
      'When the periods about both knife edges are equal (T1 = T2) with unequal distances from the center of gravity, the distance L between the two knife edges equals the equivalent simple pendulum length.',
  },
  {
    id: 4,
    question: 'Why must T1 and T2 be made equal in this experiment?',
    answer:
      'When T1 = T2, we do not need to locate the exact center of gravity and can directly apply g = 4π²L / T².',
  },
  {
    id: 5,
    question: 'Why is the angular amplitude kept small?',
    answer:
      'For small angles (< 5°), sin θ ≈ θ, so the oscillation closely obeys simple harmonic motion (SHM).',
  },
  {
    id: 6,
    question: 'Why do we time 20 or 50 oscillations instead of a single oscillation?',
    answer:
      'Timing many oscillations reduces human stopwatch reaction-time error proportionally on the single period T.',
  },
  {
    id: 7,
    question: 'What is the purpose of the adjustable sliding mass?',
    answer:
      'Moving the adjustable mass changes the center of mass and moments of inertia so we can tune T1 and T2 to be equal.',
  },
  {
    id: 8,
    question: 'If the knife edges are L = 100 cm apart, what should the matched period T be?',
    answer:
      'From T = 2π√(L/g) with L = 1.00 m and g = 9.81 m/s², the period is approximately T ≈ 2.01 s.',
  },
];

export const KATERS_REPORT: LabReportContent = {
  objective:
    "To determine the acceleration due to gravity g using Kater's reversible pendulum.",
  theory: [
    "Kater's Pendulum is a reversible compound pendulum consisting of a rigid metal bar fitted with two sharp knife edges facing each other and adjustable masses. Because it behaves as a reversible pendulum, when the time period T1 about knife edge 1 equals the time period T2 about knife edge 2 (with unequal distances from the center of mass), the separation L between the two knife edges equals the length of the equivalent simple pendulum.",
    'Using the equivalence relation T1 = T2 = T, the acceleration due to gravity g is determined without having to locate the exact center of gravity of the bar.',
  ],
  formula: 'T₁ = T₂ = T   ⇒   g = 4π²L / T²',
  apparatus: [
    "Kater's reversible compound pendulum bar with two knife edges (L = 100 cm)",
    'Fixed heavy mass and adjustable sliding mass',
    'Rigid wall support / bracket',
    'Digital stopwatch',
    'Meter scale',
  ],
  procedure: [
    'Suspend the pendulum rigidly from Knife Edge 1 and note the initial position of the adjustable mass.',
    'Oscillate the pendulum through a small angle and measure the time period T1 using the stopwatch.',
    'Flip the pendulum onto Knife Edge 2 and measure the corresponding time period T2.',
    'Shift the adjustable mass step by step and repeat measurements of T1 and T2.',
    'Plot T1 and T2 against the adjustable mass position to locate the intersection point where T1 = T2.',
    'Compute g = 4π²L / T² for each recorded reading near balance and find the mean value and percentage error.',
  ],
  discussion: [
    'Keep the angular amplitude below 5° so the motion closely approximates simple harmonic motion.',
    'Timing multiple oscillations significantly reduces human reaction-time error (±0.01–0.02 s).',
    'Knife edges must be sharp, horizontal, and clean to minimize frictional damping and slip.',
    'Both T1 and T2 curves intersect cleanly at the true equivalent period T ≈ 2.01 s for L = 100 cm.',
  ],
  precautions: [
    'Keep the oscillation amplitude small (below 5°) so the motion remains simple harmonic.',
    'Ensure both knife edges are sharp, clean, and seated horizontally on the support.',
    'Switch off ceiling fans and avoid air drafts during timing.',
    'Time at least 20 to 50 complete oscillations to minimize stopwatch reaction error.',
    'Measure the separation L between the two knife edges carefully with a meter scale.',
    'Tighten the adjustable mass firmly after each move so it does not slip while swinging.',
  ],
};
