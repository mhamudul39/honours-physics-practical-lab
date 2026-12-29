import type { LabReportContent, VivaItem } from '../sharedTexts';

export const BEER_LAMBERT_TEXTS = {
  title: 'Beer-Lambert Law Spectrophotometer',
  objective:
    'To verify the Beer-Lambert law (A = ε c l) using a UV–Vis spectrophotometer by measuring transmittance T and absorbance A = −log₁₀(T) across known standard concentrations, determining the molar absorptivity ε from the calibration slope, and finding the concentration c_x of an unknown solution.',
  formulaBanner: 'T = I / I₀  |  A = −log₁₀(T)  |  A = ε · c · l  |  c_x = A_x / (ε · l)',
};

export const BEER_LAMBERT_PRECAUTIONS: string[] = [
  'Zero the spectrophotometer with a solvent blank cuvette (T = 100%, A = 0.000) before measuring colored solutions.',
  'Always handle the optical cuvette by its frosted sides and wipe the clear optical faces with lint-free lens tissue so fingerprints do not scatter the light beam.',
  'Set the monochromator wavelength to the absorption maximum λ_max of the solution to maximize sensitivity and keep the calibration curve strictly linear.',
  'Use dilute solutions keeping absorbance inside the optimal linear photometric range (0.1 ≤ A ≤ 1.2) to avoid stray-light and chemical-association deviations.',
  'Rinse the cuvette twice with a small volume of the next solution before filling it, and ensure no air bubbles cling to the optical path.',
];

export const BEER_LAMBERT_REPORT: LabReportContent = {
  objective: BEER_LAMBERT_TEXTS.objective,
  apparatus: [
    'Single-beam UV–Vis digital spectrophotometer (400 – 700 nm wavelength selector)',
    'Matched quartz/glass optical cuvettes (path length l = 1.0 cm or 2.0 cm)',
    'Standard stock and diluted solutions (KMnO₄, CuSO₄, or CoCl₂) plus distilled water blank',
    'Unknown concentration sample cuvette of the same solute',
    'Volumetric flasks, pipettes, and lint-free optical lens tissues',
  ],
  theory: [
    'When a monochromatic light beam of incident intensity I₀ passes through a homogeneous absorbing solution of molar concentration c inside a cuvette of optical path length l, each thin slice absorbs a constant fraction of the local intensity: dI/dx = −k c I.',
    'Integrating across the path length l yields the Beer-Lambert exponential attenuation law: I = I₀ · 10^(−ε c l). The fractional transmittance is T = I / I₀ (often read as percent transmittance %T = 100 T).',
    'Defining absorbance (optical density) as A = −log₁₀(T) = log₁₀(I₀ / I) linearizes the relation to A = ε c l, where ε is the molar absorptivity (molar extinction coefficient, in L·mol⁻¹·cm⁻¹) characteristic of the absorbing species at wavelength λ.',
    'Plotting absorbance A against standard concentration c yields a straight line passing through the origin with slope m = ε l (or ε l / 1000 when c is expressed in mM). Once ε is determined from the calibration slope, the concentration of an unknown sample with measured absorbance A_x is directly c_x = A_x / (ε l).',
  ],
  formula: 'T = I / I₀,   A = −log₁₀(T) = ε c l,   ε = Slope / l,   c_x = A_x / (ε l)',
  procedure: [
    'Switch ON the UV–Vis spectrophotometer and allow the lamp and photodiode detector to stabilize.',
    'Select the target solution system (e.g., KMnO₄ at λ_max = 525 nm) and verify the cuvette path length l (1.0 cm or 2.0 cm).',
    'Insert a distilled-water blank cuvette and calibrate 100% Transmittance (A = 0.000).',
    'Measure transmittance (%T) and absorbance A = −log₁₀(T) for at least three to five known standard concentrations c, starting from the most dilute solution.',
    'Plot the calibration curve of Absorbance A versus concentration c and compute the linear slope to obtain molar absorptivity ε (L·mol⁻¹·cm⁻¹).',
    'Insert the Unknown Sample cuvette, measure its absorbance A_x at the exact same wavelength and path length, and determine its unknown concentration c_x = A_x / (ε l).',
  ],
  precautions: BEER_LAMBERT_PRECAUTIONS,
  discussion: [
    'Measured absorbance A increases linearly with standard concentration c across the dilute photometric range (R² ≈ 1), verifying the Beer-Lambert law A = ε c l. The calibration slope determines the molar absorptivity ε accurately and allows direct quantitative recovery of the unknown sample concentration c_x from its measured absorbance A_x.',
  ],
};

export const BEER_LAMBERT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'State the Beer-Lambert law and define every symbol in the equation.',
    answer:
      'The Beer-Lambert law states that absorbance A = ε c l, where A = −log₁₀(I/I₀) is dimensionless absorbance, ε is the molar absorptivity (L·mol⁻¹·cm⁻¹), c is the molar concentration (mol/L), and l is the optical path length through the cuvette (cm).',
  },
  {
    id: 2,
    question: 'How are transmittance T and absorbance A mathematically related?',
    answer:
      'Transmittance is the fraction of incident light emerging from the sample, T = I / I₀ (with %T = 100 T). Absorbance is its negative base-10 logarithm: A = −log₁₀(T) = 2 − log₁₀(%T). At %T = 10%, A = 1.000; at %T = 100%, A = 0.',
  },
  {
    id: 3,
    question: 'Why do we perform measurements at the absorption peak wavelength λ_max?',
    answer:
      'At λ_max the molar absorptivity ε is largest (giving maximum sensitivity) and the spectrum dε/dλ ≈ 0 is flat, so the finite spectral bandwidth of the monochromator introduces minimal Beer-Lambert deviation.',
  },
  {
    id: 4,
    question: 'What is the purpose of measuring a solvent blank before the sample solutions?',
    answer:
      'The blank compensates for reflection losses at the glass–air and glass–liquid interfaces, cuvette wall absorption, and any light absorbed by the pure solvent itself, isolating the absorbance due purely to the solute.',
  },
  {
    id: 5,
    question: 'Under what conditions does the Beer-Lambert law break down?',
    answer:
      'Deviations occur at high concentrations (intermolecular interactions alter ε and refractive index), with polychromatic light (ε varies across wavelengths), in solutions with chemical equilibria (dimerization/pH shifts), or when stray light reaches the detector at very high absorbance.',
  },
  {
    id: 6,
    question: 'What happens to absorbance A and molar absorptivity ε if the cuvette path length l is doubled?',
    answer:
      'Absorbance A doubles linearly because A = ε c l, whereas the molar absorptivity ε remains unchanged because it is an intensive molecular property that depends only on the solute, solvent, temperature, and wavelength.',
  },
  {
    id: 7,
    question: 'Why does a KMnO₄ solution appear deep purple even though its absorption peak is around 525 nm (green)?',
    answer:
      'KMnO₄ strongly absorbs green wavelengths near 525 nm and transmits red and blue-violet wavelengths; our eyes perceive the complementary transmitted mixture as deep purple.',
  },
  {
    id: 8,
    question: 'How is an unknown concentration c_x obtained from the calibration graph?',
    answer:
      'Measure the unknown solution’s absorbance A_x at the identical wavelength and path length, then divide by the calibration slope (ε l): c_x = A_x / (ε l).',
  },
];
