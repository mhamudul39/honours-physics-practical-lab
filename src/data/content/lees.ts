import type { LabReportContent, VivaItem } from '../sharedTexts';

export const LEES_TEXTS = {
  title: "Thermal Conductivity of Bad Conductor by Lee's Method",
  subtitle: "Determine the thermal conductivity K of a poor conductor using Lee's disc",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
  vivaHeading: 'Viva Questions',
  labels: {
    steamChamber: 'Steam Chamber',
    disc: 'Brass Disc',
    thermometer: 'Thermometer',
    stopwatch: 'Stopwatch',
    coolingCurve: 'Cooling Curve',
    startButton: 'Start',
  },
} as const;

export const LEES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is determined using Lee's Disc apparatus?",
    answer:
      'It determines the thermal conductivity K of a poor conductor such as ebonite, cardboard, or glass.',
  },
  {
    id: 2,
    question: 'What is the SI unit of thermal conductivity K?',
    answer: 'The SI unit of K is W/(m·K) or J/(s·m·°C).',
  },
  {
    id: 3,
    question: 'Why is the poor-conductor sample made thin with a large cross-sectional area?',
    answer:
      'Small thickness d and large area A allow measurable heat flow through a low-conductivity material.',
  },
  {
    id: 4,
    question: 'What is meant by steady state in this experiment?',
    answer:
      'Steady state is reached when both thermometers T1 and T2 stop rising and remain constant.',
  },
  {
    id: 5,
    question: 'What quantity is found from the cooling curve?',
    answer:
      'Drawing a tangent at temperature T2 gives the cooling rate (slope dT/dt) of the lower brass disc.',
  },
  {
    id: 6,
    question: 'What is the formula for thermal conductivity K?',
    answer:
      'K = [m · s · (dT/dt) · d] / [A · (T1 − T2)], where m is disc mass and s is its specific heat.',
  },
  {
    id: 7,
    question: 'Why are two thermometers required?',
    answer:
      'One measures the steam chamber temperature T1 and the other measures the lower brass disc temperature T2.',
  },
  {
    id: 8,
    question: 'How does K for a bad conductor compare with metals?',
    answer:
      'Poor conductors have much lower K than metals—for example, ebonite has K ≈ 0.16 W/(m·K).',
  },
];

export const LEES_REPORT: LabReportContent = {
  objective:
    "To determine the thermal conductivity K of a poor conductor by Lee's disc method.",
  theory: [
    "Lee's Disc method determines the thermal conductivity K of a poor conductor (such as ebonite or cardboard). A thin disc of the specimen (thickness d, area A) is sandwiched between a steam chamber and a heavy brass disc of mass m and specific heat s.",
    "At steady state, the rate of heat conducted through the poor conductor equals the rate of heat lost by the lower metal disc through radiation and convection, which is determined from the slope (dT/dt) of the cooling curve at temperature T2.",
  ],
  formula: 'K = [ m · s · (dT/dt) · d ] / [ A · (T₁ − T₂) ]',
  apparatus: [
    "Lee's disc apparatus (steam chamber and heavy brass disc)",
    'Thin insulating specimen disc (ebonite, d = 3.0 mm, D = 10 cm)',
    'Two thermometers (T₁ and T₂)',
    'Bunsen burner',
    'Digital stopwatch',
  ],
  procedure: [
    'Place the poor-conductor sample disc cleanly between the steam chamber and the lower metal disc.',
    'Light the Bunsen burner and heat the steam chamber until steady-state temperatures T₁ and T₂ are reached.',
    'Remove the steam chamber and allow the metal disc to cool from above T₂ through T₂.',
    'Record temperature versus time automatically or manually using the stopwatch.',
    'Plot the cooling curve (Temperature vs Time) and determine the tangent slope (dT/dt) at T₂.',
    'Substitute m, s, d, A, T₁, T₂, and dT/dt to calculate K and its percentage error.',
  ],
  discussion: [
    'Using a thin specimen with wide surface area ensures measurable steady heat flow despite low K.',
    'Thermal contact between the discs and specimen should be uniform with no air gaps.',
    'Cooling data must span several degrees above and below T₂ so the tangent slope at T₂ is well defined.',
    'Radiation losses are modeled accurately via Newton’s law of cooling.',
  ],
  precautions: [
    'Use a thin, uniform sample disc with clean flat faces.',
    'Make sure there are no air gaps between the steam chamber, specimen, and brass disc.',
    'Wait until true steady state is reached before recording final T₁ and T₂ values.',
    'Use a little glycerine or safe thermal paste in the thermometer wells for good thermal contact.',
    'Record cooling readings regularly from several degrees above T₂ to several degrees below T₂.',
    'Draw the tangent at T₂ carefully to obtain an accurate slope dT/dt.',
  ],
};
