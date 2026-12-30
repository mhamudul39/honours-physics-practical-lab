import type { LabReportContent, VivaItem } from '../sharedTexts';

export const DISPERSIVE_POWER_TEXTS = {
  title: 'Dispersive Power of a Prism',
  subtitle: 'Same 60° Dense Flint Glass Prism · Spectral Lines (Red, Yellow, Green, Blue, Violet) · ω',
  objective:
    'Measure the angle of minimum deviation D_m and refractive index μ for Red (656.3 nm), Yellow (589.3 nm), and Violet (435.8 nm) spectral lines (plus optional Green and Blue lines) using the same 60° Dense Flint Glass prism, plot μ against wavelength λ, and determine the dispersive power ω = (μ_v − μ_r) / (μ_y − 1).',
  apparatusHeading:
    'Labelled Apparatus Setup (Spectral Discharge Lamp, Collimator, 60° Flint Glass Prism, Spectrum Fan, Telescope & Vernier Scale)',
  tableHeading: 'Observation Table (Spectral Dispersion: Colour, Wavelength λ, D_m & Refractive Index μ)',
  vivaHeading: 'Viva Questions & Answers (Dispersive Power of a Prism)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const DISPERSIVE_POWER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is dispersion of light, and why does a glass prism disperse white or polychromatic light into colours?',
    answer:
      'Dispersion is the splitting of polychromatic light into its component wavelengths. In optical glass, light of shorter wavelength (Violet) travels slightly slower and experiences a higher refractive index than light of longer wavelength (Red), so Violet bends through a larger deviation angle than Red.',
  },
  {
    id: 2,
    question: 'Define the dispersive power ω of a prism material and write its exact formula.',
    answer:
      'Dispersive power ω is the ratio of angular dispersion between two extreme colours (Violet and Red) to the mean deviation (Yellow). In terms of refractive indices, ω = (μ_v − μ_r) / (μ_y − 1), which is a dimensionless property of the glass itself.',
  },
  {
    id: 3,
    question: 'Does the dispersive power ω depend on the refracting angle A of the prism?',
    answer:
      'No. While angular dispersion (D_v − D_r) increases with prism angle A, the mean deviation (D_y) increases in proportion, so dispersive power ω = (μ_v − μ_r) / (μ_y − 1) depends only on the optical material (such as flint glass vs crown glass) and the chosen extreme wavelengths.',
  },
  {
    id: 4,
    question: 'Why does Dense Flint Glass have a higher dispersive power than Crown Glass?',
    answer:
      'Dense Flint Glass contains heavy metal oxides (such as lead or titanium compounds) whose absorption resonances lie closer to the visible violet region. This makes its refractive index change much more rapidly with wavelength (larger Cauchy B constant), producing a wider spectrum and higher ω (≈ 0.058 vs ≈ 0.017–0.032 for crown glass).',
  },
  {
    id: 5,
    question: 'Why must you re-tune the prism table to minimum deviation separately for each spectral colour?',
    answer:
      'Because each wavelength has a different refractive index μ(λ), its symmetric minimum deviation occurs at a slightly different angle of incidence i_m = (A + D_m(λ)) / 2. Re-tuning minimum deviation for each line ensures the exact prism formula applies to every colour.',
  },
  {
    id: 6,
    question: 'What is Cauchy’s dispersion relation, and what shape does the μ versus λ graph have?',
    answer:
      'Cauchy’s equation is μ(λ) = A_c + B_c / λ² (where A_c and B_c are glass constants). Plotting refractive index μ against wavelength λ gives a smooth downward-sloping curve that is steepest at short wavelengths (Violet) and flattens toward long wavelengths (Red).',
  },
  {
    id: 7,
    question: 'Why is it essential to keep at least four decimal places when calculating μ_r, μ_y, and μ_v?',
    answer:
      'The numerator (μ_v − μ_r) is a very small difference (around 0.038 for flint glass). Rounding refractive indices to only two decimal places introduces huge percentage errors in the computed dispersive power ω.',
  },
  {
    id: 8,
    question: 'How is dispersive power used practically when designing an achromatic lens doublet?',
    answer:
      'To cancel colour fringing (chromatic aberration), lens designers pair a converging Crown Glass lens (low ω₁) with a diverging Flint Glass lens (high ω₂) whose focal lengths satisfy ω₁ / f₁ + ω₂ / f₂ = 0, bringing Red and Violet light to the same focus.',
  },
];

export const DISPERSIVE_POWER_REPORT: LabReportContent = {
  objective:
    'To measure the angle of minimum deviation D_m and refractive index μ for Red (656.3 nm), Yellow (589.3 nm), and Violet (435.8 nm) spectral lines using the same 60° Dense Flint Glass prism, plot μ against wavelength λ, and determine the dispersive power ω = (μ_v − μ_r) / (μ_y − 1).',
  theory: [
    'When polychromatic light passes through a glass prism, different wavelengths travel at different phase speeds inside the glass according to Cauchy’s dispersion relation μ(λ) = A_c + B_c / λ². Shorter wavelengths (Violet, 435.8 nm) have a higher refractive index and undergo greater minimum deviation than longer wavelengths (Red, 656.3 nm).',
    'For each spectral colour at its own minimum deviation angle D_m(λ), the refractive index is μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2), using the same 60° Dense Flint Glass prism (A = 60.0°).',
    'The dispersive power ω of the prism material is defined as the ratio of the difference in refractive index between Violet and Red to the mean refractivity for Yellow light: ω = (μ_v − μ_r) / (μ_y − 1).',
  ],
  formula: 'μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2)  |  ω = (μ_v − μ_r) / (μ_y − 1)',
  apparatus: [
    'Adjusted optical prism spectrometer with 1′ circular vernier scale',
    'Same 60° Dense Flint Glass equilateral prism (A = 60.0°)',
    'Polychromatic spectral discharge lamp (emitting Red 656.3 nm, Yellow 589.3 nm, Green 546.1 nm, Blue 486.1 nm, Violet 435.8 nm)',
    'Spirit level and magnifying glass for vernier readings',
  ],
  procedure: [
    'Keep the spectral lamp OFF while checking that the spectrometer is aligned for parallel rays and the 60° Dense Flint Glass prism sits centrally on the levelled prism table.',
    'Switch the spectral discharge lamp ON and rotate the telescope to observe the dispersed visible spectrum fan from Red to Violet.',
    'Select the Red spectral line (656.3 nm), fine-tune the prism table to its exact minimum deviation turning point, record D_m(Red), and compute μ_r.',
    'Repeat minimum-deviation tuning for the Yellow mean line (589.3 nm) to obtain μ_y and for the Violet line (435.8 nm) to obtain μ_v.',
    'Optionally record Green (546.1 nm) and Blue (486.1 nm) lines at minimum deviation to fill out the dispersion curve.',
    'Plot refractive index μ against wavelength λ (nm), calculate dispersive power ω = (μ_v − μ_r) / (μ_y − 1), compare with the theoretical dense flint glass value, and switch the lamp OFF.',
  ],
  discussion: [
    'The measured refractive index drops smoothly with increasing wavelength from Violet (μ_v ≈ 1.6829) through Yellow (μ_y ≈ 1.6522) to Red (μ_r ≈ 1.6450), closely matching Cauchy’s inverse-square dispersion curve.',
    'The resulting dispersive power ω ≈ 0.0582 confirms the high optical dispersion characteristic of Dense Flint Glass.',
  ],
  precautions: [
    'START WITH SPECTRAL LAMP OFF: Keep the discharge lamp OFF while handling the prism or inspecting spectrometer alignment.',
    'RE-TUNE MINIMUM DEVIATION FOR EVERY COLOUR: Adjust the prism table slightly for each spectral line instead of keeping one fixed angle.',
    'KEEP FOUR DECIMAL PLACES FOR μ: Small rounding errors in μ_v or μ_r significantly distort the difference (μ_v − μ_r).',
    'USE A NARROW VERTICAL SLIT: A crisp narrow slit prevents neighbouring spectral lines from blurring together.',
    'INCLUDE RED, YELLOW, AND VIOLET: All three reference colours are required to calculate ω = (μ_v − μ_r) / (μ_y − 1).',
  ],
};
