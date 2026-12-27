import type { LabReportContent, VivaItem } from '../sharedTexts';

export const RESOLVING_POWER_TEXTS = {
  title: 'Resolving Power of Grating',
  subtitle:
    'Determine the resolving power of a plane transmission diffraction grating and measure the wavelength separation of the sodium yellow doublet on an optical spectrometer.',
  objective:
    'To determine the resolving power R = m · N_total of a plane diffraction grating, plot sin θ against diffraction order m for both sodium doublet lines to obtain their wavelengths from the slope λ / (a + b), and verify whether the doublet is resolved using the minimum resolvable wavelength separation Δλ_min = λ / R.',
  formulaBanner: 'R = λ / Δλ = m · N_total   |   N_total = N · W   |   (a + b) sin θ = m λ',
  tableHeading: 'Observation Table — Sodium Doublet Diffraction Angles & Resolving Power',
  vivaHeading: 'Viva Voce Questions — Resolving Power of a Diffraction Grating',
  precautions: [
    'Focus the spectrometer telescope for parallel rays (distant object) and adjust the collimator slit so it is narrow and sharply imaged before mounting the grating.',
    'Set the plane diffraction grating strictly normal to the incident collimated beam so the symmetric equation (a + b) sin θ = m λ holds without obliquity error.',
    'Keep the ruled surface of the grating clean and never touch the ruled lines with bare fingers; handle the glass plate strictly by its edges.',
    'Measure the illuminated slit width W across the grating aperture carefully with a travelling microscope or vernier caliper, because resolving power depends directly on N_total = N · W.',
    'Record diffraction angles across at least 3 distinct spectral orders (m = 1, 2, 3...) without altering N or W mid-series so sin θ versus m remains a single consistent linear dataset.',
    'Read both spectrometer verniers (180° apart) in the physical lab to eliminate any eccentricity error of the graduated circle.',
  ],
};

export const RESOLVING_POWER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is meant by the resolving power of a plane diffraction grating?',
    answer:
      'Resolving power R is the ability of a grating to separate two closely spaced spectral lines of wavelengths λ and λ + Δλ as distinct peaks. It is defined as R = λ / Δλ, and by Rayleigh’s criterion for a grating of N_total illuminated rulings in order m, R = m · N_total.',
  },
  {
    id: 2,
    question: "State Rayleigh's criterion for just resolving two closely spaced spectral lines.",
    answer:
      'Two spectral lines of equal intensity are just resolved when the principal diffraction maximum of one wavelength coincides with the first diffraction minimum of the neighboring wavelength, producing a noticeable intensity dip between the two peaks.',
  },
  {
    id: 3,
    question: 'Does the resolving power of a grating depend on the grating spacing (a + b) alone or on the total number of illuminated lines N_total?',
    answer:
      'For a given diffraction order m, resolving power R = m · N_total = m · N · W depends strictly on the total number of illuminated rulings N_total across the aperture width W—not on N alone. Narrowing the illuminated width W reduces N_total and degrades resolution even when the ruling density N is unchanged.',
  },
  {
    id: 4,
    question: 'Why does the sodium yellow doublet separate more clearly in the second and third orders than in the first order?',
    answer:
      'Both angular dispersion dθ/dλ = m / [(a + b) cos θ] and resolving power R = m · N_total increase with diffraction order m. Higher orders therefore produce both wider angular splitting and narrower diffraction peaks relative to the separation.',
  },
  {
    id: 5,
    question: 'How is the wavelength λ obtained graphically from a plot of sin θ against diffraction order m?',
    answer:
      'From the grating equation (a + b) sin θ = m λ, we have sin θ = [λ / (a + b)] · m = (N · λ) · m. Plotting sin θ on the y-axis against integer order m on the x-axis yields a straight line through the origin with slope = λ / (a + b) = N · λ, so λ = slope × (a + b) = slope / N.',
  },
  {
    id: 6,
    question: 'What is the physical difference between dispersive power and resolving power of a diffraction grating?',
    answer:
      'Dispersive power (dθ/dλ = m / [(a + b) cos θ]) measures the angular spread produced per unit wavelength difference and depends on the grating element (a + b), whereas resolving power (R = m · N_total) measures the ability to distinguish two close lines as separate and depends on the total number of illuminated rulings N_total.',
  },
  {
    id: 7,
    question: 'Why is there a maximum observable diffraction order m_max for a given grating and wavelength?',
    answer:
      'Since sin θ cannot exceed 1, the grating equation gives m = (a + b) sin θ / λ ≤ (a + b) / λ = 1 / (N · λ). Any integer order larger than 1 / (N · λ) cannot physically emerge from the grating.',
  },
  {
    id: 8,
    question: 'What happens to the spectral image if the illuminated width W of the grating is reduced below the Rayleigh limit for a given order?',
    answer:
      'Reducing W decreases N_total = N · W, which broadens each principal diffraction maximum until the two sodium D-line peaks overlap past Rayleigh’s criterion and merge into a single unresolved yellow band.',
  },
];

export const RESOLVING_POWER_REPORT: LabReportContent = {
  objective: RESOLVING_POWER_TEXTS.objective,
  theory: [
    'When parallel monochromatic light falls normally on a plane transmission diffraction grating with N lines per cm (grating element a + b = 1 / N cm), principal diffraction maxima occur at angles θ satisfying (a + b) sin θ = m λ, where m = 1, 2, 3, ... is the diffraction order.',
    'Because sin θ = [λ / (a + b)] · m, plotting sin θ against order m for each component of the sodium yellow doublet gives a straight line whose slope equals λ / (a + b), yielding λ = slope × (a + b).',
    'By Rayleigh’s criterion, if a slit of width W illuminates N_total = N · W rulings of the grating, the resolving power in order m is R = λ / Δλ_min = m · N_total. The doublet is resolved in order m whenever the minimum resolvable separation Δλ_min = λ / R is less than or equal to the doublet wavelength separation Δλ.',
  ],
  formula: 'R = λ / Δλ = m · N_total   |   N_total = N · W   |   (a + b) sin θ = m λ',
  apparatus: [
    'Sodium vapour lamp with power supply',
    'Optical spectrometer (collimator, graduated circular prism table with verniers, and astronomical telescope)',
    'Plane transmission diffraction grating (known ruling density N lines/cm)',
    'Adjustable vertical aperture slit mounted on the grating holder (illuminated width W)',
    'Reading magnifier for vernier scale',
  ],
  procedure: [
    'Level the optical spectrometer, focus the telescope for parallel rays, and adjust the collimator slit until a sharp, narrow vertical image of the slit is seen directly.',
    'Switch on the sodium vapour lamp and mount the plane diffraction grating on the spectrometer table with its ruled face strictly normal to the collimated beam.',
    'Record the grating ruling density N (lines/cm) and set the illuminated grating aperture width W (cm) so that N_total = N · W lines participate in diffraction.',
    'Rotate the telescope away from the central direct beam to locate the first-order (m = 1) yellow spectrum and align the vertical cross-wire on each resolved component of the sodium doublet to read diffraction angles θ_D2 and θ_D1.',
    'Repeat the angle measurements for higher observable orders (m = 2, 3, ...) while keeping N and W fixed.',
    'Plot sin θ against order m for both lines, extract the slopes λ / (a + b) to determine λ_D2, λ_D1, and doublet separation Δλ, and compute R = m · N_total and Δλ_min = λ / R to check whether the doublet is resolved.',
  ],
  discussion: [
    'Both sodium D-line curves on the sin θ versus m plot are strictly linear, confirming the plane grating equation (a + b) sin θ = m λ.',
    'Angular separation between the two yellow components grows rapidly in higher orders due to both the factor m and the 1 / cos θ dispersion boost.',
    'Whether the sodium doublet appears cleanly split or merged in a given order is governed directly by Rayleigh’s criterion R = m · N · W ≥ λ / Δλ.',
  ],
  precautions: RESOLVING_POWER_TEXTS.precautions,
};
