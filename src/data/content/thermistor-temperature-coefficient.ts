import type { LabReportContent, VivaItem } from '../sharedTexts';

export const THERMISTOR_TEXTS = {
  title: 'Thermistor Temperature Coefficient',
  objective:
    'To measure the electrical resistance R of a Negative Temperature Coefficient (NTC) thermistor across a range of water-bath temperatures, verify the exponential law R = R₀ exp[B(1/T − 1/T₀)] via a linear ln(R) vs 1000/T plot, and determine the material constant B and temperature coefficient of resistance α = −B/T².',
  formulaBanner: 'R = R₀ exp[B(1/T − 1/T₀)]  |  ln(R) = B(1/T) + c  |  α = −B / T²',
};

export const THERMISTOR_PRECAUTIONS: string[] = [
  'Stir the water bath gently and allow thermal equilibrium for at least 30 seconds at each temperature step before reading the digital ohmmeter.',
  'Immerse the NTC thermistor probe and the thermometer bulb side-by-side at the same depth, without touching the heated beaker bottom or glass wall.',
  'Keep the thermistor probe leads insulated and dry so water leakage does not place a parallel shunt resistance across the thermistor.',
  'Use a low-current digital ohmmeter range to avoid self-heating of the thermistor bead by the measuring current.',
  'Record temperatures across a wide span (e.g., 30 °C to 90 °C) to obtain an accurate slope B from the ln(R) vs 1000/T graph.',
];

export const THERMISTOR_REPORT: LabReportContent = {
  objective: THERMISTOR_TEXTS.objective,
  apparatus: [
    'NTC semiconductor thermistor probe (10 kΩ, 4.7 kΩ, or 47 kΩ nominal at 25 °C) in waterproof glass sheath',
    'Temperature-controlled water bath beaker with electric immersion heater and stirrer',
    'Precision laboratory thermometer (0 – 100 °C, resolution 0.1 °C)',
    'Digital ohmmeter (auto-ranging 100 Ω – 100 kΩ, low test current)',
    'Retort stand, probe clamps, and shielded test leads',
  ],
  theory: [
    'A Negative Temperature Coefficient (NTC) thermistor is a sintered metal-oxide semiconductor whose electrical resistance decreases sharply as temperature rises. Unlike metals—where increased lattice scattering raises resistance—heating a semiconductor exponentially excites more charge carriers into the conduction band.',
    'Over laboratory temperature ranges (25 °C – 100 °C), the resistance obeys the Beta-parameter exponential equation: R(T) = R₀ exp[B(1/T − 1/T₀)], where T is the absolute temperature in Kelvin (T = t_°C + 273.15), R₀ is the nominal resistance at reference temperature T₀ = 298.15 K (25 °C), and B is the characteristic material constant in Kelvin (related to activation energy E_a by B = E_a / k_B).',
    'Taking natural logarithms linearizes the relation: ln(R) = B·(1/T) + [ln(R₀) − B/T₀]. Plotting ln(R) against 1/T (or 1000/T) yields a straight line whose slope equals B (or B/1000 when plotted against 1000/T).',
    'The fractional temperature coefficient of resistance is defined as α(T) = (1/R)(dR/dT) = −B / T². Because B > 0, α is negative (typically −3.5 %/K to −4.8 %/K near 25 °C), making NTC thermistors roughly ten times more sensitive than metallic RTDs.',
  ],
  formula: 'R(T) = R₀ exp[B(1/T − 1/T₀)],   B = d(ln R)/d(1/T),   α(T) = −B / T²',
  procedure: [
    'Mount the waterproof NTC thermistor probe and precision thermometer side-by-side inside the water bath beaker using a retort stand.',
    'Connect the thermistor leads to the digital ohmmeter while keeping the heater and meter power switched OFF.',
    'Switch ON the water bath heater and digital ohmmeter, and allow the bath to stabilize at the starting temperature (e.g., 25–30 °C).',
    'Record the bath temperature T (°C and K) and the corresponding thermistor resistance R (Ω), then calculate 1000/T (K⁻¹) and ln(R).',
    'Heat the water bath in steady increments (e.g., every 10 °C up to 90 °C), stirring gently and waiting for thermal equilibrium before recording each (T, R) reading.',
    'Plot ln(R) versus 1000/T, determine the straight-line slope to obtain material constant B (K), calculate α = −B/T² at T₀ = 298.15 K, and compare with the reference datasheet value.',
  ],
  precautions: THERMISTOR_PRECAUTIONS,
  discussion: [
    'The resistance of the NTC thermistor decreases exponentially with rising water-bath temperature, confirming semiconductor carrier excitation. Plotting ln(R) versus 1000/T produces a straight line (R² ≈ 1) whose slope yields the material constant B and negative temperature coefficient α = −B/T² in close agreement with the probe rating.',
  ],
};

export const THERMISTOR_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the resistance of an NTC thermistor decrease as temperature increases?',
    answer:
      'An NTC thermistor is made of sintered transition-metal oxide semiconductors. Raising temperature exponentially increases the thermally excited free carrier concentration n ∝ exp(−E_a / k_B T), which overwhelms the mild decrease in mobility and causes resistance to drop steeply.',
  },
  {
    id: 2,
    question: 'What is the physical meaning of the thermistor material constant B?',
    answer:
      'The constant B (measured in Kelvin) equals E_a / k_B (or E_g / 2k_B for an intrinsic semiconductor), where E_a is the thermal activation energy for conduction and k_B is Boltzmann’s constant. A larger B means steeper resistance sensitivity to temperature.',
  },
  {
    id: 3,
    question: 'Why must temperature be converted to Kelvin (T = t_°C + 273.15) before plotting ln(R) vs 1/T?',
    answer:
      'The Boltzmann thermal excitation factor exp(B/T) depends strictly on absolute thermodynamic temperature T in Kelvin; using Celsius would fail mathematically and even diverge at 0 °C.',
  },
  {
    id: 4,
    question: 'Define the temperature coefficient of resistance α and explain why it is negative for an NTC thermistor.',
    answer:
      'α = (1/R)(dR/dT) is the fractional change in resistance per Kelvin. Differentiating R = R₀ exp[B(1/T − 1/T₀)] gives α = −B / T², which is negative because resistance decreases as temperature increases.',
  },
  {
    id: 5,
    question: 'Is α constant across all temperatures for a thermistor?',
    answer:
      'No. Because α(T) = −B / T², its magnitude decreases as temperature increases (for example, a 3950 K thermistor has α = −4.44 %/K at 25 °C but −2.99 %/K at 90 °C).',
  },
  {
    id: 6,
    question: 'What is self-heating error in a thermistor experiment and how is it minimized?',
    answer:
      'If the ohmmeter passes too much current through the thermistor, Joule heating (I²R) raises the bead temperature above the surrounding water bath and lowers the measured resistance. Using a low-current digital ohmmeter and good thermal immersion minimizes this error.',
  },
  {
    id: 7,
    question: 'Why is the thermistor placed next to the thermometer bulb in a stirred water bath?',
    answer:
      'Water baths develop vertical thermal gradients during heating. Stirring homogenizes the water temperature, and keeping both probes at the same immersion depth ensures the thermometer accurately reads the thermistor’s true temperature.',
  },
  {
    id: 8,
    question: 'How does the sensitivity of an NTC thermistor compare with a platinum resistance thermometer (Pt100)?',
    answer:
      'Near room temperature, an NTC thermistor has |α| ≈ 3.5–4.7 %/K, whereas a metallic platinum RTD has α ≈ +0.385 %/K—making the thermistor roughly ten times more sensitive, though non-linear over wide spans.',
  },
];
