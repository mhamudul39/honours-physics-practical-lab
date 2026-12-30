import type { LabReportContent, VivaItem } from '../sharedTexts';

export const COMPOUND_TEXTS = {
  title: 'Compound Pendulum: g and Radius of Gyration',
  subtitle: 'Determine acceleration due to gravity g and radius of gyration k of a bar',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    bar: 'Drilled Metal Bar (100 cm)',
    knifeEdge: 'Knife Edge',
    wallBracket: 'Wall Bracket',
    stopwatch: 'Stopwatch',
    meterScale: 'Meter Scale',
  },
} as const;

export const COMPOUND_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between a compound pendulum and a simple pendulum?',
    answer:
      'A simple pendulum is an ideal point mass on a massless string, whereas a compound pendulum is a real rigid body oscillating under gravity about a horizontal axis away from its center of gravity.',
  },
  {
    id: 2,
    question: 'What is the radius of gyration (k)?',
    answer:
      'It is the distance k from the center-of-gravity axis where the entire mass M could be concentrated to give the same moment of inertia I = M·k². For a uniform 100 cm bar, k = L/√12 ≈ 28.9 cm.',
  },
  {
    id: 3,
    question: 'Why is the time period T minimum when ℓ = k?',
    answer:
      'From T = 2π√[(k²/ℓ + ℓ)/g], setting d(k²/ℓ + ℓ)/dℓ = 0 gives ℓ = k. At ℓ = k, equivalent length L_min = 2k is minimum, giving minimum period T_min ≈ 1.52 s.',
  },
  {
    id: 4,
    question: 'What are conjugate points?',
    answer:
      'Two distances ℓ₁ and ℓ₂ (ℓ₁ < k < ℓ₂) on the same side of the CG that give the exact same time period T are conjugate points. They satisfy ℓ₁ + ℓ₂ = L and ℓ₁ · ℓ₂ = k².',
  },
  {
    id: 5,
    question: 'What is the center of oscillation?',
    answer:
      'It is the point on the opposite side of the CG at distance L = ℓ + k²/ℓ from the point of suspension. Suspension and oscillation centers are interchangeable with equal periods.',
  },
  {
    id: 6,
    question: 'How does a large amplitude affect the time period?',
    answer:
      'The formula T = 2π√[(k² + ℓ²)/(g·ℓ)] assumes small angles (θ < 5°, sin θ ≈ θ). At larger angles, sin θ < θ and the actual period becomes slightly longer.',
  },
  {
    id: 7,
    question: 'Why do we time 20 oscillations instead of just 1?',
    answer:
      'Dividing the total time of 20 oscillations by 20 reduces stopwatch reaction-time error (±0.1 s) by a factor of 20.',
  },
  {
    id: 8,
    question: 'What are the SI units of g and radius of gyration k?',
    answer:
      'In SI units, g is in m/s² and k is in meters (m), although k is often plotted in cm on lab graphs.',
  },
];

export const COMPOUND_REPORT: LabReportContent = {
  objective:
    'To determine the acceleration due to gravity g and radius of gyration k of a bar using a compound pendulum.',
  theory: [
    'A compound (physical) pendulum is a rigid uniform metal bar of length 100 cm free to oscillate in a vertical plane about a horizontal knife-edge axis passing through any hole at distance ℓ from its centre of gravity (CG).',
    'For small angular amplitude (< 5°), its time period is T = 2π√((k² + ℓ²) / (g·ℓ)), where k = L_bar / √12 ≈ 28.9 cm is the radius of gyration about the CG. Comparing with a simple pendulum of equivalent length L = (k² + ℓ²)/ℓ, a horizontal line at period T on the T vs ℓ curve cuts the curve at conjugate distances ℓ₁ and ℓ₂ satisfying L = ℓ₁ + ℓ₂ and k = √(ℓ₁·ℓ₂). Hence g = 4π²L / T².',
  ],
  formula: 'T = 2π√((k² + ℓ²) / (g·ℓ))  |  L = ℓ₁ + ℓ₂  |  g = 4π²L / T²  |  k = √(ℓ₁ · ℓ₂)',
  apparatus: [
    'Uniform metal bar (length 100 cm) with symmetrically drilled holes',
    'Sharp steel knife-edge pivot',
    'Rigid wall bracket with levelled horizontal support surface',
    'Digital stopwatch (0.01 s resolution)',
    'Metre scale and spirit level',
  ],
  procedure: [
    'Balance the uniform 100 cm metal bar on a sharp edge to locate and mark its centre of gravity (CG at 50 cm).',
    'Ensure the wall bracket is horizontal and suspend the bar from a hole at distance ℓ from the CG using the knife edge.',
    'Displace the bar gently through a small angle (< 5°) in a single vertical plane without twisting.',
    'Using the stopwatch, measure the time t₂₀ for 20 complete oscillations as the bar crosses the mean position, and compute T = t₂₀ / 20.',
    'Repeat measurements at the fixed drilled holes 5 cm apart: ℓ = 15, 20, 25, 30, 35, and 40 cm on both sides of the CG (above and below CG).',
    'Plot T versus signed pivot distance ℓ, mark the minimum period point (ℓ = k), draw a horizontal conjugate line to find ℓ₁ and ℓ₂, and compute L = ℓ₁ + ℓ₂, g = 4π²L / T², and k = √(ℓ₁·ℓ₂).',
  ],
  discussion: [
    'The T vs ℓ curve forms two symmetric U-shaped branches on opposite sides of the CG with minimum period T_min ≈ 1.52 s at ℓ = k ≈ 28.9 cm.',
    'Measuring 20 oscillations reduces human reaction timing noise (±0.1 s) by a factor of 20 on the period T.',
    'Conjugate points (ℓ₁ and ℓ₂) give an accurate graphical determination of both g and k without assuming the theoretical bar geometry.',
    'Small deviations from g = 9.81 m/s² and k = 28.9 cm arise mainly from stopwatch timing error and slight air damping.',
  ],
  precautions: [
    'Keep the oscillation amplitude small (< 5°) so the small-angle approximation remains valid.',
    'Ensure the knife edge is sharp and clean, and the wall bracket is perfectly horizontal.',
    'Let the bar swing strictly in one vertical plane without twisting or wobbling.',
    'Count 20 oscillations carefully from 0 as the bar crosses the vertical mean position.',
    'Close windows and switch off fans to prevent air currents from disturbing the swing.',
    'Measure each hole distance ℓ from the CG carefully without parallax error.',
  ],
};
