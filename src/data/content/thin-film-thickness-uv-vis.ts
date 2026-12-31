import type { LabReportContent, VivaItem } from '../sharedTexts';

export const TF_TEXTS = {
  title: 'Thin Film Thickness by UV-Visible Spectra',
  subtitle: 'Optical Interference Fringes & Swanepoel Method',
  objective:
    'To record the optical transmittance spectrum (%T vs λ) of a transparent dielectric thin film on a glass substrate over 400–900 nm, identify the interference maxima and minima, and determine the film thickness d in nanometres and micrometres from consecutive fringe pairs.',
  formulaSummary: 'd = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]',
  unlockRuleNote:
    'Turn Power ON, zero the baseline with the blank glass substrate, then record at least 6 interference extrema (maxima and/or minima) spanning at least 150 nm across the visible spectrum to unlock the step-by-step calculation and final film thickness.',
};

export const TF_PRECAUTIONS: string[] = [
  'Always run a 100% transmittance baseline scan with an uncoated blank glass substrate from the same batch so glass surface reflections are compensated before measuring the coated film.',
  'Hold the thin-film slide strictly by its frosted edges using tweezers or clean gloves; fingerprints, dust, or oil smudges scatter light and wash out interference fringe contrast.',
  'Mount the film holder perpendicular to the incident UV-Visible beam (normal incidence, θ = 0°); tilting the slide alters the optical path length inside the film and introduces systematic thickness error.',
  'Choose fringe extrema strictly inside the transparent region (where transmittance oscillates cleanly without steep absorption-edge drop-off) so the constant refractive index approximation remains valid.',
  'Record multiple fringe pairs across a broad wavelength span (at least 150 nm) and average the calculated thickness values to reduce random wavelength-reading uncertainty.',
  'Count the exact number of interference cycles m between λ₁ and λ₂ carefully; miscounting m by even one fringe produces a large proportional error in d.',
];

export const TF_REPORT: LabReportContent = {
  objective: TF_TEXTS.objective,
  theory: [
    'When monochromatic light of wavelength λ strikes a uniform transparent thin film of refractive index n and thickness d deposited on a glass substrate (glass index 1.52, lower than n) at normal incidence, part of the beam reflects from the air–film interface (undergoing a π phase reversal) and part transmits into the film, reflects from the film–glass interface (with zero phase shift because the film index exceeds the glass index), and interferes with the first beam.',
    'Consequently, optical transmittance oscillates sinusoidally with wavelength: transmittance maxima occur when 2 n d = m λ (integer m) and transmittance minima occur when 2 n d = (m + ½) λ. Comparing two same-type extrema at wavelengths λ₁ > λ₂ separated by m complete fringe orders eliminates the absolute order number and yields the film thickness directly.',
  ],
  formula: 'd = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]',
  apparatus: [
    'Double-beam UV-Visible spectrophotometer (400–900 nm) with halogen-tungsten light source and Czerny-Turner grating monochromator',
    'Uncoated blank soda-lime glass reference slide (n = 1.52)',
    'Transparent dielectric thin-film slides: ZnO on glass (n = 2.00) and TiO₂ anatase on glass (n = 2.35)',
    'Normal-incidence slide holder and silicon photodiode transmittance detector',
  ],
  procedure: [
    'Switch on the UV-Visible spectrophotometer and allow the lamp source and monochromator electronics to stabilize.',
    'Insert an uncoated blank glass substrate in the reference/sample beam path and perform a 100% T baseline auto-zero calibration.',
    'Mount the coated thin-film slide perpendicular to the light beam inside the sample compartment and close the light-tight lid.',
    'Scan across the transparent visible region (400–900 nm), locating successive transmittance maxima (peaks) and minima (troughs) of the interference pattern.',
    'Record the wavelengths λ and transmittance values %T for at least 6 fringe extrema spanning at least 150 nm.',
    'Pair consecutive maxima (and consecutive minima), count the integer fringe order difference m between each pair, compute d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)] for each pair, and average the results in nm and μm.',
  ],
  discussion: [
    'The oscillating UV-Visible transmittance fringes confirm that the deposited dielectric film has smooth, parallel interfaces and uniform thickness across the illuminated spot.',
    'Pairwise calculations from both maxima–maxima and minima–minima pairs agree closely with each other and with the accepted film thickness. Small residual differences arise from slight wavelength dispersion of the refractive index n(λ) toward the shorter-wavelength blue end (400–480 nm) and finite monochromator slit bandwidth.',
  ],
  precautions: TF_PRECAUTIONS,
};

export const TF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does a transparent thin film show sinusoidal oscillations in its UV-Visible transmittance spectrum?',
    answer:
      'Light partially reflects at the top air–film boundary and at the bottom film–substrate boundary. Because the two reflected beams travel an extra optical path length of 2 n d inside the film, they interfere constructively at some wavelengths and destructively at others, creating periodic maxima and minima in transmittance.',
  },
  {
    id: 2,
    question: 'Write the condition for interference transmittance maxima and explain the formula d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)].',
    answer:
      'For a high-index film on glass (film index greater than glass index) at normal incidence, transmittance maxima occur at 2 n d = m₁ λ₁ and 2 n d = (m₁ + m) λ₂ where λ₁ > λ₂ and m is the number of fringe cycles between them. Subtracting the two equations gives 2 n d (1/λ₂ − 1/λ₁) = m, which rearranges directly to d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)].',
  },
  {
    id: 3,
    question: 'How does the interference fringe spacing change if the thin film becomes thicker?',
    answer:
      'As thickness d increases, the optical path difference 2 n d increases, so more interference cycles fit into the same 400–900 nm wavelength window. Therefore, a thicker film produces more fringes packed closer together in wavelength.',
  },
  {
    id: 4,
    question: 'Why must we zero the spectrophotometer with an uncoated blank glass substrate before scanning the film?',
    answer:
      'The glass substrate itself reflects roughly 4% at each surface and absorbs slightly near the UV edge. Setting 100% T with a blank glass slide removes the substrate reflection baseline so the measured oscillations isolate the thin film interference alone.',
  },
  {
    id: 5,
    question: 'Why are the interference fringes closer together at shorter wavelengths (near 450 nm) than at longer wavelengths (near 850 nm)?',
    answer:
      'Fringes are equally spaced in wavenumber (1/λ), not in wavelength (λ). Since Δ(1/λ) = Δλ / λ² is constant (= 1 / 2nd), the wavelength spacing Δλ ≈ λ² / (2 n d) shrinks rapidly as λ decreases.',
  },
  {
    id: 6,
    question: 'What happens to the interference fringes if the thin film is too thin (e.g., 30 nm) or too thick (e.g., 50 μm)?',
    answer:
      'If the film is very thin (d ≪ λ/4n), not even one complete oscillation fits inside 400–900 nm, so no fringe pairs can be counted. If the film is very thick, the fringes become narrower than the monochromator slit bandwidth or exceed the coherence length of the lamp, washing the oscillations out into a flat average curve.',
  },
  {
    id: 7,
    question: 'How does a higher refractive index n affect the optical interference pattern for the same physical thickness?',
    answer:
      'A higher refractive index increases the optical thickness n d, packing more fringes into the visible range, and also increases the Fresnel reflection coefficient at the interfaces, producing deeper fringe amplitude (larger contrast between transmittance maxima and minima).',
  },
  {
    id: 8,
    question: 'How do you convert a calculated film thickness from nanometres (nm) to micrometres (μm), and why are both units reported?',
    answer:
      'Since 1 μm = 1000 nm, divide the thickness in nanometres by 1000 (for example, 850 nm = 0.850 μm). Nanometres match the wavelength unit used directly in the formula, while micrometres are the standard engineering unit for optical and semiconductor coatings.',
  },
];
