import type { ExperimentLearningGuide } from '../guideShared';

const beerLambertGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'bl-source',
      partKey: 'source',
      banglaName: 'Light Source & Wavelength Monochromator',
      englishName: 'Light Source & Wavelength Monochromator',
      whatItDoes:
        'Isolates a narrow monochromatic light beam at wavelength λ (400 – 700 nm) tuned to the absorbing solution’s peak λ_max.',
      howToUse:
        'Set the wavelength dial to λ_max (e.g., 525 nm for KMnO₄, 635 nm for CuSO₄, or 510 nm for CoCl₂) and hold it constant across all standards and the unknown.',
      commonMistakes:
        'Measuring standards off the absorption peak or shifting λ mid-calibration, which changes molar absorptivity ε.',
      beforeStarting:
        'Keep instrument power OFF while selecting the solution system and checking cuvette cleanliness.',
    },
    {
      id: 'bl-cuvette',
      partKey: 'cuvette',
      banglaName: 'Optical Cuvette & Sample Holder (Path Length l)',
      englishName: 'Optical Cuvette & Sample Holder (Path Length l)',
      whatItDoes:
        'Holds known standard solutions or the unknown concentration sample across an exact optical path length l (1.0 cm or 2.0 cm).',
      howToUse:
        'Handle only the frosted sides, wipe clear faces with lens tissue, rinse with the next solution, and seat firmly in the beam path.',
      commonMistakes:
        'Touching clear optical faces with bare fingers or leaving tiny air bubbles inside the illuminated window.',
      beforeStarting:
        'Verify cuvette path length l (1.0 cm or 2.0 cm) and zero the meter with a pure solvent blank.',
    },
    {
      id: 'bl-detector',
      partKey: 'detector',
      banglaName: 'Photodiode Detector',
      englishName: 'Photodiode Detector',
      whatItDoes:
        'Measures transmitted optical intensity I emerging from the cuvette and compares it against incident blank intensity I₀.',
      howToUse:
        'Keep the sample compartment lid closed during readings so ambient room light cannot leak onto the detector.',
      commonMistakes:
        'Measuring overly concentrated opaque solutions where stray light causes non-linear deviations from A = ε c l.',
      beforeStarting:
        'Verify the detector readout stays blank until the spectrophotometer power is switched ON.',
    },
    {
      id: 'bl-readout',
      partKey: 'readout',
      banglaName: 'Digital Transmittance (%T) & Absorbance (A) Meter',
      englishName: 'Digital Transmittance (%T) & Absorbance (A) Meter',
      whatItDoes:
        'Displays both percent transmittance %T = 100(I/I₀) and absorbance A = −log₁₀(T) simultaneously.',
      howToUse:
        'Wait for stable digits, record c, %T, and A for each standard, and separately capture A_x for the unknown cuvette.',
      commonMistakes:
        'Plotting %T linearly instead of converting to absorbance A = −log₁₀(T).',
      beforeStarting:
        'Confirm 100.0% T (A = 0.0000) corresponds to the pure distilled-water blank.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Select solution, path length l, and peak wavelength λ_max',
      instruction:
        'Choose your colored solute (KMnO₄, CuSO₄, or CoCl₂), confirm cuvette path length l (1.0 or 2.0 cm), and dial the monochromator to peak λ_max.',
      simulationNote: 'Pick the solution and path length below with Spectrophotometer Power OFF.',
      highlightPartKey: 'source',
    },
    {
      stepNumber: 2,
      title: 'Switch Spectrophotometer ON and zero with solvent blank',
      instruction:
        'Energize the UV–Vis lamp and photodiode detector, allow warm-up, and establish the 100% T (A = 0) solvent reference.',
      simulationNote: 'Toggle Spectrophotometer Power ON below.',
      highlightPartKey: 'readout',
    },
    {
      stepNumber: 3,
      title: 'Measure transmittance %T and absorbance A for standard solutions',
      instruction:
        'Insert dilute-to-concentrated standard solutions (at least 3–5 known concentrations c) into the cuvette holder and record %T and A = −log₁₀(T).',
      simulationNote: 'Keep Standard Solution mode active and record ≥ 3 distinct concentrations.',
      highlightPartKey: 'cuvette',
    },
    {
      stepNumber: 4,
      title: 'Verify Beer-Lambert linearity and compute molar absorptivity ε',
      instruction:
        'Inspect the live A vs c calibration graph to verify straight-line behavior and calculate ε = (Slope / l) × 1000 in L·mol⁻¹·cm⁻¹.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 5,
      title: 'Measure Unknown Sample absorbance A_x and determine c_x',
      instruction:
        'Insert the Unknown Sample cuvette at the exact same wavelength and path length, capture its absorbance A_x, compute c_x = A_x / (ε·l), and switch Power OFF.',
      simulationNote: 'Switch Cuvette Compartment Mode to Unknown Sample (c_x) and click Capture Unknown Absorbance A_x.',
      highlightPartKey: 'cuvette',
    },
  ],
};

export default beerLambertGuide;
