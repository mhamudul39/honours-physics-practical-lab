import { LabReportContent, VivaItem } from '../sharedTexts';

export const SB_TEXTS = {
  objective:
    'To verify the Stefan-Boltzmann fourth-power law of thermal radiation (P ∝ T⁴) by plotting log₁₀(P) against log₁₀(T) for an electrically heated emitter inside an evacuated chamber, and to determine the Stefan-Boltzmann constant σ.',
  formulaBanner:
    'P = V I = ε σ A (T⁴ − T₀⁴)   |   log₁₀(P) = n log₁₀(T) + C   (n ≈ 4)   |   σ = P / [ε A (T⁴ − T₀⁴)]',
};

export const SB_PRECAUTIONS: string[] = [
  'Keep the DC heater power supply OFF while inspecting the evacuated radiation enclosure, voltmeter, ammeter, and optical pyrometer alignment.',
  'Allow the glowing emitter to reach thermal steady state at each set temperature T so electrical input power V·I equals net radiated power.',
  'Maintain high vacuum inside the glass enclosure so convective heat losses are eliminated and energy loss is governed by radiation.',
  'Keep the same emitter (disc or tungsten filament) installed throughout a complete set of temperature readings.',
  'Use temperatures well above ambient (T ≥ 1000 K) so T₀⁴ is tiny compared to T⁴ and the log₁₀(P) vs log₁₀(T) plot remains cleanly linear.',
  'Reduce the heater supply gradually to zero before switching off power to avoid thermal shock to the hot filament.',
];

export const SB_REPORT: LabReportContent = {
  objective: SB_TEXTS.objective,
  theory: [
    'According to the Stefan-Boltzmann law, the net thermal power P radiated by a body of surface area A, total hemispherical emissivity ε, and absolute temperature T inside an evacuated blackened enclosure at ambient temperature T₀ is P = ε σ A (T⁴ − T₀⁴), where σ = 5.670 × 10⁻⁸ W m⁻² K⁻⁴ is the Stefan-Boltzmann constant.',
    'In thermal equilibrium inside an evacuated chamber (eliminating air convection), the steady-state electrical power supplied to the heated radiator, P = V · I, balances the net radiated power: V · I = ε σ A (T⁴ − T₀⁴).',
    'At high temperatures (T ≥ 1000 K while T₀ = 300 K), T₀⁴ / T⁴ < 0.01, so P ≈ ε σ A Tⁿ with theoretical exponent n = 4. Taking common logarithms of both sides yields log₁₀(P) = n log₁₀(T) + log₁₀(ε σ A).',
    'Plotting log₁₀(P) against log₁₀(T) produces a straight line whose slope directly tests the fourth-power exponent n ≈ 4.00. Individually, each steady-state reading yields σ = P / [ε A (T⁴ − T₀⁴)], whose average gives the experimental Stefan-Boltzmann constant.',
  ],
  formula: 'P = V I = ε σ A (T⁴ − T₀⁴)   |   log₁₀(P) = 4 log₁₀(T) + const',
  apparatus: [
    'Evacuated blackbody radiation chamber containing a blackened radiation disc or incandescent tungsten filament',
    'Optical pyrometer / calibrated thermocouple reading absolute emitter temperature T (1000–2200 K)',
    'Regulated variable DC heater power supply (0–30 V, 0–3 A)',
    'Precision digital DC voltmeter (V) connected across the emitter terminals',
    'Precision digital DC ammeter (I) connected in series with the emitter',
  ],
  procedure: [
    'Verify the evacuated emitter chamber, DC power supply, voltmeter, and ammeter connections with power initially OFF.',
    'Select the emitter (Blackened Disc A or Tungsten Filament B) and switch the DC heater supply ON.',
    'Adjust the emitter temperature to 1000 K, allow steady state to be reached, and record T (K), terminal voltage V (V), and heater current I (A).',
    'Repeat the steady-state measurement across at least 5–6 distinct temperatures up to 2200 K (e.g., 1000, 1200, 1400, 1600, 1800, 2000, 2200 K).',
    'Calculate radiated power P = V · I (W), log₁₀(T), log₁₀(P), and individual σ = P / [ε A (T⁴ − T₀⁴)] for each row.',
    'Plot log₁₀(P) vs log₁₀(T), determine the linear slope n to verify the T⁴ law, compute the mean σ, and evaluate percentage errors.',
  ],
  discussion: [
    'The linear log₁₀(P) versus log₁₀(T) graph with slope close to 4.00 verifies that total radiant emittance scales as the fourth power of absolute temperature.',
    'Minor discrepancies arise from slight conduction losses through lead wires, temperature dependence of emissivity ε, and pyrometer reading uncertainty.',
  ],
  precautions: SB_PRECAUTIONS,
};

export const SB_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'State the Stefan-Boltzmann law of thermal radiation.',
    answer:
      'The total thermal energy radiated per unit surface area per unit time by a blackbody is directly proportional to the fourth power of its absolute temperature: E = σ T⁴ (and for a real body of emissivity ε and area A in surroundings at T₀, P = ε σ A (T⁴ − T₀⁴)).',
  },
  {
    id: 2,
    question: 'Why must the emitter be placed inside an evacuated glass enclosure?',
    answer:
      'Evacuating the chamber removes air so heat cannot escape by convection; thus practically all steady-state electrical input power V·I leaves as thermal radiation.',
  },
  {
    id: 3,
    question: 'Why do we plot log₁₀(P) against log₁₀(T) instead of P against T directly?',
    answer:
      'A power law P = k Tⁿ transforms into a straight line log₁₀(P) = n log₁₀(T) + log₁₀(k), allowing the exponent n to be read directly as the slope of a linear regression fit.',
  },
  {
    id: 4,
    question: 'Why can the ambient term T₀⁴ often be neglected in the log-log slope at T ≥ 1000 K?',
    answer:
      'Because temperature enters to the fourth power, at T = 1000 K and T₀ = 300 K the ratio (T₀/T)⁴ = (0.3)⁴ = 0.0081 (less than 1%), and at 2000 K it is only 0.05%.',
  },
  {
    id: 5,
    question: 'What is emissivity ε, and what are its possible values?',
    answer:
      'Emissivity ε is the ratio of radiant power emitted by a real surface to that emitted by an ideal blackbody at the same temperature. It is dimensionless and lies between 0 (perfect reflector) and 1 (ideal blackbody).',
  },
  {
    id: 6,
    question: 'Why does the visual color of the glowing emitter shift from dull red to bright yellow-white as T rises?',
    answer:
      'By Wien’s displacement law (λ_max T = b), raising absolute temperature shifts the peak of the Planck emission spectrum toward shorter visible wavelengths, moving from red through orange and yellow toward white.',
  },
  {
    id: 7,
    question: 'What are the SI units and accepted value of the Stefan-Boltzmann constant σ?',
    answer:
      'The Stefan-Boltzmann constant has SI units of W m⁻² K⁻⁴ (watts per square meter per kelvin to the fourth) and an accepted value of 5.670 × 10⁻⁸ W m⁻² K⁻⁴.',
  },
  {
    id: 8,
    question: 'What causes a slight downward or upward deviation of the experimental slope from exactly 4.00 in a real lab?',
    answer:
      'Heat conduction along electrical support leads (proportional to T − T₀ rather than T⁴) lowers the apparent slope at low temperatures, while an emissivity ε that rises slowly with temperature (as in tungsten) can raise the apparent slope slightly above 4.',
  },
];
