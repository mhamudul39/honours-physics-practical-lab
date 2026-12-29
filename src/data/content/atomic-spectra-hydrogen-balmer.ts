import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HYDROGEN_BALMER_TEXTS = {
  title: 'Atomic Spectra of Hydrogen (Balmer Series)',
  objective:
    'To observe the visible atomic emission lines of the hydrogen Balmer series (H-α, H-β, H-γ, H-δ) using a diffraction grating spectrometer, determine each wavelength from d sin θ = m λ, and calculate the Rydberg constant R_H from the linear plot of 1/λ versus (1/4 − 1/n²).',
  formulaBanner: 'd · sin(θ) = m · λ  |  1/λ = R_H · (1/4 − 1/n²)  |  R_H = 1.09678 × 10⁷ m⁻¹',
};

export const HYDROGEN_BALMER_PRECAUTIONS: string[] = [
  'Switch ON the high-voltage hydrogen discharge tube only during observation and turn it OFF between measurements to prevent overheating the capillary tube.',
  'Focus the spectrometer telescope for parallel rays (Schuster method) and set the diffraction grating strictly normal to the collimator axis before measuring angles.',
  'Always use the fine tangent screw to align the vertical eyepiece crosswire precisely onto the center of each glowing spectral line before reading the vernier angle θ.',
  'Distinguish first-order (m = 1) lines clearly from second-order (m = 2) lines, noting that red H-α diffracts to a larger angle θ than cyan H-β and violet H-γ.',
  'Record at least three distinct Balmer lines (H-α, H-β, H-γ; ideally also H-δ) to obtain a precise linear slope for R_H.',
];

export const HYDROGEN_BALMER_REPORT: LabReportContent = {
  objective: HYDROGEN_BALMER_TEXTS.objective,
  apparatus: [
    'Hydrogen gas discharge tube with high-voltage induction / power supply',
    'Precision optical spectrometer with collimator, rotating telescope, and circular vernier scale (0.01°)',
    'Plane transmission diffraction grating (600 lines/mm or 300 lines/mm)',
    'Grating mount clamp and darkened observation shield',
  ],
  theory: [
    'When an electric discharge excites low-pressure atomic hydrogen, electrons jump to higher quantized energy levels E_n = −13.6 eV / n² and emit discrete photons upon relaxing to lower states. Transitions ending at the n_f = 2 shell produce the visible Balmer emission series: H-α (n = 3, red, 656.3 nm), H-β (n = 4, cyan, 486.1 nm), H-γ (n = 5, blue-violet, 434.0 nm), and H-δ (n = 6, violet, 410.2 nm).',
    'When parallel light from the collimator strikes a plane transmission grating of line spacing d = 1/N at normal incidence, constructive interference maxima occur at diffraction angles θ satisfying d sin(θ) = m λ, where m = 1, 2, ... is the diffraction order.',
    'According to the Bohr–Rydberg equation, the wavenumber 1/λ of every Balmer transition obeys: 1/λ = R_H (1/2² − 1/n²) = R_H (1/4 − 1/n²), where R_H = 1.09678 × 10⁷ m⁻¹ is the Rydberg constant for atomic hydrogen.',
    'Plotting measured wavenumber 1/λ (in µm⁻¹ = 10⁶ m⁻¹) against the quantum factor (1/4 − 1/n²) produces a straight line through the origin whose slope equals the Rydberg constant R_H.',
  ],
  formula: 'd sin(θ) = m λ   (d = 1/N),    1/λ = R_H (1/4 − 1/n²)',
  procedure: [
    'Level the spectrometer table, adjust the collimator slit to be narrow and vertical, and mount the diffraction grating (600 or 300 lines/mm) perpendicular to the collimator beam with the discharge tube OFF.',
    'Switch ON the hydrogen discharge tube power supply and confirm the pinkish-red hydrogen plasma glow.',
    'Select the diffraction order m (start with m = 1) and slowly rotate the spectrometer telescope away from the central 0° maximum.',
    'Locate each visible Balmer emission line (H-δ violet, H-γ blue-violet, H-β cyan, and H-α red) in the telescope eyepiece and center the crosswire accurately on the spectral line.',
    'Record the diffraction angle θ, compute sin(θ), wavelength λ = d sin(θ)/m, wavenumber 1/λ, and Balmer factor (1/4 − 1/n²) for at least three distinct lines.',
    'Plot 1/λ versus (1/4 − 1/n²), determine the slope to obtain the Rydberg constant R_H, and compare against the standard value 1.09678 × 10⁷ m⁻¹.',
  ],
  precautions: HYDROGEN_BALMER_PRECAUTIONS,
  discussion: [
    'The visible hydrogen Balmer emission lines (H-α red, H-β cyan, H-γ blue-violet, and H-δ violet) diffract at angles obeying d sin(θ) = m λ. Plotting wavenumber 1/λ against the quantum transition factor (1/4 − 1/n²) yields a straight line through the origin whose slope reproduces the hydrogen Rydberg constant R_H = 1.09678 × 10⁷ m⁻¹.',
  ],
};

export const HYDROGEN_BALMER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does atomic hydrogen produce a discrete line spectrum instead of a continuous spectrum?',
    answer:
      'Electrons in an isolated hydrogen atom occupy discrete quantized energy levels E_n = −13.6 eV / n². Only photons whose energy matches the exact difference ΔE = E_i − E_f = hc/λ can be emitted, creating sharp spectral lines.',
  },
  {
    id: 2,
    question: 'Which electron transitions produce the visible Balmer series?',
    answer:
      'Transitions from higher shells n = 3, 4, 5, 6, ... down to the n = 2 energy level produce the visible Balmer series: H-α (3→2, red), H-β (4→2, cyan), H-γ (5→2, blue-violet), and H-δ (6→2, violet).',
  },
  {
    id: 3,
    question: 'Why is the red H-α line diffracted through a larger angle θ than the violet H-δ line in a grating spectrometer?',
    answer:
      'From d sin(θ) = m λ, sin(θ) is directly proportional to wavelength λ. Because red H-α (656.5 nm) has a longer wavelength than violet H-δ (410.3 nm), it diffracts to a larger angle θ—opposite to dispersion in a glass prism.',
  },
  {
    id: 4,
    question: 'How is the grating spacing d calculated from a grating marked 600 lines/mm?',
    answer:
      'The grating element d = 1 / N = (1 mm) / 600 = 1.6667 × 10⁻⁶ m = 1666.7 nm.',
  },
  {
    id: 5,
    question: 'What is the maximum diffraction order m_max observable for a given wavelength λ?',
    answer:
      'Since |sin(θ)| ≤ 1, the maximum order is the largest integer m ≤ d / λ. For 600 lines/mm (d = 1666.7 nm) and H-α (656.5 nm), d/λ ≈ 2.54, so only orders m = 1 and m = 2 exist.',
  },
  {
    id: 6,
    question: 'What is the difference between R_∞ and the hydrogen Rydberg constant R_H?',
    answer:
      'R_∞ = 1.09737 × 10⁷ m⁻¹ assumes an infinitely heavy stationary nucleus. Accounting for the finite proton mass via the reduced mass μ = m_e M_p / (m_e + M_p) lowers the hydrogen value slightly to R_H = 1.09678 × 10⁷ m⁻¹.',
  },
  {
    id: 7,
    question: 'Why is a 600 lines/mm grating preferred over a 300 lines/mm grating for first-order measurements?',
    answer:
      'A 600 lines/mm grating has half the spacing d, which doubles angular dispersion dθ/dλ = m / (d cos θ), spreading the Balmer lines wider apart for lower relative angular measurement error.',
  },
  {
    id: 8,
    question: 'What is the Balmer series limit wavelength (n → ∞)?',
    answer:
      'Setting n → ∞ in 1/λ = R_H (1/4 − 0) gives λ_limit = 4 / R_H ≈ 364.7 nm, which lies just beyond the visible violet boundary in the near ultraviolet.',
  },
];
