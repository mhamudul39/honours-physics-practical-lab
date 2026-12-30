/**
 * Meter Bridge UI texts, viva questions, and lab report sections (English).
 */
export const EXACT_BANGLA_TEXTS = {
  title: 'Meter Bridge',
  subtitle: 'Determine an unknown electrical resistance using the Wheatstone Bridge principle',
  apparatusHeading: 'Apparatus Setup',
  readingHeading: 'Take Reading',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  resultLabel: 'Mean Unknown Resistance X',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    battery: 'Battery',
    plugKey: 'Plug Key',
    galvanometer: 'Galvanometer',
    jockey: 'Jockey',
    resistanceBox: 'Resistance Box',
    wire100cm: '100 cm Wire',
    positiveRedWire: 'Positive (+) — Red Wire',
    negativeBlackWire: 'Negative (−) — Black Wire',
  },
} as const;

export interface VivaQuestionItem {
  id: number;
  question: string;
  answer: string;
}

export const VIVA_QUESTIONS: VivaQuestionItem[] = [
  {
    id: 1,
    question: 'On which principle does a Meter Bridge work?',
    answer:
      'A Meter Bridge works on the balanced Wheatstone Bridge principle.',
  },
  {
    id: 2,
    question: 'Which wire is commonly used in a Meter Bridge and why?',
    answer:
      'Manganin or Constantan alloy wire is used because it has high resistivity and a very low temperature coefficient of resistance.',
  },
  {
    id: 3,
    question: 'What is the length of the resistance wire in a Meter Bridge?',
    answer: 'The resistance wire is exactly 1 metre (100 cm) long.',
  },
  {
    id: 4,
    question: 'What is the null point (balance point)?',
    answer:
      'The point on the wire where touching the jockey gives zero deflection in the galvanometer is called the null point.',
  },
  {
    id: 5,
    question: 'Why should the null point be kept near the middle (40–60 cm) of the wire?',
    answer:
      'Keeping the null point near the middle minimizes the percentage error in measuring length and reduces end error.',
  },
  {
    id: 6,
    question: 'Why should the jockey not be dragged or scraped along the wire?',
    answer:
      'Scraping wears down the wire and makes its cross-section non-uniform, so resistance per unit length is no longer constant.',
  },
  {
    id: 7,
    question: 'How does the balance length change when the known resistance S is varied?',
    answer:
      'From ℓ = 100·X / (X + S), increasing S decreases ℓ, and decreasing S increases ℓ.',
  },
  {
    id: 8,
    question: 'What is end error in a Meter Bridge?',
    answer:
      'End error is the small extra resistance at the 0 cm and 100 cm ends due to the brass strips and wire connections.',
  },
];

export const LAB_REPORT_SECTIONS = {
  objective:
    'To determine an unknown electrical resistance X using a Meter Bridge based on the Wheatstone Bridge principle.',
  theory: [
    'A Meter Bridge is a practical form of the Wheatstone Bridge used to measure an unknown electrical resistance by comparing it against a known resistance.',
    'A uniform 100 cm wire of high-resistivity alloy (such as Manganin or Constantan) is stretched along a wooden board with a meter scale. With the unknown resistance X in the left gap and a known resistance S in the right gap, the jockey is moved along the wire until the galvanometer shows zero deflection at length ℓ from the left end (0 cm).',
  ],
  formula: 'X / S = ℓ / (100 − ℓ)   ⇒   X = S · ℓ / (100 − ℓ)',
  apparatus: [
    'Meter Bridge (100 cm uniform resistance wire on wooden board with 0–100 cm scale)',
    'Unknown resistance coil (X)',
    'Resistance Box (S, range 1–50 Ω)',
    'Center-zero moving-coil Galvanometer',
    'DC Battery source',
    'One-way Plug Key',
    'Sliding Jockey',
    'Red (+) and black (−) insulated connecting wires',
  ],
  procedure: [
    'Arrange the meter bridge apparatus and connect the battery and plug key across the two end terminals of the 100 cm wire using red (+) and black (−) connecting wires.',
    'Connect the unknown resistance X in the left gap and the resistance box S in the right gap.',
    'Connect the galvanometer between the central brass strip and the movable jockey.',
    'Close the plug key and set a known resistance S (1–50 Ω) in the resistance box.',
    'Slide the jockey along the 100 cm wire to locate the exact null point where the galvanometer needle rests at zero (0).',
    'Record the reading ℓ and calculate (100 − ℓ) and X = S · ℓ / (100 − ℓ).',
    'Repeat for several different values of S to keep readings well distributed around the middle of the wire.',
    'Compute the mean value of X and determine the percentage error.',
  ],
  discussion: [
    'The resistance wire must have uniform cross-sectional area so that resistance per unit length remains constant.',
    'Balanced readings taken near the middle portion of the wire (40–60 cm) minimize percentage error in length measurement.',
    'Small random fluctuations (±0.1 to ±0.2 cm) in recorded balance lengths reflect real laboratory parallax and contact uncertainty.',
    'To avoid wear on the wire in a physical lab, the jockey should be tapped gently rather than scraped along the wire.',
    'End corrections can be eliminated in advanced Honours measurements by interchanging X and S between the left and right gaps.',
  ],
  precautions: [
    'Make sure all electrical connections are clean and tight, and wire insulation is intact.',
    'Never scrape the jockey across the wire; tap it gently to test the null point.',
    'Keep the balance length (ℓ) near the middle of the wire (40–60 cm) to minimize end error.',
    'Remove the plug key whenever you are not taking readings to avoid heating the wire.',
    'Choose a suitable resistance S first so excessive current does not damage the galvanometer.',
    'Look vertically down at the meter scale to avoid parallax error when reading ℓ.',
  ],
};
