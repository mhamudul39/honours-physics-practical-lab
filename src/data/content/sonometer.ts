import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SONOMETER_TEXTS = {
  title: 'Sonometer',
  subtitle: 'Verify the laws of transverse vibration of a stretched wire',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    soundBox: 'Sound Box',
    wire: 'Wire',
    bridge: 'Bridge',
    pulley: 'Pulley',
    weight: 'Weight',
    tuningFork: 'Tuning Fork',
    paperRider: 'Paper Rider',
  },
} as const;

export const SONOMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What laws are verified using a sonometer?',
    answer:
      'A sonometer verifies the laws of transverse vibration of a stretched string (length, tension, diameter, and density laws).',
  },
  {
    id: 2,
    question: 'Why does a sonometer have a hollow wooden sound box?',
    answer:
      'Air inside the hollow box resonates with the vibrating wire, making the sound louder and easier to detect.',
  },
  {
    id: 3,
    question: 'What is the formula for the fundamental frequency of a stretched wire?',
    answer:
      'n = (1 / 2ℓ)√(T / μ), where ℓ is vibrating length, T is tension, and μ is mass per unit length.',
  },
  {
    id: 4,
    question: 'When does the paper rider fall off the wire?',
    answer:
      'It jumps off at resonance, when the natural frequency of the wire equals the frequency of the tuning fork.',
  },
  {
    id: 5,
    question: 'What is the role of the two wooden bridges?',
    answer:
      'Sliding the bridges changes the vibrating length ℓ of the wire between them.',
  },
  {
    id: 6,
    question: 'How are frequency n and length ℓ related when tension T is constant?',
    answer:
      'Frequency is inversely proportional to length: n ∝ 1/ℓ, so n × ℓ = constant.',
  },
  {
    id: 7,
    question: 'How does the resonance length change if a higher-frequency tuning fork is used?',
    answer:
      'At constant tension, increasing the fork frequency n decreases the resonance length ℓ.',
  },
  {
    id: 8,
    question: 'What shape is the graph of n against 1/ℓ?',
    answer:
      'At constant tension T and wire properties, n vs 1/ℓ is a straight line passing through the origin.',
  },
];

export const SONOMETER_REPORT: LabReportContent = {
  objective:
    'To verify the laws of transverse vibration of a stretched string and determine tuning fork frequency using a sonometer.',
  theory: [
    'A sonometer consists of a hollow wooden sound box over which a uniform metallic wire is stretched across two movable bridges using a pulley and hanging weights. When excited by a vibrating tuning fork, standing transverse waves form along the wire segment of length ℓ between the bridges.',
    'At resonance, the natural fundamental frequency of the wire equals the frequency of the tuning fork, producing maximum vibration amplitude and throwing off the light paper rider placed at the midpoint (antinode).',
  ],
  formula: 'n = (1 / 2ℓ) √(T / μ),   T = M·g,   μ = (π d² / 4)·ρ,   % Error = |n_calc − n_fork| / n_fork × 100%',
  apparatus: [
    'Sonometer wooden sound box with stretched metallic wire (selectable diameter d and material ρ)',
    'Two movable wooden bridges (keep left bridge fixed, slide right bridge to adjust ℓ)',
    'Frictionless pulley with hanger and slotted weights (1–5 kg)',
    'Set of tuning forks (256, 320, 384, 512 Hz)',
    'Small folded paper rider',
  ],
  procedure: [
    'Select wire diameter d and material (density ρ), and compute linear mass density μ = (πd²/4)·ρ.',
    'Place a known mass M on the hanger so that tension T = M·g keeps the wire taut.',
    'Select a tuning fork of frequency f (256, 320, 384, or 512 Hz).',
    'Place a tiny folded paper rider at the center of the wire between the two bridges.',
    'Keep the first (left) bridge fixed and slide the second (right) bridge until tight resonance (|n − n_fork| ≤ 1.5%, amplitude ≥ 90%) throws off the paper rider.',
    'Record M, T, d, ρ, μ, ℓ, and calculated frequency n = (1/2ℓ)√(T/μ) in the data table, grouping averages strictly by identical condition.',
    'Repeat across different forks, tensions, diameters, or materials to verify n ∝ 1/ℓ, √T, 1/d, and 1/√ρ.',
  ],
  discussion: [
    'The graph of frequency n against 1/ℓ is a straight line passing through the origin for constant T, d, and ρ.',
    'Percentage error for each reading is defined explicitly as |n_calc − n_fork| / n_fork × 100%, and frequencies are never averaged across different fork, load, or wire conditions.',
    'Small ±0.1–0.2 cm errors in reading bridge separation ℓ account for slight percentage deviation in n.',
    'The pulley must be well oiled and frictionless so the hanging weight equals the actual tension in the wire.',
    'Placing the paper rider at the exact midpoint ensures sensitivity to the fundamental antinode.',
  ],
  precautions: [
    'Use a smooth, uniform wire free from kinks or bends.',
    'Keep the pulley oiled and frictionless so the hanging weight equals the wire tension.',
    'Use a light paper rider and place it exactly midway between the two bridges.',
    'Strike the tuning fork gently on a rubber pad and press its stem onto the sound box.',
    'Read the bridge separation ℓ carefully without parallax error.',
    'Keep the hanging load within the elastic limit of the wire.',
  ],
};
