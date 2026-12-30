import type { LabReportContent, VivaItem } from '../sharedTexts';

export const OHMS_LAW_TEXTS = {
  title: "Verification of Ohm's Law",
  subtitle: '',
  objective:
    "To verify Ohm's Law (V = I · R) by measuring the potential difference V across a selectable resistor for several current values I adjusted with a rheostat, and to determine the resistance R from both R = V / I and the slope of the V versus I straight-line graph through the origin.",
  apparatusHeading:
    'Labelled Apparatus & Circuit Setup (DC Supply, Plug Key, Rheostat, Series Ammeter, Test Resistor & Parallel Voltmeter)',
  tableHeading: "Observation Table (Ohm's Law Voltage and Current Readings)",
  vivaHeading: "Viva Questions & Answers (Verification of Ohm's Law)",
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const OHMS_LAW_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Ohm's Law and mention the physical condition required for it to hold.",
    answer:
      "Ohm's Law states that the electric current I flowing through a metallic conductor is directly proportional to the potential difference V applied across its ends (V = I · R), provided the temperature and other physical conditions of the conductor remain constant.",
  },
  {
    id: 2,
    question: 'Why must the ammeter be connected in series and the voltmeter in parallel across the resistor?',
    answer:
      'An ammeter has very low internal resistance so placing it in series lets the full circuit current pass through it with almost no voltage drop. A voltmeter has very high internal resistance so placing it in parallel across the resistor measures the potential difference V while drawing negligible bypass current.',
  },
  {
    id: 3,
    question: 'What is the role of the sliding rheostat in this experiment?',
    answer:
      'The rheostat introduces an adjustable series resistance R_h into the circuit. Moving its sliding wiper smoothly varies the total circuit resistance, letting us obtain several distinct pairs of current I and voltage V across the same test resistor.',
  },
  {
    id: 4,
    question: 'What does the shape and slope of the V versus I graph represent?',
    answer:
      "For an ohmic conductor at steady temperature, the V (y-axis) versus I (x-axis) graph is a straight line passing through the origin (0, 0), directly confirming V ∝ I. Its slope ΔV / ΔI equals the electrical resistance R of the conductor in ohms (Ω).",
  },
  {
    id: 5,
    question: 'Why must excessive current and long continuous current flow be avoided?',
    answer:
      'Passing a high current produces Joule heat (P = I²R) that raises the temperature of the resistor wire. Because metallic resistance increases with temperature, heating bends the V vs I graph upward away from a straight line and causes error in R.',
  },
  {
    id: 6,
    question: 'Why are standard laboratory resistance coils made of alloys like manganin or constantan instead of pure copper?',
    answer:
      'Manganin and constantan have high electrical resistivity (making compact coils easy to wind) and a very small temperature coefficient of resistance, so their resistance R stays nearly constant even if slight warming occurs.',
  },
  {
    id: 7,
    question: 'What happens if the battery polarity is reversed when using analog moving-coil meters?',
    answer:
      'Analog moving-coil ammeters and voltmeters are polarity-sensitive. Reversing the positive (+) and negative (−) leads pushes the pointer backward against the zero stop pin, which prevents reading and can bend the delicate needle.',
  },
  {
    id: 8,
    question: 'Give two examples of non-ohmic devices that do not obey Ohm’s Law.',
    answer:
      'Semiconductor p–n junction diodes and filament lamps (or thermistors) are non-ohmic: their V vs I curves are nonlinear because their effective resistance changes strongly with applied voltage or temperature.',
  },
];

export const OHMS_LAW_REPORT: LabReportContent = {
  objective:
    "To verify Ohm's Law (V = I · R) for a metallic test resistor by varying circuit current with a rheostat, verifying that V / I stays constant, and finding the resistance R from the slope of the V versus I graph.",
  theory: [
    "According to Ohm's Law, at constant temperature and physical state, the potential difference V across the ends of a metallic conductor is directly proportional to the steady current I flowing through it: V ∝ I, or V = I · R.",
    'The proportionality constant R = V / I is the electrical resistance of the conductor, measured in ohms (1 Ω = 1 V / 1 A).',
    'When measured potential difference V (in volts) is plotted on the y-axis against current I (in amperes) on the x-axis, an ohmic resistor produces a straight line passing through the origin (0, 0). The slope ΔV / ΔI of this line gives the resistance R directly.',
  ],
  formula: 'V = I · R  |  R = V / I = Slope (ΔV / ΔI)',
  apparatus: [
    '6 V DC battery eliminator or steady DC power supply',
    'One-way brass plug key (switch K) and clean insulated connecting wires',
    'Sliding wire rheostat (0–60 Ω) for varying circuit current smoothly',
    'Low-resistance DC ammeter (connected in series) and high-resistance DC voltmeter (connected in parallel)',
    'Selectable ohmic test resistor coils (Coil A, Coil B, Coil C, or Coil D)',
  ],
  procedure: [
    'Inspect both the DC ammeter and DC voltmeter with power disconnected, note their least counts, and check that both needles rest cleanly at zero.',
    'With the plug key open, wire the DC battery, plug key, sliding rheostat (using one lower terminal and the upper sliding terminal), DC ammeter, and chosen test resistor coil in one neat series loop.',
    'Connect the DC voltmeter in parallel across the two terminals of the test resistor, ensuring positive (+) meter terminals face the positive battery side.',
    'Set the rheostat wiper near the high-resistance end before closing the plug key so the initial current starts small and safe.',
    'Insert the plug key firmly and confirm both meters deflect smoothly forward.',
    'Read the ammeter current I (A) and voltmeter potential difference V (V) squarely at eye level to avoid parallax error, and record the pair in the observation table.',
    'Shift the rheostat slider in steps to record at least 3 to 6 distinct (I, V) pairs across a clear range; open the plug key briefly between high-current readings so the resistor coil does not overheat.',
    'Calculate R = V / I for each reading, plot V (y-axis) against I (x-axis), fit the straight line through the origin (0, 0), and compare the graph slope R = ΔV / ΔI and mean resistance R against the standard coil value.',
  ],
  discussion: [
    'Across distinct rheostat settings, the ratio V / I remains nearly constant and the measured (I, V) points lie tightly along a straight line through the origin (0, 0), verifying Ohm’s Law.',
    'Determining resistance from the zero-intercept slope ΔV / ΔI averages out small voltmeter and ammeter reading fluctuations across the full measurement range.',
    'Keeping currents moderate and opening the plug key between readings minimizes Joule heating (P = I²R) so the metallic coil maintains a steady temperature and constant resistance.',
  ],
  precautions: [
    'AVOID HEATING AT HIGH CURRENT: Do not pass excessive current through the resistor coil for long intervals. Joule heating (P = I²R) raises the wire temperature and increases its resistance, making the V vs I graph curve away from a straight line. Open the plug key between readings whenever current is high.',
    'Check meter polarity before closing the key: always wire positive (+) terminals of both the ammeter and voltmeter toward the positive (+) side of the DC battery.',
    'Connect the ammeter strictly in series with the test resistor and the voltmeter strictly in parallel across the resistor terminals.',
    'Start each trial with the rheostat set to a higher resistance and decrease it gradually so the ammeter is never overloaded.',
    'Tighten all binding-post screws and wire terminals cleanly so loose contacts do not introduce extra contact resistance.',
    'Read both analog meter pointers straight on at eye level to eliminate parallax error, and verify zero error before starting.',
  ],
};
