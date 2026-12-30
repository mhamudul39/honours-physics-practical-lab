import type { LabReportContent, VivaItem } from '../sharedTexts';

export const GE_FP_TEXTS = {
  pageTitle: 'Four-Probe Resistivity and Band Gap of Germanium',
  objective:
    'To measure the temperature dependence of the electrical resistivity ρ(T) of a Germanium crystal slice using the collinear four-probe method inside a controlled heating oven, plot ln(σ) versus 1000/T, and determine the forbidden energy band gap E_g of Germanium.',
  formulaSummary:
    'ρ_0 = 2πs(V/I)  |  ρ = ρ_0 / G_7(W/s)  |  σ = 1/ρ  |  ln(σ) = ln(σ_0) − (E_g / 2k_B)(1/T)  |  E_g = −2000 k_B × slope',
} as const;

export const GE_FP_PRECAUTIONS: string[] = [
  'Pass a small, constant outer-probe current (typically 1–5 mA) so Joule self-heating of the Germanium crystal does not distort the oven temperature reading.',
  'Allow the heating chamber and thermometer to stabilize at each target temperature before reading the inner-probe voltage V, avoiding thermal lag between the sensor and wafer.',
  'Keep the four spring-loaded probes collinear, equally spaced (spacing s), and gently pressed onto the crystal surface without scratching or cracking the brittle Germanium wafer.',
  'Ensure the Germanium slice rests cleanly on its insulating mica sheet so the non-conducting bottom boundary condition for G_7(W/s) remains valid.',
  'Do not overheat the oven above 150 °C, as excessive temperature can damage the probe spring contacts, thermocouple insulation, or solder joints.',
  'Measure the inner-probe potential difference V using a high-input-impedance digital millivoltmeter so virtually zero current is drawn through the inner voltage probes (eliminating contact resistance errors).',
];

export const GE_FP_REPORT: LabReportContent = {
  objective: GE_FP_TEXTS.objective,
  theory: [
    'In the collinear four-probe method, a regulated DC current I is passed through the two outer probes (1 and 4) while the floating potential drop V is measured across the two inner probes (2 and 3) separated by equal spacing s. Because the high-input-impedance millivoltmeter draws negligible current, probe-contact resistance does not affect the measured voltage V.',
    'For a semi-infinite sample, the uncorrected resistivity is ρ_0 = 2πs(V/I). For a finite Germanium wafer of thickness W resting on a non-conducting mica base, image charges confine current flow laterally, and the corrected resistivity is ρ = ρ_0 / G_7(W/s), where G_7(W/s) ≈ (2s/W) ln(2) for thin wafers (W ≪ s) and approaches 1 for thick blocks.',
    'In the intrinsic temperature regime of Germanium (25–150 °C), thermal excitation of electron-hole pairs obeys σ(T) = 1/ρ(T) = σ_0 exp(−E_g / 2k_B T). Taking natural logarithms gives ln(σ) = ln(σ_0) − (E_g / 2000 k_B)(1000/T). A straight-line regression of ln(σ) against 1000/T yields a negative slope m (in K), from which E_g = −2000 k_B m (accepted value 0.66 eV for Germanium).',
  ],
  formula:
    'ρ_0 = 2πs (V / I)  |  ρ = ρ_0 / G_7(W/s)  |  σ = 1 / ρ  |  ln(σ) = ln(σ_0) − (E_g / 2k_B)(1/T)  |  E_g = −2000 k_B × slope',
  apparatus: [
    'Four-probe arrangement with four collinear, equally spaced spring-loaded tungsten probes (spacing s = 0.15–0.25 cm)',
    'Intrinsic Germanium single-crystal wafer of known thickness W resting on an insulating mica base',
    'Cylindrical electric oven (heating chamber) with PID temperature controller (25–150 °C) and RTD thermometer',
    'Regulated constant-current DC power supply (1–5 mA) connected across outer probes 1 and 4',
    'High-input-impedance digital millivoltmeter (0.01 mV resolution) connected across inner probes 2 and 3',
  ],
  procedure: [
    'Place the Germanium crystal wafer on the insulating mica base of the four-probe assembly and gently lower the four collinear probes onto the wafer centre.',
    'Insert the four-probe assembly and thermometer into the heating oven and connect the constant-current source to outer probes 1 & 4 and the millivoltmeter to inner probes 2 & 3.',
    'Confirm Power starts OFF, then switch ON the four-probe unit, set a small constant outer-probe current I (e.g., 2.0 mA), and record the room-temperature (~25 °C) inner-probe voltage V.',
    'Raise the oven temperature in regular steps from 25 °C up to 145 °C (taking at least 5–7 well-spaced points), allowing temperature to stabilize at each step before recording T and V.',
    'Compute ρ_0 = 2πs(V/I), apply the Valdes thickness correction ρ = ρ_0 / G_7(W/s), evaluate conductivity σ = 1/ρ, and tabulate 1000/T (K⁻¹) and ln(σ).',
    'Plot ln(σ) versus 1000/T, determine the best-fit straight-line slope m (in K), compute E_g = −2000 k_B m in eV, compare with the accepted 0.66 eV, and switch the oven OFF.',
  ],
  discussion: [
    'As oven temperature increased, thermal agitation excited exponentially more electrons across the 0.66 eV forbidden gap from the valence band into the conduction band of Germanium, causing ρ(T) to fall steeply and σ(T) to rise.',
    'Because exponential carrier concentration growth dominates over phonon-scattering mobility variation in the intrinsic regime, ln(σ) versus 1000/T formed a linear Arrhenius plot whose negative slope accurately yielded the band gap E_g of Germanium.',
  ],
  precautions: GE_FP_PRECAUTIONS,
};

export const GE_FP_VIVA: VivaItem[] = [
  {
    id: 1,
    question:
      'Why is the four-probe method preferred over a two-probe measurement for determining the resistivity of a Germanium crystal?',
    answer:
      'In a two-probe measurement, the same pair of contacts carries the current and senses the voltage, so contact resistance and spreading resistance add directly to the measured voltage. In the four-probe method, current passes through the outer probes while a high-impedance voltmeter measures potential across the inner probes with virtually zero current, eliminating contact resistance errors.',
  },
  {
    id: 2,
    question:
      'Why does the resistivity of Germanium decrease rapidly as temperature increases, unlike a metal?',
    answer:
      'In an intrinsic semiconductor like Germanium, raising temperature thermally excites an exponentially growing number of electron-hole pairs across the forbidden energy gap E_g (n_i ∝ exp(−E_g / 2k_B T)). This exponential rise in carrier density overwhelms the modest decrease in mobility from lattice scattering, so conductivity rises and resistivity drops sharply.',
  },
  {
    id: 3,
    question:
      'What is the physical meaning of the Valdes finite-thickness correction factor G_7(W/s)?',
    answer:
      'The simple expression ρ_0 = 2πs(V/I) assumes current spreads spherically into a semi-infinite block. When the wafer thickness W is smaller than the probe spacing s and sits on an insulating mica base, current is confined laterally like a thin sheet, inflating the measured voltage V by G_7(W/s) ≈ (2s/W) ln(2). Dividing ρ_0 by G_7(W/s) recovers the true bulk resistivity.',
  },
  {
    id: 4,
    question:
      'Why does the factor of 2 appear in the denominator of σ(T) = σ_0 exp(−E_g / 2k_B T)?',
    answer:
      'In an intrinsic semiconductor, each thermal excitation creates both a conduction-band electron and a valence-band hole (n = p = n_i). Because the mass-action law gives n·p = n_i² ∝ exp(−E_g / k_B T), taking the square root yields n_i ∝ exp(−E_g / 2k_B T), introducing the factor of 2 in the exponent.',
  },
  {
    id: 5,
    question:
      'What is the accepted energy band gap of Germanium, and how does it compare with Silicon?',
    answer:
      'Germanium has a forbidden energy band gap of approximately 0.66 eV (at 300 K), whereas Silicon has a wider band gap of about 1.12 eV. Because of its narrower gap, Germanium exhibits intrinsic conduction at lower oven temperatures (25–150 °C), making it ideal for this laboratory experiment.',
  },
  {
    id: 6,
    question:
      'Why do we plot ln(σ) against 1000/T instead of plotting σ directly against T?',
    answer:
      'Directly plotting σ versus T produces a steeply curved exponential graph whose exponent is hard to extract accurately. Plotting ln(σ) versus 1000/T linearizes the Arrhenius relation into y = c + m·x, allowing linear regression to extract E_g = −2000 k_B m cleanly while also keeping x-axis numbers conveniently scaled between about 2.3 and 3.4 K⁻¹.',
  },
  {
    id: 7,
    question:
      'What happens if the outer-probe current I is set too large during the experiment?',
    answer:
      'Excessive current causes I²R Joule heating inside the Germanium crystal, raising the local wafer temperature above the thermometer reading and causing minority-carrier injection near the probes. Both effects distort V and introduce systematic error into the calculated band gap.',
  },
  {
    id: 8,
    question:
      'Does the choice of wafer thickness W or probe spacing s change the slope of ln(σ) versus 1000/T?',
    answer:
      'No. Changing W or s multiplies ρ_0 by a temperature-independent geometric factor, which shifts ln(σ) vertically by a constant offset if uncorrected, and leaves the corrected σ(T) completely unchanged. Therefore the slope m and the extracted band gap E_g are intrinsic material properties independent of sample geometry.',
  },
];
