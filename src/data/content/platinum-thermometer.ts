import type { LabReportContent, VivaItem } from '../sharedTexts';

export const PLATINUM_THERMOMETER_TEXTS = {
  title: 'Platinum Resistance Thermometer',
  subtitle: 'Callendar & Griffiths Bridge · Ice Point, Steam Point & α',
  objective:
    'Measure the electrical resistance of a platinum wire coil at the ice point (R₀), steam point (R₁₀₀), known bath temperatures, and an unknown bath (Rₜ) using a Callendar–Griffiths bridge to find the unknown temperature t and temperature coefficient α.',
  apparatusHeading: 'Apparatus Setup (Callendar & Griffiths Bridge & Platinum Tube)',
  tableHeading: 'Observation Table (Callendar–Griffiths Bridge Readings)',
  vivaHeading: 'Viva Questions & Answers (Platinum Resistance Thermometer)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const PLATINUM_THERMOMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the working principle of a Platinum Resistance Thermometer?',
    answer:
      'The electrical resistance of pure platinum increases smoothly and reproducibly with temperature: Rₜ = R₀(1 + αt). By measuring R₀ at 0°C, R₁₀₀ at 100°C, and Rₜ at an unknown bath, we determine the temperature t = 100(Rₜ − R₀) / (R₁₀₀ − R₀).',
  },
  {
    id: 2,
    question: 'Why are compensating (dummy) leads used in a Callendar and Griffiths bridge?',
    answer:
      'The long copper leads connecting the platinum coil inside the hot bath change resistance with temperature. Identical dummy leads placed in the opposite arm of the bridge inside the same stem cancel out the lead resistance at every temperature.',
  },
  {
    id: 3,
    question: 'Why must only a very small current be passed through the platinum coil?',
    answer:
      'A large current causes Joule heating (I²R) inside the fine platinum wire, raising its temperature above the surrounding bath. Keeping the bridge current very small (only a few milliamperes) prevents self-heating error.',
  },
  {
    id: 4,
    question: 'Why is platinum preferred over copper or iron for resistance thermometry?',
    answer:
      'Pure platinum has a high melting point (~1768°C), does not oxidize or corrode easily, can be drawn into uniform fine wire, and shows a highly stable, nearly linear resistance–temperature relation over a wide range (−200°C to 1200°C).',
  },
  {
    id: 5,
    question: 'What is the role of the two equal ratio arms P and Q in the Callendar–Griffiths bridge?',
    answer:
      'Because P = Q, at null balance the total resistance on the left side of the jockey equals the total resistance on the right side. This directly cancels the dummy and coil lead resistances and simplifies the bridge equation to Rₜ = R_box + 2ρ(l − 50).',
  },
  {
    id: 6,
    question: 'How is the temperature coefficient of resistance α found from the R vs t graph?',
    answer:
      'Since R(t) = R₀ + (R₀α)t, plotting resistance R against temperature t produces a straight line with slope m = dR/dt = R₀α and y-intercept R₀. Dividing the slope by R₀ gives α = slope / R₀, which is about 0.00385 °C⁻¹ for pure platinum.',
  },
  {
    id: 7,
    question: 'Why is the platinum wire wound doubly (non-inductively) on a mica cross?',
    answer:
      'Winding the wire back on itself (non-inductive bifilar winding) cancels magnetic self-inductance so the galvanometer does not kick when the battery key is pressed. Mica provides rigid heat-resistant electrical insulation without straining the wire.',
  },
  {
    id: 8,
    question: 'Why should the null balance point be kept near the centre of the bridge wire?',
    answer:
      'Choosing the resistance box value R_box so the jockey balances near the middle (around 30–70 cm) minimizes fractional end-correction and scale reading errors, giving the highest bridge sensitivity.',
  },
];

export const PLATINUM_THERMOMETER_REPORT: LabReportContent = {
  objective:
    'To determine the unknown bath temperature (t) and the temperature coefficient of resistance (α) of pure platinum using a Platinum Resistance Thermometer and a Callendar–Griffiths bridge.',
  theory: [
    'The electrical resistance of a pure platinum coil varies almost linearly with temperature t (°C) according to Rₜ = R₀(1 + αt), where R₀ is the resistance at the ice point (0°C) and α is the temperature coefficient of resistance (standard pure platinum α₀ ≈ 0.00385 °C⁻¹).',
    'In a Callendar–Griffiths equal-arm Wheatstone bridge (P = Q), identical compensating dummy leads in the resistance-box arm cancel the resistance of the thermometer leads at all bath depths and temperatures. At null balance (zero galvanometer deflection), Rₜ = R_box + 2ρ(l − 50), where ρ is the bridge wire resistance per cm and l is the jockey position on the 100 cm wire.',
    'From measured ice-point resistance R₀, steam-point resistance R₁₀₀, and unknown-bath resistance Rₜ, the platinum-scale temperature is t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀). Plotting R versus t for known baths yields a straight line whose slope m = dR/dt gives α = slope / R₀.',
  ],
  formula: 'Rₜ = R_box + 2ρ(l − 50)  |  t = 100·(Rₜ − R₀)/(R₁₀₀ − R₀)  |  α = slope / R₀',
  apparatus: [
    'Platinum Resistance Thermometer (fine pure platinum wire wound non-inductively on a mica frame inside a porcelain/glass stem with platinum and compensating leads)',
    'Callendar and Griffiths bridge with equal ratio arms (P = Q = 10 Ω), calibrated 100 cm slide wire (ρ = 0.02 Ω/cm), and sliding jockey J',
    'Fractional / decade resistance box (R_box), sensitive centre-zero galvanometer (G), low-voltage DC cell with series limiting resistor (~5 mA), and tapping key',
    'Crushed pure ice bath (0°C), steam hypsometer (100°C), constant-temperature water/oil baths, and an unknown-temperature bath',
  ],
  procedure: [
    'Connect the platinum thermometer leads (P, P) to the right arm and the compensating dummy leads (C, C) in series with the resistance box R_box in the left arm of the Callendar–Griffiths bridge.',
    'Include a protective resistor with the DC cell so only a very small current (~5 mA) flows through the platinum coil, avoiding self-heating. Check all bridge connections tightly.',
    'Immerse the platinum thermometer stem into a melting pure ice bath (0°C) and wait until thermal equilibrium is reached.',
    'Select a suitable resistance box value R_box (such as 10 Ω), tap the jockey gently along the 100 cm slide wire until the centre-zero galvanometer reads exact zero deflection, and note l and R₀ = R_box + 2ρ(l − 50).',
    'Transfer the thermometer to known constant-temperature baths (e.g., 25°C, 50°C, 75°C) and the steam hypsometer (100°C). At each bath, wait for steady temperature, adjust R_box so null stays near the centre of the wire, balance the galvanometer to zero, and record Rₜ.',
    'Place the thermometer into the unknown-temperature bath, allow it to reach thermal equilibrium, balance the Callendar–Griffiths bridge carefully, and record R_unknown.',
    'Plot resistance R (Ω) on the y-axis against known temperature t (°C) on the x-axis. Draw the best-fit straight line, calculate its slope m = dR/dt, and compute α = slope / R₀.',
    'Calculate the unknown bath temperature using t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀) and find the percentage error of your measured α against the standard value of pure platinum (0.00385 °C⁻¹).',
  ],
  discussion: [
    'The straight-line plot of platinum resistance R versus temperature t confirms the linear relation Rₜ = R₀(1 + αt) over the 0–100°C range, allowing accurate extraction of the temperature coefficient α = slope / R₀.',
    'Equal ratio arms and compensating dummy leads automatically eliminate variable lead resistance as the thermometer moves between ice, warm baths, and steam.',
    'Maintaining a small excitation current (~5 mA), waiting for full thermal equilibrium in each bath, and balancing near the centre of the calibrated bridge wire keep errors against standard α₀ ≈ 0.00385 °C⁻¹ very small.',
  ],
  precautions: [
    'SMALL CURRENT (NO SELF-HEATING): Keep the bridge current very small (~5 mA) and close the tapping key only briefly while testing null so Joule heating (I²R) does not warm the platinum wire above the bath temperature.',
    'Allow the platinum thermometer tube enough time in each bath (ice, water, steam, or unknown) so the coil reaches true thermal equilibrium before recording the balance point.',
    'Always connect the compensating (dummy) leads in series with the resistance box arm so copper lead resistance cancels automatically at every bath temperature.',
    'Choose the resistance box value R_box so the null point lies near the middle of the 100 cm bridge wire (roughly 30–70 cm) to reduce end-error and scale uncertainty.',
    'Tap the sliding jockey gently onto the wire instead of scraping it along the surface, which would wear the wire and make its resistance per unit length ρ non-uniform.',
    'Keep all binding screws clean and tight, and use clean crushed ice made from distilled water for the 0°C ice point and steady atmospheric steam for the 100°C steam point.',
  ],
};
