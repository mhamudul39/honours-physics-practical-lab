import type { LabReportContent, VivaItem } from '../sharedTexts';

export const LASER_GRATING_TEXTS = {
  title: 'Laser Wavelength by Diffraction Grating',
  objective:
    'To determine the wavelength λ of a monochromatic laser beam using a plane transmission diffraction grating by measuring diffraction spot positions y on a screen at distance L, verifying tan(θ) = y/L and d sin(θ) = m λ from the linear sin(θ) vs m plot, and comparing λ with the known laser colour.',
  formulaBanner: 'd = 1 / N  |  tan(θ) = y / L  |  d · sin(θ) = m · λ  |  Slope(sin θ vs m) = λ / d',
};

export const LASER_GRATING_PRECAUTIONS: string[] = [
  'Never look directly into the laser beam or allow specular reflections from glass surfaces to enter the eye.',
  'Align the plane transmission diffraction grating strictly perpendicular (normal incidence) to the laser beam so the +m and −m spots are symmetric about the central maximum.',
  'Measure the perpendicular distance L accurately from the ruled face of the grating to the flat observation screen.',
  'Mark the exact bright centers of each diffraction spot on the screen and measure the distance y from the central zero-order maximum (m = 0).',
  'Record at least three distinct diffraction orders (m = 1, 2, 3...) to obtain a reliable linear slope λ/d from the sin(θ) vs m graph.',
];

export const LASER_GRATING_REPORT: LabReportContent = {
  objective: LASER_GRATING_TEXTS.objective,
  apparatus: [
    'Monochromatic laboratory laser source (mounted on an optical bench with power switch)',
    'Plane transmission diffraction grating (300–600 lines/mm) in vertical holder',
    'Graduated observation screen with millimeter scale / vernier cursor',
    'Optical bench rail with meter scale for measuring grating-to-screen distance L',
  ],
  theory: [
    'A plane transmission diffraction grating consists of a large number of equally spaced parallel transparent slits ruled on glass or plastic. If N is the number of rulings per millimeter, the grating element (slit spacing) is d = 1 / N = 10⁶ / N nm.',
    'When a coherent monochromatic laser beam of wavelength λ strikes the grating at normal incidence, constructive interference maxima form at diffraction angles θ satisfying the grating equation: d sin(θ) = m λ, where m = 0, ±1, ±2, ... is the diffraction order.',
    'Projecting the diffracted rays onto a flat observation screen placed at perpendicular distance L from the grating produces sharp bright spots at lateral distances y_m from the central (m = 0) maximum. From right-triangle geometry, tan(θ_m) = y_m / L, so θ_m = arctan(y_m / L) and sin(θ_m) = y_m / √(y_m² + L²).',
    'Rewriting the grating equation as sin(θ_m) = (λ / d) · m shows that plotting sin(θ) against diffraction order m produces a straight line through the origin with slope S = λ / d. Therefore, the laser wavelength is λ = d · S (in nm).',
  ],
  formula: 'd = 1 / N,   tan(θ) = y / L,   d sin(θ) = m λ,   λ = d × Slope(sin θ vs m)',
  procedure: [
    'Mount the laser source, plane transmission diffraction grating, and vertical observation screen on the optical bench with the laser power switched OFF.',
    'Enter or verify the grating ruling N (lines/mm) to determine spacing d = 1/N, and measure the perpendicular grating-to-screen distance L (cm).',
    'Switch ON the laser source and verify that the central zero-order spot (m = 0) hits the screen center with symmetric higher-order spots (m = ±1, ±2, ±3...) arranged horizontally.',
    'Move the screen measuring cursor onto the first-order bright spot (m = 1), measure its lateral distance y₁ from the central maximum, and compute tan(θ₁) = y₁/L, θ₁, and sin(θ₁).',
    'Repeat the spot position measurement for successive distinct diffraction orders (m = 2, 3, 4...) across the screen.',
    'Plot sin(θ) against diffraction order m, determine the straight-line slope S = λ/d, compute λ = d · S in nm, and compare with the known laser colour wavelength.',
  ],
  precautions: LASER_GRATING_PRECAUTIONS,
  discussion: [
    'The measured diffraction spots satisfy sin(θ) ∝ m linearly across all recorded orders (R² ≈ 1), verifying the grating equation d sin(θ) = m λ without relying on the small-angle approximation sin(θ) ≈ tan(θ). The wavelength λ recovered from the slope matches the known laser emission colour closely.',
  ],
};

export const LASER_GRATING_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why must we compute sin(θ) from θ = arctan(y/L) instead of assuming sin(θ) ≈ y/L for higher diffraction orders?',
    answer:
      'For large diffraction angles (e.g., θ > 15° at m = 2 or 3), tan(θ) = y/L grows noticeably larger than sin(θ). Using exact sin(θ) = y / √(y² + L²) avoids systematic overestimation of the laser wavelength λ.',
  },
  {
    id: 2,
    question: 'How is the grating spacing d calculated from a grating marked 300 lines/mm?',
    answer:
      'The grating element is d = 1 / N = (1 mm) / 300 = 3.333 × 10⁻⁶ m = 3333.3 nm.',
  },
  {
    id: 3,
    question: 'What determines the maximum observable diffraction order m_max?',
    answer:
      'Since |sin(θ)| cannot exceed 1, the grating equation d sin(θ) = m λ limits the order to integers m < d / λ. For example, a 300 lines/mm grating (d = 3333 nm) with a 632.8 nm red laser yields m_max = 5.',
  },
  {
    id: 4,
    question: 'Why is a laser ideal for this diffraction experiment compared to an ordinary filament lamp?',
    answer:
      'A laser emits highly monochromatic, spatially coherent, and well-collimated light, producing intense, razor-sharp diffraction spots visible directly on a screen without needing a collimator slit or spectrometer telescope.',
  },
  {
    id: 5,
    question: 'What happens to the spot spacing y on the screen if the grating ruling N (lines/mm) is doubled?',
    answer:
      'Doubling N halves the slit spacing d = 1/N, which doubles sin(θ) = m λ / d for every order m and spreads the bright spots much farther apart on the screen (while halving the maximum number of observable orders).',
  },
  {
    id: 6,
    question: 'What happens to the diffraction pattern if the screen distance L is increased?',
    answer:
      'The diffraction angles θ_m remain completely unchanged because d sin(θ) = m λ does not depend on L, while the linear spot positions y_m = L tan(θ_m) increase proportionally with L, reducing relative ruler-reading error.',
  },
  {
    id: 7,
    question: 'How would a green laser (532 nm) pattern differ from a red laser (632.8 nm) pattern using the same grating and screen distance?',
    answer:
      'Because sin(θ) = m λ / d is proportional to wavelength λ, the shorter-wavelength green laser produces spots closer to the central maximum than the longer-wavelength red laser.',
  },
  {
    id: 8,
    question: 'What error occurs if the diffraction grating is tilted slightly instead of perpendicular to the laser beam?',
    answer:
      'Oblique incidence changes the grating equation to d(sin θ_m ± sin θ_i) = m λ, making the +m and −m spots asymmetric about the central maximum and shifting the measured wavelengths.',
  },
];
