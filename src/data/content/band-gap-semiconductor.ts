import { LabReportContent, VivaItem } from '../sharedTexts';

export const BG_TEXTS = {
  objective:
    'To determine the energy band gap (E_g) of a germanium (Ge) p-n junction semiconductor diode by measuring its reverse saturation current I_s as a function of absolute temperature T.',
  formulaBanner:
    'I_s = I₀ exp(−E_g / 2k_B T)  |  ln(I_s) = −(E_g / 2k_B)(1/T) + C  |  E_g = −2 k_B × slope',
};

export const BG_PRECAUTIONS: string[] = [
  'Keep the reverse-bias DC supply and oil-bath heater OFF while placing the Ge diode and thermometer probe inside the bath.',
  'Connect the p-n junction diode strictly in reverse bias (n-region to positive terminal, p-region to negative terminal) so only minority-carrier saturation current flows.',
  'Maintain a constant reverse-bias voltage (e.g., 2.0 V) throughout the entire temperature sweep.',
  'Never heat a germanium diode above 80–85 °C (353–358 K) to avoid thermal runaway or permanent junction damage.',
  'Allow the oil bath and thermometer to stabilize at each temperature before reading the microammeter so the junction is in thermal equilibrium.',
  'Use absolute temperature T in kelvin (T = °C + 273.15) when computing 1000/T and extracting E_g from the Arrhenius slope.',
];

export const BG_REPORT: LabReportContent = {
  objective: BG_TEXTS.objective,
  theory: [
    'In a reverse-biased semiconductor p-n junction diode, majority carriers are pulled away from the depletion region, leaving only thermally generated minority carriers to drift across the junction. This small reverse saturation current I_s depends strongly on absolute temperature T because the intrinsic carrier concentration increases exponentially with temperature.',
    'In the extrinsic-to-intrinsic transition range typically studied for a germanium diode (303–353 K), the reverse saturation current obeys the Arrhenius relation I_s = I₀ exp(−E_g / (2 k_B T)), where E_g is the forbidden energy band gap and k_B = 8.6173 × 10⁻⁵ eV/K is Boltzmann’s constant.',
    'Taking natural logarithms gives ln(I_s) = ln(I₀) − (E_g / (2 k_B)) · (1/T). Plotting ln(I_s) against 1000/T (in K⁻¹) yields a straight line with negative slope m = −E_g / (2000 k_B).',
    'The forbidden energy band gap is therefore E_g = −2 k_B × (1000 m) = −2000 k_B m in electron-volts (eV), which for germanium compares closely with the accepted textbook value of 0.66 eV.',
  ],
  formula: 'ln(I_s) = −(E_g / 2k_B)(1/T) + C   |   E_g = −2 k_B × slope(ln I_s vs 1/T)',
  apparatus: [
    'Reverse-biased Germanium (Ge) p-n junction diode sealed in a glass/metal test tube',
    'Temperature-controlled oil bath / electric oven (30–80 °C)',
    'Calibrated digital thermometer (0.1 °C resolution, kelvin readout)',
    'Regulated DC reverse-bias power supply (1.0–5.0 V)',
    'Digital microammeter (0–2000 µA, 0.01 µA resolution)',
  ],
  procedure: [
    'Inspect the reverse-bias circuit and confirm the germanium diode and thermometer bulb sit together inside the oil bath with power initially OFF.',
    'Set a fixed reverse-bias voltage (e.g., 2.0 V) and switch the DC supply and bath heater ON.',
    'Wait for the bath temperature to stabilize at 30 °C (303.15 K), then read and record the reverse saturation current I_s (µA) on the microammeter.',
    'Raise the oil-bath temperature in 10 °C steps (40, 50, 60, 70, and 80 °C), pausing at each step for thermal equilibrium and recording T (K) and I_s (µA).',
    'Compute 1000/T (K⁻¹) and ln(I_s) for each observation and plot ln(I_s) against 1000/T.',
    'Find the straight-line slope m = Δ(ln I_s) / Δ(1000/T) and calculate E_g = −2000 k_B m in eV, then compare with 0.66 eV for germanium.',
  ],
  discussion: [
    'The strongly linear plot of ln(I_s) versus 1000/T confirms that reverse saturation current in a germanium diode is governed by thermally excited minority carriers crossing the forbidden energy gap.',
    'Because thermal generation rises exponentially with temperature, measuring across at least 40–50 K gives a wide lever arm in 1000/T and minimizes slope uncertainty.',
  ],
  precautions: BG_PRECAUTIONS,
};

export const BG_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the energy band gap E_g of a semiconductor?',
    answer:
      'The energy band gap E_g is the forbidden energy difference between the top of the valence band and the bottom of the conduction band that an electron must overcome to become a free charge carrier.',
  },
  {
    id: 2,
    question: 'Why is the diode connected in reverse bias rather than forward bias in this experiment?',
    answer:
      'In reverse bias, majority carriers are blocked and the current equals the minority-carrier saturation current I_s, which depends exponentially on temperature through exp(−E_g / 2k_B T) and is nearly independent of small applied voltage.',
  },
  {
    id: 3,
    question: 'Why does reverse saturation current increase rapidly when temperature rises?',
    answer:
      'Higher thermal energy breaks more covalent bonds in the crystal lattice, exponentially increasing the number of thermally generated electron-hole pairs (minority carriers) available to cross the reverse-biased junction.',
  },
  {
    id: 4,
    question: 'Why is a germanium diode preferred over a silicon diode for an oil-bath experiment below 80 °C?',
    answer:
      'Germanium has a smaller band gap (~0.66 eV) than silicon (~1.12 eV), so its reverse saturation current lies in the easily measurable microampere range between 30 °C and 80 °C, whereas silicon produces nanoampere currents.',
  },
  {
    id: 5,
    question: 'Why does the factor of 2 appear in the denominator of exp(−E_g / 2k_B T)?',
    answer:
      'In an intrinsic or generation-dominated regime, electrons and holes are created in pairs and the Fermi level lies near the middle of the band gap, making the intrinsic carrier density n_i proportional to exp(−E_g / 2k_B T).',
  },
  {
    id: 6,
    question: 'Why is 1000/T plotted on the horizontal axis instead of 1/T?',
    answer:
      'Multiplying 1/T by 1000 converts tiny numbers like 0.00303 K⁻¹ into clean readable ticks like 3.03 K⁻¹ without changing linearity; the slope wrt 1/T is simply 1000 times the plotted slope.',
  },
  {
    id: 7,
    question: 'Why must the diode and thermometer bulb be kept close together inside the oil bath?',
    answer:
      'Oil provides uniform thermal conduction; keeping the diode and thermometer side by side ensures the measured bath temperature accurately equals the actual p-n junction temperature.',
  },
  {
    id: 8,
    question: 'What happens if the germanium diode is heated far above 85 °C?',
    answer:
      'Excessive minority-carrier current can cause self-heating and thermal runaway, which distorts the junction temperature and can permanently damage the diode.',
  },
];
