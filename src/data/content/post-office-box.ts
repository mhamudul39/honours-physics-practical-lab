import type { LabReportContent, VivaItem } from '../sharedTexts';

export const POST_OFFICE_BOX_TEXTS = {
  title: 'Resistance by Post Office Box',
  subtitle: '',
  objective:
    'To determine the unknown electrical resistance X of a given coil using a Post Office Box (Wheatstone bridge in a box) by selecting at least three distinct ratio arm settings (P and Q from 10, 100, 1000 Ω), balancing the galvanometer with rheostat arm R, calculating X = R · Q / P, and plotting measured X per setting with the mean line.',
  apparatusHeading:
    'Labelled Apparatus Setup (Post Office Box Ratio Arms P & Q, Rheostat Arm R, Tapping Keys K₁ & K₂, Unknown Coil X, Galvanometer G & DC Cell)',
  tableHeading: 'Observation Table (Post Office Box Ratio Settings P, Q, Rheostat R & Unknown X)',
  vivaHeading: 'Viva Questions & Answers (Resistance by Post Office Box)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const POST_OFFICE_BOX_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Post Office Box, and on what electrical principle does it work?',
    answer:
      'A Post Office Box is a compact Wheatstone bridge built inside a wooden resistance box, originally used by telegraph engineers to locate faults in telegraph lines. At galvanometer null balance, P / Q = R / X, giving the unknown resistance X = R · (Q / P).',
  },
  {
    id: 2,
    question: 'Why must the battery key K₁ always be pressed before the galvanometer key K₂?',
    answer:
      'Because resistance coils have slight residual inductance (and the unknown coil may be inductive), closing K₁ first lets the steady DC current build up completely before K₂ connects the galvanometer. Pressing K₂ first would send a sudden self-induction kick through the galvanometer even at exact balance.',
  },
  {
    id: 3,
    question: 'Why must removed brass plugs be pulled out completely and unused plugs twisted firmly tight?',
    answer:
      'A half-removed plug can make erratic partial contact with the brass blocks, while a loose unused plug introduces hidden contact resistance into the circuit. Removing chosen plugs completely and seating all other plugs firmly ensures the exact stamped resistance values of P, Q, and R.',
  },
  {
    id: 4,
    question: 'How does changing the ratio P : Q from 10:10 to 100:10 and 1000:10 improve measurement precision?',
    answer:
      'Since X = R · (Q / P) and the rheostat arm R changes in 1 Ω steps, a 10:10 ratio resolves X to 1 Ω, a 100:10 ratio resolves X to 0.1 Ω, and a 1000:10 ratio resolves X to 0.01 Ω—giving two decimal places of accuracy.',
  },
  {
    id: 5,
    question: 'How are the resistance coils inside a Post Office Box wound to prevent self-induction?',
    answer:
      'Each insulated manganin or constantan wire is doubled back on itself at its midpoint and then wound non-inductively onto a bobbin. Currents in the adjacent halves flow in opposite directions, cancelling their magnetic fields and eliminating self-inductance.',
  },
  {
    id: 6,
    question: 'Why are Post Office Box coils made of manganin or constantan instead of pure copper?',
    answer:
      'Manganin and constantan have high resistivity (allowing compact coils of up to 5000 Ω) and a very small temperature coefficient of resistance, so their calibrated resistance values remain accurate despite room temperature changes or slight warming.',
  },
  {
    id: 7,
    question: 'What is the maximum and minimum resistance that can be measured with a standard Post Office Box?',
    answer:
      'With ratio arms P, Q ∈ {10, 100, 1000 Ω} and rheostat R from 1 Ω to 11,110 Ω, the theoretical range spans from X_min = 1 × (10/1000) = 0.01 Ω up to X_max = 11,110 × (1000/10) = 1,111,000 Ω (1.11 MΩ), though best practical accuracy is between ~1 Ω and 100 kΩ.',
  },
  {
    id: 8,
    question: 'Why is the infinity (∞) plug provided in the Post Office Box?',
    answer:
      'The infinity plug gap contains no resistance coil underneath—pulling it completely open breaks the third arm (R = ∞), letting you verify that the galvanometer deflects strongly in the opposite direction compared to R = 0 before starting balance measurements.',
  },
];

export const POST_OFFICE_BOX_REPORT: LabReportContent = {
  objective:
    'To determine the unknown electrical resistance X of a given coil using a Post Office Box across at least three distinct ratio settings of arms P and Q (10, 100, 1000 Ω), verify consistency across ratios, and find the mean resistance X and percentage error.',
  theory: [
    'A Post Office Box is a compact laboratory form of the Wheatstone bridge enclosed in a single wooden box with three calibrated resistance arms: ratio arm P (10, 100, 1000 Ω), ratio arm Q (10, 100, 1000 Ω), and variable rheostat arm R (1 Ω to 11,110 Ω in 1 Ω plug steps).',
    'When the unknown resistance X is connected across the fourth arm (terminals C and D), a DC cell across A and C through battery key K₁, and a centre-zero galvanometer across B and D through key K₂, the bridge reaches null balance (G = 0) when P / Q = R / X.',
    'Solving for the unknown resistance yields X = R · (Q / P). Starting with equal ratio 10:10 gives X to the nearest 1 Ω; increasing P/Q to 100:10 and 1000:10 refines the measurement to 0.1 Ω and 0.01 Ω precision respectively. Averaging X across at least three distinct ratio settings yields an accurate value with low percentage error.',
  ],
  formula: 'P / Q = R / X   |   X = R · (Q / P)',
  apparatus: [
    'Post Office Box containing ratio arms P and Q (10, 100, 1000 Ω each), rheostat arm R (1–11,110 Ω), infinity plug, and built-in tapping keys K₁ and K₂',
    'Unknown metallic resistance coil X (Coil A, Coil B, or Coil C)',
    'Centre-zero moving-coil galvanometer (G)',
    '2 V DC cell or steady low-voltage DC supply and short thick copper connecting wires',
  ],
  procedure: [
    'Seat and twist every brass plug in arms P, Q, and R firmly clockwise into its socket so no loose plug adds stray contact resistance.',
    'Connect the unknown resistance coil X tightly across terminals C and D, the centre-zero galvanometer across B and K₂, and the 2 V DC cell across A and K₁.',
    'Select the first equal ratio P = 10 Ω, Q = 10 Ω by removing those two plugs completely from the box.',
    'Check circuit continuity by pressing K₁ first then K₂ briefly at R = 0 Ω and at high R (or infinity plug open) to confirm opposite galvanometer deflections.',
    'Pull out brass plugs completely in the rheostat arm R step by step—always pressing K₁ first and K₂ second—until the galvanometer rests at exact null (0.0 div). Record P, Q, R and calculate X = R · Q / P.',
    'Change the ratio arm to P = 100 Ω, Q = 10 Ω (re-inserting the 10 Ω plug in P tightly and removing the 100 Ω plug completely), re-balance R to exact null, and record the second reading.',
    'Change the ratio arm to P = 1000 Ω, Q = 10 Ω (or another distinct P:Q pair), re-balance R to exact null, and record at least three distinct ratio settings.',
    'Plot the measured X values for each ratio setting together with the mean X line, compute the mean resistance X, and determine the percentage error against the standard value.',
  ],
  discussion: [
    'Across distinct P:Q ratio settings, the Post Office Box balances cleanly at integer rheostat values R that satisfy X = R · (Q / P) consistently.',
    'Increasing the ratio P / Q from 1 (10:10) to 10 (100:10) and 100 (1000:10) systematically narrows the 1 Ω quantization step of the rheostat arm from 1 Ω down to 0.1 Ω and 0.01 Ω, causing the plotted X values to converge tightly onto the mean resistance line.',
    'Proper plug handling—removing selected plugs completely and tightening all remaining plugs firmly—along with pressing K₁ before K₂ eliminates stray contact resistance and inductive transients.',
  ],
  precautions: [
    'PLUG KEY HANDLING — REMOVE PLUGS COMPLETELY: Pull out every selected resistance plug fully from its conical socket and place it safely aside; never leave a plug half-inserted where partial brass contact causes large errors.',
    'TIGHTEN ALL UNUSED PLUGS FIRMLY: Twist every remaining brass plug firmly clockwise into its seat before taking a reading, because even one loose plug adds unwanted contact resistance into P, Q, or R.',
    'PRESS BATTERY KEY (K₁) FIRST, THEN GALVANOMETER KEY (K₂): Always depress K₁ before K₂ when testing balance, and release K₂ before K₁, to protect the galvanometer from self-induction kicks.',
    'Keep the battery key K₁ open between readings so prolonged current does not heat the precision resistance coils inside the box.',
    'Use short, thick, clean copper connecting leads for the unknown coil X and tighten all binding posts cleanly to minimize lead resistance.',
    'Handle brass plug tops by their insulated ebonite handles only, and never scrape plug shanks aggressively with coarse sandpaper that would ruin their tapered fit.',
  ],
};

// ============================================================================
// 22. Millikan Oil Drop Experiment
// ============================================================================
