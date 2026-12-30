import type { LabReportContent, VivaItem } from '../sharedTexts';

export const KIRCHHOFFS_LAWS_TEXTS = {
  title: "Verification of Kirchhoff's Laws",
  subtitle: '',
  objective:
    "To verify Kirchhoff's Current Law (Junction Rule: I₁ = I₂ + I₃) and Kirchhoff's Voltage Law (Loop Rule: ΣV = 0 in each closed loop) in a two-loop DC circuit containing two batteries and three selectable resistors across at least three distinct settings.",
  apparatusHeading:
    'Labelled Two-Loop Circuit Setup (Batteries E₁ & E₂, Resistors R₁, R₂, R₃, Branch Ammeters A₁, A₂, A₃ & Voltmeter Drops)',
  tableHeading: "Observation Table (Branch Currents I₁, I₂, I₃ and Loop Voltages)",
  vivaHeading: "Viva Questions & Answers (Verification of Kirchhoff's Laws)",
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const KIRCHHOFFS_LAWS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Kirchhoff's Current Law (Junction Rule) and name the conservation law it expresses.",
    answer:
      "Kirchhoff's Current Law (KCL) states that the algebraic sum of currents meeting at any electrical junction is zero (sum of currents entering equals sum of currents leaving, I₁ = I₂ + I₃). It is a direct consequence of the conservation of electric charge, since charge cannot pile up at a steady node.",
  },
  {
    id: 2,
    question: "State Kirchhoff's Voltage Law (Loop Rule) and name the conservation law it expresses.",
    answer:
      "Kirchhoff's Voltage Law (KVL) states that the algebraic sum of all electromotive forces and potential drops around any closed circuit loop is zero (ΣV = 0). It expresses the conservation of energy: a charge returning to its starting point has zero net change in electric potential energy.",
  },
  {
    id: 3,
    question: 'Why must the three ammeters A₁, A₂, and A₃ have very low internal resistance?',
    answer:
      'Each ammeter sits in series with a branch resistor. If an ammeter had noticeable internal resistance, it would alter the branch current itself and introduce an unmeasured voltage drop that makes the measured loop sum deviate from zero.',
  },
  {
    id: 4,
    question: 'Why must the voltmeter used to measure V₁, V₂, and V₃ have very high internal resistance?',
    answer:
      'A voltmeter is connected in parallel across each resistor. High internal resistance ensures it draws negligible bypass current, leaving branch currents I₁, I₂, and I₃ undisturbed while reading the true potential difference across the resistor.',
  },
  {
    id: 5,
    question: 'How do you assign signs (+ or −) when summing voltages around a closed loop?',
    answer:
      'Choose a travel direction (such as clockwise) around the loop. Moving across a resistor in the direction of current gives a potential drop (−IR); moving against current gives a rise (+IR). Crossing a battery from negative (−) to positive (+) gives a rise (+E), while from positive (+) to negative (−) gives a drop (−E).',
  },
  {
    id: 6,
    question: 'What does it mean if a plotted point on the I₁ versus (I₂ + I₃) graph lies squarely on the y = x line?',
    answer:
      'Every point lying on the 45-degree line y = x satisfies I₁ = I₂ + I₃ directly, confirming visually across all tested circuit settings that the current entering Junction B equals the sum of currents leaving Junction B.',
  },
  {
    id: 7,
    question: 'Why is the measured algebraic sum of voltages in a loop sometimes ±0.02 V instead of exactly 0.00 V?',
    answer:
      'Small finite meter least counts, slight wire and contact resistances at binding posts, minor battery internal resistance, and parallax reading errors create tiny ±0.01–0.03 V residuals, typically well below 1–2% percentage difference.',
  },
  {
    id: 8,
    question: 'If battery E₂ were made larger than the junction potential V_B, what would happen to branch current I₃?',
    answer:
      'Current I₃ would reverse direction and flow from Battery E₂ toward Junction B instead of away from it. KCL would still hold with exact algebraic signs: both I₁ and |I₃| would enter Junction B and sum to I₂ leaving through R₂.',
  },
];

export const KIRCHHOFFS_LAWS_REPORT: LabReportContent = {
  objective:
    "To verify Kirchhoff's Current Law (I₁ = I₂ + I₃ at a junction) and Kirchhoff's Voltage Law (ΣV = 0 around each closed loop) in a two-loop DC circuit with two batteries and three selectable resistors.",
  theory: [
    "Kirchhoff's Current Law (KCL) follows from conservation of electric charge: at Junction B where three branches meet, the current entering equals the sum of currents leaving, giving I₁ = I₂ + I₃.",
    "Kirchhoff's Voltage Law (KVL) follows from conservation of energy: tracing any closed loop back to its starting point yields zero net potential change (ΣV = 0). In Loop 1 (left loop with E₁, R₁, R₂): +E₁ − V₁ − V₂ = 0. In Loop 2 (right loop with shared R₂, R₃, E₂): +V₂ − V₃ − E₂ = 0.",
    'Plotting measured entering current I₁ (y-axis) against leaving current sum I₂ + I₃ (x-axis) across at least three distinct circuit configurations places all points tightly on the y = x reference line, while computing percentage differences quantifies agreement with both laws.',
  ],
  formula: 'KCL: I₁ = I₂ + I₃   |   Loop 1: E₁ − V₁ − V₂ = 0   |   Loop 2: V₂ − V₃ − E₂ = 0',
  apparatus: [
    'Two steady DC battery supplies / eliminators: E₁ (8–12 V) and E₂ (1.5–3.0 V)',
    'Three selectable known wire-wound resistors: R₁ (10–20 Ω), R₂ (20–40 Ω), and R₃ (15–35 Ω)',
    'Three low-resistance DC ammeters (A₁, A₂, A₃) connected in series in the three branches',
    'One high-resistance DC voltmeter to measure potential drops V₁, V₂, and V₃ across R₁, R₂, and R₃',
    'One-way brass plug key (main switch), clean insulated connecting wires, and tight junction terminals',
  ],
  procedure: [
    'With power off, inspect the three DC ammeters (A₁, A₂, A₃) and DC voltmeter to note their least counts and verify zero readings.',
    'Wire Loop 1 with Battery E₁ (+ upward), Ammeter A₁, and Resistor R₁ from bottom Node E to Junction B, and wire Ammeter A₂ and shared Resistor R₂ from Junction B down to Node E.',
    'Complete Loop 2 by wiring Ammeter A₃, Resistor R₃, and Battery E₂ (+ upward toward R₃) from Junction B down to Node E, with the main plug key kept open.',
    'Select clean values for E₁, E₂, R₁, R₂, and R₃, tighten all binding posts, and close the plug key.',
    'Read branch currents I₁, I₂, and I₃ straight on from ammeters A₁, A₂, and A₃ and record them in the observation table.',
    'Measure potential drops V₁ across R₁, V₂ across R₂, and V₃ across R₃ with the parallel voltmeter and record them.',
    'Open the plug key briefly, change resistor values or battery voltages to create at least 3 distinct circuit settings, and repeat all current and voltage readings.',
    'Verify I₁ ≈ I₂ + I₃, check Loop 1 (E₁ − V₁ − V₂ ≈ 0) and Loop 2 (V₂ − V₃ − E₂ ≈ 0), plot I₁ versus I₂ + I₃ on the y = x line, and calculate percentage differences.',
  ],
  discussion: [
    'Across all tested battery and resistor settings, the plotted (I₂ + I₃, I₁) points lie directly along the y = x line with very small junction percentage difference, verifying conservation of charge (KCL).',
    'The algebraic sums of voltages around Loop 1 (+E₁ − V₁ − V₂) and Loop 2 (+V₂ − V₃ − E₂) stay close to zero within small meter reading scatter, verifying conservation of energy (KVL).',
    'Tight connections, accurate meter polarity, and opening the switch while changing resistors keep stray resistance and thermal drift minimal.',
  ],
  precautions: [
    'Open the main plug key before changing any resistor value or battery connection to avoid sparks and protect the meters.',
    'Observe strict polarity (+ and −) on batteries E₁, E₂, all three series ammeters (A₁, A₂, A₃), and the parallel voltmeter leads.',
    'Connect ammeters strictly in series within each branch and connect the voltmeter strictly in parallel across one resistor at a time.',
    'Keep currents moderate and do not leave the circuit powered unnecessarily, as Joule heating (I²R) can warm the resistors and shift branch currents.',
    'Clean wire ends and tighten every junction screw at Nodes B and E firmly so contact resistance does not distort loop voltage sums.',
    'Read every analog ammeter and voltmeter scale perpendicularly at eye level to eliminate parallax error.',
  ],
};
