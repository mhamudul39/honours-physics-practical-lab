import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SEARLES_TEXTS = {
  title: "Elastic Constants by Searle's Apparatus",
  subtitle: "Determine Young's modulus (Y), rigidity modulus (η), and Poisson's ratio (σ)",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    testWire: 'Test Wire',
    referenceWire: 'Reference Wire',
    screwGauge: 'Screw Gauge',
    weight: 'Weight',
    frame: 'Frame',
  },
} as const;

export const SEARLES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is Young's modulus (Y)?",
    answer:
      "Within the elastic limit, Young's modulus is the ratio of longitudinal stress to longitudinal strain.",
  },
  {
    id: 2,
    question: "Why are two wires used in Searle's apparatus?",
    answer:
      'The reference wire compensates for room temperature changes and any yielding of the ceiling support.',
  },
  {
    id: 3,
    question: "What is the SI unit of Young's modulus?",
    answer: 'The SI unit is Pascal (Pa) or N/m².',
  },
  {
    id: 4,
    question: 'Why is a micrometer screw gauge used in this experiment?',
    answer:
      'It measures both the very small wire extension (e) and the wire diameter with 0.01 mm precision.',
  },
  {
    id: 5,
    question: "What is the formula for Young's modulus Y?",
    answer:
      'Y = (M · g · L) / (π · r² · e), where L is wire length, r is radius, and e is extension.',
  },
  {
    id: 6,
    question: 'What is the shape of the Load (M) vs Extension (e) graph?',
    answer:
      "Within the elastic limit, M vs e is a straight line through the origin, verifying Hooke's law.",
  },
  {
    id: 7,
    question: 'Why is the wire radius r measured at several places in perpendicular directions?',
    answer:
      'Because r appears as r² in Y (and r⁴ in η), any small error in r causes a much larger percentage error in the result.',
  },
  {
    id: 8,
    question: 'Why is a dead load hung on both wires before taking the zero reading?',
    answer:
      'The dead load removes kinks and straightens both wires so extensions start from a taut baseline.',
  },
];

export const SEARLES_REPORT: LabReportContent = {
  objective:
    "To determine the elastic constants Y, η, and σ of a metallic wire using Searle's apparatus.",
  theory: [
    "Searle's apparatus measures the elastic constants of a metallic wire: Young's modulus Y (by tensile extension), Rigidity modulus η (by torsional oscillation), and Poisson's ratio σ = Y/(2η) − 1.",
    'Two identical wires—the experimental (test) wire and the reference wire—are suspended side by side from the same rigid support, each carrying a constant 1.0 kg dead load to remove kinks before zeroing the micrometer. When added weights M (0.5–5.0 kg above the 1.0 kg dead load) are placed on and removed from the test wire hanger, the mean extension e determines Y = (M·g·L)/(πr²e). Measuring the torsional period T of a brass inertia cylinder (I) suspended from the same wire gives η = 8πIL_t/(r⁴T²), and hence σ = Y/(2η) − 1.',
  ],
  formula: 'Y = (M · g · L) / (π · r² · e)  |  η = (8π · I · Lₜ) / (r⁴ · T²)  |  σ = Y / (2η) − 1',
  apparatus: [
    "Searle's twin-frame hanging setup with spirit level and micrometer screw gauge",
    'Experimental (test) wire and reference wire (L = 200 cm, r = 0.025 cm)',
    'Constant 1.0 kg dead load on each wire + slotted added weights M (0.5–5.0 kg in 0.5 kg steps)',
    'Torsion inertia cylinder (I = 5.0 × 10⁻⁵ kg·m²) and stopwatch for η',
  ],
  procedure: [
    'Hang a constant 1.0 kg dead load on both the reference wire and the test wire so both stay straight and kink-free.',
    'Center the spirit level bubble and note the initial zero reading (l₀) of the micrometer screw gauge.',
    'Add slotted weights M (above the 1.0 kg dead load) in 0.5 kg steps up to 4.5–5.0 kg (staying within the elastic limit) and record loading extensions.',
    'Unload the weights step by step in reverse order and record unloading extensions to compute mean extension e at each added load M.',
    'Plot Added Load M against Extension e to verify Hooke’s law and compute average Young’s modulus Y.',
    'Perform torsional oscillation trials on the same wire to determine rigidity modulus η = 8πIL_t/(r⁴T²), then compute Poisson’s ratio σ = Y/(2η) − 1.',
  ],
  discussion: [
    'Because r appears as r² in Y and r⁴ in η, wire radius must be measured accurately at multiple positions.',
    'Averaging loading and unloading readings eliminates backlash and confirms elastic recovery with no permanent set.',
    'Added load M excludes the constant 1.0 kg straightening dead load; exceeding ~5.0 kg approaches the elastic limit.',
    'For steel, Y ≈ 2.00 × 10¹¹ Pa, η ≈ 0.78 × 10¹¹ Pa, and σ = Y/(2η) − 1 ≈ 0.28.',
  ],
  precautions: [
    'Hang a 1.0 kg dead load on both wires to remove kinks before taking the zero reading, and use only added load M in the formula.',
    'Add and remove weights gently without jerking the hanger.',
    'Rotate the micrometer screw in one direction only to avoid backlash error.',
    'Measure the wire radius r at several places in perpendicular directions and take the mean.',
    'Never load the wire beyond its elastic limit (around 5.0 kg added load).',
    'Wait briefly after each load change before centering the spirit level and reading the micrometer.',
  ],
};
